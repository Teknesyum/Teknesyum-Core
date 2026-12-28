Kök: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core
Plan: yok
Taban: f3b9bbd
Yazılacak: core/hooks/host.js, adapters/antigravity, test/antigravity-ad.js
Kabul: node test/antigravity-ad.js
Boy: orta
Rapor: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-oturum-adlari\rapor-02-antigravity.md

## Görev

Sahibin isteği: "isimlendirme konusunda bizim gibi davranamıyorlar --- t0 vb düzenimizi onlarda da çalışmasını istiyorum". Claude'da oturum adını Core'un kancası koyar; senin uygulamanda ad üretiliyor ama uygulanmıyor.

**Kural** (tamamı `core/oturum-adlari.md` içinde):

- Projenin bu uygulamadaki ilk oturumu: `--- <Proje> T0`. T0 koltuğu artık uygulama başınadır, Claude'unkiyle çakışmaz.
- Öteki oturumlar: `--- <İş>`.
- İşçi istemi gelen oturum: `--- <İş> G<no>`, örneğin bu oturum `--- Oturum Adlari G02`.
- Sahibin elle yazdığı ad kalır.

**Hazır olan:** adı `core/hooks/mod.js` içindeki `ad()` üretir. `mod.handle` onu `hookSpecificOutput.sessionTitle` olarak döndürür; `_host` geçmek yeterli. Bu dosya alanının dışında; kusur görürsen rapora yaz, dokunma.

**Yapılacak:** `core/hooks/host.js` içindeki `antigravity()` `sessionTitle` alanını atıyor. Onu Antigravity'ye uygula.

- Önce istem geliyor mu, ona bak: `PreInvocation` kodu `raw.lastUserInput` okuyor, ama `agy-customizations/docs/hooks.md` bu alanı saymıyor. Gelmiyorsa ne ad ne de `UserPromptSubmit` işleri koşuyor demektir. Kendi kancana gelen ham girdinin alan adlarını doğrula; istem yalnız `transcriptPath` dosyasındaysa oradan oku ve bunu düzelt. `invocationNum` 0 dışında yeniden koşmasın.
- Sonra adı değiştirmenin resmi yolunu ara: kanca çıktısı, `agy` komutları, eklenti ya da sidecar belgesi, sürüm notları, senin kendi araçların. Kanca belgesinde ve `agy conversations` altında ben bulamadım.
- Resmi yol varsa uygula ve kendi oturumunda canlı sına.
- Yoksa uydurma. `~/.gemini/antigravity/annotations/` altındaki dosyalarda `title:"..."` alanı var; oku, ama yazma. Dosyanın ne zaman yazıldığını ve uygulamanın onu yeniden okuyup okumadığını raporla, kararı sahip verir. Uygulama adı ilk mesajdan üretiyorsa istemin ilk satırının ada etkisini de yaz.
- Resmi yol bulunmasa da istem düzeltmesi ve testi bitmiş olmalı; o durumda rapor `Durum: BİTTİ` der ve ad kısmının neden yapılamadığını ilk paragrafta yazar.

**Raporda ayrıca:** baktığın kaynakların bağlantıları, gelen ham girdinin alan adları (değerleri değil).

**Sınırlar:** oturum anahtarı, CSRF belirteci ya da `oauth_creds.json` okuma. Uygulamanın veritabanına ve iç durum dosyalarına yazma. Bağlama her istemde giren yeni metin ekleme; adlandırma 0 token olsun. Kod yorumu yazma, yeni bağımlılık ekleme. Ad değişmediyse hiçbir süreç başlatma. Adlandırma başarısızsa istem durmasın, gecikme en çok 2 saniye olsun.

**Test:** `test/antigravity-ad.js` iki yoldan koşar: `node test/antigravity-ad.js` tek başına (hata varsa çıkış kodu 1) ve `module.exports = ({ ok, sweep }) => {...}` ile `test/all.js` içinden, eşzamanlı. `all.js` dosyayı kendiliğinden bulur, ona dokunma. Test gerçek uygulamayı çağırmaz, sahte çağrı kullanır.

**Öteki işçi** aynı anda kendi sürümünü yazıyor; onun dosyalarına dokunma. Sürüm numarası, `CHANGELOG.md` ve yayın bende: iki iş kabul edilince üç sürüm birlikte çıkar.

## Kurallar

1. Plan "yok" değilse önce özeti sına: `node "C:/Users/Administrator/Desktop/Projeler/Teknesyum-Core/core/scripts/is.js" ozet "C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-oturum-adlari\plan.md"`. Yukarıdakiyle aynı değilse işe başlama.
2. `git status` çıktısında Yazılacak alanında senin yapmadığın değişiklik varsa işe başlama.
3. Yalnız Yazılacak alanına ve rapora yaz. Commit atma.
4. Raporun ilk satırı `Durum: BİTTİ` ya da `Durum: TAKILDI` olsun. Altına kabul komutunun ham çıktısını, plandan sapmaları ve açık soruları yaz.
