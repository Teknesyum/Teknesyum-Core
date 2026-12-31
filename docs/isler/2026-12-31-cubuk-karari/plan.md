# İlerleme Çubuğu Kararı

Sahibin sözü: "progress bar işi bi düzgün olmadı ya". Kod değişmeden önce iki ajanın görüşü alınır, kararı sahip verir.

## 1. Bugünkü Düzen

- Değer `.claude/jobs.md` işaretlerinden gelir: `core/scripts/statusline.js` içindeki `oran()` ve `yuzde()`.
- `core/hooks/bant.js` çubuğu yalnız son yanıt gösterilirken çizer. Claude masaüstü uygulaması statusline çizmez.
- `core/scripts/progress.js set <etiket> <n> <m> [--dk]` bir betiğin kendi sayacını aynı dosyaya yazar.
- `core/hooks/bekle.js` süren arka plan işini aralıkla yoklar ve işletim sistemi bildirimi atar; çubuk o metne de eklenir.

## 2. Sorun

Kaynak: `docs/raporlar/2026-12-13-cubuk-analizi.md` (8 kayıt, 17 commit).

1. Yüzdeyi model besliyor: listeyi bölmeyi ya da işaretlemeyi unutunca değer yanlış.
2. İş sayısı süre değil: "%93, ~1 dk" yazdı, 28 dakika vardı.
3. Yanıt bitmeden kıpırdamıyor.

## 3. Seçenekler

**A. Yalnız ölçülen işte (Claude'un önerisi).** Çubuk yalnız betiğin yazdığı `(n/m)` ya da `(n/m dk)` sayacından çizilir. Diğer işlerde düz "3/5 iş" yazar. İş sayısından yüzde, geçen süreden kalan süre kestirimi, tek puanlık kaydırma ve iş sayısına bağlı %99 kalkar. Açık nokta: elle yazılmış `(n/m)` ile betiğin yazdığı bugün ayırt edilemiyor.

**B. Tamamen kaldır.** Çubuk, `progress.js`, banttaki satır, ilgili kancalar ve metinler gider. Uzun işte ilerleme yalnız sorunca ya da uygulamanın görev listesinden öğrenilir.

**C. Başka bir yol.** İşçinin önerisi, aynı ölçütlerle.

Bugünkü hesabı yamamak seçenek değil: 1. ve 2. neden yerinde kalır.

## 4. Ölçütler

- Yanlış yüzde göstermez.
- Her turda token harcamaz.
- Kod ve test azalır ya da aynı kalır.
- Claude, Codex ve Antigravity'de ne görüneceği bellidir.
- Kabul `npm test` ile sınanabilir.
