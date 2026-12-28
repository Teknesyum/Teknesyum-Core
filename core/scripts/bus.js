#!/usr/bin/env node

const bus = require('../hooks/bus.js');

const argv = process.argv.slice(2);

function flag(name, fallback) {
  const hit = argv.find((a) => a === '--' + name || a.startsWith('--' + name + '='));
  if (!hit) return fallback;
  if (hit.includes('=')) return hit.slice(hit.indexOf('=') + 1);
  const i = argv.indexOf(hit);
  return argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : fallback;
}

const pos = [];
for (let i = 0; i < argv.length; i += 1) {
  const a = argv[i];
  if (a.startsWith('--')) {
    if (!a.includes('=') && argv[i + 1] && !argv[i + 1].startsWith('--')) i += 1;
    continue;
  }
  pos.push(a);
}

const cmd = pos[0];
const file = pos[1];
const cwd = flag('cwd', process.cwd());
const host = flag('host', 'codex');
const session = flag('session', 'codex');

if (cmd === 'limit') {
  const limit = require('../hooks/limit.js');
  const result = limit.command(pos.slice(1), flag('boy', argv.includes('--boy') ? '' : undefined), undefined, {
    short: flag('5h-reset', argv.includes('--5h-reset') ? '' : undefined),
    weekly: flag('weekly-reset', argv.includes('--weekly-reset') ? '' : undefined),
  });
  if (result.error) {
    process.stderr.write(result.error + '\n');
    process.exitCode = 1;
  } else {
    process.stdout.write(result.text + '\n');
  }
} else if (cmd === 'ping') {
  bus.ping(cwd, host, session);
} else if (cmd === 'leave') {
  bus.leave(cwd, host, session);
} else if (cmd === 'touch') {
  if (!file) {
    process.stderr.write('usage: bus.js touch <file> [--cwd dir] [--host name] [--session id]\n');
    process.exit(1);
  }
  bus.touch(cwd, host, session, file);
} else if (cmd === 'check') {
  const out = [];
  if (file) {
    const msg = bus.checkFile(cwd, host, session, file);
    if (msg) out.push(msg);
  } else {
    const line = bus.peerLine(cwd, host, session);
    if (line) out.push(line);
    const diff = bus.checkSince(cwd, host, session);
    if (diff) out.push(diff);
  }
  if (out.length) process.stdout.write(out.join('\n') + '\n');
} else if (cmd === 'status') {
  const rapor = require('../hooks/rapor.js');
  const dk = (ts) => Math.max(0, Math.round((Date.now() - ts) / 60000)) + ' dk önce';
  const live = bus.peers(cwd, '', '');
  const last = new Map();
  for (const r of bus.readTouches(cwd)) last.set(r.file, r);
  const out = ['Etkin oturumlar:'];
  out.push(...(live.length ? live.map((p) => '  ' + p.host + ' ' + p.session + ' · ' + dk(p.ts)) : ['  yok']));
  out.push('Son dokunuşlar:');
  const rows = [...last.values()].sort((a, b) => b.ts - a.ts).slice(0, 10);
  out.push(...(rows.length ? rows.map((r) => '  ' + r.file + ' · ' + r.host + ' · ' + dk(r.ts)) : ['  yok']));
  out.push('Raporlar (.claude/bus/reports/):');
  const reps = rapor.list(cwd).slice(0, 10);
  out.push(...(reps.length ? reps.map((r) => '  ' + r.file + ' · ' + dk(r.at)) : ['  yok']));
  process.stdout.write(out.join('\n') + '\n');
} else {
  process.stderr.write('usage: bus.js <ping|touch <file>|check [file]|status|leave|limit> [--cwd dir] [--host name] [--session id]\n');
  process.exit(1);
}
