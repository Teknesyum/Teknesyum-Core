# Plan Taslağı: Proje İskeleti

Durum: taslak, onaya sunulmadı. Üç ajanlı düzen planından ayrıldı (2026-12-28): iki ajan da onu denemek için iskeletin gerekmediğini söyledi. O düzen yayımlanınca bu iş onunla yürütülür.

Sahibin isteği: "stringleri vs ayrı klasörde toparlamalıyız bizim yazdığımız projeler çok kolay çevrilebilmeli çok kolay temaları değiştirilebilmeli yazı tipleri vs vs".

`scaffold.js iskelet` yalnız yeni projede koşar, var olan dosyaya dokunmaz:

```
src/        kod
locales/    tr.json, en.json: ekranda görünen bütün metin
theme/      renk, yazı tipi, boşluk, hareket; kaynağı teknesyum-ui jetonları
assets/     ikon, görsel, yazı tipi dosyaları
tests/
docs/       isler/, raporlar/
etc/        uygulamanın yardımcı yapılandırması
AGENTS.md   en çok 20 satır; CLAUDE.md yalnız @AGENTS.md
```

- Yeni dil `locales/` içine, yeni tema `theme/` içine bir dosya. Kod değişmez.
- Dilin kendi düzeni kazanır (Cargo, WPF). Boş klasör açılmaz.
- Denetim: diller arasında eksik anahtar, kod içinde sabit renk ya da yazı tipi. Arayüz tarafı teknesyum-ui tarayıcısında kalır.

Araştırılacak: Rust/GPUI, WPF ve web için hazır çeviri kütüphaneleri ve dosya biçimleri; teknesyum-ui jetonlarının tema dosyasına nasıl indiği.
