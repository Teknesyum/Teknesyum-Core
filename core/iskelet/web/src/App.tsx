import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { seciliTema, temalar, temaSec } from '../teknesyum-ui/react/temalar';
import { diller } from './dil';

export function App() {
  const { t, i18n } = useTranslation();
  const [sayi, setSayi] = useState(1);
  const [tema, setTema] = useState(seciliTema);

  return (
    <main>
      <h1>{t('ana.selam', { ad: document.title })}</h1>
      <p>{t('ana.dosya', { count: sayi, sayi })}</p>
      <p>{t('ana.tasima', { kaynak: 'A', hedef: 'B' })}</p>
      <button type="button" onClick={() => setSayi(sayi + 1)}>
        {t('ana.ekle')}
      </button>
      <label>
        {t('dil.sec')}
        <select value={i18n.resolvedLanguage} onChange={(e) => i18n.changeLanguage(e.target.value)}>
          {diller.map((dil) => (
            <option key={dil} value={dil} lang={dil}>
              {t('dil.ad', { lng: dil })}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t('tema.sec')}
        <select value={tema} onChange={(e) => temaSec(e.target.value) && setTema(e.target.value)}>
          {temalar.map((secenek) => (
            <option key={secenek.kimlik} value={secenek.kimlik}>
              {secenek.ad}
            </option>
          ))}
        </select>
      </label>
    </main>
  );
}
