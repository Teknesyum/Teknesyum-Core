const fs = require('fs');
const path = require('path');
const { main, read, write, stateFile, safe } = require('./lib.js');

const TTL_MS = 30 * 60 * 1000;
const MAX_TOUCHES = 200;
const EDITS = /^(Write|Edit|MultiEdit|NotebookEdit)$/;

function busDir(cwd) {
  return path.join(cwd || process.cwd(), '.claude', 'bus');
}

function seal(cwd) {
  const g = path.join(busDir(cwd), '.gitignore');
  if (fs.existsSync(g)) return;
  try {
    fs.mkdirSync(busDir(cwd), { recursive: true });
    fs.writeFileSync(g, '*\n');
  } catch {}
}

function presenceDir(cwd) {
  return path.join(busDir(cwd), 'presence');
}

function touchesFile(cwd) {
  return path.join(busDir(cwd), 'touches.jsonl');
}

function normFile(cwd, file) {
  const base = cwd || process.cwd();
  return path.relative(base, path.resolve(base, String(file || ''))).replace(/\\/g, '/');
}

function fileKey(rel) {
  return process.platform === 'win32' ? rel.toLowerCase() : rel;
}

function sameActor(a, b) {
  return a && b && String(a.host) === String(b.host) && String(a.session) === String(b.session);
}

function cursorPath(host, session) {
  return stateFile('bus-' + safe(String(host || 'claude') + '-' + String(session || 'none')));
}

function readCursor(host, session) {
  const st = read(cursorPath(host, session));
  return st && typeof st.seen === 'number' ? st.seen : 0;
}

function writeCursor(host, session, ts) {
  write(cursorPath(host, session), { seen: ts });
}

function ping(cwd, host, session, now) {
  seal(cwd);
  const h = String(host || 'claude');
  const s = String(session || 'none');
  const p = path.join(presenceDir(cwd), safe(h) + '-' + safe(s) + '.json');
  write(p, { host: h, session: s, ts: now || Date.now() });
}

function leave(cwd, host, session) {
  const h = String(host || 'claude');
  const s = String(session || 'none');
  const p = path.join(presenceDir(cwd), safe(h) + '-' + safe(s) + '.json');
  try { fs.unlinkSync(p); } catch {}
}

function peers(cwd, host, session, now) {
  const dir = presenceDir(cwd);
  let files = [];
  try { files = fs.readdirSync(dir).filter((f) => f.endsWith('.json')); } catch { return []; }
  const at = now || Date.now();
  const me = { host: String(host || 'claude'), session: String(session || 'none') };
  const out = [];
  for (const f of files) {
    const rec = read(path.join(dir, f));
    if (!rec || typeof rec.ts !== 'number') continue;
    if (at - rec.ts > TTL_MS) continue;
    if (sameActor(rec, me)) continue;
    out.push(rec);
  }
  return out;
}

function readTouches(cwd) {
  let raw = '';
  try { raw = fs.readFileSync(touchesFile(cwd), 'utf8'); } catch { return []; }
  const out = [];
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      const rec = JSON.parse(line);
      if (rec && typeof rec.ts === 'number' && rec.file) out.push(rec);
    } catch {}
  }
  return out;
}

function touch(cwd, host, session, file, now) {
  if (!file) return;
  const ts = now || Date.now();
  const h = String(host || 'claude');
  const s = String(session || 'none');
  const rel = normFile(cwd, file);
  const f = touchesFile(cwd);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const rows = readTouches(cwd);
  rows.push({ ts, host: h, session: s, file: rel });
  const kept = rows.length > MAX_TOUCHES ? rows.slice(-MAX_TOUCHES) : rows;
  const tmp = f + '.' + process.pid + '.tmp';
  try {
    fs.writeFileSync(tmp, kept.map((r) => JSON.stringify(r)).join('\n') + '\n', 'utf8');
    fs.renameSync(tmp, f);
  } catch {
    try { fs.unlinkSync(tmp); } catch {}
  }
  ping(cwd, h, s, ts);
}

function checkFile(cwd, host, session, file, now) {
  if (!file) return '';
  const rows = readTouches(cwd);
  if (!rows.length) return '';
  const seen = readCursor(host, session);
  const me = { host: String(host || 'claude'), session: String(session || 'none') };
  const target = fileKey(normFile(cwd, file));
  let hit = null;
  let maxTs = seen;
  for (const rec of rows) {
    if (rec.ts > maxTs) maxTs = rec.ts;
    if (rec.ts <= seen || sameActor(rec, me)) continue;
    if (fileKey(rec.file) === target) hit = rec;
  }
  if (!hit) return '';
  writeCursor(host, session, maxTs);
  const age = Math.max(0, Math.round(((now || Date.now()) - hit.ts) / 1000));
  return 'Eş-ajan uyarısı: ' + hit.host + ' bu dosyaya ' + age + 's önce dokundu: ' + hit.file + ' — üzerine yazmadan önce oku.';
}

function checkSince(cwd, host, session) {
  const rows = readTouches(cwd);
  if (!rows.length) return '';
  const seen = readCursor(host, session);
  const me = { host: String(host || 'claude'), session: String(session || 'none') };
  const hits = [];
  let maxTs = seen;
  for (const rec of rows) {
    if (rec.ts > maxTs) maxTs = rec.ts;
    if (rec.ts <= seen || sameActor(rec, me)) continue;
    hits.push(rec);
  }
  if (!hits.length) return '';
  writeCursor(host, session, maxTs);
  const hosts = [...new Set(hits.map((r) => r.host))].join(', ');
  const files = [...new Set(hits.map((r) => r.file))];
  const shown = files.length > 5 ? files.slice(0, 5).join(', ') + ' (+' + (files.length - 5) + ')' : files.join(', ');
  return 'Eş-ajan dokunuşu: ' + hosts + ' → ' + shown;
}

function handle(j) {
  if (!j || j.hook_event_name !== 'PreToolUse') return '';
  if (!EDITS.test(j.tool_name || '')) return '';
  const p = j.tool_input && (j.tool_input.file_path || j.tool_input.notebook_path);
  if (!p) return '';
  const cwd = j.cwd || process.cwd();
  const msg = checkFile(cwd, j._host || 'claude', j.session_id || 'none', p);
  if (!msg) return '';
  return JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: msg } });
}

if (require.main === module) main(handle, { log: 'bus.js' });

module.exports = {
  TTL_MS,
  MAX_TOUCHES,
  EDITS,
  busDir,
  presenceDir,
  touchesFile,
  normFile,
  ping,
  leave,
  peers,
  touch,
  readTouches,
  checkFile,
  checkSince,
  handle,
};
