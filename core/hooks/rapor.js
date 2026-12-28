const fs = require('fs');
const path = require('path');
const bus = require('./bus.js');
const { safe } = require('./lib.js');

const KEEP = 40;
const SAID = 1500;
const ASK = 400;

function dir(cwd) {
  return path.join(bus.busDir(cwd), 'reports');
}

function name(host, session) {
  return safe(String(host || 'claude')) + '-' + safe(String(session || 'none')).slice(0, 13) + '.md';
}

function clip(s, n) {
  const x = String(s || '').trim();
  return x.length > n ? x.slice(0, n) + '…' : x;
}

function asked(j) {
  try {
    return clip(require('./yasak.js').lastPrompt(j).replace(/<([\w-]+)[^>]*>[\s\S]*?<\/\1>/g, '').replace(/\s+/g, ' '), ASK);
  } catch {
    return '';
  }
}

function jobs(cwd, session) {
  try {
    const rel = require('./defter.js').jobsFile(cwd, session);
    const open = fs.readFileSync(path.join(cwd, rel), 'utf8').split(/\r?\n/).filter((l) => /^\s*[-*]\s+\[ \]/.test(l));
    return open.length ? rel.replace(/\\/g, '/') + '\n' + open.join('\n') : '';
  } catch {
    return '';
  }
}

function prune(d) {
  try {
    const all = fs.readdirSync(d).filter((f) => f.endsWith('.md')).map((f) => ({ f: path.join(d, f), at: fs.statSync(path.join(d, f)).mtimeMs }));
    for (const x of all.sort((a, b) => b.at - a.at).slice(KEEP)) fs.unlinkSync(x.f);
  } catch {}
}

function yaz(j, st) {
  const cwd = j.cwd || (st && st.cwd) || process.cwd();
  const host = j._host || 'claude';
  const session = String(j.session_id || 'none');
  const files = Object.keys((st && st.files) || {}).map((f) => bus.normFile(cwd, f));
  const tests = (st && st.tests) || [];
  if (!files.length && !tests.length) return '';
  let said = '';
  try { said = typeof j.last_assistant_message === 'string' ? j.last_assistant_message : require('./defter.js').lastText(j); } catch {}
  const body = [
    '# ' + host + ' · ' + session,
    '',
    '- son: ' + new Date().toISOString(),
    '- klasör: ' + String(cwd).replace(/\\/g, '/'),
    '',
    '## Son istek',
    asked(j) || '-',
    '',
    '## Dokunduğu dosyalar',
    files.map((f) => '- ' + f).join('\n') || '-',
    '',
    '## Testler',
    tests.map((x) => '- `' + x.cmd + '` — ' + (x.ok === true ? 'geçti' : x.ok === false ? 'düştü' : 'bilinmiyor') + ' ' + String(x.at).slice(0, 16)).join('\n') || '-',
    '',
    '## Açık işler',
    jobs(cwd, session) || '-',
    '',
    '## Son yanıt',
    clip(said, SAID) || '-',
    '',
  ].join('\n');
  const d = dir(cwd);
  const to = path.join(d, name(host, session));
  const tmp = to + '.' + process.pid + '.tmp';
  try {
    bus.seal(cwd);
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(tmp, body, 'utf8');
    fs.renameSync(tmp, to);
    prune(d);
    return to;
  } catch {
    try { fs.unlinkSync(tmp); } catch {}
    return '';
  }
}

function list(cwd) {
  const d = dir(cwd);
  try {
    return fs.readdirSync(d).filter((f) => f.endsWith('.md')).map((f) => ({ file: f, at: fs.statSync(path.join(d, f)).mtimeMs })).sort((a, b) => b.at - a.at);
  } catch {
    return [];
  }
}

module.exports = { yaz, list, dir, name, KEEP };
