const http = require('http');
const { spawnSync } = require('child_process');
const lib = require('./lib.js');

const SERVICE = '/product.v1.ConversationService/';
const TIMEOUT = 1500;
const ILK = 5 * 60000;
const HER = '*';

function address(value) {
  const m = /^(127\.0\.0\.1|localhost|\[::1\]):(\d{1,5})$/.exec(String(value || '').trim());
  return m ? { host: m[1].replace(/[[\]]/g, ''), port: Number(m[2]) } : null;
}

function call(method, body) {
  const at = address(process.env.ANTIGRAVITY_LS_ADDRESS);
  return new Promise((resolve, reject) => {
    const req = http.request({
      ...at, path: SERVICE + method, method: 'POST', agent: false,
      headers: { 'Content-Type': 'application/json', 'Connect-Protocol-Version': '1', 'x-antigravity-csrf-token': process.env.ANTIGRAVITY_CSRF_TOKEN },
    }, (res) => {
      let raw = '';
      res.setEncoding('utf8');
      res.on('data', (d) => (raw += d));
      res.on('end', () => {
        if (res.statusCode !== 200) return reject(new Error('http ' + res.statusCode));
        try { resolve(JSON.parse(raw || '{}')); } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.end(JSON.stringify(body));
  });
}

async function rename(conversationId, title, applied) {
  const found = await call('GetConversation', { conversationId });
  const now = ((found.conversation || found).annotations || {}).title || '';
  if (now === title) return 'oldu';
  if (now && applied !== HER && now !== applied) return 'elle';
  await call('UpdateConversation', { conversationId, annotations: { title } });
  return 'oldu';
}

function child(session, title, applied) {
  if (!process.env.ANTIGRAVITY_CSRF_TOKEN || !address(process.env.ANTIGRAVITY_LS_ADDRESS)) return 'ortam-yok';
  const r = spawnSync(process.execPath, [__filename, session, title, applied || ''], { encoding: 'utf8', windowsHide: true, timeout: TIMEOUT + 300, stdio: ['ignore', 'pipe', 'ignore'] });
  return String(r.stdout || '').trim() || 'hata';
}

function ask(session) {
  const s = require('../strings-agy.json').ask;
  return (s[lib.lang()] || s.en).replace('%F', () => __filename.replace(/\\/g, '/')).replace('%S', () => session);
}

function apply(session, generated, app = false, run = child, own = false) {
  const file = lib.stateFile('baslik-agy-' + lib.safe(session));
  const st = lib.read(file) || {};
  const title = generated || st.title;
  if (!title || (title === st.applied) || st.sonuc === 'elle') return '';
  const taze = own && !st.applied && Date.now() - (st.at || 0) < ILK;
  const sonuc = run(session, title, taze ? HER : st.applied);
  const soru = app && sonuc === 'ortam-yok' && st.soruldu !== title && /^[\w-]+$/.test(session);
  lib.write(file, { title, applied: sonuc === 'oldu' ? title : st.applied, sonuc, soruldu: soru ? title : st.soruldu, at: soru ? Date.now() : st.at });
  return soru ? ask(session) : '';
}

if (require.main === module) {
  const own = process.argv[2] === '--session';
  if (!own) setTimeout(() => process.exit(0), TIMEOUT);
  if (own) {
    apply(String(process.argv[3] || ''), '', false, child, true);
    process.exit(0);
  }
  rename(...process.argv.slice(2)).then((s) => { process.stdout.write(s, () => process.exit(0)); }, () => process.exit(0));
}

module.exports = { apply, address, rename };
