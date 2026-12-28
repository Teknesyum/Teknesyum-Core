Karar: ONAY
Plan: 01b54c9ce12b

### İkinci Tur Kontrolleri

- **WPF yükleyici (§2):** Çözüldü. `JsonFileLoader` bırakılmış; şablondaki küçük yükleyici `locales/<dil>.json` okuyup anahtarları noktayla düzleştiriyor ve `LocalizationLoader.AddTranslation` ile kaydediyor.
- **Sıra ve kabul çelişkisi (§6):** Kapandı. Core (Aşama A: iskelet, 3. dil, denetim) ile Teknesyum-UI (Aşama B: 2. tema ve `duration.fast.ms` testi) ayrılmış; §4'teki sözleşme ve tek tema notuyla tutarlı.
- **Tek dosyayla yeni dil (§2):** Dört hedefte de sağlanıyor (web `import.meta.glob`, Rust `build.rs` + `locales/`, WPF/Avalonia `.csproj` `locales\*.json` jokeri).
- **Fazla parça (§1, §2, §5):** Temizlendi. `etc/` ve `docs/` alt klasörleri ihtiyaçta açılıyor, web sarmalayıcısı kalktı, `CA1303` kapı değil.

### Küçük Notlar (Yapımda Dikkat)

- **Yer tutucu tutarlılığı (§2 vs `degisiklik.md`):** Plan §2 tüm hedeflerde `{ad}` diyor; `degisiklik.md` ise .NET için `{0}` notu düşmüş. .NET hedeflerinde de `{ad}` korunacaksa 2–3 satırlık anahtar değiştirici ekle, `{0}` seçilirse §5 denetim betiğini buna göre hizala.
- **Avalonia sürüm bağımlılığı (§2):** `Jeek.Avalonia.Localization` 12.7'nin Avalonia 12.x koşulu şablon `.csproj` paket sürümlerinde sabitlenmeli.
