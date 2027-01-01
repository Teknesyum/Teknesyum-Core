const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn, spawnSync } = require('child_process');
const { createInterface } = require('readline');
const { home, configRoot, stateFile, read, write, lang } = require('./lib.js');
const bus = require('./bus.js');
const STRINGS = require('../strings-limit.json');

const AGENTS = ['claude', 'codex', 'antigravity'];
const SIZES = { küçük: 'small', orta: 'medium', büyük: 'large' };
const WINDOWS = ['short', 'weekly'];
const DURATIONS = { 300: 'short', 10080: 'weekly' };
const DEFAULTS = {
  claude: { model: 'Opus 5.6', effort: '' },
  codex: { model: '6.2 Sol', effort: 'medium' },
  antigravity: { model: 'Neon', effort: 'medium' },
};
const MAX_AGE = 5 * 60 * 60 * 1000;
const STALE = 60 * 60 * 1000;
const TIMEOUT = 10000;
const WIN = process.platform === 'win32';
const UUID = /[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}/i;
const options = { encoding: 'utf8', windowsHide: true, maxBuffer: 1024 * 1024 };
const sampleFile = () => stateFile('limit-samples') + 'l';

const say = (key, vars = {}) => (STRINGS[key][lang()] || STRINGS[key].en)
  .replace(/%([A-Z])/g, (match, name) => vars[name] ?? match);
const percent = (value) => Number.isFinite(value) && value >= 0 && value <= 100;
const json = (s) => { try { return JSON.parse(s); } catch { return null; } };
const entries = (dir) => { try { return fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; } };
const mtime = (file) => { try { return fs.statSync(file).mtimeMs; } catch { return 0; } };
const seconds = (value) => Number.isFinite(value) && value > 0 && value < 8.64e12 ? value * 1000 : null;
const codexSessions = () => path.join(process.env.CODEX_HOME || path.join(home(), '.codex'), 'sessions');

function* files(dir, pattern) {
  for (const item of entries(dir)) {
    const file = path.join(dir, item.name);
    if (item.isDirectory()) yield* files(file, pattern);
    else if (item.isFile() && pattern.test(item.name)) yield file;
  }
}

function codexWindows(group, backup = false) {
  const windows = {};
  for (const w of [group?.primary, group?.secondary]) {
    const key = DURATIONS[backup ? w?.window_minutes : w?.windowDurationMins];
    const used = backup ? w?.used_percent : w?.usedPercent;
    if (key && percent(used)) windows[key] = {
      remaining: 100 - used,
      reset: seconds(backup ? w.resets_at : w.resetsAt),
    };
  }
  return windows;
}

function codexReading(result, at) {
  const keyed = result?.rateLimitsByLimitId;
  const group = keyed?.codex || result?.rateLimits;
  const windows = codexWindows(group);
  return Object.keys(windows).length ? {
    at, group: group.limitId || 'codex', source: 'codex', windows,
  } : null;
}

function untrusted(result) {
  const ours = (Array.isArray(result?.data) ? result.data : []).flatMap((d) => d?.hooks || [])
    .filter((h) => /^teknesyum-core-codex@/.test(h?.pluginId || ''));
  return ours.some((h) => h.enabled === false || !['trusted', 'managed'].includes(h.trustStatus));
}

function codexExecutables() {
  if (!WIN) return ['codex'];
  const root = process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'OpenAI', 'Codex', 'bin');
  const installed = root ? entries(root).filter((item) => item.isDirectory())
    .map((item) => path.join(root, item.name, 'codex.exe'))
    .map((file) => ({ file, at: mtime(file) }))
    .filter((item) => item.at)
    .sort((a, b) => b.at - a.at) : [];
  return ['codex.exe', ...installed.slice(0, 1).map((item) => item.file)];
}

function codexRequest(exe) {
  return new Promise((resolve) => {
    const child = spawn(exe, ['app-server', '--stdio'], { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] });
    const lines = createInterface({ input: child.stdout });
    let done = false;
    const finish = (result) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      lines.close();
      child.stdin.destroy();
      child.stdout.destroy();
      child.kill();
      resolve(result);
    };
    let limits;
    let hooks;
    const timer = setTimeout(() => finish({ result: limits?.result }), TIMEOUT);
    const send = (message) => child.stdin.write(JSON.stringify(message) + '\n');
    child.on('error', (error) => finish({ missing: error.code === 'ENOENT' }));
    child.on('close', () => finish({}));
    child.stdin.on('error', () => finish({}));
    lines.on('line', (line) => {
      const message = json(line);
      if (message?.id === 1) {
        if (!message.result) return finish({});
        send({ method: 'initialized' });
        send({ id: 2, method: 'account/rateLimits/read' });
        send({ id: 3, method: 'hooks/list', params: { cwds: [process.cwd()] } });
      }
      if (message?.id === 2) limits = message;
      if (message?.id === 3) hooks = message;
      if (limits && hooks) finish({ result: limits.result, untrusted: untrusted(hooks.result) });
    });
    child.on('spawn', () => send({
      id: 1, method: 'initialize', params: { clientInfo: { name: 'teknesyum', version: '1' } },
    }));
  });
}

async function liveCodex() {
  for (const exe of codexExecutables()) {
    const { missing, result, untrusted: closed } = await codexRequest(exe);
    if (missing) continue;
    const reading = codexReading(result, Date.now());
    return reading && closed ? { ...reading, untrusted: true } : reading;
  }
  return null;
}

function* reverseLines(file) {
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    let offset = fs.fstatSync(fd).size;
    const buffer = Buffer.alloc(64 * 1024);
    let pending = Buffer.alloc(0);
    while (offset > 0) {
      const length = Math.min(offset, buffer.length);
      offset -= length;
      const chunk = Buffer.concat([buffer.subarray(0, fs.readSync(fd, buffer, 0, length, offset)), pending]);
      let end = chunk.length;
      for (let i = chunk.lastIndexOf(10); i >= 0; i = i ? chunk.lastIndexOf(10, i - 1) : -1) {
        yield chunk.toString('utf8', i + 1, end);
        end = i;
      }
      pending = chunk.subarray(0, end);
    }
    if (pending.length) yield pending.toString('utf8');
  } catch {} finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

function codexBackup(dir = codexSessions()) {
  const logs = Array.from(files(dir, /^rollout-.*\.jsonl$/), (file) => ({ file, at: mtime(file) }))
    .sort((a, b) => b.at - a.at);
  let latest = null;
  for (const log of logs) {
    if (latest && log.at < latest.at) break;
    for (const line of reverseLines(log.file)) {
      if (!line.includes('"rate_limits"')) continue;
      const event = json(line);
      const group = event?.payload?.rate_limits;
      if (event?.type !== 'event_msg' || event.payload?.type !== 'token_count' ||
          !group || (group.limit_id && group.limit_id !== 'codex')) continue;
      const at = Date.parse(event.timestamp);
      const windows = codexWindows(group, true);
      if (!Number.isFinite(at) || !Object.keys(windows).length) continue;
      if (!latest || at > latest.at) latest = { at, group: 'codex', source: 'backup', windows };
      break;
    }
  }
  return latest;
}

function agyReading(result, at) {
  const groups = result?.command?.data?.groups;
  if (!Array.isArray(groups)) return null;
  for (const group of groups) {
    if (!Array.isArray(group?.buckets)) continue;
    const windows = {};
    for (const [key, id] of [['short', 'gemini-5h'], ['weekly', 'gemini-weekly']]) {
      const bucket = group.buckets.find((b) => b?.id === id);
      const fraction = bucket?.remaining_fraction;
      const reset = Date.parse(bucket?.reset_time);
      const unused = fraction === 1 && bucket.reset_time == null;
      if (Number.isFinite(fraction) && fraction >= 0 && fraction <= 1 && (Number.isFinite(reset) || unused)) {
        windows[key] = { remaining: fraction * 100, reset: Number.isFinite(reset) ? reset : null };
      }
    }
    if (windows.short && windows.weekly) return { at, group: 'gemini', source: 'agy', windows };
  }
  return null;
}

function readAgent(agent, run = spawnSync, backup = codexBackup) {
  if (!AGENTS.includes(agent)) return null;
  if (agent === 'codex') {
    const r = run(process.execPath, [__filename], { ...options, timeout: TIMEOUT + 1500 });
    return (r?.status === 0 && json(r.stdout)) || backup();
  }
  if (agent === 'antigravity') {
    const r = run(WIN ? 'agy.exe' : 'agy', ['usage', '--json'], { ...options, timeout: TIMEOUT, stdio: ['ignore', 'pipe', 'ignore'] });
    const reading = r?.status === 0 && agyReading(json(r.stdout), Date.now());
    if (reading) return reading;
  }
  return read(stateFile('limit-' + agent));
}

function readBestEffort(agent) {
  try { return readAgent(agent); } catch { return null; }
}

function record(agent, values, now, resets) {
  const windows = {};
  if (values.length !== 1 || values[0] !== 'yok') {
    if (!values.length || values.length > WINDOWS.length ||
        !values.every((v) => /^\d+(?:\.\d+)?$/.test(v) && percent(Number(v)))) return { error: say('usage') };
    values.forEach((v, i) => { windows[WINDOWS[i]] = { remaining: Number(v), reset: null }; });
  }
  for (const key of WINDOWS) {
    if (resets[key] === undefined) continue;
    const reset = Date.parse(resets[key]);
    if (!windows[key] || !/[T ].*(?:Z|[+-]\d{2}:\d{2})$/i.test(resets[key]) ||
        !Number.isFinite(reset) || reset <= now) return { error: say('usage') };
    windows[key].reset = reset;
  }
  const data = { at: now, group: 'manual', source: 'manual', windows };
  if (!write(stateFile('limit-' + agent), data)) return { error: say('saveFailed') };
  return { text: say('saved', { A: agent }) };
}

function current(reading, key, now) {
  const window = reading?.windows?.[key];
  if (!window || !percent(window.remaining) || !Number.isFinite(reading.at) ||
      reading.at > now || now - reading.at > MAX_AGE) return false;
  return Number.isFinite(window.reset) ? window.reset > now :
    reading.source === 'manual' || (reading.source === 'agy' && window.remaining === 100);
}

function* recentSessions(dir, pattern, since, until) {
  for (const file of files(dir, pattern)) {
    const at = mtime(file);
    if (at >= since && at <= until) yield file;
  }
}

function overlapping(agent, cwd, since, until) {
  const ids = new Set();
  const known = new Set();
  const add = (set, value) => {
    const id = UUID.exec(path.basename(value))?.[0].toLowerCase();
    if (id) known.add(id);
    set.add(id || value);
  };
  for (const rec of bus.peers(cwd, '', '', since)) {
    if (rec.host === agent && rec.ts <= until && typeof rec.session === 'string') add(ids, rec.session);
  }
  for (const rec of bus.readTouches(cwd)) {
    if (rec.host === agent && rec.ts >= since && rec.ts <= until && typeof rec.session === 'string') add(ids, rec.session);
  }
  if (ids.size > 1) return true;
  const roots = {
    codex: [[codexSessions(), /^rollout-.*\.jsonl$/]],
    claude: [[path.join(configRoot(), 'projects'), /^[a-f0-9-]{36}\.jsonl$/i]],
    antigravity: ['antigravity', 'antigravity-cli', 'antigravity-ide'].map((dir) => [
      path.join(home(), '.gemini', dir, 'conversations'), /\.(?:pb|jsonl|json)$/i,
    ]),
  };
  const sessions = new Set();
  for (const [dir, pattern] of roots[agent] || []) {
    for (const file of recentSessions(dir, pattern, since, until)) {
      add(sessions, file);
      if (sessions.size > 1 || known.size > 1) return true;
    }
  }
  if (agent !== 'antigravity') return false;
  const stateDir = path.dirname(sampleFile());
  const states = new Set();
  for (const item of entries(stateDir)) {
    if (!item.isFile() || !/^agy-.*\.json$/.test(item.name)) continue;
    const at = mtime(path.join(stateDir, item.name));
    if (at < since || at > until) continue;
    add(states, item.name);
    if (states.size > 1 || known.size > 1) return true;
  }
  return false;
}

function sample(task, after, now, overlap) {
  const before = task.limit;
  if (!before || !after || before.group !== after.group ||
      after.at <= before.at || after.at < task.at || overlap()) return null;
  const selected = profile(task.ajan, task.model, task.effort);
  if (task.ajan === 'antigravity' && before.group === 'gemini' && selected.model.toLowerCase() !== 'neon') return null;
  const points = {};
  for (const key of WINDOWS) {
    const first = before.windows?.[key];
    const last = after.windows?.[key];
    if (!current(before, key, task.at) || !current(after, key, now) ||
        !Number.isFinite(first.reset) || first.reset !== last.reset) continue;
    const delta = first.remaining - last.remaining;
    if (delta > 0) points[key] = delta;
  }
  if (!Object.keys(points).length) return null;
  return { agent: task.ajan, ...selected, size: task.boy, points, at: now };
}

function profile(agent, model, effort) {
  return { model: model || DEFAULTS[agent].model, effort: effort || DEFAULTS[agent].effort };
}

const startFile = (file) => {
  const full = path.resolve(file).replace(/\\/g, '/');
  return stateFile('is-basla-' + crypto.createHash('sha256').update(WIN ? full.toLowerCase() : full).digest('hex').slice(0, 12));
};

function startWork(file, now = Date.now()) {
  const state = startFile(file);
  if (!read(state)) write(state, { at: now });
}

function clearStart(file) {
  try { fs.unlinkSync(startFile(file)); } catch {}
}

function worked(file, since, report) {
  const start = read(startFile(file))?.at;
  const minutes = (mtime(report) - start) / 60000;
  return start >= since && minutes > 0 ? minutes : null;
}

function saveSample(task, cwd, readLimit = readBestEffort, minutes = null, clean = true) {
  try {
    const after = clean && task.limit ? readLimit(task.ajan) : null;
    const now = Date.now();
    const cost = after && sample(task, after, now, () => overlapping(task.ajan, cwd, task.limit.at, now));
    if (!cost && !minutes) return;
    const row = cost || { agent: task.ajan, ...profile(task.ajan, task.model, task.effort), size: task.boy, points: {}, at: now };
    if (minutes) row.minutes = Math.round(minutes * 10) / 10;
    const file = sampleFile();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.appendFileSync(file, JSON.stringify(row) + '\n', 'utf8');
  } catch {}
}

function measured(rows, agent, size, pick, selected = DEFAULTS[agent]) {
  const values = rows.filter((r) => r?.agent === agent && r.size === size && r.model === selected.model &&
    r.effort === selected.effort && Number.isFinite(r.at) && Number.isFinite(pick(r)) && pick(r) > 0)
    .sort((a, b) => b.at - a.at).slice(0, 10).map(pick).sort((a, b) => a - b);
  if (!values.length) return { count: 0, median: null };
  const mid = Math.floor(values.length / 2);
  return { count: values.length, median: values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2 };
}

function estimates(rows, agent, size, key, selected) {
  const { count, median } = measured(rows, agent, size, (r) => r.points?.[key], selected);
  return count < 3 ? null : median;
}

const stale = (reading, now) => reading?.source === 'manual' && now - reading.at > STALE;

const old = (reading, now = Date.now()) => stale(reading, now) && WINDOWS.some((key) => reading.windows?.[key]);

function saat(at, now) {
  const d = new Date(at);
  const s = d.toLocaleTimeString(lang(), { hour: '2-digit', minute: '2-digit', hour12: false });
  return d.toDateString() === new Date(now).toDateString() ? s : d.toLocaleDateString(lang(), { day: 'numeric', month: 'short' }) + ' ' + s;
}

function line(agent, reading, size, now = Date.now()) {
  const seen = WINDOWS.filter((key) => current(reading, key, now));
  if (!seen.length) return '';
  const number = new Intl.NumberFormat(lang(), { maximumFractionDigits: 1 });
  const rows = Array.from(reverseLines(sampleFile()), json);
  const parts = seen.map((key) => {
    const w = reading.windows[key];
    return say(key) + ' ' + number.format(w.remaining) + '%' + (Number.isFinite(w.reset) ? ' (' + say('opens', { T: saat(w.reset, now) }) + ')' : '');
  });
  const short = seen.find((key) => reading.windows[key].remaining <= (estimates(rows, agent, size, key) ?? 0));
  let s = say('left', { A: agent, L: parts.join(', ') + (stale(reading, now) ? ', ' + say('stale') : '') });
  if (short) {
    const reset = reading.windows[short].reset;
    s += '\n' + (short === 'short' && Number.isFinite(reset) ? say('short_', { T: saat(reset, now) }) : say('shortNo'));
  }
  return s;
}

const NEAR = 10;

function ranking(readLimit = readBestEffort, now = Date.now()) {
  return AGENTS.map((agent) => ({ agent, reading: readLimit(agent) }))
    .filter((x) => current(x.reading, 'weekly', now) && percent(x.reading.windows.weekly.remaining))
    .map((x) => ({ agent: x.agent, weekly: x.reading.windows.weekly.remaining }))
    .sort((a, b) => b.weekly - a.weekly);
}

const order = (list) => list.map((x) => x.agent + ' ' + Math.round(x.weekly) + '%').join(', ');

function share(list, chosen, busy) {
  if (list.length < 2) return '';
  const top = Math.max(...list.filter((x) => chosen.includes(x.agent)).map((x) => x.weekly));
  const idle = list.filter((x) => x.agent !== 'claude' && !chosen.includes(x.agent) && !busy.includes(x.agent) && x.weekly >= top - NEAR);
  return say('share', { L: order(list), A: list[0].agent }) + (idle.length ? '\n' + say('idle', { L: order(idle) }) : '');
}

function board(readLimit = readBestEffort, size) {
  const readings = Object.fromEntries(AGENTS.map((agent) => [agent, readLimit(agent)]));
  const now = Date.now();
  const rows = size ? Array.from(reverseLines(sampleFile()), json) : [];
  const c = readings.claude;
  const own = stale(c, now) || !WINDOWS.some((key) => current(c, key, now));
  return table(readings, size, rows, now) + (own ? '\n\n' + say('own') : '') +
    (readings.codex?.untrusted ? '\n\n' + say('untrusted') : '');
}

function table(readings, size, rows, now) {
  const number = new Intl.NumberFormat(lang(), { maximumFractionDigits: 4 });
  const lines = [['agent', 'window', 'remaining', 'age', 'reset', 'source'].map((key) => say(key))];
  if (size) lines[0].push(say('duration', { B: say(SIZES[size]) }), say('estimate', { B: say(SIZES[size]) }));
  for (const agent of AGENTS) {
    const reading = readings[agent];
    for (const key of WINDOWS) {
      const w = reading?.windows?.[key];
      const line = [
        agent, say(key), current(reading, key, now) ? number.format(w.remaining) + '%' : say('unknown'),
        w && Number.isFinite(reading.at) ? say('minutes', { N: Math.max(0, Math.floor((now - reading.at) / 60000)) }) + (stale(reading, now) ? ', ' + say('stale') : '') : '—',
        Number.isFinite(w?.reset) ? new Date(w.reset).toISOString().replace('T', ' ').slice(0, 19) : '—',
        w ? say(reading.source) : '—',
      ];
      if (size) {
        const value = estimates(rows, agent, size, key);
        const speed = measured(rows, agent, size, (r) => r.minutes);
        line.push(speed.count ? say('speed', { M: number.format(speed.median), N: speed.count }) : say('unmeasured'));
        line.push(value === null ? say('unmeasured') : number.format(value));
      }
      lines.push(line);
    }
  }
  const widths = lines[0].map((_, i) => Math.max(...lines.map((line) => line[i].length)));
  return lines.map((line) => line.map((v, i) => v.padEnd(widths[i])).join('  ').trimEnd()).join('\n');
}

function command(args, size, readLimit = readBestEffort, resets = {}) {
  if (args.length) {
    const [agent, ...values] = args;
    if (size !== undefined || !AGENTS.includes(agent)) return { error: say('usage') };
    return record(agent, values, Date.now(), resets);
  }
  if (Object.values(resets).some((value) => value !== undefined) ||
      (size !== undefined && !Object.hasOwn(SIZES, size))) return { error: say('usage') };
  return { text: board(readLimit, size) };
}

if (require.main === module) {
  liveCodex().then((result) => process.stdout.write(JSON.stringify(result))).catch(() => { process.exitCode = 1; });
}

module.exports = { NEAR, ranking, order, share, command, line, board, old, readAgent, readBestEffort, saveSample, startWork, clearStart, worked, measured, codexReading, codexBackup, untrusted, sample, estimates, overlapping, table };
