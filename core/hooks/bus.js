const fs = require('fs');
const path = require('path');
const { main, read, write, lock, stateFile, safe } = require('./lib.js');

const TTL_MS = 30 * 60 * 1000;
const MAX_TOUCHES = 200;
const EDITS = /^(Write|Edit|MultiEdit|NotebookEdit)$/;

function root(cwd) {
  const from = path.resolve(cwd || process.cwd());
  let d = from;
  for (;;) {
    if (fs.existsSync(path.join(d, '.git'))) return d;
    const up = path.dirname(d);
    if (up === d) return from;
    d = up;
  }
}

function home(cwd, file) {
  if (!file) return root(cwd);
  const dir = path.dirname(path.resolve(cwd || process.cwd(), String(file)));
  const r = root(dir);
  return r === dir && !fs.existsSync(path.join(r, '.git')) ? root(cwd) : r;
}

function busDir(cwd) {
  return path.join(root(cwd), '.claude', 'bus');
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
  const from = cwd || process.cwd();
  return path.relative(root(from), path.resolve(from, String(file || ''))).replace(/\\/g, '/');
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

function readCursor(cwd, host, session) {
  const all = read(cursorPath(host, session)) || {};
  const st = (all.roots || {})[fileKey(root(cwd))] || {};
  return { seen: Number(st.seen) || 0, files: st.files || {} };
}

function writeCursor(cwd, host, session, cur) {
  const p = cursorPath(host, session);
  const all = read(p) || {};
  write(p, { roots: { ...(all.roots || {}), [fileKey(root(cwd))]: cur } });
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
  const at = home(cwd, file);
  const rel = normFile(at, path.resolve(cwd || process.cwd(), String(file)));
  const f = touchesFile(at);
  const line = JSON.stringify({ ts, host: h, session: s, file: rel }) + '\n';
  ping(at, h, s, ts);
  for (let i = 0; i < 4; i += 1) {
    try {
      lock(f, () => {
        fs.appendFileSync(f, line, 'utf8');
        const rows = readTouches(at);
        if (rows.length > MAX_TOUCHES) trim(f, rows.slice(-MAX_TOUCHES));
      });
      return;
    } catch (e) {
      if (!/^Lock timeout/.test(String(e && e.message))) return;
    }
  }
  try { fs.appendFileSync(f, line, 'utf8'); } catch {}
}

function trim(f, rows) {
  const tmp = f + '.' + process.pid + '.tmp';
  try {
    fs.writeFileSync(tmp, rows.map((r) => JSON.stringify(r)).join('\n') + '\n', 'utf8');
    fs.renameSync(tmp, f);
  } catch {
    try { fs.unlinkSync(tmp); } catch {}
  }
}

function checkFile(cwd, host, session, file, now) {
  if (!file) return '';
  const at = home(cwd, file);
  const rows = readTouches(at);
  if (!rows.length) return '';
  const cur = readCursor(at, host, session);
  const me = { host: String(host || 'claude'), session: String(session || 'none') };
  const target = fileKey(normFile(at, path.resolve(cwd || process.cwd(), String(file))));
  const seen = Math.max(cur.seen, Number(cur.files[target]) || 0);
  let hit = null;
  for (const rec of rows) {
    if (rec.ts <= seen || sameActor(rec, me)) continue;
    if (fileKey(rec.file) === target) hit = rec;
  }
  if (!hit) return '';
  writeCursor(at, host, session, { seen: cur.seen, files: { ...cur.files, [target]: hit.ts } });
  const age = Math.max(0, Math.round(((now || Date.now()) - hit.ts) / 1000));
  return 'Eş-ajan uyarısı: ' + hit.host + ' bu dosyaya ' + age + 's önce dokundu: ' + hit.file + ' — üzerine yazmadan önce oku.';
}

function checkSince(cwd, host, session) {
  const rows = readTouches(cwd);
  if (!rows.length) return '';
  const { seen } = readCursor(cwd, host, session);
  const me = { host: String(host || 'claude'), session: String(session || 'none') };
  const hits = [];
  let maxTs = seen;
  for (const rec of rows) {
    if (rec.ts > maxTs) maxTs = rec.ts;
    if (rec.ts <= seen || sameActor(rec, me)) continue;
    hits.push(rec);
  }
  if (!hits.length) return '';
  writeCursor(cwd, host, session, { seen: maxTs, files: {} });
  const hosts = [...new Set(hits.map((r) => r.host))].join(', ');
  const files = [...new Set(hits.map((r) => r.file))];
  const shown = files.length > 5 ? files.slice(0, 5).join(', ') + ' (+' + (files.length - 5) + ')' : files.join(', ');
  return 'Eş-ajan dokunuşu: ' + hosts + ' → ' + shown;
}

function peerLine(cwd, host, session) {
  const ps = peers(cwd, host, session);
  if (!ps.length) return '';
  return 'Aktif eş-ajan: ' + [...new Set(ps.map((p) => p.host))].join(', ') + ' — ne yaptıkları: .claude/bus/reports/ · kalıcı rapor: docs/raporlar/';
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
  root,
  seal,
  peerLine,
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
