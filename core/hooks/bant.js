#!/usr/bin/env node
const { main, drain, say, banner, stateFile, read, write } = require('./lib.js');
const kitap = require('./kitap.js');

const BASLIK = [
  [/^[ \t]*#{1,6}[ \t]*(Ön Özet|Earlier)[ \t]*$/gim, 'banner.onozet'],
  [/^[ \t]*#{1,6}[ \t]*(Özet|Summary)[ \t]*$/gim, 'banner.ozet'],
];

function serit(text) {
  let out = String(text || '');
  for (const [re, key] of BASLIK) out = out.replace(re, () => '`' + banner(key).replace(/`/g, "'") + '`');
  return out;
}

const KAPANIS = /^[ \t]*#{1,6}[ \t]*(Özet|Summary|Senden istediklerim|What I need from you)[ \t]*$/im;

function kapanis(j, raw) {
  const f = stateFile('kapanis-' + (j.session_id || 'x'));
  const id = j.message_id || '';
  const s = read(f) || {};
  const hit = (id && s.mesaj === id && s.var) || KAPANIS.test(raw);
  if (!j.final) {
    if (hit && !s.var) write(f, { mesaj: id, var: true });
    return false;
  }
  if (s.var) write(f, {});
  return hit;
}

function cubukSatiri(j) {
  if (require('./lib.js').settings().bar === false) return '';
  const s = require('../scripts/statusline.js').bant(j.cwd || process.cwd(), j.session_id);
  return s ? s.split('\n').map((x) => '`' + x.replace(/`/g, "'") + '`').join('  \n') : '';
}

function build(j) {
  if (!j || j.hook_event_name !== 'MessageDisplay') return '';
  const top = j.index === 0;
  const raw = String(j.delta || '');
  const cizik = serit(raw);
  if (!top && !j.final) return cizik === raw ? '' : JSON.stringify({ hookSpecificOutput: { hookEventName: 'MessageDisplay', displayContent: cizik } });
  let raf = '';
  let bar = '';
  const son = kapanis(j, raw);
  if (j.final) {
    try { bar = cubukSatiri(j); } catch {}
    try { say(j.session_id, kitap.line(j)); } catch {}
    try {
      const r = require('./defter.js').shelf(j.cwd || process.cwd());
      if (son && r.n && !/later\.md\)/.test(raw)) raf = '[later.md](' + r.rel + ') · ' + r.n;
    } catch {}
  }
  const lines = drain(j.session_id);
  if (!lines.length && !raf && !bar) return cizik === raw ? '' : JSON.stringify({ hookSpecificOutput: { hookEventName: 'MessageDisplay', displayContent: cizik } });
  const block = lines
    .map((l) => (l && typeof l === 'object' && l.block ? String(l.block) : '`' + String(l).replace(/`/g, "'") + '`'))
    .join('\n\n');
  const delta = cizik;
  const ust = !lines.length ? delta : !delta.trim() ? block : top ? block + '\n\n' + delta : delta.replace(/\s+$/, '') + '\n\n' + block;
  const alt = [raf, bar].filter(Boolean).join(' · ');
  const body = alt ? ust.replace(/\s+$/, '') + '\n\n' + alt : ust;
  return JSON.stringify({ hookSpecificOutput: { hookEventName: 'MessageDisplay', displayContent: body } });
}

if (require.main === module) main(build);

module.exports = { build, serit, cubukSatiri };
