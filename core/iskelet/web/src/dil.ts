import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

const dosyalar = import.meta.glob<Record<string, unknown>>('../locales/*.json', { eager: true, import: 'default' });

const kaynaklar = Object.fromEntries(
  Object.entries(dosyalar).map(([yol, metinler]) => [yol.replace(/^.*\/|\.json$/g, ''), { translation: metinler }]),
);

export const diller = Object.keys(kaynaklar);

i18next.on('languageChanged', (dil) => {
  document.documentElement.lang = dil;
});

await i18next.use(initReactI18next).init({
  resources: kaynaklar,
  lng: navigator.languages.flatMap((d) => [d, d.split('-')[0]]).find((d) => diller.includes(d)) ?? 'en',
  fallbackLng: 'en',
  pluralSeparator: '.',
  interpolation: { prefix: '{', suffix: '}', escapeValue: false },
});
