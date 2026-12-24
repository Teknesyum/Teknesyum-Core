const fs = require('fs');
const path = require('path');
const { isler } = require('./statusline.js');
const { jobsFile } = require('../hooks/defter.js');

const SAYAC = /\s*\(\d+\s*\/\s*\d+(?:\s*(?:dk|min))?\)\s*/g;
const KUTU = /^\s*[-*]\s+\[[ xX]\]\s*/;

function arg(list, name) {
  const i = list.indexOf(name);
  return i >= 0 ? list[i + 1] : undefined;
}

function anahtar(s) {
  return String(s).replace(KUTU, '').replace(SAYAC, ' ').split(/\s+(?:—|–|--)\s+/)[0].split(/\s+[~·]/)[0].replace(/\s+/g, ' ').trim().toLowerCase();
}

function set(cwd, sid, etiket, n, m, dk, bitti) {
  const j = isler(cwd, sid);
  const file = j ? j.file : path.join(cwd, sid ? jobsFile(cwd, sid, true) : path.join('.claude', 'jobs.md'));
  let text = j ? j.text : '';
  if (!j) try { text = fs.readFileSync(file, 'utf8'); } catch {}
  const lines = text.split(/\r?\n/);
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const box = (dk ? bitti : n >= m) ? '[x]' : '[ ]';
  const ad = etiket.replace(SAYAC, ' ').replace(/\s+/g, ' ').trim();
  const row = '- ' + box + ' ' + ad + ' (' + n + '/' + m + (dk ? ' dk' : '') + ')';
  const k = anahtar(ad);
  const i = lines.findIndex((l) => KUTU.test(l) && anahtar(l) === k);
  if (i >= 0) {
    const neden = lines[i].replace(KUTU, '').split(/\s+(?:—|–|--)\s+/).slice(1).join(' — ');
    lines[i] = row + (neden ? ' — ' + neden : '');
  } else {
    lines.push(row);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, lines.join('\n') + '\n', 'utf8');
  return file;
}

if (require.main === module) {
  const a = process.argv.slice(2);
  const n = Number(a[2]);
  const m = Number(a[3]);
  if (a[0] !== 'set' || !a[1] || !(m > 0) || !(n >= 0)) {
    process.stderr.write('usage: progress.js set <label> <n> <m> [--dk [--bitti]] [--cwd dir] [--sid id]\n');
    process.exit(2);
  }
  set(arg(a, '--cwd') || process.cwd(), arg(a, '--sid') || process.env.CLAUDE_SESSION_ID, a[1], a.includes('--dk') ? n : Math.min(n, m), m, a.includes('--dk'), a.includes('--bitti'));
}

module.exports = { set, anahtar };
