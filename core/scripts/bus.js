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

if (cmd === 'ping') {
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
    const list = bus.peers(cwd, host, session);
    if (list.length) out.push('Aktif eş-ajan: ' + [...new Set(list.map((p) => p.host))].join(', '));
    const diff = bus.checkSince(cwd, host, session);
    if (diff) out.push(diff);
  }
  if (out.length) process.stdout.write(out.join('\n') + '\n');
} else {
  process.stderr.write('usage: bus.js <ping|touch <file>|check [file]|leave> [--cwd dir] [--host name] [--session id]\n');
  process.exit(1);
}
