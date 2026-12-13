# Çubuk Analizi (2026-12-13)

Kaynak: `logs/openlogs/closed/` altındaki 8 kayıt (2026-10-15 ile 2026-12-06 arası) ve çubuğa dokunan 17 commit.

## Ne Oldu

| Tarih | Kayıt | Belirti |
|---|---|---|
| 10-15 | TEKLIF later ilerleme çubuğu | Sahip ilerlemeyi ancak sorarak öğreniyor |
| 10-17 | TEKLIF %1 hassasiyet | 10 hücre kaba, değer elle tahmin |
| 10-18 | BUG sıkıştırma eski kuralı diriltiyor | Model elle `[███░░]` yazdı, jobs.md kurmadı |
| 10-21 | TEKLIF her %5'te ilerleme | Model iş yüzdesi yerine kullanım yüzdesi verdi |
| 12-03 | BUG arka plan işinde çubuk kıpırdamıyor | 25 bin dosya kopyası boyunca `(0/1)` |
| 12-04 | BUG çubuk gösterilmiyor | Model düz "%55" yazdı |
| 12-06 | BUG %100'de takılı | İş sayısı bitti, arka plan sürüyordu |
| 12-06 | WHG iletisi | "93% (26/28) ~1 dk", oysa 28 dk kalmıştı |

Kanal dört kez değişti: başlık çubuğu, statusline (masaüstü uygulaması çizmiyor), bant, yanıt altı. Değerin kaynağı da dört kez değişti: modelin yazdığı yüzde, jobs.md `[x]` oranı, `(n/m)` alt sayaç, dakika satırı.

## Neden

1. **Ölçen model.** Çubuğun değeri modelin jobs.md'yi doğru bölmesine ve güncellemesine bağlı. Model işi `(0/1)` diye tek parça yazıyor, güncellemeyi unutuyor ya da bellekteki eski kopyaya bakıp çubuğu elle çiziyor. Her düzeltme yeni bir kural ya da kanca ekledi; ölçen yine model.
2. **İş sayısı süre değil.** Sahip kalan süreyi soruyor. İş sayısı 28 işin 26'sı bitince %93 der, oysa kalan iki iş 28 dakikalık render olabilir. Bunu kapatmak için kestirim, %99 tavanı, 5 dakika eşiği, "arka plan sürüyor" durumu eklendi; her biri kendi hatasını getirdi (günler önceki başlangıçtan "~9 sa 35 dk").
3. **Kanal arayışı.** Masaüstü uygulaması statusline çizmiyor; çubuk her yeni kanala taşındıkça çizim ve tekrar kuralları baştan yazıldı.

## Öneri

Çubuktan tümden vazgeçme, daralt: çubuk yalnız **ölçülen** kaynaktan çizilsin.

- Ölçülen kaynak: kendi ilerlemesini `progress.js set ... --dk` ya da `(n/m)` ile yazan betik (render, kopya, toplu iş). Değeri model değil iş yazar; v0.91'deki dakika satırı bu.
- İş sayısından çubuk çizilmez. Bant ve yanıt altında düz metin kalır: "3/5 iş".
- Kalkanlar: kestirim, 5 dk eşiği, iş sayısına bağlı %99 tavanı ve "arka plan sürüyor" çubuğu. Kod ve test azalır, yanlış yüzde gösterme yolu kapanır.
- Bedel: betiği olmayan uzun işte (alt ajan zinciri gibi) çubuk görünmez, yalnız "2/5 iş" görünür.
