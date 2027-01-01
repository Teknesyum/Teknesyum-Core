'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { createInterface } = require('node:readline');

const TIMEOUT = 1750;
const PREVIEW_TITLE_LENGTH = 60;
const THREAD_ID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

function json(text) {
  try { return JSON.parse(text); } catch { return null; }
}

function indexedName(id, home) {
  const file = path.join(process.env.CODEX_HOME || path.join(home, '.codex'), 'session_index.jsonl');
  try {
    const rows = fs.readFileSync(file, 'utf8').split('\n');
    for (let i = rows.length - 1; i >= 0; i--) {
      if (!rows[i].includes(id)) continue;
      const row = json(rows[i]);
      if (row?.id === id && typeof row.thread_name === 'string') return row.thread_name;
    }
  } catch {}
}

function firstPrompt(input) {
  if (input.transcript_path) {
    let fd;
    try {
      fd = fs.openSync(input.transcript_path, 'r');
      const head = Buffer.alloc(256 * 1024);
      const size = fs.readSync(fd, head);
      for (const line of head.toString('utf8', 0, size).split('\n')) {
        if (!line.includes('user')) continue;
        const row = json(line);
        const payload = row?.payload;
        if (row?.type === 'event_msg' && payload?.type === 'user_message' &&
            typeof payload.message === 'string') return payload.message;
        if (row?.type !== 'response_item' || payload?.type !== 'message' || payload.role !== 'user') continue;
        const text = payload.content?.find((part) => part.type === 'input_text' &&
          typeof part.text === 'string' && part.text.trim() &&
          !/^(?:# AGENTS\.md instructions|<environment_context>)/.test(part.text.trim()))?.text;
        if (text) return text;
      }
    } catch {} finally {
      if (fd !== undefined) fs.closeSync(fd);
    }
  }
  return input.prompt;
}

function automatic(name, preview) {
  if (!name || typeof preview !== 'string') return false;
  const text = preview.trim();
  const clean = text.replace(/\\+(?=\r?\n|$)/g, '');
  return [text, clean].flatMap((t) => [t.split(/\r?\n/, 1)[0].trimEnd(), t.replace(/\s+/g, ' ')]).some((line) => {
    if (!line) return false;
    const prefix = line.slice(0, PREVIEW_TITLE_LENGTH - 1);
    return name === line || (line.length > prefix.length && name === prefix.trimEnd() + '…');
  });
}

function executable() {
  if (process.platform !== 'win32') return 'codex';
  for (const dir of (process.env.PATH || '').split(path.delimiter).filter(Boolean)) {
    const file = path.join(dir, 'codex.exe');
    if (fs.existsSync(file)) return file;
  }
  if (process.env.LOCALAPPDATA) {
    const root = path.join(process.env.LOCALAPPDATA, 'OpenAI', 'Codex', 'bin');
    try {
      return fs.readdirSync(root).map((dir) => path.join(root, dir, 'codex.exe'))
        .map((file) => ({ file, date: fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs || 0 }))
        .filter((entry) => entry.date).sort((a, b) => b.date - a.date)[0]?.file || 'codex.exe';
    } catch {}
  }
  return 'codex.exe';
}

function applyName(threadId, name, applied, start = spawn) {
  return new Promise((resolve) => {
    const child = start(executable(), ['app-server', '--stdio'], {
      windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'],
    });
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
    const timer = setTimeout(() => finish(false), TIMEOUT);
    const send = (method, id, params) => child.stdin.write(JSON.stringify({ method, id, params }) + '\n');
    child.on('error', () => finish(false));
    child.on('close', () => finish(false));
    child.stdin.on('error', () => finish(false));
    child.stdout.on('error', () => finish(false));
    lines.on('line', (line) => {
      const message = json(line);
      if (message?.id === 1) {
        if (!message.result) return finish(false);
        send('initialized');
        send('thread/read', 2, { threadId, includeTurns: false });
      } else if (message?.id === 2) {
        const thread = message.result?.thread;
        if (thread?.id !== threadId) return finish(false);
        if (thread.name === name) return finish(true);
        if (thread.name && thread.name !== applied && !automatic(thread.name, thread.preview)) return finish(false);
        send('thread/name/set', 3, { threadId, name });
      } else if (message?.id === 3) finish(Boolean(message.result));
    });
    child.on('spawn', () => send('initialize', 1, { clientInfo: { name: 'teknesyum', version: '1' } }));
  });
}

function prepare(event, input, lib, observe = indexedName, apply = applyName) {
  const id = input.session_id;
  if ((event !== 'UserPromptSubmit' && event !== 'Stop') || !THREAD_ID.test(id)) return;

  const file = lib.stateFile('codex-title-' + id);
  const state = lib.read(file) || {};
  const stop = event === 'Stop';
  if (stop && !state.pending) return;

  const current = input.session_title ?? observe(id, lib.home()) ?? state.applied;
  const manual = current && current !== state.applied && current !== state.automatic &&
    !automatic(current, firstPrompt(input));
  delete input.session_title;
  if (current && (manual || current === state.applied)) input.session_title = current;

  return {
    finish(generated) {
      const name = generated || state.pending;
      const pending = stop || manual ? undefined : name;
      const automaticName = current && !manual && current !== state.applied ? current : state.automatic;
      if (pending !== state.pending) lib.write(file, { ...state, pending, automatic: automaticName });
      if (!name || name === current || manual) return;
      const save = (updated) => {
        if (updated && lib.read(file)?.pending === pending) {
          lib.write(file, { applied: name, pending, automatic: automaticName });
        }
      };
      try {
        const update = apply(id, name, state.applied);
        if (update?.then) return update.then(save).catch(() => {});
        save(update);
      } catch {}
    },
  };
}

module.exports = { prepare, applyName };
