#!/usr/bin/env node
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const { stateFile, read, write, lang, settings, safe } = require('./lib.js');

const EN_COK = 12 * 3600000;
const ILK = 5 * 60000;
const YOKLA = 15000;
const RAPOR = /\bis\.js["']?\s+bekle\b/;
const SOZ = {
  tr: { baslik: 'Bekleniyor', dk: 'dk', son: 'son', completed: 'Bitti', failed: 'Hata Verdi', killed: 'Durduruldu' },
  en: { baslik: 'Waiting on', dk: 'min', son: 'last', completed: 'Finished', failed: 'Failed', killed: 'Stopped' },
};

function soz() {
  return SOZ[lang()] || SOZ.en;
}

function ara() {
  const env = process.env.TEKNESYUM_BEKLE_ARA;
  if (env !== undefined) return Number(env) * 60000;
  const m = Number(settings().bekleAra);
  return (m > 0 ? m : 10) * 60000;
}

function dosya(sid) {
  return stateFile('bekle-' + safe(String(sid || 'none')));
}

function cikti(transcript, id) {
  if (!transcript) return '';
  return path.join(os.tmpdir(), 'claude', path.basename(path.dirname(transcript)), path.basename(transcript, '.jsonl'), 'tasks', id + '.output');
}

function kuyruk(file, n) {
  try {
    const fd = fs.openSync(file, 'r');
    const size = fs.fstatSync(fd).size;
    const len = Math.min(size, n);
    const buf = Buffer.alloc(len);
    fs.readSync(fd, buf, 0, len, size - len);
    fs.closeSync(fd);
    return buf.toString('utf8');
  } catch {
    return '';
  }
}

function sonSatir(file) {
  const l = kuyruk(file, 4096).split(/\r?\n/).map((s) => s.trim()).filter(Boolean).pop() || '';
  return l.length > 80 ? l.slice(0, 77) + '...' : l;
}

function sonuc(is) {
  const tail = kuyruk(is.transcript, 512 * 1024);
  const at = tail.lastIndexOf('<task-id>' + is.id + '</task-id>');
  if (at < 0) return '';
  const m = /<status>(\w+)<\/status>/.exec(tail.slice(at, at + 4096).split('</task-notification>')[0]);
  return m && ['completed', 'failed', 'killed'].includes(m[1]) ? m[1] : 'completed';
}

function bitti(is) {
  return Date.now() - is.at > EN_COK || !!sonuc(is);
}

function kaydet(j) {
  const res = j.tool_response || {};
  const id = res.backgroundTaskId;
  if (!id) return null;
  const input = j.tool_input || {};
  const is = {
    id,
    ad: String(input.description || input.command || id).slice(0, 80),
    cikti: cikti(j.transcript_path, id),
    transcript: j.transcript_path || '',
    cwd: j.cwd || '',
    rapor: RAPOR.test(String(input.command || '')),
    at: Date.now(),
  };
  const f = dosya(j.session_id);
  const list = (read(f) || []).filter((x) => x.id !== id);
  list.push(is);
  write(f, list);
  if (!process.env.TEKNESYUM_BEKLE_IZLEME) {
    try { spawn(process.execPath, [__filename, 'izle', String(j.session_id || 'none'), id], { detached: true, stdio: 'ignore', windowsHide: true }).unref(); } catch {}
  }
  return is;
}

function acik(sid) {
  const f = dosya(sid);
  const list = read(f) || [];
  const kalan = list.filter((x) => !bitti(x));
  if (kalan.length !== list.length) write(f, kalan);
  return kalan;
}

function satir(is) {
  const s = soz();
  const dk = Math.max(1, Math.round((Date.now() - is.at) / 60000));
  const son = sonSatir(is.cikti);
  return is.ad + ' · ' + dk + ' ' + s.dk + (son ? ' · ' + s.son + ': ' + son : '');
}

function durum(sid) {
  const list = acik(sid);
  if (!list.length) return '';
  return 'Background jobs still running (tell the owner in one line if they ask what you are waiting on): ' + list.map(satir).join(' | ');
}

function toast(baslik, metin, id, acilir) {
  const q = (s) => String(s).replace(/'/g, "''");
  return "[Windows.UI.Notifications.ToastNotificationManager,Windows.UI.Notifications,ContentType=WindowsRuntime]|Out-Null;" +
    "$x=[Windows.UI.Notifications.ToastNotificationManager]::GetTemplateContent([Windows.UI.Notifications.ToastTemplateType]::ToastText02);" +
    "$t=$x.GetElementsByTagName('text');$t.Item(0).InnerText='" + q(baslik) + "';$t.Item(1).InnerText='" + q(metin) + "';" +
    "$a=$x.CreateElement('audio');$a.SetAttribute('silent','true');[void]$x.DocumentElement.AppendChild($a);" +
    "$n=[Windows.UI.Notifications.ToastNotification]::new($x);$n.Tag='" + q(id).slice(0, 16) + "';$n.Group='tkc';" +
    "$n.SuppressPopup=$" + !acilir + ";$n.ExpirationTime=[DateTimeOffset]::Now.AddHours(1);" +
    "[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe').Show($n)";
}

function bildir(baslik, metin, id, acilir) {
  if (process.env.TEKNESYUM_BEKLE_SESSIZ || settings().bekleBildir === false) return false;
  const kos = (cmd, args) => spawnSync(cmd, args, { stdio: 'ignore', windowsHide: true, timeout: 15000 }).status === 0;
  if (process.platform === 'win32') return kos('powershell', ['-NoProfile', '-Command', toast(baslik, metin, id, acilir)]);
  if (!acilir) return false;
  if (process.platform === 'darwin') return kos('osascript', ['-e', 'display notification "' + metin.replace(/"/g, "'") + '" with title "' + baslik.replace(/"/g, "'") + '"']);
  return kos('notify-send', ['-u', 'low', baslik, metin]);
}

function tur(sid, id) {
  const is = acik(sid).find((x) => x.id === id);
  if (!is) return '';
  const metin = satir(is);
  bildir('Teknesyum Core · ' + soz().baslik, metin, is.id, false);
  return metin;
}

function son(is) {
  const s = sonuc(is);
  if (!s || is.rapor || Date.now() - is.at < ILK) return '';
  const metin = satir(is);
  bildir('Teknesyum Core · ' + soz()[s], metin, is.id, true);
  return soz()[s] + ' · ' + metin;
}

function izle(sid, id) {
  const is = (read(dosya(sid)) || []).find((x) => x.id === id);
  if (!is) return;
  const her = Math.max(1000, ara());
  let sira = is.at + Math.min(ILK, her);
  const adim = () => {
    if (bitti(is)) return void son(is);
    if (!is.rapor && Date.now() >= sira) {
      tur(sid, id);
      sira = Date.now() + her;
    }
    setTimeout(adim, Math.min(YOKLA, her));
  };
  adim();
}

if (require.main === module && process.argv[2] === 'izle') izle(process.argv[3], process.argv[4]);

module.exports = { kaydet, acik, durum, satir, tur, son, sonuc, toast, bildir, bitti, cikti, sonSatir, dosya };
