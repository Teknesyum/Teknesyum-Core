# Plan: Proje İskeleti

Durum: iki araştırma kabul edildi, plan onaya hazır. Kaynaklar: [tema araştırması](arastirma-tema.md), [çeviri araştırması](arastirma-ceviri.md).

Sahibin isteği: "stringleri vs ayrı klasörde toparlamalıyız bizim yazdığımız projeler çok kolay çevrilebilmeli çok kolay temaları değiştirilebilmeli yazı tipleri vs vs".

## 1. Klasörler

`node core/scripts/scaffold.js iskelet <hedef>` yalnız yeni projede koşar, var olan dosyaya dokunmaz. Hedefler: `web` (React, Electron), `wpf`, `avalonia`, `rust` (GPUI).

```
src/        kod
locales/    tr.json, en.json: ekranda görünen bütün metin
theme/      <kimlik>.tokens.json: renk, yazı tipi, boşluk, hareket
assets/     ikon, görsel, yazı tipi dosyaları ve lisansları
tests/
docs/       isler/, raporlar/
etc/        uygulamanın yardımcı yapılandırması
AGENTS.md   en çok 20 satır; CLAUDE.md yalnız @AGENTS.md
```

Dilin kendi düzeni kazanır (Cargo, WPF). Boş klasör açılmaz; `theme/` ve `locales/` örnek dosyayla gelir.

## 2. Çeviri

- Biçim: dört hedefte de iç içe anahtarlı JSON. Yeni dil bir dosyadır, kod değişmez. Rust'ta yeniden derleme gerekir; diskten yükleme ilk sürümde yok.
- Kütüphane: web `i18next` + `react-i18next`, Rust `rust-i18n`, WPF `CodingSeb.Localization.WPF`, Avalonia `Jeek.Avalonia.Localization`.
- Yer tutucu her yerde `{ad}`. Kütüphanenin kendi sözdizimine çeviren ince sarmalayıcı şablonla gelir.
- Türkçe: sayıdan sonra isim tekil, değişkenin sonuna ek yok ("Alıcı: {ad}"), büyük harf çevirisi tr yerel ayarıyla.

## 3. Tema

- Taban teknesyum-ui jetonlarıdır. Proje teması yalnız değiştirdiği alanı yazar, eksik alan tabandan gelir.
- Yeni tema bir dosyadır; üretici klasörü tarar, elle tutulan liste yoktur. Yeni yazı tipi ailesi kendi dosyasını ve lisansını da getirir.
- Açıkken geçiş paketli temalar arasında çalışır. Kullanıcının diske bıraktığı tema ilk sürümde yok.
- Style Dictionary ve DTCG alınmıyor: bugünkü üretici yetiyor.

## 4. Sınır

- Core: klasörler, `locales/`, denetim betiği.
- Teknesyum-UI: tema üreticisi ve hedef çıktıları. İstek oraya log olarak gider. İlk düzeltme: Rust çıktısı süreleri `motion.t-*` yolundan okuyor, CSS ve XAML `duration.*.ms` yolundan; süre değişikliği Rust'a yansımıyor.

## 5. Denetim

Tek Node betiği projenin test komutuna girer; oturum başına maliyeti yok:

- diller arasında eksik ya da fazla anahtar,
- diller arasında farklı yer tutucu,
- hazır denetçisi olan hedefte koda gömülü metin (web `eslint-plugin-i18next`, .NET `CA1303`), yalnız arayüz katmanında.

Sabit renk ve yazı tipi denetimi teknesyum-ui tarayıcısında kalır.

## 6. Sıra ve kabul

1. `scaffold.js iskelet` ve denetim betiği, `web` ve `rust` şablonları.
2. `wpf` ve `avalonia` şablonları.
3. Teknesyum-UI'nin tema klasörünü taraması.

Kabul: her hedefte boş klasöre kurulan iskelet derlenir. Üçüncü bir dil dosyası ve ikinci bir tema dosyası koda dokunmadan ekranda görünür. Eksik anahtar bırakılınca denetim hata verir. Var olan projede komut hiçbir dosyayı değiştirmez.

Araç zinciri bu makinede olmayan hedef "denenmedi" diye raporlanır, geçti sayılmaz.
