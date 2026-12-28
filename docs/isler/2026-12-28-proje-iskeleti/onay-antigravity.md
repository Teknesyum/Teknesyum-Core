Karar: REVİZYON
Plan: 0d88afdbb1f9

### Yapımı Engelleyen Kusurlar

1. **WPF `CodingSeb.Localization.JsonFileLoader` biçim uyumsuzluğu (`plan.md:27-28`, `arastirma-ceviri.md:19`):** `JsonFileLoader` dil başına ayrı `locales/tr.json` dosyasını değil, yaprakta dil kodu tutan `*.loc.json` biçimini (`{"k":{"tr":"..","en":".."}}`) okur (https://www.nuget.org/packages/CodingSeb.Localization.JsonFileLoader). `Jeek.Avalonia.Localization` ise iç içe `en.json` destekler (https://www.nuget.org/packages/Jeek.Avalonia.Localization). **Düzeltme:** WPF şablonuna `locales/<dil>.json` okuyan küçük özel `ILocalizationFileLoader` ekle ya da `System.Text.Json` tabanlı ince bir WPF yükleyicisi kullan.
2. **§6 kabul ve sıra çelişkisi (`plan.md:53-59`):** "İkinci bir tema dosyası koda dokunmadan ekranda görünür" kabulü adım 3'e (Teknesyum-UI taraması) bağlı; adım 1–2 bittiğinde geçemez. **Düzeltme:** Kabulü Core (iskelet + 3. dil + denetim) ve Teknesyum-UI (2. tema) olarak iki aşamaya böl.

### Küçük Notlar (Yapımda Dikkat)

- **Yeni dil = tek dosya şartı (`plan.md:27,59`):** Web'de `import.meta.glob('../locales/*.json')`, WPF/Avalonia `.csproj`'da `locales\*.json` wildcard kopyalama olmazsa 3. dil dosyası kod/proje dosyasına dokunmadan yüklenmez; şablonlarda bunu sabitle.
- **Yer tutucu sarmalayıcısı (`plan.md:29`):** `i18next` kendi `interpolation: { prefix: '{', suffix: '}' }` ayarıyla `{ad}` destekler; web'de ayrı sarmalayıcı fazladır. Rust'ta `{ad}` sarmalayıcısı `t!` makrosunun derleme zamanı anahtar kontrolünü kaybeder; Node denetimi bunu telafi etmelidir.
- **Türkçe ve hafiflik (`plan.md:30,45-49`):** §2 kuralları ve §5 Node denetimi araştırmayla uyumlu; Rust'ta I/İ büyütme için `icu_casemap` yerine hafif özel fonksiyon not edilmeli, çoğulda `.one`/`.other` anahtar kuralı yazılmalı.
- **Fazla parça (`plan.md:12-22`):** Boş klasör açılmayacaksa `etc/`, `docs/isler/`, `docs/raporlar/` ağaçta örnek dosya olmadan yer kaplıyor; yalnız ihtiyaç anında açılmalı.
