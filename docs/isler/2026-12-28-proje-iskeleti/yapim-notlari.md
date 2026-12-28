# Yapım Notları: Aşama A

Komut: `scaffold.js iskelet <web|rust|wpf|avalonia> [--ad <ad>] [--root <klasör>]`. Şablonlar `core/iskelet/` altında; dillerin, temanın ve denetimin ortak dosyaları `core/iskelet/ortak/` içinde.

## Kabul (2026-12-29, Windows 11)

| Hedef | Kilitli derleme | Açıldı | Üçüncü dil |
|---|---|---|---|
| web (React, Electron) | `npm ci`, `npm run build` | Electron | göründü |
| rust (GPUI) | `cargo build --locked`, `cargo test --locked` | evet | göründü |
| wpf | `dotnet restore --locked-mode`, `dotnet build` | evet | göründü |
| avalonia | `dotnet restore --locked-mode`, `dotnet build` | evet | göründü |

Üçüncü dil için yalnız `locales/de.json` eklendi ve yeniden derlendi. Çoğul (`2 Dateien`) ve yer değiştiren iki tutucu (`Nach B von A`) dört pencerede de doğru: [ekran görüntüsü](ucuncu-dil.png).

Eksik anahtar, farklı yer tutucu ve web'de koda gömülü metin ayrı ayrı denendi; üçü de çıkış kodu 1 verdi. İçinde proje olan klasörde komut 2 ile çıkar, dosyalar ve özetleri aynı kalır (`test/all.js`).

macOS ve Linux denenmedi. Web çıktısı ayrı bir tarayıcıda açılmadı; Electron aynı paketi yüklüyor.

## Yapımda Çıkanlar

- TypeScript 6.0.3'e sabitlendi: `typescript-eslint` 8.78.0 TypeScript 7'yi kabul etmiyor.
- GPUI'de Tab gezinmesi kendiliğinden gelmiyor; şablon tuşları bağlar, düğmelere ekran okuyucu rolü verir.
- WPF'te `App.xaml` `src/` altında olunca giriş noktası bulunmuyor; proje dosyası onu açıkça gösterir.
- `.one`/`.other` seçimi WPF, Avalonia ve Rust'ta `sayı == 1` ile yapılır: Türkçe, İngilizce ve Almancaya yeter, Lehçe gibi dillere yetmez.
- Denetim betiği bir dilin fazladan çoğul biçimini (`.few` gibi) hata saymaz, `.other` ister.

## Aşama B'ye Kalan

Tema değiştirme, kısmi temanın tabanla birleşmesi ve Rust süreleri Teknesyum-UI'de. Bugün şablon tek temayla gelir.
