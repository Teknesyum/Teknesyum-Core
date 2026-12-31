#!/usr/bin/env node
const { main, drain } = require('./lib.js');

const SHELL = /^run_shell_command$/;
const WRITE = /^(write_file|replace)$/;

function load(name) {
  return require('./' + name + '.js');
}

function context(out) {
  try { return JSON.parse(out).hookSpecificOutput.additionalContext || ''; } catch { return ''; }
}

function title(out) {
  try { return JSON.parse(out).hookSpecificOutput.sessionTitle || ''; } catch { return ''; }
}

function why(d) {
  return (d && d.hookSpecificOutput && d.hookSpecificOutput.permissionDecisionReason) || '';
}

function guard(j) {
  const p = { ...j, hook_event_name: 'PreToolUse', tool_name: 'Bash' };
  return load('yasak').decide(p);
}

function text(res) {
  if (res == null) return '';
  if (typeof res === 'string') return res;
  return String(res.stdout || res.output || res.llmContent || res.returnDisplay || '');
}

function cursor(ev, raw) {
  const session = String(raw.conversation_id || raw.session_id || 'none');
  const cwd = (Array.isArray(raw.workspace_roots) && raw.workspace_roots[0]) || process.env.CURSOR_PROJECT_DIR || process.cwd();
  const base = { session_id: session, cwd, transcript_path: raw.transcript_path || '', _host: 'cursor' };
  drain(session);
  if (ev === 'sessionStart') {
    const ctx = context(load('count').handle({ ...base, hook_event_name: 'SessionStart', source: 'startup' }));
    return ctx ? { additional_context: ctx } : null;
  }
  if (ev === 'beforeSubmitPrompt') {
    const mod = load('mod');
    const prompt = String(raw.prompt || '');
    const m = mod.mark(prompt);
    mod.expect(session, m ? m.rest : prompt);
    return { continue: true };
  }
  if (ev === 'beforeShellExecution') {
    const d = guard({ ...base, cwd: raw.cwd || cwd, tool_input: { command: raw.command } });
    if (!d) return null;
    return { permission: 'deny', user_message: drain(session).join('\n') || why(d), agent_message: why(d) };
  }
  if (ev === 'afterShellExecution') {
    load('count').handle({ ...base, hook_event_name: 'PostToolUse', tool_name: 'Bash', tool_input: { command: raw.command }, tool_response: { stdout: text(raw.output) } });
    return null;
  }
  if (ev === 'afterFileEdit') {
    load('count').handle({ ...base, hook_event_name: 'PostToolUse', tool_name: 'Write', tool_input: { file_path: raw.file_path } });
    return null;
  }
  if (ev === 'stop') {
    load('count').handle({ ...base, hook_event_name: 'Stop' });
    if (raw.status && raw.status !== 'completed') return null;
    const d = load('dur').decide({ ...base, hook_event_name: 'Stop', stop_hook_active: Number(raw.loop_count) > 0 });
    return d ? { followup_message: d.reason } : null;
  }
  if (ev === 'sessionEnd') load('handoff').handle({ ...base, hook_event_name: 'SessionEnd' });
  return null;
}

function gemini(ev, raw) {
  const session = String(raw.session_id || process.env.GEMINI_SESSION_ID || 'none');
  const cwd = raw.cwd || process.env.GEMINI_CWD || process.env.GEMINI_PROJECT_DIR || process.cwd();
  const base = { session_id: session, cwd, transcript_path: raw.transcript_path || '', _host: 'gemini' };
  const input = raw.tool_input || {};
  const add = (name, ctx) => (ctx ? { hookSpecificOutput: { hookEventName: name, additionalContext: ctx } } : null);
  let out = null;
  if (ev === 'SessionStart') {
    out = add(ev, context(load('count').handle({ ...base, hook_event_name: 'SessionStart', source: raw.source || 'startup' })));
  } else if (ev === 'BeforeAgent') {
    out = add(ev, context(load('mod').handle({ ...base, hook_event_name: 'UserPromptSubmit', prompt: raw.prompt })));
  } else if (ev === 'BeforeTool' && SHELL.test(raw.tool_name || '')) {
    const d = guard({ ...base, tool_input: { command: input.command } });
    if (d) out = { decision: 'deny', reason: why(d) };
  } else if (ev === 'AfterTool' && WRITE.test(raw.tool_name || '')) {
    out = add(ev, context(load('count').handle({ ...base, hook_event_name: 'PostToolUse', tool_name: 'Write', tool_input: { file_path: input.file_path } })));
  } else if (ev === 'AfterTool' && SHELL.test(raw.tool_name || '')) {
    const res = raw.tool_response || {};
    const failed = !!(res && res.error);
    out = add(ev, context(load('count').handle({ ...base, hook_event_name: failed ? 'PostToolUseFailure' : 'PostToolUse', tool_name: 'Bash', tool_input: { command: input.command }, tool_response: { stdout: text(res) } })));
  } else if (ev === 'AfterAgent') {
    load('count').handle({ ...base, hook_event_name: 'Stop' });
    const d = load('dur').decide({ ...base, hook_event_name: 'Stop', stop_hook_active: !!raw.stop_hook_active });
    if (d) out = { decision: 'deny', reason: d.reason };
  } else if (ev === 'SessionEnd') {
    load('handoff').handle({ ...base, hook_event_name: 'SessionEnd' });
  }
  const lines = drain(session);
  return lines.length ? { ...(out || {}), systemMessage: lines.join('\n') } : out;
}

const AGY_SHELL = /^run_command$/;
const AGY_WRITE = /^(write_file|edit_file|replace_file_content|write_to_file)$/;

function arg(v) {
  const s = String(v == null ? '' : v);
  if (/^".*"$/s.test(s)) try { return String(JSON.parse(s)); } catch {}
  return s;
}

function agyPrompt(raw) {
  const direct = String((raw && raw.lastUserInput) || '').trim();
  if (direct) return direct;
  const file = String((raw && raw.transcriptPath) || '');
  if (!file) return '';
  try {
    const fs = require('fs');
    const size = fs.statSync(file).size;
    if (!size) return '';
    const len = Math.min(size, 256 * 1024);
    const buf = Buffer.alloc(len);
    const fd = fs.openSync(file, 'r');
    try { fs.readSync(fd, buf, 0, len, size - len); } finally { fs.closeSync(fd); }
    const lines = buf.toString('utf8').split(/\r?\n/);
    if (len < size) lines.shift();
    for (let i = lines.length - 1; i >= 0; i--) {
      if (!lines[i].trim()) continue;
      let row;
      try { row = JSON.parse(lines[i]); } catch { continue; }
      if (!row || (row.type !== 'USER_INPUT' && row.source !== 'USER_EXPLICIT')) continue;
      const body = String(row.content || '');
      const m = /<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/i.exec(body);
      const clean = (m ? m[1] : body.replace(/<ADDITIONAL_METADATA>[\s\S]*$/i, '')).trim();
      if (clean) return clean;
    }
  } catch {}
  return '';
}

const AGY_AD = /(?<!\p{L})(?:ad|ism|isim|başlı[kğ]|title|name)\p{L}*[^\n]{0,40}(?:---|T0)|(?:---|T0)[^\n]{0,40}(?<!\p{L})(?:ad|ism|isim|başlı[kğ]|title|name)\p{L}*/iu;

function antigravity(ev, raw) {
  const lib = require('./lib.js');
  const session = String(raw.conversationId || 'none');
  const cwd = raw.cwd || (Array.isArray(raw.workspacePaths) && raw.workspacePaths[0]) || process.cwd();
  const base = { session_id: session, cwd, transcript_path: raw.transcriptPath || '', _host: 'antigravity' };
  const call = raw.toolCall || {};
  const a = call.args || {};
  const pend = lib.stateFile('agy-' + lib.safe(session));
  const keep = (ctx) => {
    if (!ctx) return;
    const st = lib.read(pend) || {};
    lib.write(pend, { ...st, ctx: (st.ctx ? st.ctx + '\n\n' : '') + ctx });
  };
  const steps = (ctx) => {
    const out = [];
    if (ctx) out.push({ systemMessage: { systemMessage: ctx } });
    const lines = drain(session);
    if (lines.length) out.push({ systemMessage: { systemMessage: '', metadata: { user_markdown: lines.map((l) => '`' + String(l).replace(/`/g, "'") + '`').join('  \n') } } });
    return out.length ? { injectSteps: out } : {};
  };
  if (ev === 'SessionStart') return steps(context(load('count').handle({ ...base, hook_event_name: 'SessionStart', source: 'startup' })));
  if (ev === 'PreInvocation') {
    const st = lib.read(pend) || {};
    let ctx = st.ctx || '';
    if (Number(raw.invocationNum) > 0) {
      if (st.ctx) lib.write(pend, { prompt: st.prompt || '' });
      return steps(ctx);
    }
    const prompt = agyPrompt(raw);
    try {
      const busNote = load('bus').checkSince(cwd, 'antigravity', session);
      if (busNote) ctx = [ctx, busNote].filter(Boolean).join('\n\n');
    } catch {}
    if (prompt && prompt !== st.prompt) {
      const out = load('mod').handle({ ...base, hook_event_name: 'UserPromptSubmit', prompt });
      ctx = [ctx, context(out)].filter(Boolean).join('\n\n');
      try { ctx = [ctx, load('agy-ad').apply(session, title(out), /[\\/]antigravity[\\/]/.test(base.transcript_path))].filter(Boolean).join('\n\n'); } catch {}
    }
    if (prompt && prompt !== st.prompt && AGY_AD.test(prompt)) {
      const b = require('../strings-agy.json').bicim;
      ctx = [ctx, b[lib.lang()] || b.en].filter(Boolean).join('\n\n');
    }
    lib.write(pend, { prompt: prompt || st.prompt || '' });
    return steps(ctx);
  }
  if (ev === 'PreToolUse') {
    if (!AGY_SHELL.test(call.name || '')) return {};
    const d = guard({ ...base, tool_input: { command: arg(a.CommandLine) } });
    return d ? { decision: 'deny', reason: why(d) } : {};
  }
  if (ev === 'PostToolUse') {
    if (AGY_SHELL.test(call.name || '')) {
      keep(context(load('count').handle({ ...base, hook_event_name: raw.error ? 'PostToolUseFailure' : 'PostToolUse', tool_name: 'Bash', tool_input: { command: arg(a.CommandLine) }, tool_response: { stdout: raw.error ? String(raw.error) : 'exit 0' } })));
    } else if (AGY_WRITE.test(call.name || '')) {
      const file = arg(a.Path || a.TargetFile || a.AbsolutePath || a.file_path);
      if (file) keep(context(load('count').handle({ ...base, hook_event_name: 'PostToolUse', tool_name: 'Write', tool_input: { file_path: file } })));
    }
    return {};
  }
  if (ev === 'Stop') {
    load('count').handle({ ...base, hook_event_name: 'Stop' });
    if (raw.terminationReason && raw.terminationReason !== 'NO_TOOL_CALL') return {};
    const d = load('dur').decide({ ...base, hook_event_name: 'Stop', stop_hook_active: !!raw.continuationActive });
    return d ? { decision: 'continue', reason: d.reason } : {};
  }
  return {};
}

const HOSTS = { cursor, gemini, antigravity };

function run(host, ev, raw) {
  const fn = HOSTS[host];
  if (!fn || !raw || typeof raw !== 'object') return null;
  return fn(ev, raw);
}

if (require.main === module) {
  const [host, ev] = process.argv.slice(2);
  main((j) => run(host, ev, j), { log: 'host.js ' + host + ' ' + ev, empty: '{}' });
}

module.exports = { run, cursor, gemini, antigravity, agyPrompt, HOSTS };
