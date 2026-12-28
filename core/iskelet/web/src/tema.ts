type Jeton = { value?: string | number; chain?: string[] };

const [tema] = Object.values(
  import.meta.glob<Record<string, Record<string, Jeton>>>('../theme/*.tokens.json', { eager: true, import: 'default' }),
);

for (const [grup, jetonlar] of Object.entries(tema)) {
  for (const [ad, jeton] of Object.entries(jetonlar)) {
    const deger = jeton.chain
      ? [...jeton.chain.map((f) => `"${f}"`), 'system-ui', 'sans-serif'].join(', ')
      : typeof jeton.value === 'number'
        ? `${jeton.value}px`
        : jeton.value;
    if (deger) document.documentElement.style.setProperty(`--${grup}-${ad}`, deger);
  }
}
