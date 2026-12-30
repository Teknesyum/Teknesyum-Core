#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { configRoot } = require('../hooks/lib.js');

const argv = process.argv.slice(2);

function arg(name) {
  const i = argv.indexOf('--' + name);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : null;
}

function out(lines, code) {
  process.stdout.write(lines.join('\n') + '\n');
  process.exitCode = code || 0;
}

function stop(lines) {
  return out(lines, 2);
}

function prefsDir() {
  return path.join(configRoot(), 'teknesyum', 'prefs');
}

function licenseDir() {
  return path.resolve(__dirname, '..', 'assets', 'licenses');
}

function root() {
  return path.resolve(arg('root') || process.cwd());
}

function licenses() {
  try {
    return fs.readdirSync(licenseDir()).filter((f) => f.endsWith('.txt')).map((f) => f.replace(/\.txt$/, ''));
  } catch {
    return [];
  }
}

function writeLicense() {
  const spdx = arg('spdx') || 'AGPL-3.0-or-later';
  const src = path.join(licenseDir(), spdx + '.txt');
  if (!fs.existsSync(src))
    return stop(['Unknown license: ' + spdx, 'Available: ' + licenses().join(', ')]);

  const dst = path.join(root(), 'LICENSE');
  if (fs.existsSync(dst) && !argv.includes('--force'))
    return stop(['LICENSE already exists. Pass --force to replace it.']);

  fs.copyFileSync(src, dst);
  const touched = ['LICENSE'];

  for (const f of ['package.json', path.join('core', '.claude-plugin', 'plugin.json'), path.join('.claude-plugin', 'plugin.json')]) {
    const p = path.join(root(), f);
    if (!fs.existsSync(p)) continue;
    try {
      const j = JSON.parse(fs.readFileSync(p, 'utf8'));
      if (j.license === spdx) continue;
      j.license = spdx;
      fs.writeFileSync(p, JSON.stringify(j, null, 2) + '\n', 'utf8');
      touched.push(f);
    } catch {}
  }

  return out(['Wrote ' + spdx + ': ' + touched.join(', '), 'The license text was copied, not written by a model.']);
}

function readBlock(name) {
  try {
    return fs.readFileSync(path.join(prefsDir(), name), 'utf8').replace(/\s*$/, '');
  } catch {
    return null;
  }
}

function writeSignature() {
  const block = readBlock('signature.html');
  if (block === null)
    return stop([
      'No signature block: ' + path.join(prefsDir(), 'signature.html'),
      'This is personal and ships with no plugin. Nothing to do.',
    ]);

  const target = path.join(root(), arg('file') || 'README.md');
  if (!fs.existsSync(target)) return stop(['No such file: ' + target]);

  let body = fs.readFileSync(target, 'utf8');
  const mark = '<!-- signature -->';
  const payload = mark + '\n' + block + '\n';

  if (body.includes(mark)) {
    body = body.replace(new RegExp(mark + '[\\s\\S]*$'), payload);
  } else {
    body = body.replace(/\s*$/, '\n\n') + payload;
  }
  fs.writeFileSync(target, body, 'utf8');

  const copied = [];
  const assets = path.join(prefsDir(), 'assets');
  if (fs.existsSync(assets)) {
    const dst = path.join(root(), 'assets');
    fs.mkdirSync(dst, { recursive: true });
    for (const f of fs.readdirSync(assets)) {
      fs.copyFileSync(path.join(assets, f), path.join(dst, f));
      copied.push('assets/' + f);
    }
  }
  return out(
    ['Signature written into ' + path.relative(root(), target)].concat(
      copied.length ? ['Assets copied: ' + copied.join(', ')] : []
    )
  );
}

function writeLangLink() {
  const pairs = [
    ['README.md', 'README.tr.md', 'badge-lang.svg'],
    ['README.tr.md', 'README.md', 'badge-lang.tr.svg'],
  ];
  const alt = {
    'badge-lang.svg': 'English selected, switch to Türkçe',
    'badge-lang.tr.svg': 'Türkçe seçili, switch to English',
  };
  const mark = '<!-- lang -->';
  const done = [];
  const copied = [];

  const src = path.resolve(__dirname, '..', 'assets');
  const dst = path.join(root(), 'assets');
  for (const f of ['badge-lang.svg', 'badge-lang.tr.svg']) {
    const from = path.join(src, f);
    if (!fs.existsSync(from)) continue;
    fs.mkdirSync(dst, { recursive: true });
    fs.copyFileSync(from, path.join(dst, f));
    copied.push('assets/' + f);
  }

  for (const [self, other, code] of pairs) {
    const p = path.join(root(), self);
    if (!fs.existsSync(p)) continue;
    const line =
      mark +
      '\n\n[<img src="assets/' +
      code +
      '" alt="' +
      alt[code] +
      '" width="124" height="44">](' +
      other +
      ')\n';
    let body = fs.readFileSync(p, 'utf8');
    body = body.includes(mark)
      ? body.replace(new RegExp(mark + '\\n\\n[^\\n]*\\n'), line)
      : line + '\n' + body;
    fs.writeFileSync(p, body, 'utf8');
    done.push(self);
  }
  if (!done.length) return stop(['Neither README.md nor README.tr.md exists here.']);
  return out(
    ['Language toggle written into ' + done.join(', ')].concat(
      copied.length ? ['Assets copied: ' + copied.join(', ')] : []
    )
  );
}

const UI = '0.41.0';
const SHARED = { wpf: ['ortak', 'ortak-net'], avalonia: ['ortak', 'ortak-net'] };
const NEW_REPO = /^(\.git|\.gitignore|\.gitattributes|\.github|\.claude|\.vscode|\.idea|docs|(README|LICENSE|CHANGELOG|AGENTS|CLAUDE)(\..*)?)$/i;

function skeletonDir() {
  return path.resolve(__dirname, '..', 'iskelet');
}

function targets() {
  try {
    return fs.readdirSync(skeletonDir()).filter((d) => !d.startsWith('ortak')).sort();
  } catch {
    return [];
  }
}

function walk(dir, base = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(path.join(dir, e.name), base + e.name + '/') : [base + e.name]
  );
}

function slug(name) {
  const map = { ı: 'i', ş: 's', ğ: 'g', ç: 'c', ö: 'o', ü: 'u' };
  const s = name.toLocaleLowerCase('tr').replace(/[ışğçöü]/g, (c) => map[c]).normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return /^[a-z]/.test(s) ? s : ('app-' + s).replace(/-$/, '');
}

function writeSkeleton() {
  const target = argv[1];
  if (!targets().includes(target)) return stop(['Usage: scaffold.js iskelet <' + targets().join('|') + '> [--ad <name>] [--root <dir>]']);
  const dir = root();
  const name = (arg('ad') || path.basename(dir)).trim();
  if (!/^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u.test(name)) return stop(['The name may hold letters, digits, space, dot, dash and underscore only: ' + name]);
  const found = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => !NEW_REPO.test(f)) : [];
  if (found.length) return stop(['This is not a new project, nothing was written. Found: ' + found.slice(0, 5).join(', ')]);

  const id = slug(name);
  const fill = (s) => s.replaceAll('__AD__', name).replaceAll('__SLUG__', id);
  const load = (p) => (p.endsWith('.ttf') ? fs.readFileSync(p) : fill(fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n')));
  const ui = { version: '1.1.0', plugin: UI, template: 'neon', off: false, targets: [target === 'web' ? 'react' : target] };
  const files = new Map([['CLAUDE.md', '@AGENTS.md\n'], ['.claude/teknesyum-ui.json', JSON.stringify(ui, null, 2) + '\n']]);
  for (const part of [...(SHARED[target] || ['ortak']), target]) {
    const from = path.join(skeletonDir(), part);
    for (const f of walk(from)) files.set(fill(f.replace(/^_gitignore$/, '.gitignore').replace(/^_AGENTS/, 'AGENTS')), load(path.join(from, f)));
  }
  const kept = [];
  for (const [f, text] of files) {
    const to = path.join(dir, f);
    if (fs.existsSync(to)) { kept.push(f); continue; }
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.writeFileSync(to, text, { encoding: 'utf8', flag: 'wx' });
  }
  return out([
    'Skeleton "' + target + '" written for ' + name + ': ' + (files.size - kept.length) + ' files in ' + dir,
    ...(kept.length ? ['Already there, left alone: ' + kept.join(', ')] : []),
    'Commands are in AGENTS.md. A new language is one file in locales/, a new theme one file in theme/.',
  ]);
}

function help() {
  return out([
    'scaffold.js - writes the parts of a repository that never vary',
    '',
    '  license [--spdx <id>] [--force]   copy the license text, set the license field',
    '  signature [--file README.md]      append the author signature block, copy its assets',
    '  langlink                          link README.md and README.tr.md to each other',
    '  iskelet <target> [--ad <name>]    start a new project: ' + targets().join(', '),
    '',
    'Everything here is a copy or a substitution. No model writes this text,',
    'so none of it costs output tokens or sits in a transcript.',
    '',
    'Licenses available: ' + (licenses().join(', ') || 'none'),
  ]);
}

function main() {
  const cmd = argv[0];
  if (cmd === 'license') return writeLicense();
  if (cmd === 'signature') return writeSignature();
  if (cmd === 'langlink') return writeLangLink();
  if (cmd === 'iskelet') return writeSkeleton();
  return help();
}

if (require.main === module) main();
module.exports = { writeLicense, writeSignature, writeLangLink, licenses, targets, slug };
