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

    const soz = (id, text) => JSON.stringify(host.antigravity('PreInvocation', { conversationId: id, cwd: repo, invocationNum: 0, lastUserInput: text }));
    ok('antigravity: asking for the dashes brings the name format', /--- <(Proje|Project)> T0/.test(soz('ag-b1', 'isminin başına --- da ekle')));
    ok('antigravity: other prompts carry no name format', !/<(Proje|Project)> T0/.test(soz('ag-b2', 'adres satırını düzelt')));
    ok('antigravity: a request to report to Core names log.js', /log\.js/.test(soz('ag-b3', "core'a rapor sun")));

    const t0Files = fs.readdirSync(path.join(cfg, 'teknesyum')).filter((f) => /^t0-.*-antigravity\.json$/.test(f));
    ok('antigravity: T0 seat is stored under antigravity host suffix', t0Files.length === 1, JSON.stringify(t0Files));

    host.antigravity('PreInvocation', {
      conversationId: 'ag-s2',
      cwd: repo,
      invocationNum: 0,
      lastUserInput: 'ayarlar ekraninda renk duzeni bozuk',
    });
    const ad2 = adOf('ag-s2');
    ok('antigravity: second session gets topic title', ad2 && ad2.title === '--- DenemeProje Ayarlar Ekraninda Renk Duzeni', JSON.stringify(ad2));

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
    ok('antigravity: transcriptPath fallback runs worker naming rule', ad3 && ad3.title === '--- DenemeProje Oturum Adlari G02' && ad3.gorev === true, JSON.stringify(ad3));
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

    const ad = require(path.join(__dirname, '..', 'core', 'hooks', 'agy-ad.js'));
    ok('antigravity: only a loopback address gets the token', !!ad.address('127.0.0.1:5387') && !!ad.address('localhost:1') && !!ad.address('[::1]:9') &&
      !ad.address('example.com:80') && !ad.address('127.0.0.1.example.com:80') && !ad.address('localhost:80@example.com:80') && !ad.address(''));
    const calls = [];
    const fake = (sonuc) => (...a) => { calls.push(a); return sonuc; };
    ad.apply('ag-n1', '--- Bir', true, fake('oldu'));
    ad.apply('ag-n1', '--- Bir', true, fake('oldu'));
    ok('antigravity: an unchanged name makes one call', calls.length === 1);
    ad.apply('ag-n1', '--- Iki', true, fake('hata'));
    ad.apply('ag-n1', '', true, fake('oldu'));
    ok('antigravity: a failed rename is tried again on the next prompt', calls.length === 3 && calls[2][1] === '--- Iki' && calls[2][2] === '--- Bir');
    ad.apply('ag-n1', '--- Uc', true, fake('elle'));
    ad.apply('ag-n1', '--- Dort', true, fake('oldu'));
    ok('antigravity: a hand-set name ends renaming', calls.length === 4);
    ad.apply('ag-n7', '--- Dokuz', true, fake('ortam-yok'));
    let eski;
    const gor = (s, b, a) => { eski = a; return 'oldu'; };
    ad.apply('ag-n7', '', false, gor, true);
    ok('antigravity: right after the request the title the app wrote itself is replaced', eski === '*', eski);
    ad.apply('ag-n8', '--- On', true, fake('ortam-yok'));
    lib.write(lib.stateFile('baslik-agy-ag-n8'), { ...lib.read(lib.stateFile('baslik-agy-ag-n8')), at: Date.now() - 3600000 });
    ad.apply('ag-n8', '', false, gor, true);
    ok('antigravity: a late command respects the title it finds', eski === undefined, eski);
    const soru = ad.apply('ag-n3', '--- Alti', true, fake('ortam-yok'));
    ok('antigravity: without the address the agent is asked once', /--session ag-n3/.test(soru) && ad.apply('ag-n3', '--- Alti', true, fake('ortam-yok')) === '', soru);
    ok('antigravity: outside the desktop app nothing is asked', ad.apply('ag-n6', '--- Sekiz', false, fake('ortam-yok')) === '');
    ok('antigravity: a name that arrives leaves no request', ad.apply('ag-n4', '--- Yedi', true, fake('oldu')) === '');
    const server = path.join(dir, 'server.js');
    const log = path.join(dir, 'calls.jsonl');
    const portFile = path.join(dir, 'port');
    fs.writeFileSync(server, `const fs=require('fs');const t={};
require('http').createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{const j=JSON.parse(b);
fs.appendFileSync(${JSON.stringify(log)},JSON.stringify({url:q.url,token:q.headers['x-antigravity-csrf-token'],j})+'\\n');
if(j.annotations)t[j.conversationId]=j.annotations.title;r.end(JSON.stringify(j.annotations?{}:{annotations:{title:t[j.conversationId]||''}}));});})
.listen(0,'127.0.0.1',function(){fs.writeFileSync(${JSON.stringify(portFile)},String(this.address().port));});setTimeout(()=>process.exit(),20000);`);
    const child = require('child_process').spawn(process.execPath, [server], { stdio: 'ignore', windowsHide: true });
    const prevEnv = [process.env.ANTIGRAVITY_LS_ADDRESS, process.env.ANTIGRAVITY_CSRF_TOKEN];
    try {
      for (let i = 0; i < 100 && !(fs.existsSync(portFile) && fs.readFileSync(portFile, 'utf8')); i += 1) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
      process.env.ANTIGRAVITY_LS_ADDRESS = '127.0.0.1:' + fs.readFileSync(portFile, 'utf8');
      process.env.ANTIGRAVITY_CSRF_TOKEN = 'test-token';
      ad.apply('ag-n2', '--- Deneme');
      const rows = fs.readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
      ok('antigravity: the name is read first, then written with the token in a header', rows.length === 2 && /GetConversation$/.test(rows[0].url) &&
        /UpdateConversation$/.test(rows[1].url) && rows[1].token === 'test-token' && rows[1].j.annotations.title === '--- Deneme' && rows[1].j.conversationId === 'ag-n2', JSON.stringify(rows));
      ad.apply('ag-n5', '--- Bes', true, fake('ortam-yok'));
      require('child_process').spawnSync(process.execPath, [path.join(__dirname, '..', 'core', 'hooks', 'agy-ad.js'), '--session', 'ag-n5'], { windowsHide: true });
      ok('antigravity: the command the agent runs sets the stored name', (lib.read(lib.stateFile('baslik-agy-ag-n5')) || {}).sonuc !== 'ortam-yok' && /--- Bes/.test(fs.readFileSync(log, 'utf8').split('\n').slice(2).join('')));
      const kept = fs.readFileSync(lib.stateFile('baslik-agy-ag-n2'), 'utf8');
      ok('antigravity: the token is never stored', /"oldu"/.test(kept) && !/test-token/.test(kept), kept);
    } finally {
      child.kill();
      for (const [i, k] of ['ANTIGRAVITY_LS_ADDRESS', 'ANTIGRAVITY_CSRF_TOKEN'].entries()) if (prevEnv[i] === undefined) delete process.env[k]; else process.env[k] = prevEnv[i];
    }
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
