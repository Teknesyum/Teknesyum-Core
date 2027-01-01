#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const { read, write, safe, lang } = require('../hooks/lib.js');
const METIN = require('../strings-is.json');
const bus = require('../hooks/bus.js');
const limit = require('../hooks/limit.js');
const gorevler = require('../hooks/gorev.js');

const WIN = process.platform === 'win32';
const AJANLAR = ['claude', 'codex', 'antigravity'];
const ALANLAR = ['Kök', 'Plan', 'Taban', 'Yazılacak', 'Kabul', 'Boy', 'Rapor'];
const BOYLAR = ['küçük', 'orta', 'büyük'];
const DURUM = /^\s*Durum:\s*(BİTTİ|TAKILDI)\s*$/m;
const KARAR = /^\s*Karar:\s*(ONAY|REVİZYON)\s*$/m;
const BEKLE = 11 * 3600000;
const KENDI = /^\.claude\/(bus\/|jobs[^/]*\.md$|acik\.md$|handoff\.md$)/i;

const slash = (p) => String(p).replace(/\\/g, '/');
const key = (p) => (WIN ? slash(p).toLowerCase() : slash(p));
const text = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return null; } };
const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex').slice(0, 12);
const sonuc = (file, s) => (/^onay-/i.test(path.basename(file)) ? KARAR : DURUM).exec(s);
const say = (k, map = {}) => (METIN[k][lang()] || METIN[k].en).replace(/%([A-Z])/g, (m, h) => (h in map ? String(map[h]) : m));

class Ret extends Error {}
const ret = (k, map) => { throw new Ret(say(k, map)); };

function ozet(file) {
  const s = text(file);
  return s === null ? '' : sha(s.replace(/\r/g, ''));
}

function git(cwd, args, input) {
  const r = spawnSync('git', ['-c', 'core.quotepath=off', ...args], { cwd, input, encoding: 'utf8', windowsHide: true, maxBuffer: 256 * 1024 * 1024 });
  return { ok: r.status === 0, code: r.status, out: r.stdout || '' };
}

const need = (r) => (r.ok ? r.out : ret('git'));

function tepe(kok) {
  const r = git(kok, ['rev-parse', '--show-toplevel']);
  return r.ok ? path.resolve(r.out.trim()) : '';
}

function kirli(top) {
  const rows = need(git(top, ['status', '--porcelain=v1', '-z', '-uall', '--no-renames'])).split('\0');
  return rows.filter(Boolean).map((l) => l.slice(3));
}

function ozler(top, files) {
  const out = {};
  const var_ = [];
  for (const f of files) {
    let st = null;
    try { st = fs.lstatSync(path.join(top, f)); } catch {}
    if (st && st.isFile()) var_.push(f);
    else out[f] = st ? 'klasör' : 'yok';
  }
  if (var_.length) {
    const ids = need(git(top, ['hash-object', '--stdin-paths'], var_.join('\n') + '\n')).trim().split(/\r?\n/);
    var_.forEach((f, i) => { out[f] = ids[i]; });
  }
  return out;
}

function agac(top, rev) {
  const out = new Map();
  for (const row of need(git(top, ['ls-tree', '-r', '-z', rev])).split('\0')) {
    const m = /^\S+ \S+ (\S+)\t([\s\S]+)$/.exec(row);
    if (m) out.set(m[2], m[1]);
  }
  return out;
}

const head = (top) => need(git(top, ['rev-parse', 'HEAD'])).trim();

function foto(top) {
  return { bas: head(top), oz: ozler(top, kirli(top)) };
}

const commitlenen = (top, once) => need(git(top, ['diff', '--name-only', '--no-renames', '-z', once.bas, 'HEAD'])).split('\0').filter(Boolean);

function degisen(top, once) {
  const simdi = kirli(top);
  const hepsi = [...new Set([...simdi, ...commitlenen(top, once), ...Object.keys(once.oz)])];
  const eski = agac(top, once.bas);
  const yeni = ozler(top, hepsi);
  return hepsi.filter((f) => (once.oz[f] || eski.get(f) || 'yok') !== yeni[f]).sort();
}

function oku(file) {
  const abs = path.resolve(file);
  const ad = gorevler.coz(path.basename(abs));
  if (!ad) ret('ad', { F: abs });
  const s = text(abs);
  if (s === null) ret('dosyaYok', { F: abs });
  const a = {};
  for (const line of s.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const m = /^\s*([^:]+?)\s*:\s*(.*?)\s*$/.exec(line);
    if (m && ALANLAR.includes(m[1]) && a[m[1]] === undefined) a[m[1]] = m[2];
    if (ALANLAR.every((k) => a[k] !== undefined)) break;
  }
  const eksik = ALANLAR.filter((k) => !a[k] || /^<.*>$/.test(a[k]));
  if (eksik.length) ret('eksik', { L: eksik.join(', ') });
  return { file: abs, tur: ad.tur, ajan: ad.ajan, klasor: path.dirname(abs), metin: s, a };
}

function icinde(p, kok) {
  const r = path.relative(kok, p);
  return !!r && !r.startsWith('..') && !path.isAbsolute(r);
}

function alan(g, top) {
  return g.a['Yazılacak'].split(',').map((x) => x.trim().replace(/^`|`$/g, '')).filter(Boolean).map((x) => {
    const p = path.resolve(g.a['Kök'], x);
    if (/[*?]/.test(x) || !icinde(p, g.a['Kök'])) ret('alan', { F: x });
    return slash(path.relative(top, p));
  });
}

const kapsar = (liste, f) => liste.some((x) => key(f) === key(x) || key(f).startsWith(key(x) + '/'));
const cakisir = (a, b) => a.find((x) => kapsar(b, x) || b.some((y) => kapsar([x], y)));

function dir(kok) {
  return path.join(bus.busDir(kok), 'isler');
}

const kayit = (kok, file) => path.join(dir(kok), safe(sha(key(path.resolve(file)))) + '.json');

function aciklar(kok) {
  let list = [];
  try { list = fs.readdirSync(dir(kok)).filter((f) => f.endsWith('.json')); } catch {}
  return list.map((f) => read(path.join(dir(kok), f))).filter((r) => r && r.gorev);
}

function plan(g) {
  const simdi = ozet(path.join(g.klasor, 'plan.md'));
  if (g.a.Plan === 'yok') return simdi ? ret('planVar', { S: simdi }) : '';
  if (!simdi) ret('planYok', { F: path.join(g.klasor, 'plan.md') });
  if (simdi !== g.a.Plan) ret('planEski', { E: g.a.Plan, S: simdi });
  return simdi;
}

function onaylar(klasor) {
  const simdi = ozet(path.join(klasor, 'plan.md'));
  let list = [];
  try { list = fs.readdirSync(klasor).filter((f) => /^onay-.+\.md$/i.test(f)); } catch {}
  return list.map((f) => {
    const s = text(path.join(klasor, f)) || '';
    const karar = (KARAR.exec(s) || [])[1] || '?';
    const oz = (/^\s*Plan:\s*`?([0-9a-f]{12})/m.exec(s) || [])[1] || '?';
    return { f, karar, gecerli: karar === 'ONAY' && oz === simdi, eski: oz !== simdi };
  });
}

function istem(g) {
  const is = g.tur ? gorevler.satir(g.metin, 'İş') : '';
  return (is ? 'İş: ' + is + '\n' : '') + say('istem', { K: path.resolve(g.a['Kök']), G: g.file });
}

const bitti = (kok, file) => path.join(dir(kok), 'bitti', path.basename(kayit(kok, file)));

function bagli(g) {
  const kok = g.a['Kök'];
  const haric = new Set([g.file, g.a.Rapor, ...g.a['Yazılacak'].split(',').map((x) => path.resolve(kok, x.trim().replace(/^`|`$/g, '')))].map((p) => key(path.resolve(p))));
  const bul = new Set([path.join(g.klasor, 'plan.md')]);
  for (const m of g.metin.matchAll(/`([^`\n]+\.md)`|([^\s`"'()<>[\]]+\.md)/gi)) {
    const p = m[1] || m[2];
    for (const f of [path.resolve(kok, p), path.resolve(g.klasor, p)]) if (!haric.has(key(f))) bul.add(f);
  }
  return sha([...bul].sort().map((f) => key(f) + ' ' + ozet(f)).join('\n'));
}

const raporNo = (file) => sha(text(file) + fs.statSync(file).mtimeMs);

function tamam(file) {
  try {
    const g = oku(file);
    const kok = g.a['Kök'];
    const acik = read(kayit(kok, g.file));
    const r = acik || read(bitti(kok, g.file));
    if (!r || r.metin !== sha(g.metin) || r.bagli !== bagli(g)) return '';
    if (acik ? !hazir(r) || r.reddedilen === raporNo(r.rapor) : ozet(r.rapor) !== r.raporOz) return '';
    const d = (sonuc(r.rapor, text(r.rapor) || '') || [])[1];
    return d && d !== 'TAKILDI' ? say('tamam', { D: d, F: r.rapor }) : '';
  } catch { return ''; }
}

function taze(readLimit) {
  if (limit.old(readLimit('claude'))) ret('limitEski');
}

function damga(g) {
  const n = new Date();
  const iki = (x) => String(x).padStart(2, '0');
  const satir = 'Limit: ' + say('okundu', { T: [n.getFullYear(), iki(n.getMonth() + 1), iki(n.getDate())].join('-') + ' ' + iki(n.getHours()) + ':' + iki(n.getMinutes()) });
  g.metin = /^Limit:.*$/m.test(g.metin) ? g.metin.replace(/^Limit:[^\r\n]*/m, satir) : g.metin.replace(/^(\s*Boy\s*:[^\r\n]*)(\r?\n)/m, '$1$2' + satir + '$2');
  fs.writeFileSync(g.file, g.metin, 'utf8');
}

function gorev(file, opt) {
  const g = oku(file);
  const kok = g.a['Kök'];
  if (!path.isAbsolute(kok) || !fs.existsSync(kok)) ret('kok', { F: kok });
  if (!icinde(g.file, kok)) ret('kok', { F: kok });
  const top = tepe(kok);
  if (!top) ret('git');
  if (!BOYLAR.includes(g.a.Boy)) ret('boy', { F: g.a.Boy });
  if (!git(top, ['cat-file', '-e', g.a.Taban + '^{commit}']).ok) ret('taban', { F: g.a.Taban });
  const rapor = path.resolve(g.a.Rapor);
  if (!path.isAbsolute(g.a.Rapor) || !icinde(rapor, kok) || !fs.existsSync(path.dirname(rapor))) ret('rapor', { F: g.a.Rapor });
  const yaz = alan(g, top);
  const rel = (p) => slash(path.relative(top, p));
  for (const f of [...yaz, rel(rapor), rel(g.file)]) if (git(top, ['check-ignore', '-q', '--', f]).code === 0) ret('gizli', { F: f });
  const p = plan(g);
  const onayIsi = yaz.every((f) => /^onay-.+\.md$/i.test(path.basename(f)) && key(path.dirname(path.join(top, f))) === key(g.klasor));
  if (p && !onayIsi && !opt.sahip) {
    const kotu = onaylar(g.klasor).filter((o) => !o.gecerli);
    if (kotu.length) ret('onay', { L: kotu.map((o) => o.f + (o.karar === 'ONAY' ? ' (' + say('onayEski') + ')' : '')).join(', ') });
  }
  const benim = [...yaz, rel(rapor)];
  for (const o of aciklar(kok)) {
    if (key(o.gorev) === key(g.file)) continue;
    const c = cakisir(benim, o.yaz);
    if (c) ret('cakisma', { F: c, G: o.gorev });
  }
  const kf = kayit(kok, g.file);
  const eski = read(kf);
  if (eski && eski.ret >= 2) ret('ikinciRet');
  if (!eski) {
    const kir = kirli(top).filter((f) => kapsar(yaz, f));
    if (kir.length) ret('kirli', { L: kir.join(', ') });
  }
  taze(opt.readLimit);
  const once = opt.readLimit(g.ajan);
  if (g.a.Boy === 'büyük' && !opt.gerekce) {
    const sira = limit.ranking((a) => (a === g.ajan ? once : opt.readLimit(a)));
    const son = sira[sira.length - 1];
    if (son && son.agent === g.ajan && sira[0].weekly - son.weekly >= limit.NEAR) ret('agirIs', { A: g.ajan, L: limit.order(sira), B: sira[0].agent });
  }
  if (once) damga(g);
  const foto_ = eski ? eski.foto : foto(top);
  bus.seal(kok);
  if (!eski) limit.clearStart(g.file);
  const at = Date.now();
  write(kf, { gorev: g.file, ajan: g.ajan, boy: g.a.Boy, model: opt.model || '', effort: opt.effort || '', yaz: benim, rapor, foto: foto_, ret: eski ? eski.ret : 0, sure: eski ? eski.sure : 0, metin: sha(g.metin), bagli: bagli(g), gerekce: opt.gerekce || '', raporOz: ozet(rapor), at: eski ? eski.at : at, limit: once, limitAt: at });
  try { fs.unlinkSync(bitti(kok, g.file)); } catch {}
  const kalan = limit.line(g.ajan, once, g.a.Boy);
  return istem(g) + (kalan ? '\n\n' + kalan : '') + '\n\n' + say('sonra', { S: slash(__filename) });
}

function alanDisi(kok, top, r) {
  const dokunan = new Map();
  for (const x of bus.readTouches(kok)) if (x.ts >= r.at) dokunan.set(key(x.file), String(x.host));
  const oteki = aciklar(kok).filter((o) => key(o.gorev) !== key(r.gorev)).flatMap((o) => o.yaz);
  const simdi = new Set(kirli(top));
  const commitli = new Set(commitlenen(top, r.foto));
  const iyi = [];
  const kotu = [];
  for (const f of degisen(top, r.foto)) {
    if (KENDI.test(f) || (/^(.*\/)?docs\/isler\/[^/]+\/[^/]+$/i.test(f) && !/\/(onay|rapor)-[^/]*$/i.test(f))) continue;
    if (kapsar(r.yaz, f)) { iyi.push(f); continue; }
    if (kapsar(oteki, f) || (!simdi.has(f) && commitli.has(f))) continue;
    const kim = dokunan.get(key(f));
    if (kim && kim !== r.ajan) continue;
    kotu.push(f);
  }
  return { iyi, kotu };
}

function kabul(file, opt) {
  const g = oku(file);
  const kok = g.a['Kök'];
  const top = tepe(kok);
  if (!top) ret('git');
  const kf = kayit(kok, g.file);
  const r = read(kf);
  if (!r) ret('kayitYok');
  if (sha(g.metin) !== r.metin) ret('gorevDegisti');
  plan(g);
  const rap = text(r.rapor);
  if (rap === null || ozet(r.rapor) === r.raporOz) ret('raporYok', { F: r.rapor });
  const d = sonuc(r.rapor, rap);
  if (!d) ret('raporDurum', { F: r.rapor });
  if (d[1] === 'TAKILDI') ret('takildi', { F: r.rapor });
  const no = raporNo(r.rapor);
  const ayni = r.reddedilen === no;
  const tur = ayni ? 0 : limit.worked(g.file, r.at, r.rapor);
  const sure = tur === null || r.sure === null ? null : (r.sure || 0) + tur;
  const dus = (k, map) => {
    limit.clearStart(g.file);
    write(kf, { ...r, ret: r.ret + (ayni ? 0 : 1), sure, reddedilen: no });
    ret(k, map);
  };
  const once = alanDisi(kok, top, r);
  if (once.kotu.length) dus('disari', { L: once.kotu.join('\n  ') });
  const c = spawnSync(g.a.Kabul, { cwd: kok, shell: true, encoding: 'utf8', windowsHide: true, timeout: opt.sure || 600000, maxBuffer: 64 * 1024 * 1024 });
  const cikti = ((c.stdout || '') + (c.stderr || '')).trim().split(/\r?\n/).slice(-15).join('\n');
  if (c.status !== 0) dus('komut', { C: c.status === null ? 'timeout' : c.status, O: cikti });
  const sonra = alanDisi(kok, top, r);
  if (sonra.kotu.length) dus('disari', { L: sonra.kotu.join('\n  ') });
  fs.unlinkSync(kf);
  write(bitti(kok, g.file), { metin: r.metin, bagli: r.bagli, rapor: r.rapor, raporOz: ozet(r.rapor) });
  const files = [...new Set([...sonra.iyi, slash(path.relative(top, g.file))])];
  const oz = ozler(top, files);
  for (const o of aciklar(kok)) write(kayit(kok, o.gorev), { ...o, foto: { ...o.foto, oz: { ...o.foto.oz, ...oz } } });
  limit.clearStart(g.file);
  limit.saveSample({ ...r, at: r.limitAt ?? r.at }, kok, opt.readLimit, sure, !opt.dirty);
  return say('gecti', { O: cikti, C: 'git add -- ' + files.map((f) => '"' + f + '"').join(' ') });
}

function birak(file) {
  const abs = path.resolve(file);
  try { fs.unlinkSync(kayit(path.dirname(abs), abs)); } catch { ret('kayitYok'); }
  limit.clearStart(abs);
  return say('birakildi', { F: abs });
}

const slugla = (ad) => String(ad || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function sonTur(klasor) {
  const rows = fs.readdirSync(klasor).map((f) => ({ f, g: gorevler.coz(f) })).filter((x) => x.g);
  const tur = rows.reduce((m, x) => Math.max(m, x.g.tur || 1), 0);
  const raporlu = rows.some((x) => (x.g.tur || 1) === tur && fs.existsSync(path.join(klasor, x.f.replace(/^(gorev-)?/, 'rapor-'))));
  return tur ? tur + (raporlu ? 1 : 0) : 1;
}

function yeni(ad, ajanlar, cwd, opt) {
  const kok = bus.root(cwd);
  const slug = slugla(ad);
  const is = String(opt.is || '').replace(/[,\s]+/g, ' ').trim();
  if (!slug) ret('kullanim');
  const kotu = ajanlar.find((a) => !AJANLAR.includes(a));
  if (kotu) ret('ajan', { F: kotu, L: AJANLAR.join(', ') });
  if (ajanlar.length && !slugla(is)) ret('isYok');
  if (opt.tur && !/^[1-9]\d?$/.test(opt.tur)) ret('kullanim');
  const okunan = new Map();
  const readLimit = (a) => { if (!okunan.has(a)) okunan.set(a, opt.readLimit(a)); return okunan.get(a); };
  if (ajanlar.length) taze(readLimit);
  const isler = path.join(kok, 'docs', 'isler');
  let var_ = [];
  try { var_ = fs.readdirSync(isler).filter((d) => d === slug || d.replace(/^\d{4}-\d{2}-\d{2}-/, '') === slug).sort(); } catch {}
  const n = new Date();
  const gun = [n.getFullYear(), String(n.getMonth() + 1).padStart(2, '0'), String(n.getDate()).padStart(2, '0')].join('-');
  const klasor = path.join(isler, var_.pop() || gun + '-' + slug);
  fs.mkdirSync(klasor, { recursive: true });
  const out = [klasor];
  const tur = Number(opt.tur) || sonTur(klasor);
  const govde = (a) => 'tur' + tur + '-' + slugla(is) + '-' + a + '.md';
  const dolu = ajanlar.map((a) => path.join(klasor, govde(a))).find((f) => fs.existsSync(f));
  if (dolu) ret('gorevVar', { F: dolu });
  const { proje, birlestir } = require('../hooks/mod.js');
  const baslik = birlestir(proje(kok), String(ad).replace(/[,\s]+/g, ' ').trim());
  const taban = git(kok, ['rev-parse', '--short', 'HEAD']);
  for (const a of ajanlar) {
    const f = path.join(klasor, govde(a));
    fs.writeFileSync(f, say('sablon', {
      I: say('isSatiri', { A: baslik, N: tur, I: is }), K: kok, P: ozet(path.join(klasor, 'plan.md')) || 'yok', T: taban.ok ? taban.out.trim() : '<commit>',
      R: path.join(klasor, 'rapor-' + govde(a)), S: slash(__filename), D: path.join(klasor, 'plan.md'),
    }), { encoding: 'utf8', flag: 'wx' });
    out.push(f);
  }
  if (ajanlar.length) {
    out.push('', limit.board(readLimit));
    const mesgul = aciklar(kok).map((r) => r.ajan);
    const pay = limit.share(limit.ranking(readLimit), ajanlar, mesgul);
    if (pay) out.push('', pay);
  }
  return out.join('\n');
}

function hazir(r) {
  const s = text(r.rapor);
  return s !== null && ozet(r.rapor) !== r.raporOz && !!sonuc(r.rapor, s);
}

function bekle(cwd, opt = {}) {
  const kok = bus.root(cwd);
  const son = Date.now() + (opt.sure || BEKLE);
  const gorulen = new Set();
  for (;;) {
    const list = aciklar(kok);
    if (!list.length) return say('bos');
    for (const r of list) {
      if (!hazir(r) || gorulen.has(r.rapor)) continue;
      gorulen.add(r.rapor);
      if (opt.yaz) opt.yaz(say('geldi', { A: r.ajan, F: path.basename(r.rapor) }));
    }
    if (list.every(hazir)) return biten(cwd);
    if (Date.now() >= son) return durum(cwd);
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, opt.ara || 5000);
  }
}

function biten(cwd) {
  const list = aciklar(bus.root(cwd)).filter(hazir);
  return list.length ? say('biten', { L: list.map((r) => r.ajan + ' ' + slash(r.rapor)).join(', ') }) : '';
}

function durum(cwd) {
  const list = aciklar(bus.root(cwd));
  if (!list.length) return say('bos');
  return list.map((r) => {
    const s = text(r.rapor);
    const d = s !== null && ozet(r.rapor) !== r.raporOz ? (sonuc(r.rapor, s) || [])[1] || '?' : say('bekliyor');
    const p = (/^\s*Plan:\s*(\S+)/m.exec(text(r.gorev) || '') || [])[1];
    const eski = p && p !== 'yok' && p !== ozet(path.join(path.dirname(r.gorev), 'plan.md'));
    return r.ajan + ' · ' + d + (eski ? ' · ' + say('onayEski') : '') + ' · ' + r.gorev;
  }).join('\n');
}

function run(argv, cwd, readLimit = limit.readBestEffort) {
  const bayrak = argv.filter((a) => a.startsWith('--'));
  const [cmd, a, ...rest] = argv.filter((x) => !x.startsWith('--'));
  const model = (bayrak.find((x) => x.startsWith('--model=')) || '').slice(8);
  const effort = (bayrak.find((x) => x.startsWith('--caba=')) || '').slice(7);
  if (cmd === 'durum') return durum(cwd);
  if (cmd === 'bekle') return bekle(cwd, { yaz: (s) => process.stdout.write(s + '\n') });
  const deger = (ad) => (bayrak.find((x) => x.startsWith('--' + ad + '=')) || '').slice(ad.length + 3).trim();
  if (!a) ret('kullanim');
  if (cmd === 'yeni') return yeni(a, rest, cwd, { readLimit, is: deger('is'), tur: deger('tur') });
  const f = path.resolve(cwd, a);
  if (cmd === 'ozet') return ozet(f) || ret('dosyaYok', { F: f });
  if (cmd === 'gorev') return gorev(f, { sahip: bayrak.includes('--sahip-onayi'), model, effort, readLimit, gerekce: deger('gerekce') });
  if (cmd === 'kabul') return kabul(f, { readLimit, dirty: bayrak.includes('--kirli') });
  if (cmd === 'birak') return birak(f);
  return ret('kullanim');
}

if (require.main === module) {
  try {
    process.stdout.write(run(process.argv.slice(2), process.cwd()) + '\n');
  } catch (e) {
    if (!(e instanceof Ret)) throw e;
    process.stderr.write(e.message + '\n');
    process.exitCode = 1;
  }
}

module.exports = { run, tamam, biten, bekle, ozet, onaylar, Ret };
