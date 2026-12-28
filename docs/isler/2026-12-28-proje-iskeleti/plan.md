# Plan: Proje İskeleti

Durum: ilk turda iki ajan REVİZYON verdi, itirazlar işlendi ([degisiklik.md](degisiklik.md)); ikinci tur onayı bekliyor. Kaynaklar: [tema araştırması](arastirma-tema.md), [çeviri araştırması](arastirma-ceviri.md).

Sahibin isteği: "stringleri vs ayrı klasörde toparlamalıyız bizim yazdığımız projeler çok kolay çevrilebilmeli çok kolay temaları değiştirilebilmeli yazı tipleri vs vs".

## 1. Klasörler

`node core/scripts/scaffold.js iskelet <hedef>` yalnız yeni projede koşar, var olan dosyaya dokunmaz. Hedefler: `web` (React, Electron), `wpf`, `avalonia`, `rust` (GPUI).

```
src/        kod
locales/    tr.json, en.json: ekranda görünen bütün metin
theme/      <kimlik>.tokens.json: renk, yazı tipi, boşluk, hareket
assets/     ikon, görsel, yazı tipi dosyaları ve lisansları
tests/
AGENTS.md   en çok 20 satır; CLAUDE.md yalnız @AGENTS.md
```

Dilin kendi düzeni kazanır (Cargo, WPF). Boş klasör açılmaz; `theme/` ve `locales/` örnek dosyayla gelir. `etc/`, `docs/isler/` ve `docs/raporlar/` ilk ihtiyaçta açılır.

## 2. Çeviri

- Biçim: dört hedefte de iç içe anahtarlı `locales/<dil>.json`. Dilin kimliği dosya adıdır. Yeni dil bir dosyadır, kod ve proje dosyası değişmez; dil seçici bulunan dosyalardan kurulur. Rust'ta yeniden derleme gerekir; diskten yükleme ilk sürümde yok.
- Kütüphane: web `i18next` + `react-i18next`, Rust `rust-i18n`, WPF `CodingSeb.Localization.WPF`, Avalonia `Jeek.Avalonia.Localization`.
- Web: `i18next` `{` ve `}` ayarıyla çalışır, sarmalayıcı yok. Dosyaları Vite `import.meta.glob` bulur.
- Rust: `rust-i18n` yer tutucusu `%{ad}` olduğu için `{ad}` değişimini ince bir işlev yapar. `build.rs` `locales` klasörünü izler; dil değişince görünüm yenilenir.
- WPF: hazır `JsonFileLoader` kullanılmaz, çünkü `*.loc.json` arar ve yaprağı dil kodu sayar. Şablondaki küçük yükleyici dosyayı okur, anahtarları noktayla düzleştirir, `LocalizationLoader.AddTranslation` ile kaydeder.
- Avalonia: Jeek 12.7, Avalonia 12.x ister. .NET hedeflerinde `locales\*.json` joker ile kopyalanır.
- Yer tutucu her yerde `{ad}`. Çoğul anahtarları `.one` ve `.other` ile biter.
- Türkçe: sayıdan sonra isim tekil, değişkenin sonuna ek yok ("Alıcı: {ad}"), büyük harf çevirisi tr yerel ayarıyla.

## 3. Tema

- Taban teknesyum-ui jetonlarıdır. Proje teması yalnız değiştirdiği alanı yazar, eksik alan tabandan gelir.
- Yeni tema bir dosyadır; üretici klasörü tarar, elle tutulan liste yoktur. Yeni yazı tipi ailesi kendi dosyasını ve lisansını da getirir.
- Açıkken geçiş paketli temalar arasında çalışır. Kullanıcının diske bıraktığı tema ilk sürümde yok.
- Style Dictionary ve DTCG alınmıyor: bugünkü üretici yetiyor.

## 4. Sınır

- Core: klasörler, `locales/`, dil yükleyicileri, denetim betiği. Tema dosyasını yalnız yerine koyar.
- Teknesyum-UI: `theme/` klasörünü okumak, kısmi temayı tabanla birleştirmek, dört hedefin çıktısını üretmek ve açık pencerede tema değiştirmek. Bugün bunların hiçbiri hazır değil: katalog proje klasöründen kısmi tema okumuyor, `setup.js` hedeflerinde `rust` yok, `tema.rs` sabitleri açık pencereyi değiştiremiyor.
- Sözleşme, Teknesyum-UI'ye log olarak gider ve orada kabul edilir: girdi `theme/*.tokens.json`, çıktı hedefin tema dosyaları ve tema listesi, çalışma anında `tema seç(kimlik)` çağrısı. Core, bunu veren ilk Teknesyum-UI sürümünü şablona sabitler. O sürüm çıkana kadar şablon tek temayla gelir ve tema geçişi vaat etmez.
- İlk düzeltme: Rust çıktısı süreleri `motion.t-*` yolundan okuyor, CSS ve XAML `duration.*.ms` yolundan; süre değişikliği Rust'a yansımıyor.

## 5. Denetim

Tek Node betiği projenin test komutuna girer; oturum başına maliyeti yok:

- diller arasında eksik ya da fazla anahtar,
- diller arasında farklı yer tutucu,
- web hedefinde koda gömülü metin (`eslint-plugin-i18next`), yalnız arayüz katmanında.

.NET'in `CA1303` uyarısı isteğe bağlıdır, kabul kapısı değildir: XAML metninin hepsini görmez.

Sabit renk ve yazı tipi denetimi teknesyum-ui tarayıcısında kalır.

## 6. Sıra ve kabul

**Aşama A, Core.** Teknesyum-UI'yi beklemez.

1. `scaffold.js iskelet` ve denetim betiği, `web` ve `rust` şablonları.
2. `wpf` ve `avalonia` şablonları.

Kabul:
- Her hedef temiz klasörde, kilitli bağımlılıklarla derlenir ve açılır; komutları şablonun `AGENTS.md` dosyasında yazar.
- Yalnız üçüncü dil dosyası eklenir, yeniden derlenir; çeviri ekranda görünür, kaynak dosyalar değişmemiştir.
- Eksik anahtar da farklı yer tutucu da tek başına sıfır dışı çıkış verir.
- Var olan projede dosya listesi ve içerik özetleri komuttan önce ve sonra aynıdır.

**Aşama B, Teknesyum-UI.** §4 sözleşmesi orada yapılıp yayımlanınca başlar.

Kabul: yalnız ikinci tema dosyası eklenir. `duration.fast.ms` 160'tan 321'e çekilir; değer dört hedefin çıktısında ve açık pencerede görülür.

Araç zinciri bu makinede olmayan hedef "denenmedi" diye raporlanır, geçti sayılmaz.
