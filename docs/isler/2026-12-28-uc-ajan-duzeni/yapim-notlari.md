# Yapım Notları

İkinci turda Claude, Antigravity ve Codex `6702faefb081` özetli planı onayladı. Aşağıdaki notlar onayların altından geldi, kapsamı değiştirmiyor; plan metnine yazılmadı, çünkü yazmak onayları düşürürdü. Üçüncü metinde de geçerliler. Hepsi adım 1'de yapılır.

- `dur.kapanis` da `Kök:` ve `Görevin:` ile başlayan turda muaf olur; yoksa 5+ araç kullanan işçiden uzun kapanış istenir (Antigravity).
- `is.js ozet <plan>` özeti basar; her ajan aynı yoldan hesaplar (Antigravity). Görev ve onay aynı biçimi kullanır: LF metnin sha256'sı, ilk 12 hane (Codex).
- Yazma alanı iki kez denetlenir: kabul komutundan önce ve sonra. Alan dışı bulgu kabulü durdurur; commit yalnız görevin dosyalarını içerir (Codex).

## Canlı Deneme B (2026-12-28)

İki işçi aynı anda, ayrık dosyalarda: [tema](../2026-12-28-proje-iskeleti/rapor-01-codex.md) ve [çeviri](../2026-12-28-proje-iskeleti/rapor-02-antigravity.md) araştırması. İkisi de ilk denetimde kabul edildi, alan dışına yazan olmadı.

- Sahibin taşıdığı: işçi başına 4 satır istem, dönüşte tek cümle.
- Orta boy iş, 5 saatlik pencereden: Codex 6 puan, Antigravity 1,1 puan. Haftalıktan: 1 ve 0,2. Birer örnek; tahmin üç örnek ister.
- Token ölçülmedi: işçilerin token sayısını veren ortak bir kaynak yok, puan onun yerini tutuyor.
- Eksik çıkan: işçi oturumlarının adı düzene uymuyor. Ayrı iş: [oturum adları](../2026-12-28-oturum-adlari/).
