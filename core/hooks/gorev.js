const ISCI = /^\s*(?:İş:[^\n]*\n\s*)?Kök:[^\n]+\n\s*Görevin:[^\n]+/;
const ESKI = /^gorev-(\d+)-([a-z0-9-]+)\.md$/i;
const TUR = /^tur(\d+)-([a-z0-9-]+)-(claude|codex|antigravity)\.md$/i;

function coz(ad) {
  const t = TUR.exec(ad);
  if (t) return { tur: Number(t[1]), is: t[2], ajan: t[3].toLowerCase() };
  const e = ESKI.exec(ad);
  return e ? { no: e[1], ajan: e[2].toLowerCase() } : null;
}

const satir = (prompt, ad) => ((new RegExp('^\\s*' + ad + ':\\s*(.+?)[\\\\\\s]*$', 'm').exec(String(prompt || ''))) || [])[1] || '';

module.exports = { ISCI, coz, satir };
