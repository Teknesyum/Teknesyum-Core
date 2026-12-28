import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = path.resolve(process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'locales'));
const cogul = /\.(zero|one|two|few|many|other)$/;
const hatalar = [];
const diller = new Map();

function duzlestir(deger, on, cikti, dosya) {
  for (const [ad, alt] of Object.entries(deger)) {
    const anahtar = on ? on + '.' + ad : ad;
    if (typeof alt === 'string') cikti.set(anahtar, alt);
    else if (alt && typeof alt === 'object' && !Array.isArray(alt)) duzlestir(alt, anahtar, cikti, dosya);
    else hatalar.push(`${dosya}: "${anahtar}" metin değil`);
  }
  return cikti;
}

const yerTutucular = (metin) => [...new Set(metin.match(/\{[^{}]*\}/g) || [])].sort().join(' ');
const govde = (anahtar) => anahtar.replace(cogul, '');

for (const dosya of fs.readdirSync(kok).filter((f) => f.endsWith('.json')).sort()) {
  try {
    const metin = fs.readFileSync(path.join(kok, dosya), 'utf8').replace(/^\uFEFF/, '');
    diller.set(dosya, duzlestir(JSON.parse(metin), '', new Map(), dosya));
  } catch (hata) {
    hatalar.push(`${dosya}: okunamadı (${hata.message})`);
  }
}
if (!diller.size) hatalar.push(`${kok}: dil dosyası yok`);

const beklenen = new Map();
for (const [dosya, metinler] of diller) {
  for (const [anahtar, metin] of metinler) {
    const cogulMu = cogul.test(anahtar);
    const ad = cogulMu ? govde(anahtar) + '.other' : anahtar;
    if (!beklenen.has(ad)) beklenen.set(ad, { dosya, tutucu: yerTutucular(metinler.get(ad) ?? metin) });
  }
}
for (const [dosya, metinler] of diller) {
  for (const [ad, ilk] of beklenen) {
    if (!metinler.has(ad)) hatalar.push(`${dosya}: "${ad}" eksik (${ilk.dosya} içinde var)`);
  }
  for (const [anahtar, metin] of metinler) {
    const ad = cogul.test(anahtar) ? govde(anahtar) + '.other' : anahtar;
    const ilk = beklenen.get(ad);
    const bu = yerTutucular(metin);
    if (bu !== ilk.tutucu) hatalar.push(`${dosya}: "${anahtar}" yer tutucusu farklı: [${bu}], ${ilk.dosya}: [${ilk.tutucu}]`);
  }
}

if (hatalar.length) {
  console.error(hatalar.join('\n'));
  process.exit(1);
}
console.log(`Diller tamam: ${[...diller.keys()].join(', ')}, ${beklenen.size} anahtar`);
