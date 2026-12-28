'use strict';

const fs = require('node:fs');
const lib = require('../core/hooks/lib.js');
const count = require('../core/hooks/count.js');
const bus = require('../core/hooks/bus.js');
const titles = require('./titles.js');

function patchFiles(command) {
  return [...new Set([...String(command || '').matchAll(
    /^\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)\r?$/gm
  )].map((match) => match[1]))];
}

function context(output) {
  return output ? JSON.parse(output).hookSpecificOutput?.additionalContext : '';
}

function run(event, input, prepareTitle = titles.prepare) {
  if (!input.session_id || !input.cwd) return {};
  const j = { ...input, hook_event_name: event, _host: 'codex' };
  const naming = prepareTitle(event, j, lib);
  const paths = j.tool_name === 'apply_patch' ? patchFiles(j.tool_input?.command) : [];
  const notes = [];
  let result;
  let title;
  switch (event) {
    case 'SessionStart':
      notes.push(context(count.handle(j)));
      if (j.source !== 'compact') notes.push(fs.readFileSync(require.resolve('./rules.md'), 'utf8'));
      break;
    case 'UserPromptSubmit': {
      const output = require('../core/hooks/mod.js').handle(j);
      const hookOutput = output ? JSON.parse(output).hookSpecificOutput : undefined;
      notes.push(hookOutput?.additionalContext);
      title = hookOutput?.sessionTitle;
      break;
    }
    case 'PreToolUse':
      if (j.tool_name === 'Bash') result = require('../core/hooks/yasak.js').decide(j);
      for (const file_path of paths) {
        notes.push(context(bus.handle({ ...j, tool_name: 'Edit', tool_input: { file_path } })));
      }
      break;
    case 'PostToolUse':
      if (j.tool_name === 'Bash') {
        const response = typeof j.tool_response === 'string' ? j.tool_response : j.tool_response?.stdout || '';
        const reportedCode = /^Process exited with code (-?\d+)/m.exec(response)?.[1];
        const code = j.tool_response?.exit_code ?? j.tool_response?.exitCode ?? reportedCode;
        // Core records test evidence only when Codex supplies the exit status.
        if (code !== undefined) {
          notes.push(context(count.handle({ ...j, hook_event_name: Number(code) === 0 ? event : 'PostToolUseFailure' })));
        } else {
          const status = require('../core/hooks/bekle.js').kaydet(j);
          if (status?.ad) notes.push(status.ad);
        }
      } else if (!j.tool_response?.isError && !j.tool_response?.error &&
                 !/^(?:apply_patch verification failed|patch failed|Error:)/i.test(String(j.tool_response || ''))) {
        for (const file_path of paths) {
          notes.push(context(count.handle({ ...j, tool_name: 'Edit', tool_input: { file_path } })));
        }
      }
      break;
    case 'Stop':
      count.handle(j);
      result = require('../core/hooks/dur.js').decide(j);
      break;
    case 'SessionEnd':
      require('../core/hooks/handoff.js').handle(j);
      break;
  }

  const additionalContext = notes.filter(Boolean).join('\n\n');
  const banner = lib.drain(j.session_id).map((line) => typeof line === 'string' ? line : line?.block)
    .filter(Boolean).join('\n');
  const output = {
    ...(banner && { systemMessage: banner }),
    ...result,
    ...(additionalContext && {
      hookSpecificOutput: { ...result?.hookSpecificOutput, hookEventName: event, additionalContext },
    }),
  };
  const update = naming?.finish(title);
  return update?.then(() => output) || output;
}

async function main() {
  try {
    let raw = '';
    process.stdin.setEncoding('utf8');
    for await (const chunk of process.stdin) raw += chunk;
    const output = await run(process.argv[2], JSON.parse(raw));
    process.stdout.write(JSON.stringify(output));
  } catch (error) {
    lib.errorLog('teknesyum-core-codex', error);
  }
}

if (require.main === module) main();
module.exports = { run, patchFiles };
