# Karar Notu

| Ajan | Seçim | Ana gerekçe |
|---|---|---|
| Codex | A, daraltılmış | Kare sayan betiğin yüzdesi gerçek; dakika tahmininden çubuk çizilmesin |
| Antigravity | B | Çubuk Codex ve Antigravity'de yanıt altında hiç çizilmiyor, A canlı güncelleme getirmiyor |
| Claude | B (A'dan döndü) | Aşağıdaki ölçüm |

## Ölçüm

Claude oturum kayıtları, 2026-12-03 (sayacın çıkışı) ile 2026-12-31 arası, Teknesyum-Core klasörünün kendi oturumları hariç:

- Arka plan komutu: 244, 14 oturumda.
- `progress.js set` geçen komut: 22, 3 oturumda.

Sınır: yalnız Bash ve PowerShell komutları sayıldı; sayacı kendi içinden çağıran betik dosyaları sayılmadı.

## İki Raporun Ortak Tespiti

- `bant.js` (`MessageDisplay`) Codex ve Antigravity'de bağlı değil.
- `bekle.js` bildirimi tek işin adına oturumun tamamından hesaplanan çubuğu ekliyor; yanlış eşleşebilir.

## B Seçilirse

- Çubuk, yüzde, süre kestirimi ve `progress.js` kalkar.
- Windows bildirimi kalır: iş adı, geçen süre, işin son çıktı satırı (10 dakikada bir).
- Antigravity'nin önerisinden tek fark: elle çubuk ya da yüzde yazmayı durduran kapı kalır, metni yenilenir. Kalkarsa 12-04 tarihli "düz %55" hatası geri gelir.
