const fs = require('fs');
const os = require('os');
const path = require('path');

const host = require(path.join(__dirname, '..', 'core', 'hooks', 'host.js'));
const lib = require(path.join(__dirname, '..', 'core', 'hooks', 'lib.js'));

function runTests({ ok, sweep }) {
  const prevCfg = process.env.CLAUDE_CONFIG_DIR;
  const prevIssue = process.env.TEKNESYUM_ISSUE_SESSIZ;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tkc-agy-ad-'));
  const cfg = path.join(dir, 'cfg');
  const repo = path.join(dir, 'DenemeProje');
  fs.mkdirSync(path.join(cfg, 'teknesyum'), { recursive: true });
  fs.mkdirSync(path.join(repo, '.git'), { recursive: true });
  fs.writeFileSync(path.join(repo, 'README.md'), '# DenemeProje\n');
  process.env.CLAUDE_CONFIG_DIR = cfg;
  process.env.TEKNESYUM_ISSUE_SESSIZ = '1';
  try {
    const adOf = (sid) => lib.read(lib.stateFile('ad-' + sid));
    const pendOf = (sid) => lib.read(lib.stateFile('agy-' + lib.safe(sid)));

    const r1 = host.antigravity('PreInvocation', {
      conversationId: 'ag-s1',
      cwd: repo,
      invocationNum: 0,
      lastUserInput: 'ilk oturum baslasin',
    });
    const ad1 = adOf('ag-s1');
    ok('antigravity: first session gets per-app T0 title', ad1 && ad1.title === '--- DenemeProje T0', JSON.stringify(ad1));
    ok('antigravity: PreInvocation output stays strictly within schema', !('sessionTitle' in r1) && (!r1.injectSteps || Array.isArray(r1.injectSteps)), JSON.stringify(r1));

    const t0Files = fs.readdirSync(path.join(cfg, 'teknesyum')).filter((f) => /^t0-.*-antigravity\.json$/.test(f));
    ok('antigravity: T0 seat is stored under antigravity host suffix', t0Files.length === 1, JSON.stringify(t0Files));

    host.antigravity('PreInvocation', {
      conversationId: 'ag-s2',
      cwd: repo,
      invocationNum: 0,
      lastUserInput: 'ayarlar ekraninda renk duzeni bozuk',
    });
    const ad2 = adOf('ag-s2');
    ok('antigravity: second session gets topic title', ad2 && ad2.title === '--- Ayarlar Ekraninda Renk Duzeni', JSON.stringify(ad2));

    const tr = path.join(dir, 'transcript.jsonl');
    const isciPrompt = 'Kök: ' + repo + '\nGörevin: ' + path.join(repo, 'docs', 'isler', '2026-12-28-oturum-adlari', 'gorev-02-antigravity.md') + '\nDosyayı oku.';
    fs.writeFileSync(tr, [
      JSON.stringify({ step_index: 0, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>\neski istem\n</USER_REQUEST>' }),
      JSON.stringify({ step_index: 1, source: 'MODEL', type: 'PLANNER_RESPONSE', content: 'cevap' }),
      JSON.stringify({ step_index: 2, source: 'USER_EXPLICIT', type: 'USER_INPUT', content: '<USER_REQUEST>\n' + isciPrompt + '\n</USER_REQUEST>\n<ADDITIONAL_METADATA>\nzaman\n</ADDITIONAL_METADATA>' }),
    ].join('\n') + '\n');

    ok('antigravity: agyPrompt reads latest USER_INPUT from transcriptPath when lastUserInput is empty', host.agyPrompt({ transcriptPath: tr }) === isciPrompt, host.agyPrompt({ transcriptPath: tr }));

    host.antigravity('PreInvocation', {
      conversationId: 'ag-s3',
      cwd: repo,
      invocationNum: 0,
      transcriptPath: tr,
    });
    const ad3 = adOf('ag-s3');
    ok('antigravity: transcriptPath fallback runs worker naming rule', ad3 && ad3.title === '--- Oturum Adlari G02' && ad3.gorev === true, JSON.stringify(ad3));
    ok('antigravity: worker state file is written from transcript fallback', fs.existsSync(lib.stateFile('isci-ag-s3')));

    host.antigravity('PreInvocation', {
      conversationId: 'ag-s4',
      cwd: repo,
      invocationNum: 1,
      lastUserInput: 'ikinci cagrida calismamali',
    });
    ok('antigravity: invocationNum > 0 skips UserPromptSubmit handling', !adOf('ag-s4') && !pendOf('ag-s4'), JSON.stringify({ ad: adOf('ag-s4'), pend: pendOf('ag-s4') }));

    lib.write(lib.stateFile('agy-' + lib.safe('ag-s4')), { prompt: 'onceki', ctx: 'bekleyen uyari' });
    const r4 = host.antigravity('PreInvocation', {
      conversationId: 'ag-s4',
      cwd: repo,
      invocationNum: 2,
      lastUserInput: 'yine calismamali',
    });
    ok('antigravity: invocationNum > 0 still flushes pending PostToolUse context and clears it',
      r4 && Array.isArray(r4.injectSteps) && r4.injectSteps.some((s) => s.systemMessage && s.systemMessage.systemMessage === 'bekleyen uyari') &&
      !pendOf('ag-s4').ctx && !adOf('ag-s4'),
      JSON.stringify({ r4, pend: pendOf('ag-s4'), ad: adOf('ag-s4') }));
  } finally {
    if (prevCfg === undefined) delete process.env.CLAUDE_CONFIG_DIR; else process.env.CLAUDE_CONFIG_DIR = prevCfg;
    if (prevIssue === undefined) delete process.env.TEKNESYUM_ISSUE_SESSIZ; else process.env.TEKNESYUM_ISSUE_SESSIZ = prevIssue;
    sweep(dir);
  }
}

module.exports = runTests;

if (require.main === module) {
  let pass = 0;
  let fail = 0;
  const failures = [];
  const ok = (name, cond, detail) => {
    if (cond) { pass += 1; return; }
    fail += 1;
    failures.push(name + (detail ? '\n    ' + String(detail) : ''));
  };
  const sweep = (d) => { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 3 }); } catch {} };
  runTests({ ok, sweep });
  if (fail) {
    console.error('FAIL ' + fail + '/' + (pass + fail) + '\n  - ' + failures.join('\n  - '));
    process.exit(1);
  }
  console.log('PASS ' + pass + '/' + pass);
}
