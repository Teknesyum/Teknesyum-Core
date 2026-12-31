#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { main, read, merge, settings, stateFile, errorLog, t, banner, say, replyLang, lang } = require('./lib.js');
const count = require('./count.js');
const { file, sum } = count;

function off() {
  return settings().evidence === false || process.env.TEKNESYUM_KANIT === '0';
}

const CODE = /\.(js|mjs|cjs|jsx|ts|tsx|py|go|rs|java|rb|php|c|h|cc|cpp|cs|swift|kt|sh|bash|ps1|sql|json|ya?ml|toml)$/i;
const ITEM = /^\s*[-*]\s+\S/;
const DONE = /^\s*[-*]\s+\[[xX]\]/;
const REASON = /\s(—|–|--)\s+\S/;

function code(st) {
  return Object.keys(st.files || {}).filter((n) => CODE.test(n));
}

function proven(st, now) {
  return (st.tests || []).some((r) => r.ok !== false && r.sum === now);
}

const TR_CHARS = /[çğışöüÇĞİŞÖÜ]/;
const TR_WORDS = new Set(['ve', 'bir', 'bu', 'için', 'ile', 'da', 'de', 'değil', 'olarak', 'var', 'yok', 'ama', 'çok', 'daha', 'gibi', 'sonra', 'şimdi', 'ne', 'mi', 'ya', 'her', 'kez', 'yani']);
const EN_WORDS = new Set(['the', 'and', 'is', 'are', 'was', 'to', 'of', 'for', 'with', 'that', 'this', 'it', 'in', 'on', 'not', 'now', 'be', 'so', 'but', 'you', 'we', 'i', 'have', 'has', 'what', 'which', 'from']);

function english(text) {
  const prose = String(text || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\S*[\/\\]\S*/g, ' ');
  const words = prose.toLowerCase().match(/[a-zçğıöşü']+/g) || [];
  if (words.length < 25) return false;
  let en = 0;
  let tr = 0;
  for (const w of words) {
    if (EN_WORDS.has(w)) en += 1;
    else if (TR_WORDS.has(w) || TR_CHARS.test(w)) tr += 1;
  }
  return en >= 5 && en > tr * 3;
}

const ASK = /^\s*(?:#{1,6}\s*|\*\*)(Senden istediklerim|What I need from you)\b/im;
const WIPE = /\bRemove-Item\b|\brm\s+-\S*[rf]|\brmdir\b|\brd\s+\/s\b|\bdel\s+\/[sfq]\b/i;

function sil(j) {
  const said = typeof j.last_assistant_message === 'string' ? j.last_assistant_message : require('./defter.js').lastText(j);
  const m = ASK.exec(String(said || ''));
  if (!m || !WIPE.test(said.slice(m.index))) return '';
  return t('dur.sil');
}

const OZET = /^\s*#{1,6}\s*(Özet|Summary)\s*$/im;
const UZUN = 5;

function uyanis(o) {
  if (!o || o.type !== 'user' || o.isSidechain || !o.message) return false;
  const c = o.message.content;
  return typeof c === 'string' ? /^\s*<task-notification/.test(c) : Array.isArray(c) && c.some((x) => x && x.type === 'text' && /^\s*<task-notification/.test(x.text || ''));
}

function ozetli(o) {
  if (!o || o.type !== 'assistant' || o.isSidechain || !o.message || !Array.isArray(o.message.content)) return false;
  return o.message.content.some((x) => x && x.type === 'text' && OZET.test(x.text || ''));
}

function kapanis(j) {
  if (settings().closing === false) return '';
  const kitap = require('./kitap.js');
  const f = kitap.transcript(j);
  if (!f) return '';
  const list = kitap.entries(f);
  let at = -1;
  for (let i = list.length - 1; i >= 0; i--) if (uyanis(list[i])) { at = i; break; }
  if (at >= 0) for (let i = at - 1; i >= 0 && !kitap.prompt(list[i]); i--) if (ozetli(list[i])) return '';
  const n = kitap.turn(list.slice(at)).uses.length;
  if (n < UZUN) return '';
  const said = typeof j.last_assistant_message === 'string' ? j.last_assistant_message : require('./defter.js').lastText(j);
  if (OZET.test(String(said || ''))) return '';
  return t('dur.kapanis').replace('%N', String(n));
}

function language(j) {
  if (settings().langCheck === false || replyLang() !== 'tr') return '';
  const said = typeof j.last_assistant_message === 'string' ? j.last_assistant_message : require('./defter.js').lastText(j);
  if (!english(said)) return '';
  say(j.session_id, banner('banner.lang'));
  return t('dur.lang');
}

const TELIF = /telif|şarkı sözü|şarkı sözlerini|copyright|lyrics|çoğalt|reproduc/i;
const YIL = /(?:^|[^\d])(?:1\d{3}|20\d{2})(?!\d)/;

const CUBUK = /[█▰][█░▰▱▓▒]{3,}[^\n]{0,16}%/;
const ANLATIM = /statusline|durum satır/i;
const ELLE = /(?:[İI]lerleme|ilerleme|Progress|progress)\b[^\n]{0,24}(?:%\s?\d{1,3}\b|\b\d{1,3}\s?%)/;

function cubuk(j) {
  const s = typeof j.last_assistant_message === 'string' ? j.last_assistant_message : require('./defter.js').lastText(j);
  if (!s || !(CUBUK.test(s) || ELLE.test(s)) || ANLATIM.test(s)) return '';
  say(j.session_id, banner('banner.cubuk'));
  return t('dur.cubuk');
}

function olgu(j) {
  if (settings().olgu === false) return '';
  const s = typeof j.last_assistant_message === 'string' ? j.last_assistant_message : require('./defter.js').lastText(j);
  if (!s || !TELIF.test(s) || YIL.test(s) || !require('./mod.js').RET.test(s)) return '';
  say(j.session_id, banner('banner.olgu'));
  return t('dur.olgu');
}

function said(a) {
  const p = a.prompt;
  if (typeof p === 'string') return p;
  return Array.isArray(p) ? p.filter((x) => x && x.type === 'text').map((x) => x.text).join('\n') : '';
}

function queued(j) {
  const kitap = require('./kitap.js');
  const file = kitap.transcript(j);
  if (!file) return [];
  const list = kitap.entries(file);
  let at = -1;
  for (let i = list.length - 1; i >= 0; i--) if (kitap.prompt(list[i])) { at = i; break; }
  const out = [];
  for (const o of list.slice(at + 1)) {
    const a = o && o.type === 'attachment' && o.attachment;
    if (!a || a.type !== 'queued_command' || a.isMeta || o.isSidechain) continue;
    if (a.commandMode && a.commandMode !== 'prompt') continue;
    const text = said(a).trim();
    if (!text || /^<[a-z-]+[\s>]/i.test(text)) continue;
    out.push(text);
  }
  return out;
}

function late(j, want) {
  let extra = [];
  try { extra = queued(j); } catch {}
  if (!extra.length) return { want, extra };
  const { items } = require('./mod.js');
  const base = want && want.n ? want.n : 1;
  const n = extra.reduce((s, q) => s + Math.max(1, items(q)), base);
  return { want: { n }, extra };
}

function quote(extra) {
  return extra.map((q) => '> ' + q.replace(/\s+/g, ' ').slice(0, 140)).join('\n');
}

function jobs(j) {
  const mark = stateFile('jobs-' + String(j.session_id || 'none'));
  let want = null;
  try { want = JSON.parse(fs.readFileSync(mark, 'utf8')); fs.unlinkSync(mark); } catch {}
  if (settings().jobs === false) return '';
  const got = late(j, want);
  want = got.want;
  const tail = got.extra.length ? '\n' + t('dur.queued').replace('%N', String(got.extra.length)) + '\n' + quote(got.extra) : '';
  const r = jobsOf(j, want);
  return r ? r + tail : '';
}

function jobsOf(j, want) {
  let body = null;
  const cwd = j.cwd || process.cwd();
  const rel = require('./defter.js').jobsFile(cwd, j.session_id, false);
  const named = (s) => s.replace('.claude/jobs.md', rel.split(path.sep).join('/'));
  try { body = fs.readFileSync(path.join(cwd, rel), 'utf8'); } catch {}
  if (body === null) {
    if (!want || !want.n) return '';
    say(j.session_id, banner('banner.jobsMissing', { '%N': want.n }));
    return named(t('dur.jobsMissing')).replace('%N', String(want.n));
  }
  const rows = body.split(/\r?\n/).filter((l) => ITEM.test(l));
  if (want && want.n > rows.length) {
    say(j.session_id, banner('banner.jobsShort', { '%N': want.n, '%M': rows.length }));
    return named(t('dur.jobsShort')).replace('%N', String(want.n)).replace('%M', String(rows.length));
  }
  const left = rows.filter((l) => !DONE.test(l) && !REASON.test(l)).map((l) => l.trim());
  if (!left.length) return '';
  say(j.session_id, banner('banner.jobsOpen', { '%N': left.length }));
  return named(t('dur.jobs')).replace('%N', String(left.length)) + '\n' + left.join('\n');
}

function evidence(j) {
  if (off()) return '';
  const f = file(j);
  const st = read(f);
  if (!st) return '';
  if (!code(st).length) return '';
  const seq = Number(st.seq) || 0;
  if (seq === st.stopSeq) return '';
  const now = sum(st.cwd || j.cwd || process.cwd(), code(st));
  merge(f, { stopSum: now, stopSeq: seq });
  if (st.stopSum === now || proven(st, now)) return '';
  say(j.session_id, banner('banner.evidence', { '%N': code(st).length }));
  return t('dur.evidence');
}

const UI = /\.(tsx|jsx|vue|svelte|css|scss|less|html|axaml|xaml)$/i;
const WRITES = /^(Write|Edit|MultiEdit|NotebookEdit)$/;

function desktop(cwd, files) {
  if (files.some((f) => /\.(axaml|xaml)$/i.test(f))) return true;
  if (fs.existsSync(path.join(cwd, 'src-tauri'))) return true;
  try { return /"electron"/.test(fs.readFileSync(path.join(cwd, 'package.json'), 'utf8')); } catch { return false; }
}

function shot(u, native) {
  const n = String(u.name || '');
  const i = JSON.stringify(u.input || {});
  if (/computer-use__(screenshot|zoom)$/.test(n)) return true;
  if (/computer-use__computer_batch$/.test(n)) return /screenshot/.test(i);
  if (n === 'Read') return /\.(png|jpe?g|webp|bmp)"/i.test(i);
  if (n === 'Bash' || n === 'PowerShell') return /screenshot|CopyFromScreen|ekran.?goruntu/i.test(i);
  if (native) return false;
  return /Browser|chrome|preview/i.test(n) && /screenshot/.test(n + i);
}

function ui(j) {
  if (settings().ui === false) return '';
  const kitap = require('./kitap.js');
  const file = kitap.transcript(j);
  if (!file) return '';
  const { id, uses } = kitap.turn(kitap.entries(file));
  const edits = uses.map((u, k) => ({ k, f: String((u.input || {}).file_path || '') })).filter((e) => WRITES.test(uses[e.k].name) && UI.test(e.f));
  if (!edits.length) return '';
  const cwd = j.cwd || process.cwd();
  const native = desktop(cwd, edits.map((e) => e.f));
  if (uses.slice(edits[edits.length - 1].k + 1).some((u) => shot(u, native))) return '';
  const mark = stateFile('ui-' + String(j.session_id || 'none'));
  if (read(mark) && read(mark).turn === id) return '';
  try { require('./lib.js').write(mark, { turn: id }); } catch {}
  say(j.session_id, banner('banner.ui', { '%N': edits.length }));
  return t(native ? 'dur.uiNative' : 'dur.ui');
}

function sira(j) {
  const f = stateFile('sira-' + String(j.session_id || 'none'));
  let want = [];
  try { want = JSON.parse(fs.readFileSync(f, 'utf8')); fs.unlinkSync(f); } catch {}
  if (!want.length) return '';
  const defter = require('./defter.js');
  let body = '';
  try { body = fs.readFileSync(path.join(j.cwd || process.cwd(), defter.LEDGER), 'utf8'); } catch {}
  const left = body.split(/\r?\n/).filter((l) => ITEM.test(l) && !DONE.test(l) && want.includes(defter.job(l))).map((l) => l.trim());
  return left.length ? t('dur.queued').replace('%N', String(left.length)) + '\n' + left.join('\n') : '';
}

const LINK = /\[[^\]\n]*\]\(<?([^)\s>]+)>?\)/g;

function icinde(p, roots) {
  const a = path.resolve(p).toLowerCase();
  return roots.some((r) => { const b = path.resolve(r).toLowerCase(); return a === b || a.startsWith(b + path.sep); });
}

function hedef(raw, cwd) {
  let s = raw.replace(/#.*$/, '').replace(/:\d+(?::\d+)?$/, '');
  try { s = decodeURIComponent(s); } catch {}
  if (/^file:\/\/\/?/i.test(s)) s = s.replace(/^file:\/\/\/?/i, '');
  return path.isAbsolute(s) || /^[a-z]:[\\/]/i.test(s) ? path.resolve(s) : path.resolve(cwd, s);
}

function kokler(j, cwd) {
  const st = read(file(j)) || {};
  return [...new Set([cwd, st.cwd].filter(Boolean))];
}

function acilmaz(paths, cwd, roots = [cwd]) {
  return [...new Set(paths)].filter((p) => !(fs.existsSync(p) && icinde(p, roots)) && !roots.filter((r) => r !== cwd).some((r) => { const q = path.resolve(r, path.relative(cwd, p)); return fs.existsSync(q) && icinde(q, [r]); }));
}

function baglanti(j) {
  if (settings().links === false) return '';
  const s = typeof j.last_assistant_message === 'string' ? j.last_assistant_message : require('./defter.js').lastText(j);
  if (!s) return '';
  const cwd = j.cwd || process.cwd();
  const raw = [...s.replace(/```[\s\S]*?```/g, '').matchAll(LINK)].map((m) => m[1]).filter((x) => !/^(https?:|mailto:|#)/i.test(x));
  const bad = acilmaz(raw.map((x) => hedef(x, cwd)), cwd, kokler(j, cwd));
  return bad.length ? t('dur.links').replace('%CWD', cwd) + '\n' + bad.map((p) => '- ' + p).join('\n') : '';
}

const ISTEK = /^\s*#{1,6}\s*(Senden istediklerim|Senden bekleyenler|What I need from you)\s*$/im;
const UZANTI = /[^\s`()[\]<>"'*|,;]+\.(md|docx?|pdf|pptx?|xlsx?|csv|json|jsonl|js|ts|tsx|txt|png|jpe?g|svg|html?|ps1|sh|cs|py|xaml|mp4|zip)\b/gi;

function son(j) {
  return String((typeof j.last_assistant_message === 'string' ? j.last_assistant_message : require('./defter.js').lastText(j)) || '');
}

function ayirici(j) {
  const s = son(j);
  const m = ISTEK.exec(s);
  if (!m) return '';
  let body = s.slice(m.index + m[0].length);
  const next = /^\s*#{1,6}\s/m.exec(body);
  if (next) body = body.slice(0, next.index);
  const items = body.split(/^(?=\d+[.)]\s)/m).filter((x) => /^\d+[.)]\s/.test(x));
  return items.length >= 2 && items.slice(0, -1).some((x) => !/^\s*-{3,}\s*$/m.test(x)) ? t('dur.ayirici') : '';
}

function yalin(j) {
  if (settings().links === false) return '';
  const s = son(j);
  if (!s) return '';
  const cwd = j.cwd || process.cwd();
  const text = s.replace(/```[\s\S]*?```/g, '');
  const linked = new Set([...text.matchAll(LINK)].map((m) => hedef(m[1], cwd).toLowerCase()));
  const bare = text.replace(/\[[^\]\n]*\]\((<[^>\n]*>|[^)\n]*)\)/g, ' ');
  const cand = [];
  for (const m of bare.matchAll(/`([^`\n]+)`/g)) if (/[\\/]|\.[a-z0-9]{1,5}(:\d+)?$/i.test(m[1])) cand.push(m[1].trim());
  for (const m of bare.replace(/`[^`\n]*`/g, ' ').matchAll(UZANTI)) cand.push(m[0]);
  const out = [];
  for (const c of cand) {
    if (/^(https?:|~|\$|-)/i.test(c)) continue;
    const p = hedef(c.replace(/[\\/]+$/, ''), cwd);
    if (!icinde(p, [cwd]) || p.toLowerCase() === path.resolve(cwd).toLowerCase() || !fs.existsSync(p) || linked.has(p.toLowerCase())) continue;
    out.push(path.relative(cwd, p).replace(/\\/g, '/'));
  }
  const defter = path.join(cwd, '.claude', 'acik.md');
  if (/\bdefter/i.test(bare) && fs.existsSync(defter) && !linked.has(defter.toLowerCase())) out.push('.claude/acik.md');
  const u = [...new Set(out)];
  return u.length ? t('dur.yalin') + '\n' + u.map((p) => '- ' + p).join('\n') : '';
}

function kart(j) {
  if (j.hook_event_name !== 'PreToolUse' || j.tool_name !== 'SendUserFile' || settings().links === false) return null;
  const cwd = j.cwd || process.cwd();
  const files = ((j.tool_input && j.tool_input.files) || []).map((x) => hedef(String(x), cwd));
  const bad = acilmaz(files, cwd);
  if (!bad.length) return null;
  return { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: t('dur.links').replace('%CWD', cwd) + '\n' + bad.map((p) => '- ' + p).join('\n') } };
}

const ALICI = /(^|[^\p{L}\d])(codex|antigravity|gemini|ag)(?=$|[^\p{L}\d])/iu;
const TASI = /yapıştır|ilet|gönder|istem|prompt|paste|send|\bver\b/iu;

function elden(j) {
  if (j._host && j._host !== 'claude') return '';
  const s = son(j);
  if (!s.includes('```')) return '';
  let once = 0;
  let var_ = false;
  for (const m of s.matchAll(/^[ \t]*```([^\n]*)\n([\s\S]*?)^[ \t]*```/gm)) {
    const giris = s.slice(once, m.index).split('\n').filter((l) => l.trim()).slice(-2).join('\n');
    once = m.index + m[0].length;
    if (/^(?:text|txt|md|markdown)?$/i.test(m[1].trim()) && m[2].trim().length > 200 && !/^\s*Kök:[^\n]+\n\s*Görevin:/.test(m[2]) && ALICI.test(giris) && TASI.test(giris)) var_ = true;
  }
  if (!var_) return '';
  const mark = stateFile('elden-' + String(j.session_id || 'none'));
  if (fs.existsSync(mark)) return '';
  try { fs.mkdirSync(path.dirname(mark), { recursive: true }); fs.writeFileSync(mark, '1'); } catch {}
  const m = require('../strings-is.json').elden;
  return (m[lang()] || m.en).replace('%S', path.join(__dirname, '..', 'scripts', 'is.js').replace(/\\/g, '/'));
}

function decide(j) {
  if (j.hook_event_name !== 'Stop') return null;
  if (j.stop_hook_active) return null;
  const is = !!read(stateFile('isci-' + String(j.session_id || 'none')));
  const why = [olgu(j), cubuk(j), baglanti(j), is ? '' : yalin(j), ayirici(j), sira(j), sil(j), jobs(j), is ? '' : require('./defter.js').short(j), evidence(j), ui(j), language(j), is ? '' : kapanis(j), is ? '' : elden(j)].filter(Boolean);
  return why.length ? { decision: 'block', reason: why.join('\n\n') + '\n\n' + t('dur.yalniz') } : null;
}

function stop(j) {
  if (j.hook_event_name === 'PreToolUse') return kart(j);
  if (j.hook_event_name === 'Stop') {
    try { count.handle(j); } catch (e) { errorLog('count.js', e); }
    try { require('./kitap.js').audit(j); } catch (e) { errorLog('kitap.js', e); }
  }
  const out = decide(j);
  if (!out) try { require('./notify.js').done(j); } catch (e) { errorLog('notify.js', e); }
  return out;
}

if (require.main === module) main(stop);

module.exports = { elden, yalin, ayirici, baglanti, kart, hedef, acilmaz, cubuk, CUBUK, olgu, ui, shot, stop, decide, sira, sil, kapanis, proven, off, code, jobs, english, language, CODE };
