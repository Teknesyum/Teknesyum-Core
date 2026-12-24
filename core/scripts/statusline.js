const fs = require('fs');
const path = require('path');
const { read, write, stateFile, safe, slot, openLogCount, t } = require('../hooks/lib.js');

const C = { dim: '\x1b[2m', off: '\x1b[0m', cyan: '\x1b[36m', green: '\x1b[32m', yellow: '\x1b[33m', red: '\x1b[31m' };
const CTX_WARN = 60;
const CTX_LOUD = 85;
const TREE_TTL = 10 * 1000;

function paint(c, s) {
  return process.env.NO_COLOR ? s : c + s + C.off;
}

function contextPart(pct) {
  if (!isFinite(pct) || pct <= 0) return '';
  const n = Math.min(100, Math.round(pct));
  const colour = n >= CTX_LOUD ? C.red : n >= CTX_WARN ? C.yellow : C.dim;
  return paint(colour, t('line.context') + ' ' + n + '%');
}

function state(input) {
  const sid = input && input.session_id;
  if (!sid) return null;
  const f = stateFile('state-' + safe(String(sid)));
  const st = read(f);
  const pct = Number(input.context_window && input.context_window.used_percentage);
  if (st && isFinite(pct) && pct > 0 && Math.round(pct) !== Math.round(Number(st.ctx) || 0)) {
    st.ctx = pct;
    write(f, st);
  }
  return st;
}

function workPart(st, cwd) {
  const names = Object.keys((st && st.files) || {});
  if (!names.length) return [];
  let adds = 0;
  let dels = 0;
  for (const n of names) {
    adds += st.files[n].adds || 0;
    dels += st.files[n].dels || 0;
  }
  const parts = [names.length + ' ' + t('line.files') + ' ' + paint(C.green, '+' + adds) + paint(C.red, '-' + dels)];
  parts.push(fs.existsSync(path.join(cwd, 'docs', 'plan.md')) ? paint(C.green, t('line.plan')) : paint(C.dim, t('line.noPlan')));
  return parts;
}

function testPart(st, cwd) {
  const last = ((st && st.tests) || []).slice(-1)[0];
  if (!last) return [];
  const stale = !!last.tree && (String(st.editAt || '') > String(last.at || '') || last.tree !== tree(st, cwd, last));
  const word = stale ? t('line.stale') : last.ok === true ? t('line.pass') : last.ok === false ? t('line.fail') : t('line.unknown');
  const colour = stale || last.ok === null ? C.dim : last.ok ? C.green : C.red;
  return [t('line.tests') + ' ' + paint(colour, word)];
}

function tree(st, cwd, last) {
  const f = stateFile('tree-' + safe(String(st.session || cwd)));
  const c = read(f);
  const now = Date.now();
  if (c && c.cwd === cwd && c.at >= (Date.parse(last.at) || 0) && now - c.at < TREE_TTL) return c.tree;
  const fresh = require('../hooks/count.js').tree(cwd);
  write(f, { cwd, tree: fresh, at: now });
  return fresh;
}

function hookErrors() {
  try {
    return fs.readFileSync(stateFile('hook-errors').replace(/\.json$/, '.log'), 'utf8').split('\n').filter(Boolean).length;
  } catch {
    return 0;
  }
}

const ALT = /\((\d+)\s*\/\s*(\d+)(\s*(?:dk|min))?\)/;
const HUCRE = 50;
const UZUN = 5;
const BAYAT = 3 * 3600 * 1000;

function oran(text) {
  let sum = 0;
  let n = 0;
  let done = 0;
  let kalan = null;
  let asim = false;
  let dk = null;
  const key = [];
  for (const l of String(text).split(/\r?\n/)) {
    const m = /^\s*[-*]\s+\[([ xX])\]/.exec(l);
    if (!m) continue;
    n++;
    if (m[1] !== ' ') { sum += 1; done++; continue; }
    key.push(l.replace(/\((\d+)\s*\//, '(/').trim());
    const a = ALT.exec(l);
    if (!a || !(Number(a[2]) > 0)) continue;
    sum += Math.min(1, Number(a[1]) / Number(a[2]));
    if (a[3] || new RegExp('~\\s*' + a[2] + '\\s*(dk|min)\\b').test(l)) {
      kalan = (kalan || 0) + Math.max(0, Number(a[2]) - Number(a[1]));
      if (Number(a[1]) >= Number(a[2])) asim = true;
      if (!dk) dk = { n: Number(a[1]), m: Number(a[2]), etiket: l.replace(/^\s*[-*]\s+\[[ xX]\]\s*/, '').trim() };
    }
  }
  return n ? { p: sum / n, n, done, kalan, asim, dk, key: key.join('\n') } : null;
}

function yuzde(r) {
  const q = Math.round(Math.max(0, Math.min(1, r.p)) * 100);
  if (q >= 100 && r.done < r.n) return 99;
  if (q <= 0 || q >= 100 || q % 2) return q;
  let h = 2166136261;
  for (const ch of q + ':' + r.n + ':' + r.done) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return q - ((h >>> 7) & 1);
}

function cubuk(q) {
  const full = Math.floor(Math.max(0, Math.min(100, q)) / 2);
  return '▰'.repeat(full) + '▱'.repeat(HUCRE - full);
}

function durum(cwd, j) {
  return stateFile(slot('ilerleme', path.resolve(j ? j.file : cwd).toLowerCase()));
}

function isler(cwd, sid) {
  const dir = path.join(cwd, '.claude');
  const adlar = sid ? ['jobs-' + safe(String(sid)).slice(0, 8) + '.md'] : ['jobs.md'];
  if (sid && (read(stateFile(slot('jobs-owner', cwd))) || {}).sid === String(sid)) adlar.push('jobs.md');
  for (const ad of adlar) {
    try { return { file: path.join(dir, ad), text: fs.readFileSync(path.join(dir, ad), 'utf8') }; } catch {}
  }
  return null;
}

function sure(ms) {
  const m = Math.max(1, Math.round(ms / 60000));
  return m < 60 ? m + ' ' + t('line.min') : Math.floor(m / 60) + ' ' + t('line.hour') + ' ' + (m % 60) + ' ' + t('line.min');
}

function progressPart(cwd, now, sid) {
  const j = isler(cwd, sid);
  const f = durum(cwd, j);
  const r = oran(j ? j.text : '');
  if (!r) {
    try { fs.unlinkSync(f); } catch {}
    return '';
  }
  const st0 = read(f) || {};
  if (r.done === r.n) {
    if (st0.ilk && !st0.bitti) write(f, Object.assign({}, st0, { bitti: true }));
    return '';
  }
  const st = st0.bitti ? {} : st0;
  const start = st.start && st.key === r.key ? st.start : now;
  const yeni = { start, key: r.key, ilk: st.ilk || now, uzun: !!st.uzun || (r.kalan !== null && r.kalan > UZUN) };
  if (yeni.start !== st.start || yeni.key !== st.key || yeni.uzun !== !!st.uzun) write(f, yeni);
  if (r.dk) {
    const d = Math.min(99, Math.round((r.dk.n / r.dk.m) * 100));
    return cubuk(d) + ' ' + d + '%' + (r.dk.n >= r.dk.m ? ' · ' + t('line.asildi') : '') + '\n' + r.dk.etiket;
  }
  const q = yuzde(r);
  let s = cubuk(q) + ' ' + q + '% (' + r.done + '/' + r.n + ')';
  if (r.asim) s += ' · ' + t('line.asildi');
  else if (r.kalan !== null) s += ' ~' + sure(r.kalan * 60000);
  else if (r.p > 0 && now > start && now - start < BAYAT) s += ' ~' + sure(((now - start) * (1 - r.p)) / r.p);
  return s;
}

function uzun(cwd, sid, r, now) {
  if (r.kalan !== null && r.kalan > UZUN) return true;
  const j = isler(cwd, sid);
  const st0 = read(durum(cwd, j)) || {};
  const st = st0.bitti && r.done < r.n ? {} : st0;
  return !!st.uzun || (!!st.ilk && now - st.ilk >= UZUN * 60000);
}

function bant(cwd, sid, surer) {
  const j = isler(cwd, sid);
  const r = j && oran(j.text);
  if (!r) return '';
  const now = Date.now();
  if (!uzun(cwd, sid, r, now)) return '';
  if (r.done === r.n) return surer ? cubuk(99) + ' 99% (' + r.n + '/' + r.n + ') · ' + t('line.surer') : cubuk(100) + ' 100% (' + r.n + '/' + r.n + ')';
  return progressPart(cwd, now, sid);
}

function build(input) {
  const cwd = (input && input.workspace && input.workspace.current_dir) || process.cwd();
  const parts = [paint(C.cyan, 'Teknesyum') + ' ' + paint(C.dim, '▸') + ' ' + path.basename(path.resolve(cwd))];
  const st = state(input);
  const ctx = contextPart(Number(input && input.context_window && input.context_window.used_percentage) || Number(st && st.ctx));
  if (ctx) parts.push(ctx);
  const bar = progressPart(cwd, Date.now(), input && input.session_id);
  if (bar) parts.push(paint(C.cyan, bar));
  parts.push(...workPart(st, cwd));
  parts.push(...testPart(st, cwd));
  if (fs.existsSync(path.join(cwd, '.claude', 'handoff.md'))) parts.push(paint(C.yellow, t('line.handoff')));
  const raf = shelf(cwd);
  if (raf) parts.push(paint(C.yellow, t('line.shelf') + ' ' + raf));
  const logs = openLogCount();
  if (logs) parts.push(paint(C.yellow, logs + ' ' + t('line.logs')));
  const errs = hookErrors();
  if (errs) parts.push(paint(C.red, errs + ' ' + t('line.hookErrors')));
  const procs = stuck(cwd);
  if (procs) parts.push(paint(C.yellow, '⏳ ' + procs.count + ' ' + t('line.procs') + ' ' + procs.oldest + ' ' + t('line.min')));
  return parts.join(' ' + paint(C.dim, '·') + ' ');
}

function shelf(cwd) {
  try {
    return require('../hooks/defter.js').shelf(cwd).n;
  } catch {
    return 0;
  }
}

function stuck(cwd) {
  if (process.env.TEKNESYUM_PROCS_OFF) return null;
  try {
    return require('./procs.js').peek(cwd);
  } catch {
    return null;
  }
}

function main() {
  let raw = '';
  process.stdin.on('data', (d) => (raw += d));
  process.stdin.on('end', () => {
    let input = null;
    try { input = JSON.parse(raw); } catch {}
    try { process.stdout.write(build(input)); } catch { process.stdout.write(''); }
  });
  process.stdin.on('error', () => process.stdout.write(''));
}

function summary(cwd) {
  return build({ workspace: { current_dir: cwd } }).replace(/\x1b\[[0-9;]*m/g, '').trim();
}

if (require.main === module) main();
module.exports = { UZUN, build, main, summary, bant, yuzde, cubuk, oran, isler };
