const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { main, read, write, stateFile, configRoot, safe, t, banner, say, settings, BANNER, lang } = require('./lib.js');

const FILE_MAX = 5;
const DIFF_MAX = 150;
const CTX_MAX = 60;
const RISK = /(^|\/)(migrations?\/|\.github\/|dockerfile$)|auth|secur|config|\.lock$|-lock\.json$/i;
const TEST = /\b(npm|pnpm|yarn|bun)\s+(run\s+)?test\b|\bnpx\s+(ava|jest|mocha|vitest)\b|\bpytest\b|\bgo\s+test\b|\bcargo\s+test\b|\bdotnet\s+test\b|\bnode\s+\S*test\S*\.m?js\b|\btsc\b|\bvite\s+build\b|\bcargo\s+(check|build|clippy)\b|\bscan\.js\b|\beslint\b|\bruff\b|\bdotnet\s+build\b/i;
const SEAL = /\bgit\b[^\n]*\bcommit\b/;
const EDITS = /^(Write|Edit|NotebookEdit)$/;
const SHELLS = /^(Bash|PowerShell)$/;

function file(j) {
  return stateFile('state-' + safe(String(j.session_id || 'none')));
}

function fresh(j) {
  return { session: j.session_id || '', cwd: j.cwd || process.cwd(), started: new Date().toISOString(), files: {}, diff: 0, tests: [], warned: {}, ctx: 0, transcript: j.transcript_path || '' };
}

function rel(cwd, p) {
  return path.relative(cwd, path.resolve(cwd, String(p))).replace(/\\/g, '/');
}

function numstat(cwd, names) {
  const out = {};
  if (!names.length) return out;
  const r = spawnSync('git', ['-C', cwd, 'diff', '--numstat', 'HEAD', '--'].concat(names), { encoding: 'utf8', windowsHide: true, timeout: 10000 });
  if (!r.error && r.status === 0)
    for (const line of String(r.stdout).split('\n')) {
      const m = /^(\d+|-)\t(\d+|-)\t(.+)$/.exec(line);
      if (m) out[m[3].replace(/\\/g, '/')] = { adds: Number(m[1]) || 0, dels: Number(m[2]) || 0 };
    }
  for (const n of names)
    if (!out[n]) {
      let adds = 0;
      try { adds = fs.readFileSync(path.join(cwd, n), 'utf8').replace(/\r?\n$/, '').split('\n').length; } catch {}
      out[n] = { adds, dels: 0, fresh: true };
    }
  return out;
}

function refresh(st) {
  const names = Object.keys(st.files);
  const rows = numstat(st.cwd, names);
  let total = 0;
  let edited = 0;
  for (const n of names) {
    st.files[n] = rows[n] || st.files[n] || { adds: 0, dels: 0 };
    total += st.files[n].adds + st.files[n].dels;
    if (!st.files[n].fresh) edited += st.files[n].adds + st.files[n].dels;
  }
  st.diff = total;
  st.edited = edited;
}

function planAt(cwd) {
  return fs.existsSync(path.join(cwd, 'docs', 'plan.md'));
}

function reason(st) {
  const names = Object.keys(st.files);
  const risky = names.find((n) => RISK.test(n));
  if (risky) return risky;
  if (names.length >= FILE_MAX) return names.length + ' ' + t('cue.files');
  const edited = st.edited == null ? st.diff : st.edited;
  if (edited >= DIFF_MAX) return edited + ' ' + t('cue.lines');
  return '';
}

const RULE_FILE = /(^|[\\/])(RULES|CLAUDE|AGENTS|SPEC)[^\\/]*\.md$|(^|[\\/])docs[\\/][^\\/]*(karar|decision)[^\\/]*\.md$/i;
const BAN = /(yasak|\basla\b|forbidden|prohibited|\bnever\b)/i;
const SOURCE = /https?:\/\/|kaynak|source|lisans|licen[cs]e|\byasa\b|\blaw\b|\d{4}-\d{2}-\d{2}|§/i;

function added(j) {
  const i = j.tool_input || {};
  const old = new Set(String(i.old_string || '').split(/\r?\n/));
  const text = i.content != null ? i.content : i.new_string != null ? i.new_string : (i.edits || []).map((e) => e.new_string || '').join('\n');
  return String(text || '').split(/\r?\n/).filter((l) => !old.has(l));
}

function kural(j) {
  const p = (j.tool_input && (j.tool_input.file_path || j.tool_input.notebook_path)) || '';
  if (!RULE_FILE.test(p)) return '';
  const bad = added(j).filter((l) => BAN.test(l) && !SOURCE.test(l)).map((l) => l.trim()).filter(Boolean).slice(0, 3);
  if (!bad.length) return '';
  return JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: t('kural.yasak') + '\n' + bad.join('\n') } });
}

function unutIssue() {
  const d = path.join(configRoot(), 'teknesyum');
  try { for (const n of fs.readdirSync(d)) if (/^issues-.*\.json$/.test(n)) fs.rmSync(path.join(d, n), { force: true }); } catch {}
}

function speak(st, text, line) {
  say(st.session, line);
  return JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: text } });
}

function version() {
  const p = read(path.join(__dirname, '..', '.claude-plugin', 'plugin.json'));
  return (p && p.version) || '?';
}

function onEdit(j, st) {
  const p = j.tool_input && (j.tool_input.file_path || j.tool_input.notebook_path);
  if (!p) return '';
  const n = rel(st.cwd, p);
  if (/^\.\.\//.test(n) || /^\.claude\//.test(n) || /^[A-Za-z]:/.test(n)) return '';
  st.files[n] = st.files[n] || { adds: 0, dels: 0 };
  st.editAt = new Date().toISOString();
  st.seq = (Number(st.seq) || 0) + 1;
  refresh(st);
  if (st.warned.plan || planAt(st.cwd)) return '';
  const why = reason(st);
  if (!why) return '';
  st.warned.plan = true;
  return speak(st, why + ' ' + t('cue.plan'), banner('banner.plan', { '%W': why }));
}

function tree(cwd) {
  const r = spawnSync('git', ['-C', cwd, 'status', '--porcelain', '--branch'], { encoding: 'utf8', windowsHide: true, timeout: 10000 });
  if (r.error || r.status !== 0) return '';
  const head = spawnSync('git', ['-C', cwd, 'rev-parse', 'HEAD'], { encoding: 'utf8', windowsHide: true, timeout: 10000 });
  return require('crypto').createHash('sha1').update(String(head.stdout || '') + String(r.stdout || '')).digest('hex').slice(0, 12);
}

function sum(cwd, names) {
  const h = require('crypto').createHash('sha1');
  for (const n of names.slice().sort()) {
    h.update(n + '|');
    try { h.update(fs.readFileSync(path.join(cwd, n))); } catch { h.update('-'); }
    h.update('|');
  }
  return h.digest('hex').slice(0, 12);
}

function onShell(j, st, failed) {
  const cmd = String((j.tool_input && j.tool_input.command) || '');
  if (!failed && SEAL.test(cmd)) {
    st.files = {};
    st.tests = [];
    st.diff = 0;
    st.edited = 0;
    delete st.stopSum;
    delete st.stopSeq;
    return '';
  }
  if (!TEST.test(cmd)) return '';
  const res = j.tool_response || {};
  const out = typeof res === 'string' ? res : String(res.stdout || '') + String(res.stderr || '');
  const ok = failed ? false : out.trim() ? true : null;
  st.tests.push({ cmd: cmd.slice(0, 120), ok, at: new Date().toISOString(), tree: tree(st.cwd), sum: sum(st.cwd, Object.keys(st.files || {})) });
  st.tests = st.tests.slice(-8);
  return '';
}

function onContext(st) {
  if (st.warned.ctx || Number(st.ctx) < CTX_MAX) return '';
  st.warned.ctx = true;
  if (require('./defter.js').sahip(st.cwd, st.session)) require('./handoff.js').generate(st.cwd, st);
  const n = String(Math.round(st.ctx));
  return speak(st, t('cue.context').replace('%N', n), banner('banner.context', { '%N': n }));
}

function onSeat(st) {
  const seat = read(path.join(configRoot(), 'teknesyum', 'seat.json'));
  if (!seat || !seat.at || seat.at === st.seat) return '';
  st.seat = seat.at;
  if (seat.shown) return '';
  const kb = (Number(seat.bytes || 0) / 1024).toFixed(1);
  const names = (seat.slugs || []).map((s) => (seat.private ? s.replace(/^private\//, '') : s));
  say(st.session, banner(seat.private ? 'banner.private' : 'banner.seat', { '%S': names.join(', '), '%K': kb }));
  return '';
}

function trash(cwd) {
  let cop;
  try {
    cop = require('../scripts/cop.js');
  } catch {
    return '';
  }
  const damga = stateFile('cop');
  const st = read(damga) || {};
  if (Date.now() - (st.at || 0) < 60 * 60 * 1000) return '';
  let top = '';
  try { top = settings().projectsRoot || ''; } catch {}
  const roots = top && fs.existsSync(top) ? cop.projeler(top) : [cwd];
  const done = cop.oto(roots, st.seen || {}, Date.now());
  write(damga, { at: Date.now(), seen: done.seen });
  if (!done.count) return '';
  return banner('banner.trash', { '%M': cop.mb(done.bytes), '%N': done.count });
}

function tidy(j) {
  try {
    const day = new Date().toISOString().slice(0, 10);
    const stamp = stateFile('sweep');
    if ((read(stamp) || {}).day === day) return;
    write(stamp, { day });
    const cop = require('../scripts/cop.js');
    cop.sweepState(path.dirname(stamp), j.session_id);
    cop.pruneCache(configRoot(), 2);
  } catch {}
}

function opening(j, cwd) {
  const lines = [];
  const parts = [banner('banner.start', { '%V': version() })];
  if (j.source !== 'compact' && fs.existsSync(path.join(cwd, '.claude', 'handoff.md')) && require('./defter.js').sahip(cwd, j.session_id)) {
    lines.push(t('cue.resume'));
    parts.push(t('banner.resume'));
  }
  const s = step(cwd);
  if (s) {
    lines.push(s.text);
    parts.push(s.line);
  }
  if (j.source === 'compact' && require('./lib.js').replyLang() === 'tr') lines.push(t('cue.lang'));
  if (j.source !== 'compact') {
    const g = graf(cwd);
    if (g) lines.push(g);
  }
  let book = { text: '' };
  try { book = require('./defter.js').ledger(cwd, j.session_id); } catch {}
  if (book.text) {
    lines.push(book.text);
    parts.push(banner('banner.ledger', { '%N': require('./defter.js').open(cwd).length }));
  }
  try {
    const bus = require('./bus.js');
    const host = j._host || 'claude';
    bus.ping(cwd, host, j.session_id || 'none');
    const es = bus.peerLine(cwd, host, j.session_id || 'none');
    if (es) lines.push(es);
    if (host === 'claude' && fs.existsSync(path.join(bus.busDir(cwd), 'isler'))) {
      const biten = require('../scripts/is.js').biten(cwd);
      if (biten) lines.push(biten);
    }
  } catch {}
  const eski = BANNER + t('banner.start').split('%V')[0];
  const son = t('banner.start').split('%V')[1];
  if (j.source !== 'compact' && j._host !== 'codex') say(j.session_id, parts.join(' · '), (l) => l.startsWith(eski) && l.includes(son));
  if (!lines.length) return '';
  return JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: lines.join('\n') } });
}

const KOD = /\.(cs|axaml|xaml|ts|tsx|js|jsx|py|go|rs|java|kt|cpp|c|h|gd|vue|svelte)$/i;
const DIS = /(^|\/)(tests?|__tests__|spec|node_modules|dist|build|vendor|bin|obj)\/|\.(test|spec|min)\./i;
const GRAF_MIN = 400;

function uretim(cwd) {
  const r = spawnSync('git', ['-C', cwd, 'ls-files'], { encoding: 'utf8', windowsHide: true, timeout: 5000, maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) return 0;
  return String(r.stdout).split(/\r?\n/).filter((f) => KOD.test(f) && !DIS.test(f)).length;
}

function graf(cwd, n, bin) {
  const exe = bin === undefined ? (settings().tools || {}).graphify : bin;
  if (!exe || !fs.existsSync(exe)) return '';
  const say = n === undefined ? uretim(cwd) : n;
  return say >= GRAF_MIN ? t('cue.graf').replace('%N', say).replace(/%X/g, exe) : '';
}

function step(cwd) {
  let text = '';
  try { text = fs.readFileSync(path.join(cwd, 'docs', 'plan.md'), 'utf8'); } catch { return ''; }
  const boxes = text.split(/\r?\n/).filter((l) => /^\s*[-*]\s+\[[ xX]\]/.test(l));
  if (!boxes.length) return '';
  const i = boxes.findIndex((l) => /^\s*[-*]\s+\[ \]/.test(l));
  if (i === -1) return '';
  const label = boxes[i].replace(/^\s*[-*]\s+\[ \]\s*/, '').replace(/\*\*/g, '').slice(0, 100);
  const fill = (s) => s.replace('%I', String(i + 1)).replace('%N', String(boxes.length)).replace('%T', label);
  return { text: fill(t('cue.step')), line: fill(t('banner.step')) };
}

function handle(j) {
  const ev = j.hook_event_name;
  const f = file(j);
  if (ev === 'SessionStart') {
    const st = read(f);
    if (!st || j.source === 'startup' || j.source === 'clear') write(f, fresh(j));
    const cwd = j.cwd || process.cwd();
    if (j.source !== 'compact') tidy(j);
    if (j.source !== 'compact' && !process.env.TEKNESYUM_NO_REFRESH) try { require('../scripts/kutuphane.js').refresh(cwd); } catch {}
    if (j.source !== 'compact') try {
      const g = require('./tasi.js').getir(cwd, { git: j.source === 'startup' });
      if (g.cakisan.length) say(j.session_id, BANNER + 'Durum çakıştı, öbür makinenin sürümü .onceki: ' + g.cakisan.join(', '));
    } catch {}
    return opening(j, cwd);
  }
  const st = read(f) || fresh(j);
  if (j.cwd) st.cwd = j.cwd;
  st.host = j._host || 'claude';
  if (j.transcript_path) st.transcript = j.transcript_path;
  let out = '';
  if (ev === 'PostToolUse') {
    if (EDITS.test(j.tool_name)) {
      out = onEdit(j, st) || kural(j);
      const jf = String((j.tool_input || {}).file_path || '');
      if (jf) try { require('./bus.js').touch(j.cwd || process.cwd(), j._host || 'claude', j.session_id || 'none', jf); } catch {}
      if (/[\\/]\.claude[\\/]jobs(-[0-9a-zA-Z_-]{8})?\.md$/i.test(jf)) {
        const kok = path.dirname(path.dirname(path.resolve(j.cwd || process.cwd(), jf)));
        if (/[\\/]jobs\.md$/i.test(jf)) try { require('./defter.js').jobsFile(kok, j.session_id, true); } catch {}
        try { const b = require('../scripts/statusline.js').bant(kok, j.session_id); if (b) say(st.session, (BANNER + b).split('\n')); } catch {}
        if (!st.cubukDendi) {
          st.cubukDendi = true;
          const not = t('jobs.cubuk');
          if (!out) out = JSON.stringify({ hookSpecificOutput: { hookEventName: 'PostToolUse', additionalContext: not } });
          else { try { const o = JSON.parse(out); o.hookSpecificOutput.additionalContext = [o.hookSpecificOutput.additionalContext, not].filter(Boolean).join('\n'); out = JSON.stringify(o); } catch {} }
        }
      }
    } else if (SHELLS.test(j.tool_name)) {
      out = onShell(j, st);
      if (/\bgh\s+issue\s+(close|create|reopen|delete|transfer)\b/.test(String((j.tool_input || {}).command || ''))) unutIssue();
      onSeat(st);
      try { const b = require('./bekle.js').kaydet(j); if (b) out = speak(st, t('bekle.cubuk').replace('%P', path.join(__dirname, '..', 'scripts', 'progress.js')), BANNER + (lang() === 'tr' ? 'Arka Planda · ' : 'In The Background · ') + b.ad); } catch {}
    }
    if (!out) out = onContext(st);
  } else if (ev === 'PostToolUseFailure') {
    if (SHELLS.test(j.tool_name)) onShell(j, st, true);
  } else if (ev === 'Stop') {
    refresh(st);
    try {
      require('./bus.js').ping(j.cwd || process.cwd(), j._host || 'claude', j.session_id || 'none');
      require('./rapor.js').yaz(j, st);
    } catch {}
    out = onSeat(st);
    const cop = trash(st.cwd || j.cwd || process.cwd());
    if (cop) say(j.session_id, cop);
  }
  write(f, st);
  return out;
}

if (require.main === module) main(handle, { log: 'count.js' });

module.exports = { handle, graf, uretim, GRAF_MIN, kural, reason, file, tree, sum, step, FILE_MAX, DIFF_MAX, CTX_MAX, RISK, TEST };
