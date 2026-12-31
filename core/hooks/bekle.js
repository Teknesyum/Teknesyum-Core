#!/usr/bin/env node
const fs = require('fs');
const os = require('os');
const path = require('path');
const { stateFile, read, write, lang, safe } = require('./lib.js');

const EN_COK = 12 * 3600000;
const SOZ = {
  tr: { dk: 'dk', son: 'son' },
  en: { dk: 'min', son: 'last' },
};

function soz() {
  return SOZ[lang()] || SOZ.en;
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

function bitti(is) {
  return Date.now() - is.at > EN_COK || kuyruk(is.transcript, 512 * 1024).includes('<task-id>' + is.id + '</task-id>');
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
    at: Date.now(),
  };
  const f = dosya(j.session_id);
  const list = (read(f) || []).filter((x) => x.id !== id);
  list.push(is);
  write(f, list);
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

module.exports = { kaydet, acik, durum, satir, bitti, cikti, sonSatir, dosya };
