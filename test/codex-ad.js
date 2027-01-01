'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { EventEmitter } = require('node:events');
const { PassThrough, Writable } = require('node:stream');
const { prepare, applyName } = require('../adapters/codex/hooks/titles.js');

function requests(id, name, thread, applied) {
  const calls = [];
  const child = new EventEmitter();
  child.stdout = new PassThrough();
  child.kill = () => {};
  child.stdin = new Writable({
    write(chunk, encoding, done) {
      const message = JSON.parse(chunk.toString());
      calls.push(message);
      if (message.id) {
        const result = message.method === 'thread/read' ? { thread } : {};
        child.stdout.write(JSON.stringify({ id: message.id, result }) + '\n');
      }
      done();
    },
  });
  applyName(id, name, applied, () => child);
  child.emit('spawn');
  return calls;
}

function test({ ok, sweep }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'tkc-codex-ad-'));
  const previous = { config: process.env.CLAUDE_CONFIG_DIR, issues: process.env.TEKNESYUM_ISSUE_SESSIZ };
  process.env.CLAUDE_CONFIG_DIR = path.join(root, 'config');
  process.env.TEKNESYUM_ISSUE_SESSIZ = '1';
  try {
    fs.cpSync(path.join(__dirname, '..', 'core'), path.join(root, 'core'), { recursive: true });
    fs.cpSync(path.join(__dirname, '..', 'adapters', 'codex', 'hooks'), path.join(root, 'hooks'), { recursive: true });
    fs.writeFileSync(path.join(root, 'README.md'), '# Deneme Projesi\n');
    const { run } = require(path.join(root, 'hooks', 'codex.js'));
    const lib = require(path.join(root, 'core', 'hooks', 'lib.js'));
    const { ad } = require(path.join(root, 'core', 'hooks', 'mod.js'));
    const names = new Map();
    const updates = [];
    let available = true;
    const naming = (event, input) => prepare(event, input, lib, (id) => names.get(id), (id, name) => {
      updates.push([id, name]);
      if (available) names.set(id, name);
      return available;
    });
    const ask = (id, prompt, event = 'UserPromptSubmit') => run(event, {
      cwd: root, session_id: id, prompt, last_assistant_message: 'Tamam',
    }, naming);

    const t0 = randomUUID();
    const first = 'Gereksinimleri gözden geçir';
    ok('Claude kendi yönetici koltuğunu alır', ad({ session_id: randomUUID(), cwd: root }, first) === '--- Deneme Projesi T0');
    names.set(t0, first);
    const output = ask(t0, first);
    ok('Codex ayrı T0 koltuğunu alır', names.get(t0) === '--- Deneme Projesi T0');
    ok('Oturum adı kanca çıktısına ve model bağlamına girmez', !JSON.stringify(output).includes('--- Deneme Projesi T0'));
    ask(t0, first);
    ask(t0, undefined, 'Stop');
    ok('Ad aynı kaldığında yeni çağrı yapılmaz', updates.length === 1);

    const job = randomUUID();
    ask(job, 'Oturum listesi');
    ok('Sonraki oturum iş adını alır', names.get(job) === '--- Deneme Projesi Oturum Listesi');

    const worker = randomUUID();
    const jobPrompt = 'Kök: C:\\Projeler\\Çok Uzun Bir Codex Örnek Projesi\\Alt Klasör\n' +
      'Görevin: C:\\Projeler\\docs\\isler\\2026-12-28-oturum-adlari\\gorev-01-codex.md';
    const defaultName = jobPrompt.slice(0, 59).trimEnd() + '…';
    names.set(worker, defaultName);
    ask(worker, jobPrompt);
    ok('Kısaltılmış otomatik ad işçi adına yer açar', names.get(worker) === '--- Alt Klasör Oturum Adlari G01');
    names.set(worker, defaultName);
    ask(worker, undefined, 'Stop');
    const afterStop = updates.length;
    ask(worker, undefined, 'Stop');
    ok('Stop otomatik ad tekrar gelirse işçi adını bir kez uygular',
      names.get(worker) === '--- Alt Klasör Oturum Adlari G01' && updates.length === afterStop);

    names.set(worker, '--- Sahibin Adı');
    ask(worker, jobPrompt);
    ask(worker, undefined, 'Stop');
    ok('Sahibin elle koyduğu ad önek taşısa da korunur',
      names.get(worker) === '--- Sahibin Adı' && updates.length === afterStop);

    const gercek = 'Kök: C:\\Users\\Administrator\\Desktop\\Projeler\\Atlas\\\nGörevin: C:\\Users\\Administrator\\Desktop\\Projeler\\Atlas\\docs\\isler\\2027-01-01-golge\\gorev-01-codex.md\\\nDosyayı oku.';
    const duzAd = gercek.replace(/\\\n/g, ' ').slice(0, 59).trimEnd() + '…';
    const flat = randomUUID();
    names.set(flat, duzAd);
    ask(flat, gercek);
    ok('Satırları birleştirilmiş önizleme elle konmuş ad sayılmaz', names.get(flat) === '--- Atlas Golge G01', names.get(flat) + ' | ' + duzAd);
    const yazilan = requests(flat, '--- Atlas Golge G01', { id: flat, name: duzAd, preview: gercek });
    ok('Resmi çağrı da birleştirilmiş önizlemenin üstüne yazar', yazilan.length === 4);

    const retry = randomUUID();
    available = false;
    const failed = ask(retry, jobPrompt);
    available = true;
    ask(retry, undefined, 'Stop');
    ok('İlk çağrı başarısızsa istem ilerler ve Stop tekrar dener', !failed.decision && names.get(retry) === '--- Alt Klasör Oturum Adlari G01');

    const desired = '--- Alt Klasör Oturum Adlari G01';
    const rpc = requests(worker, desired, { id: worker, name: defaultName, preview: jobPrompt });
    ok('Resmi çağrı el sıkışır ve doğru oturumu okuyup adlandırır',
      rpc.map((call) => call.method).join(',') === 'initialize,initialized,thread/read,thread/name/set' &&
      rpc[2].params.threadId === worker && rpc[2].params.includeTurns === false &&
      rpc[3].params.threadId === worker && rpc[3].params.name === desired);
    for (const name of ['Sahibin adı', 'Kök: C:\\Projeler\\Çok Uzun Bir…', desired]) {
      const readOnly = requests(worker, desired, { id: worker, name, preview: jobPrompt });
      ok('Resmi okumadaki ad için yazma gerekmez: ' + name, readOnly.length === 3);
    }
  } finally {
    if (previous.config === undefined) delete process.env.CLAUDE_CONFIG_DIR;
    else process.env.CLAUDE_CONFIG_DIR = previous.config;
    if (previous.issues === undefined) delete process.env.TEKNESYUM_ISSUE_SESSIZ;
    else process.env.TEKNESYUM_ISSUE_SESSIZ = previous.issues;
    sweep(root);
  }
}

if (require.main === module) {
  test({
    ok(name, condition, note) {
      console.log((condition ? 'OK ' : 'FAIL ') + name + (condition || !note ? '' : ' ' + note));
      if (!condition) process.exitCode = 1;
    },
    sweep(dir) { fs.rmSync(dir, { recursive: true, force: true }); },
  });
}

module.exports = test;
