Karar: ONAY
Plan: 00716bf8ec94

§3 (`Boy:`), §6 (`agy usage --json` + Kalibrasyon) ve §7 (Yöneticinin Sırası) tutarlı; yapımı engelleyen kusur yok.

İki özel sorunun cevabı ve yapım notları:

1. **`agy usage --json` yedeğe düşme koşulları:** `agy` yok, girişsiz ve 10 sn zaman aşımı doğru. Buna ek olarak `exit 0` dönüp boş/şema dışı JSON ya da beklenen model grubu kovasını vermeyen durumlar (API anahtarı, GCP/Workspace PAYG) da yedeğe düşmeli.
2. **Eşzamanlı Antigravity oturumu ölçümü bozar mı:** Evet; kota hesap düzeyinde tüm oturumlar ve cihazlar arasında paylaşılır.
3. **`is.js` bunu nasıl anlar:**
   - Aynı projede: `core/hooks/bus.js:75-103` `presence/antigravity-<sid>.json` kayıtlarında birden fazla aktif oturum görünür.
   - Projeler arası (aynı makine): `core/hooks/host.js:115` her Antigravity oturumu için kullanıcı state dizininde `agy-<sid>` dosyası yazar; `gorev` ile `kabul` arasında **2+ `agy-*` state dosyasının mtime'ı** güncellendiyse paralel oturum çalışmıştır, kalibrasyon kaydı atlanır.
   - Başka cihaz/web oturumu yerelden anlaşılamaz; son 10 kaydın ortancası (median) aykırı değerleri sönümler.
4. **Model/çaba kaydı (küçük not):** `agy usage --json` model grubunu verir, App sohbetinde seçili modeli/çabayı vermez; raporda `Model:` yoksa §6'daki varsayılan (`Neon medium`) kaydedilmeli.
