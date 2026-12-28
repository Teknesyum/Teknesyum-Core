# Yapım Notları

İkinci turda Claude, Antigravity ve Codex `6702faefb081` özetli planı onayladı. Aşağıdaki notlar onayların altından geldi, kapsamı değiştirmiyor; plan metnine yazılmadı, çünkü yazmak onayları düşürürdü. Üçüncü metinde de geçerliler. Hepsi adım 1'de yapılır.

- `dur.kapanis` da `Kök:` ve `Görevin:` ile başlayan turda muaf olur; yoksa 5+ araç kullanan işçiden uzun kapanış istenir (Antigravity).
- `is.js ozet <plan>` özeti basar; her ajan aynı yoldan hesaplar (Antigravity). Görev ve onay aynı biçimi kullanır: LF metnin sha256'sı, ilk 12 hane (Codex).
- Yazma alanı iki kez denetlenir: kabul komutundan önce ve sonra. Alan dışı bulgu kabulü durdurur; commit yalnız görevin dosyalarını içerir (Codex).
