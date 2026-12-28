## Sonuç

Dört hedef için ortak dosya biçimi **düz (iç içe anahtarlı) JSON** (`locales/tr.json`, `locales/en.json`) olmalıdır; çünkü Web, WPF, Avalonia ve Rust/GPUI bu dosyayı ek dönüştürme olmadan okuyabilir ([i18next](https://www.i18next.com/), [rust-i18n](https://docs.rs/rust-i18n), [CodingSeb](https://www.nuget.org/packages/CodingSeb.Localization.JsonFileLoader), [Jeek](https://www.nuget.org/packages/Jeek.Avalonia.Localization)).

Hedef başına öneri: Web/Electron için `i18next` + `react-i18next`, Rust/GPUI için `rust-i18n`, WPF için `CodingSeb.Localization.WPF` (+ `JsonFileLoader`), Avalonia için `Jeek.Avalonia.Localization` (WPF ile ortak .NET çekirdeği gerekirse `CodingSeb.Localization.Avalonia`).

Eksik anahtar ve yer tutucu eşleşmesi için ~40 satırlık tek bir Node denetim betiği dört hedefe de yeter; koda gömülü metin için Web'de `eslint-plugin-i18next`, .NET'te `CA1303` eklenir ([eslint-plugin-i18next](https://www.npmjs.com/package/eslint-plugin-i18next), [CA1303](https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/quality-rules/ca1303)).

Türkçe çoğulda sayıdan sonra isim tekil kalır, değişken sonuna ek takılmaz (cümle yalın kurulur), I/İ büyütme çalışma zamanı kütüphanesiyle çözülür ([CLDR](https://unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html), [icu_casemap](https://crates.io/crates/icu_casemap)).

## Karşılaştırma

### 1. Hedef Bazlı Kütüphane Önerileri

| Hedef | Önerilen Kütüphane | Sürüm / Son Yayın | Lisans | Canlı Dil Değişimi ve Bedeli | Alternatif / Not |
| --- | --- | --- | --- | --- | --- |
| Rust / GPUI | `rust-i18n` ([crates.io](https://crates.io/crates/rust-i18n)) | `4.2.4` / Eylül 2026 | MIT | `set_locale()` ile canlı değişir; GPUI görünüm yenilemesi elle tetiklenir, yeni dil dosyası yeniden derleme ister ([docs.rs](https://docs.rs/rust-i18n)). | `gpui-component` yerleşik olarak `rust-i18n` kullanır ([gpui-kit](https://gpui-kit.com/)). `fluent-bundle` `0.16.0` (Apache-2.0/MIT, tarih doğrulanmadı), `i18n-embed` `0.16.0` (MIT, tarih doğrulanmadı). |
| Web (React, Electron) | `i18next` ([npmjs](https://www.npmjs.com/package/i18next)) + `react-i18next` ([npmjs](https://www.npmjs.com/package/react-i18next)) | `27.2.17` (Ara 2026) / `18.0.5` (Kas 2026) | MIT | `i18next.changeLanguage()` ile anında değişir; `useTranslation` bileşenleri otomatik yeniler, bedeli düşük ([i18next](https://www.i18next.com/)). | Electron ana sürecinde de aynı `i18next` çekirdeği çalışır (Electron özel paket sürümü doğrulanmadı). |
| WPF | `CodingSeb.Localization.WPF` ([NuGet](https://www.nuget.org/packages/CodingSeb.Localization.WPF)) + `JsonFileLoader` ([NuGet](https://www.nuget.org/packages/CodingSeb.Localization.JsonFileLoader)) | `1.4.1` (16 May 2025) / `1.4.0` (29 Nis 2025) | MIT | `Loc.Instance.CurrentLanguage` ile XAML `{Tr}` bağlamaları canlı güncellenir; ViewModel için bildirim/Fody gerekir ([NuGet](https://www.nuget.org/packages/CodingSeb.Localization)). | `WPFLocalizeExtension` `3.10.0` (20 Şub 2023, MS-PL) 3+ yıldır güncellenmedi ve `.resx` odaklı ([NuGet](https://www.nuget.org/packages/WPFLocalizeExtension)). |
| Avalonia | `Jeek.Avalonia.Localization` ([NuGet](https://www.nuget.org/packages/Jeek.Avalonia.Localization)) | `12.7.0` / Aralık 2026 | Apache-2.0 | `Localizer.Language = "en"` ile AXAML bağlamaları anında güncellenir; Native AOT güvenli, yansıtmasız ([NuGet](https://www.nuget.org/packages/Jeek.Avalonia.Localization)). | `Lang.Avalonia` (MIT) arşivlendi ([GitHub](https://github.com/dotnet9/Lang.Avalonia)). WPF ile tek .NET çekirdeği istenirse `CodingSeb.Localization.Avalonia` `1.4.1` (16 May 2025, MIT) ([NuGet](https://www.nuget.org/packages/CodingSeb.Localization.Avalonia)). |

### 2. Ortak Dosya Biçimleri

| Biçim | Dört Hedefte Ortak Kullanım | Türkçe Çoğul | Türkçe Ekler | Bedel ve Kısıtlar |
| --- | --- | --- | --- | --- |
| Düz JSON (`tr.json`) | Evet, dördü de doğrudan okur | `i18next` CLDR destekler; `rust-i18n` yerleşik çoğul sunmaz ([docs.rs](https://docs.rs/rust-i18n)) | Hayır | Yer tutucu sözdizimi kütüphaneye göre değişir (`{{x}}`, `%{x}`, `{0}`); ortak yazım kuralı ya da ince sarmalayıcı gerekir. |
| Fluent (`.ftl`) | Kısmi (XAML köprüsü yok) | Evet, CLDR tam destek ([Fluent](https://projectfluent.org/)) | Kısmi (yalnız sonlu seçiciler; açık uçlu değişkende yok) | .NET'te `Linguini.Bundle` `0.11.0` (Mart 2026, MIT/Apache-2.0) yalnız çekirdek sunar ([NuGet](https://www.nuget.org/packages/Linguini.Bundle)); WPF/Avalonia XAML bağlaması elde yazılır. |
| gettext (`.po`/`.mo`) | Zor (.NET desteği zayıf) | Evet (`ngettext`) ([gettext-rs](https://github.com/gettext-rs/gettext-rs)) | Hayır | `.po` -> `.mo` derleme adımı gerekir; JSON kadar okunaklı değil, React/Electron ve XAML ekosistemine yabancı. |
| ICU MessageFormat (MF1/MF2) | Kısmi | Evet, CLDR `one`/`other` ([Unicode](https://unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html)) | Hayır | MF2 standardı yeni; dört hedefte ortak olgun XAML + GPUI paketi doğrulanmadı. |
| `.resx` | Hayır (yalnız .NET) | Yok (ek kütüphane ister) | Hayır | XML tabanlı, Rust ve Web'de kullanılamaz; yeni dil için uydu derleme (satellite assembly) gerekir. |

### 3. Türkçeye Özgü Sorunlar

- **Çoğul:** Unicode CLDR'de Türkçe yalnız `one` (`n = 1`) ve `other` kategorilerine sahiptir; sayıdan sonra isim tekil kalır ("1 dosya", "5 dosya") ([Unicode CLDR](https://unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html)). İngilizce varsayımıyla `-lar/-ler` eklenmemelidir. `rust-i18n` yerleşik CLDR çoğul motoru içermediğinden `.one`/`.other` anahtarları kodda seçilir ([docs.rs](https://docs.rs/rust-i18n)).
- **Değişkenden sonra gelen ekler:** Ünlü uyumu ve ünsüz yumuşaması nedeniyle düz JSON, gettext, ICU ve Fluent açık uçlu değişkenlere (`Ankara'da` / `İzmir'de`) otomatik ek getiremez ([Fluent](https://projectfluent.org/), [Microsoft TR](https://learn.microsoft.com/en-us/globalization/localization/styleguides)). Çözüm, cümleyi değişkeni yalın halde bırakacak biçimde kurmaktır ("Alıcı: {ad}").
- **I/İ ve ı/I büyütme:** Dosya biçiminden bağımsızdır; çalışma zamanı yerel ayarı gerekir. Web/Electron'da `toLocaleUpperCase('tr-TR')`, .NET'te `CultureInfo("tr-TR")`, Rust'ta `icu_casemap` `2.4.0` (Eki/Kas 2026, Unicode-3.0) kullanılır ([crates.io](https://crates.io/crates/icu_casemap)). Rust `str::to_uppercase()` kök yerel ayar kullanır ve `"istanbul"`u `"ISTANBUL"` yapar ([docs.rs](https://docs.rs/icu_casemap)).

### 4. Eksik Anahtar ve Koda Gömülü Metin Denetimi

- **Eksik anahtar:** Ortak `locales/*.json` yapısında ~40 satırlık tek bir Node betiği tüm dillerdeki anahtar ve yer tutucu kümesini karşılaştırıp CI'da hata verebilir; dört hedef için tek araç yeterlidir.
- **Koda gömülü metin (hazır araçlar):**
  - Web/Electron: `eslint-plugin-i18next` `6.1.5` (Haziran 2026, MIT) `i18next/no-literal-string` kuralıyla JSX/JS içindeki ham metni yakalar ([npmjs](https://www.npmjs.com/package/eslint-plugin-i18next)). Ayrıca `i18next-cli` (MIT, ilk yayın 25 Eylül 2025, son sürüm numarası doğrulanmadı) `status` ve `lint` komutları sunar ([i18next](https://www.i18next.com/)).
  - WPF/Avalonia: Roslyn kuralı `CA1303` (`Text`, `Message`, `Caption` gibi parametrelere giden sabit metni yakalar) yerleşiktir; ancak `.resx` varsayar ve günlük mesajlarında yanlış pozitif üretir, `.editorconfig` ile ayarlanmalıdır ([Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/quality-rules/ca1303)).
  - Rust/GPUI: Hazır gömülü metin linter'ı doğrulanmadı; `rust-i18n` eksik anahtarı derleme/testte yakalar, ham metin taraması için basit bir regex/AST betiği gerekir.

## Riskler

- **Yer tutucu uyumsuzluğu:** Aynı `locales/tr.json` dosyası farklı hedeflerde kullanılacaksa `{{ad}}` (`i18next`), `%{ad}` (`rust-i18n`) ve `{0}` (.NET) farkı kırılmaya yol açar. İskelette tek bir yer tutucu biçimi seçilip (ör. `{ad}`) ince bir sarmalayıcıyla veya hedefe göre şablonla sabitlenmelidir.
- **Rust'ta derleme zamanı gömme:** `rust-i18n` varsayılan olarak `locales/` dosyalarını ikiliye gömer ([docs.rs](https://docs.rs/rust-i18n)). Yeni dil dosyası eklemek kod değiştirmez ama yeni derleme gerektirir; kullanıcıların derlemeden dil dosyası bırakması isteniyorsa çalışma zamanı `serde_json` yükleyicisi yazılmalıdır.
- **GPUI canlı yeniden çizim:** `rust-i18n::set_locale()` yalnızca etkin dili değiştirir; GPUI pencerelerinin yeniden çizilmesini tetikleyecek olay/durum katmanı uygulama iskeletinde açıkça kurulmazsa arayüz eski dilde kalır.
- **Arşivlenen veya durgun paketler:** `Lang.Avalonia` arşivlenmiştir ([GitHub](https://github.com/dotnet9/Lang.Avalonia)), `WPFLocalizeExtension` Şubat 2023'ten beri yeni sürüm çıkarmamıştır ([NuGet](https://www.nuget.org/packages/WPFLocalizeExtension)). İskelete bunları koymak bakım borcu doğurur.
- **Koda gömülü metinde yanlış pozitif:** `CA1303` ve `no-literal-string` teknik dizgeleri (log, CSS sınıfı, hata kodu) işaretleyebilir; başlangıçta yalnızca kullanıcıya görünen UI katmanında açılmalıdır.

## Kaynaklar

- `rust-i18n` (v4.2.4, MIT, Eylül 2026): https://crates.io/crates/rust-i18n ve https://docs.rs/rust-i18n
- `gpui-component` / `gpui-kit` yerelleştirme: https://gpui-kit.com/
- `i18next` (v27.2.17, MIT, Aralık 2026): https://www.npmjs.com/package/i18next ve https://www.i18next.com/
- `react-i18next` (v18.0.5, MIT, Kasım 2026): https://www.npmjs.com/package/react-i18next
- `eslint-plugin-i18next` (v6.1.5, MIT, Haziran 2026): https://www.npmjs.com/package/eslint-plugin-i18next
- `CodingSeb.Localization` / `WPF` / `Avalonia` / `JsonFileLoader` (v1.4.0–1.4.1, MIT, Nisan–Mayıs 2025): https://www.nuget.org/packages/CodingSeb.Localization
- `Jeek.Avalonia.Localization` (v12.7.0, Apache-2.0, Aralık 2026): https://www.nuget.org/packages/Jeek.Avalonia.Localization
- `WPFLocalizeExtension` (v3.10.0, MS-PL, 20 Şubat 2023): https://www.nuget.org/packages/WPFLocalizeExtension
- `Lang.Avalonia` (arşiv durumu, MIT): https://github.com/dotnet9/Lang.Avalonia
- `Linguini.Bundle` (v0.11.0, MIT/Apache-2.0, Mart 2026): https://www.nuget.org/packages/Linguini.Bundle
- `icu_casemap` (v2.4.0, Unicode-3.0, Ekim/Kasım 2026): https://crates.io/crates/icu_casemap ve https://docs.rs/icu_casemap
- Project Fluent: https://projectfluent.org/
- Unicode CLDR Türkçe çoğul kuralları: https://unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html
- Microsoft .NET `CA1303` kuralı: https://learn.microsoft.com/en-us/dotnet/fundamentals/code-analysis/quality-rules/ca1303
