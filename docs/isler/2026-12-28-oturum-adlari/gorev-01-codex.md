Kök: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core
Plan: yok
Taban: f3b9bbd
Yazılacak: adapters/codex/hooks, test/codex-ad.js
Kabul: node test/codex-ad.js
Boy: orta
Rapor: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-oturum-adlari\rapor-01-codex.md

## Görev

Sahibin isteği: "isimlendirme konusunda bizim gibi davranamıyorlar --- t0 vb düzenimizi onlarda da çalışmasını istiyorum". Claude'da oturum adını Core'un kancası koyar; senin uygulamanda ad üretiliyor ama uygulanmıyor.

**Kural** (tamamı `core/oturum-adlari.md` içinde):

- Projenin bu uygulamadaki ilk oturumu: `--- <Proje> T0`. T0 koltuğu artık uygulama başınadır, Claude'unkiyle çakışmaz.
- Öteki oturumlar: `--- <İş>`.
- İşçi istemi gelen oturum: `--- <İş> G<no>`, örneğin bu oturum `--- Oturum Adlari G01`.
- Sahibin elle yazdığı ad kalır.

**Hazır olan:** adı `core/hooks/mod.js` içindeki `ad()` üretir. `mod.handle` onu `hookSpecificOutput.sessionTitle` olarak döndürür; `_host` geçmek yeterli. Bu dosya alanının dışında; kusur görürsen rapora yaz, dokunma.

**Yapılacak:** `adapters/codex/hooks/codex.js` `sessionTitle` alanını atıyor. Onu Codex'e uygula.

- Resmi yol: `codex app-server --stdio` üstünden `thread/name/set` (`threadId`, `name`). Bu makinedeki 0.180.0-alpha.5.1 şemasında var. `codex.exe` bulma ve el sıkışma örneği `core/hooks/limit.js` içinde.
- Önce canlı sına: ayrı bir app-server sürecinden verilen ad açık uygulamanın kenar çubuğuna düşüyor mu, hemen mi yeniden başlatınca mı? Denemeyi yalnız kendi oturumunda yap.
- Uygulama oturuma ilk satırdan kendi adını koyuyor (`Kök: C:\Users…`). Bu ad bizimkini sonradan eziyorsa uygun kancada (`Stop` gibi) bir kez daha koy.
- Kancaya güncel ad gelmiyorsa resmi okuma yolunu bul (`thread/read` ya da `thread/list`) ve `session_title` olarak yalnız sahibin elle koyduğu ya da bizim koyduğumuz adı geçir. Uygulamanın kendi ürettiği adı geçirme; yoksa `ad()` onu elle konmuş sanır ve susar.
- `hooks.json` değişirse sahip kancalara yeniden güven onayı verir; gerekmedikçe değiştirme.

**Raporda ayrıca:** canlı denemenin sonucu, ölçtüğün gecikme, elle konan adı nasıl ayırdığın.

**Sınırlar:** oturum anahtarı, CSRF belirteci ya da `oauth_creds.json` okuma. Uygulamanın veritabanına ve iç durum dosyalarına yazma. Bağlama her istemde giren yeni metin ekleme; adlandırma 0 token olsun. Kod yorumu yazma, yeni bağımlılık ekleme. Ad değişmediyse hiçbir süreç başlatma. Adlandırma başarısızsa istem durmasın, gecikme en çok 2 saniye olsun.

**Test:** `test/codex-ad.js` iki yoldan koşar: `node test/codex-ad.js` tek başına (hata varsa çıkış kodu 1) ve `module.exports = ({ ok, sweep }) => {...}` ile `test/all.js` içinden, eşzamanlı. `all.js` dosyayı kendiliğinden bulur, ona dokunma. Test gerçek uygulamayı çağırmaz, sahte çağrı kullanır.

**Öteki işçi** aynı anda kendi sürümünü yazıyor; onun dosyalarına dokunma. Sürüm numarası, `CHANGELOG.md` ve yayın bende: iki iş kabul edilince üç sürüm birlikte çıkar.

## Kurallar

1. Plan "yok" değilse önce özeti sına: `node "C:/Users/Administrator/Desktop/Projeler/Teknesyum-Core/core/scripts/is.js" ozet "C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-oturum-adlari\plan.md"`. Yukarıdakiyle aynı değilse işe başlama.
2. `git status` çıktısında Yazılacak alanında senin yapmadığın değişiklik varsa işe başlama.
3. Yalnız Yazılacak alanına ve rapora yaz. Commit atma.
4. Raporun ilk satırı `Durum: BİTTİ` ya da `Durum: TAKILDI` olsun. Altına kabul komutunun ham çıktısını, plandan sapmaları ve açık soruları yaz.
