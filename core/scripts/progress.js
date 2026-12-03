const fs = require('fs');
const path = require('path');
const { isler } = require('./statusline.js');

function arg(list, name) {
  const i = list.indexOf(name);
  return i >= 0 ? list[i + 1] : undefined;
}

function set(cwd, sid, etiket, n, m) {
  const j = isler(cwd, sid);
  const file = j ? j.file : path.join(cwd, '.claude', 'jobs.md');
  const lines = j ? j.text.split(/\r?\n/) : [];
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
  const box = n >= m ? '[x]' : '[ ]';
  const row = '- ' + box + ' ' + etiket + ' (' + n + '/' + m + ')';
  const i = lines.findIndex((l) => /^\s*[-*]\s+\[[ xX]\]/.test(l) && l.replace(/\s*\(\d+\s*\/\s*\d+\)/, '').replace(/^\s*[-*]\s+\[[ xX]\]\s*/, '').split(/\s+(?:—|–|--)\s+/)[0].trim() === etiket);
  if (i >= 0) {
    const tail = lines[i].replace(/^\s*[-*]\s+\[[ xX]\]\s*/, '').replace(/\s*\(\d+\s*\/\s*\d+\)/, '').slice(etiket.length);
    lines[i] = row + tail;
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
    process.stderr.write('usage: progress.js set <label> <n> <m> [--cwd dir] [--sid id]\n');
    process.exit(2);
  }
  set(arg(a, '--cwd') || process.cwd(), arg(a, '--sid') || process.env.CLAUDE_SESSION_ID, a[1], Math.min(n, m), m);
}

module.exports = { set };
