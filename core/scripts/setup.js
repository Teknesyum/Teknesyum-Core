#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');
const { configRoot, stateFile, read, write, t } = require('../hooks/lib.js');

const argv = process.argv.slice(2);

function flag(name) {
  const hit = argv.find((a) => a === '--' + name || a.startsWith('--' + name + '='));
  if (!hit) return null;
  if (hit.includes('=')) return hit.slice(hit.indexOf('=') + 1);
  const i = argv.indexOf(hit);
  return argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : 'true';
}

function has(name) {
  return argv.some((a) => a === '--' + name || a.startsWith('--' + name + '='));
}

const QUESTIONS = [
  {
    key: 'lang',
    ask: 'ask.lang',
    parse: (v) => (/^(tr|turkce|turkish)$/i.test(String(v).trim()) ? 'tr' : 'en'),
    fallback: 'en',
  },
  {
    key: 'notify',
    ask: 'ask.notify',
    parse: (v) => /^(y|yes|e|evet|true|1)$/i.test(String(v)),
    fallback: true,
  },
  {
    key: 'projectsRoot',
    ask: 'ask.projectsRoot',
    parse: (v) => (String(v).trim() ? String(v).trim() : null),
    fallback: null,
  },
  {
    key: 'privateRepo',
    ask: 'ask.privateRepo',
    parse: (v) => (String(v).trim() ? String(v).trim() : null),
    fallback: null,
  },
];

function which(cmd) {
  const r = spawnSync(cmd + ' --version', { encoding: 'utf8', windowsHide: true, shell: true });
  return r.error || r.status !== 0 ? null : String(r.stdout || '').split('\n')[0].trim();
}

function settingsPath() {
  return path.join(configRoot(), 'settings.json');
}

function stableBridge() {
  const to = path.join(configRoot(), 'teknesyum', 'bridge.js');
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(path.join(pluginDir(), 'scripts', 'bridge.js'), to);
  return to.replace(/\\/g, '/');
}

function pluginDir() {
  return path.resolve(__dirname, '..');
}

function findCore() {
  const seen = [process.env.TEKNESYUM_CORE];
  let d = process.cwd();
  for (;;) {
    seen.push(d);
    const up = path.dirname(d);
    if (up === d) break;
    d = up;
  }
  for (const c of seen) {
    try {
      if (c && fs.existsSync(path.join(c, 'core', '.claude-plugin', 'plugin.json')))
        return c.replace(/\\/g, '/');
    } catch {}
  }
  return null;
}

function repoRoot() {
  let d = process.cwd();
  for (;;) {
    if (fs.existsSync(path.join(d, '.git'))) return d.replace(/\\/g, '/');
    const up = path.dirname(d);
    if (up === d) return null;
    d = up;
  }
}

function normalize(p) {
  return path.resolve(String(p).replace(/^~(?=$|[\\/])/, os.homedir())).replace(/\\/g, '/');
}

function unsafeScope(dir) {
  const home = normalize(os.homedir());
  const abs = normalize(dir);
  if (abs === home) return 'it is the home directory itself';
  if (abs === normalize(path.parse(abs).root)) return 'it is the filesystem root';
  if (abs.includes('/.claude/')|| abs.endsWith('/.claude')) return 'it is inside the Claude configuration tree';
  if (!fs.existsSync(abs)) return 'it does not exist';
  return null;
}

function suggestScope() {
  const root = repoRoot();
  if (!root) return null;
  const up = normalize(path.dirname(root));
  return unsafeScope(up) ? null : up;
}

function wireProjectScope(dir) {
  const root = repoRoot();
  if (!root) throw new Error('not inside a git repository, so there is no project to scope');
  const why = unsafeScope(dir);
  if (why) throw new Error('refusing to open ' + dir + ' - ' + why + '. Nothing was written.');
  const abs = normalize(dir);
  const p = path.join(root, '.claude', 'settings.local.json');
  let s = {};
  let had = false;
  try {
    const raw = fs.readFileSync(p, 'utf8');
    had = true;
    s = JSON.parse(raw);
    if (!s || typeof s !== 'object' || Array.isArray(s)) throw new Error('not an object');
    fs.writeFileSync(p + '.bak', raw, 'utf8');
  } catch (e) {
    if (had)
      throw new Error(
        'refusing to touch ' +
          p +
          ' - it is there but cannot be read as JSON (' +
          String((e && e.message) || e) +
          '). Fix or move it, then run setup again. Nothing was written.'
      );
    s = {};
  }
  if (!s.permissions || typeof s.permissions !== 'object' || Array.isArray(s.permissions)) s.permissions = {};
  const list = Array.isArray(s.permissions.additionalDirectories) ? s.permissions.additionalDirectories : [];
  if (!list.some((d) => normalize(d) === abs)) list.push(abs);
  s.permissions.additionalDirectories = list;
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(s, null, 2) + '\n', 'utf8');
  const gi = path.join(root, '.gitignore');
  let lines = [];
  try {
    lines = fs.readFileSync(gi, 'utf8').split(/\r?\n/);
  } catch {}
  if (!lines.some((l) => l.trim() === '.claude/settings.local.json'))
    fs.appendFileSync(gi, (lines.length && lines[lines.length - 1] !== '' ? '\n' : '') + '.claude/settings.local.json\n', 'utf8');
  return { file: p.replace(/\\/g, '/'), dir: abs };
}

function inspect() {
  const cfg = read(stateFile('config')) || {};
  const s = read(settingsPath()) || {};
  const bridge = path.join(configRoot(), 'teknesyum', 'bridge.js');
  const wired =
    s.statusLine && typeof s.statusLine.command === 'string' && s.statusLine.command.includes('bridge.js');
  return {
    node: which('node'),
    git: which('git'),
    pluginDir: pluginDir(),
    configFile: stateFile('config'),
    settingsFile: settingsPath(),
    statuslineWired: !!wired,
    bridge,
    repoRoot: repoRoot(),
    suggestedProjectsRoot: suggestScope(),
    answered: QUESTIONS.filter((q) => cfg[q.key] !== undefined).map((q) => q.key),
    missing: QUESTIONS.filter((q) => cfg[q.key] === undefined).map((q) => ({
      flag: '--' + q.key,
      ask: t(q.ask),
    })),
    config: cfg,
  };
}

function wireStatusline() {
  const p = settingsPath();
  let s = {};
  let had = false;
  try {
    const raw = fs.readFileSync(p, 'utf8');
    had = true;
    s = JSON.parse(raw);
    if (!s || typeof s !== 'object' || Array.isArray(s)) throw new Error('not an object');
    fs.writeFileSync(p + '.bak', raw, 'utf8');
  } catch (e) {
    if (had)
      throw new Error(
        'refusing to touch ' +
          p +
          ' - it is there but cannot be read as JSON (' +
          String((e && e.message) || e) +
          '). Fix or move it, then run setup again. Nothing was written.'
      );
    s = {};
  }
  const bridge = stableBridge();
  s.statusLine = { type: 'command', command: 'node "' + bridge + '"', padding: 0 };
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(s, null, 2) + '\n', 'utf8');
  return bridge;
}

const HOSTS = {
  cursor: {
    file: ['.cursor', 'hooks.json'],
    events: {
      sessionStart: {},
      beforeSubmitPrompt: {},
      beforeShellExecution: {},
      afterShellExecution: {},
      afterFileEdit: {},
      stop: { loop_limit: 1 },
      sessionEnd: {},
    },
  },
  gemini: {
    file: ['.gemini', 'settings.json'],
    events: {
      SessionStart: null,
      BeforeAgent: null,
      BeforeTool: 'run_shell_command',
      AfterTool: 'run_shell_command|write_file|replace',
      AfterAgent: null,
      SessionEnd: null,
    },
  },
};

function hostFile(p) {
  let s = {};
  let had = false;
  try {
    const raw = fs.readFileSync(p, 'utf8');
    had = true;
    s = JSON.parse(raw);
    if (!s || typeof s !== 'object' || Array.isArray(s)) throw new Error('not an object');
    fs.writeFileSync(p + '.bak', raw, 'utf8');
  } catch (e) {
    if (had) throw new Error('refusing to touch ' + p + ' - it is there but cannot be read as JSON (' + String((e && e.message) || e) + '). Nothing was written.');
    s = {};
  }
  return s;
}

function version() {
  return JSON.parse(fs.readFileSync(path.join(pluginDir(), '.claude-plugin', 'plugin.json'), 'utf8')).version;
}

function copyCore(dir) {
  const from = pluginDir();
  const to = path.join(dir, 'core');
  fs.cpSync(from, to, { recursive: true, force: true });
  const stale = (d) => {
    for (const e of fs.readdirSync(path.join(to, d), { withFileTypes: true })) {
      const rel = path.join(d, e.name);
      if (!fs.existsSync(path.join(from, rel))) {
        try { fs.rmSync(path.join(to, rel), { recursive: true, force: true }); } catch {}
      } else if (e.isDirectory()) stale(rel);
    }
  };
  stale('');
  try { fs.rmSync(path.join(dir, 'core.new'), { recursive: true, force: true }); } catch {}
  return to;
}

function wireCodex(home, remove) {
  const market = path.join(home, '.codex', 'teknesyum-marketplace');
  const dir = path.join(market, 'teknesyum-core-codex');
  const src = path.join(pluginDir(), '..', 'adapters', 'codex');
  const list = path.join(market, '.agents', 'plugins', 'marketplace.json');
  if (!remove && !fs.existsSync(src)) throw new Error('adapters/codex is not here; run setup.js from a clone of Teknesyum-Core. Nothing was written.');
  const m = hostFile(list);
  const rest = (Array.isArray(m.plugins) ? m.plugins : []).filter((p) => p && p.name !== 'teknesyum-core-codex');
  if (remove) fs.rmSync(dir, { recursive: true, force: true });
  else {
    fs.mkdirSync(path.join(dir, '.codex-plugin'), { recursive: true });
    for (const part of ['hooks', 'skills']) {
      fs.rmSync(path.join(dir, part), { recursive: true, force: true });
      fs.cpSync(path.join(src, part), path.join(dir, part), { recursive: true });
    }
    copyCore(dir);
    const lic = path.join(pluginDir(), '..', 'LICENSE');
    if (fs.existsSync(lic)) fs.copyFileSync(lic, path.join(dir, 'LICENSE'));
    fs.writeFileSync(path.join(dir, '.codex-plugin', 'plugin.json'), JSON.stringify({
      name: 'teknesyum-core-codex',
      version: version(),
      description: 'İş defteri, dosya sayımı, test kanıtı ve oturum devri.',
      author: { name: 'Teknesyum' },
      license: 'AGPL-3.0-or-later',
      homepage: 'https://github.com/Teknesyum/Teknesyum-Core',
      skills: './skills/',
      interface: {
        displayName: 'Teknesyum Core - Codex',
        shortDescription: 'İş defteri, dosya sayımı, test kanıtı ve oturum devri.',
        category: 'Developer Tools',
      },
    }, null, 2) + '\n', 'utf8');
    rest.unshift({
      name: 'teknesyum-core-codex',
      source: { source: 'local', path: './teknesyum-core-codex' },
      policy: { installation: 'AVAILABLE', authentication: 'ON_INSTALL' },
      category: 'Developer Tools',
    });
  }
  fs.mkdirSync(path.dirname(list), { recursive: true });
  fs.writeFileSync(list, JSON.stringify({ name: 'teknesyum-local', interface: { displayName: 'Teknesyum' }, ...m, plugins: rest }, null, 2) + '\n', 'utf8');
  return dir.replace(/\\/g, '/');
}

function editions(home) {
  const v = version();
  const at = (f) => (read(f) || {}).version || null;
  return {
    version: v,
    antigravity: at(path.join(home, '.gemini', 'config', 'plugins', 'teknesyum-core-ag', 'plugin.json')),
    codex: at(path.join(home, '.codex', 'teknesyum-marketplace', 'teknesyum-core-codex', '.codex-plugin', 'plugin.json')),
  };
}

function wireAntigravity(home, remove) {
  const pluginsDir = path.join(home, '.gemini', 'config', 'plugins');
  const dir = path.join(pluginsDir, 'teknesyum-core-ag');
  for (const old of ['teknesyum-core', 'teknesyum-stil']) {
    fs.rmSync(path.join(pluginsDir, old), { recursive: true, force: true });
  }
  if (remove) {
    fs.rmSync(dir, { recursive: true, force: true });
    return dir.replace(/\\/g, '/');
  }
  const script = path.join(copyCore(dir), 'hooks', 'host.js').replace(/\\/g, '/');
  const cmd = (ev) => ({ type: 'command', command: 'node "' + script + '" antigravity ' + ev, timeout: 10 });
  const hooks = {
    'teknesyum-core-ag': {
      SessionStart: [cmd('SessionStart')],
      PreInvocation: [cmd('PreInvocation')],
      PreToolUse: [{ matcher: 'run_command', hooks: [cmd('PreToolUse')] }],
      PostToolUse: [{ matcher: 'run_command|write_file|edit_file|replace_file_content|write_to_file', hooks: [cmd('PostToolUse')] }],
      Stop: [cmd('Stop')],
    },
  };
  fs.mkdirSync(path.join(dir, 'rules'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'plugin.json'), JSON.stringify({
    name: 'teknesyum-core-ag',
    version: version(),
    author: 'Teknesyum',
    description: 'Teknesyum Core for Antigravity (hooks, gates, and response style)',
    repository: 'https://github.com/Teknesyum/Teknesyum-Core',
  }, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(dir, 'hooks.json'), JSON.stringify(hooks, null, 2) + '\n', 'utf8');
  try {
    const agRules = path.join(pluginDir(), '..', 'adapters', 'antigravity', 'RULES.md');
    if (fs.existsSync(agRules)) {
      fs.writeFileSync(path.join(dir, 'rules', 'AGENTS.md'), fs.readFileSync(agRules, 'utf8'), 'utf8');
    } else {
      const block = /```\r?\n([\s\S]*?)```/.exec(fs.readFileSync(path.join(pluginDir(), '..', 'adapters', 'AGENTS.md'), 'utf8'));
      if (block) fs.writeFileSync(path.join(dir, 'rules', 'AGENTS.md'), block[1], 'utf8');
    }
  } catch {}
  return dir.replace(/\\/g, '/');
}

function wireHost(host, home, remove) {
  if (host === 'antigravity') return wireAntigravity(home, remove);
  if (host === 'codex') return wireCodex(home, remove);
  const spec = HOSTS[host];
  if (!spec) throw new Error('unknown host: ' + host + ' (cursor, gemini, antigravity or codex)');
  const script = path.join(pluginDir(), 'hooks', 'host.js').replace(/\\/g, '/');
  const mine = (c) => new RegExp('host\\.js"?\\s+' + host + '\\s').test(String(c || ''));
  const cmd = (ev) => 'node "' + script + '" ' + host + ' ' + ev;
  const p = path.join(home, ...spec.file);
  const s = hostFile(p);
  if (!s.hooks || typeof s.hooks !== 'object' || Array.isArray(s.hooks)) s.hooks = {};
  for (const [ev, opt] of Object.entries(spec.events)) {
    const list = Array.isArray(s.hooks[ev]) ? s.hooks[ev] : [];
    let kept;
    if (host === 'cursor') {
      kept = list.filter((h) => !mine(h && h.command));
      if (!remove) kept.push({ command: cmd(ev), type: 'command', timeout: 10, ...opt });
    } else {
      kept = list
        .map((g) => (g && Array.isArray(g.hooks) ? { ...g, hooks: g.hooks.filter((h) => !mine(h && h.command)) } : g))
        .filter((g) => !g || !Array.isArray(g.hooks) || g.hooks.length);
      if (!remove) kept.push({ ...(opt ? { matcher: opt } : {}), hooks: [{ type: 'command', name: 'teknesyum-core', command: cmd(ev), timeout: 10000 }] });
    }
    if (kept.length) s.hooks[ev] = kept;
    else delete s.hooks[ev];
  }
  if (host === 'cursor') s.version = 1;
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(s, null, 2) + '\n', 'utf8');
  return p.replace(/\\/g, '/');
}

function apply(answers) {
  const cfg = read(stateFile('config')) || {};
  for (const q of QUESTIONS) {
    if (answers[q.key] === undefined) continue;
    cfg[q.key] = answers[q.key];
  }
  for (const q of QUESTIONS) if (cfg[q.key] === undefined) cfg[q.key] = q.fallback;
  cfg.installedAt = cfg.installedAt || new Date().toISOString();
  cfg.pluginDir = pluginDir();
  if (!cfg.coreRepo) {
    const core = findCore();
    if (core) cfg.coreRepo = core;
  }
  write(stateFile('config'), cfg);

  const beep = path.join(configRoot(), 'teknesyum-beep.json');
  const current = read(beep) || {};
  current.muted = cfg.notify === false;
  fs.mkdirSync(path.dirname(beep), { recursive: true });
  fs.writeFileSync(beep, JSON.stringify(current, null, 2) + '\n', 'utf8');

  const bridge = wireStatusline();

  let scope = null;
  let offer = null;
  if (cfg.projectsRoot) scope = wireProjectScope(cfg.projectsRoot);
  else offer = suggestScope();

  const labels = ['setup.config', 'setup.statusline', 'setup.sound', 'setup.private', 'setup.core', 'setup.scope'];
  const width = Math.max(...labels.map((k) => t(k).length)) + 2;
  const row = (k, v) => '  ' + t(k).padEnd(width) + v;

  return [
    t('setup.done'),
    '',
    row('setup.config', stateFile('config')),
    row('setup.statusline', bridge),
    row('setup.sound', t(cfg.notify ? 'setup.on' : 'setup.off')),
    row('setup.private', cfg.privateRepo || t('setup.none')),
    row('setup.core', cfg.coreRepo || t('setup.none')),
    row('setup.scope', scope ? scope.dir + '  (' + scope.file + ')' : t('setup.none')),
    '',
    t('setup.applies'),
    ...(offer ? ['', t('setup.scopeOffer'), '  node setup.js --apply --projectsRoot "' + offer + '"'] : []),
  ].join('\n');
}

function interactive() {
  const readline = require('readline');
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answers = {};
  const state = inspect();
  process.stdout.write('Teknesyum Core setup\n\n');
  if (!state.git) process.stdout.write('  warning: git not found; contract sealing needs it\n\n');

  let i = 0;
  const next = () => {
    if (i >= QUESTIONS.length) {
      rl.close();
      process.stdout.write('\n' + apply(answers) + '\n');
      return;
    }
    const q = QUESTIONS[i++];
    rl.question('  ' + q.ask + '\n  > ', (v) => {
      answers[q.key] = String(v).trim() ? q.parse(v) : q.fallback;
      process.stdout.write('\n');
      next();
    });
  };
  next();
}

function main() {
  if (has('host')) {
    const host = String(flag('host')).toLowerCase();
    const p = wireHost(host, os.homedir(), has('remove'));
    const cached = /[\\/]plugins[\\/]cache[\\/]/.test(pluginDir());
    process.stdout.write((has('remove') ? 'Teknesyum Core hooks removed from ' : 'Teknesyum Core hooks wired into ') + p + '\n' + (has('remove') ? '' : 'Restart ' + host + ' to load them.\n') + (cached && !has('remove') && host !== 'antigravity' ? 'This path is the plugin cache and moves when the plugin updates; run this again after an update, or wire from a clone.\n' : ''));
    return;
  }
  if (has('editions')) {
    process.stdout.write(JSON.stringify(editions(os.homedir()), null, 2) + '\n');
    return;
  }
  if (has('check')) {
    process.stdout.write(JSON.stringify(inspect(), null, 2) + '\n');
    return;
  }
  if (has('apply') || QUESTIONS.some((q) => has(q.key))) {
    const answers = {};
    for (const q of QUESTIONS) {
      const v = flag(q.key);
      if (v !== null) answers[q.key] = q.parse(v);
    }
    process.stdout.write(apply(answers) + '\n');
    return;
  }
  if (process.stdin.isTTY) return interactive();
  process.stdout.write(
    [
      'No TTY, so nothing was asked.',
      '',
      'Run `node setup.js --check` for the JSON of what is missing, ask the user those',
      'questions, then call `node setup.js --apply` with the flags.',
      '',
      'Flags: ' + QUESTIONS.map((q) => '--' + q.key).join(' '),
    ].join('\n') + '\n'
  );
}

if (require.main === module) main();
module.exports = { inspect, apply, wireHost, editions, HOSTS, QUESTIONS, wireProjectScope, suggestScope, unsafeScope, repoRoot };
