Karar: REVİZYON
Plan: 1e57e6d8d3f3

## 1. Antigravity'de İşler Mi

Aşama 1 (tam yol oku, tek rapor yaz) çalışır; bu görev okundu ve yazıldı. Ancak iki kanca çakışması var:

- `core/hooks/mod.js:183-190` (`items`/`expect`) 4 satırlık görev istemini 4 maddelik iş listesi saydı ve bu oturumda `.claude/jobs-8e99e5bd.md` istedi; `core/hooks/dur.js:146-175` + `core/hooks/host.js:152-156` işçiyi "başka dosya yazma" kuralıyla çelişkiye sokar.
- `core/hooks/dur.js:250-265` (`yalin`) 2 satırlık çıplak yol yanıtını `Stop` kancasında bloklayabilir.
- Aşama 2 (`görev` kelimesi): Antigravity üst klasörde (`Projeler`) açıldığında `core/hooks/host.js:111` `cwd` olarak `workspacePaths[0]` alır; alt projedeki `docs/isler/` dizinini bulamaz.

**Plan değişikliği (§4 ve §8 Adım 3):** `Kök:` + `Görevin:` ile başlayan istemler `mod.js:183` iş listesi sayımından ve `dur.js:250` çıplak yol denetiminden muaf tutulmalı. Aşama 2 yapılacaksa `cwd` çözümlemesi aktif repo/son iş kaydını bilmeli.

## 2. Antigravity Limiti Okunabilir Mi

Hayır. Belgeli yol yalnız arayüzde (**Settings > Models & Usage**) veya etkileşimli `agy` CLI içinde `/usage` komutudur (`antigravity_guide/references/plans-and-billing.md:105-115`, `references/cli.md:34-41`). Betikle okunacak resmi API ya da yerel dosya yoktur.

- Denenen komut: `Get-Command agy` → `agy komutu PATH icinde yok`.
- Ek kanıt (`plans-and-billing.md:20-26, 102-115`): 5 saatlik ve haftalık sayaç yalnız kişisel AI Pro/Ultra hesaplarında vardır; Free/Plus yalnız haftalık, Workspace Team/PAYG hesaplarında 5 saatlik/haftalık sıfırlama yoktur.

**Plan değişikliği (§6):** `bus.js limit antigravity` tek yüzde veya `payg`/`haftalik` biçimini de kabul etmeli; iki sayı zorunlu olmamalı.

## 3. Fazla / Gereksiz Parça

- **§7 Proje İskeleti (`scaffold.js iskelet`, §8 Adım 4):** Üç ajanlı çalışma düzeniyle ilgisiz, ayrı bir iş. Üç ajan onay yükünü ve kapsamı büyütüyor. Önce bunu plandan çıkarıp ayrı plana alırdım.
- **§4 Aşama 2 (§8 Adım 6):** Aşama 1 zaten 4 satır; üst klasörde açılan workspace'lerde yanlış `cwd` riski getiriyor. Ayrı iş olarak ertelenebilir.

**Plan değişikliği (§7, §8):** §7 ve Adım 4 bu plandan çıkarılmalı; Adım 6 "gelecek değerlendirme" notuna indirilmeli.

## 4. Eksik / Yanlış ve Daha İyi Yöntem

- **Limit deposunun yeri (§6, §8 Adım 2):** Limit hesap düzeyindedir. Proje içi `.claude/bus/` altına yazılırsa her projede yeniden girilir. Kullanıcı state dizininde (`~/.claude/teknesyum/` / `lib.js:stateFile`) tutulmalı.
- **Çakışma denetimi için dosya biçimi (§3, §8 Adım 1):** `is.js gorev` çakışan dosyaları reddedecek ama görev dosyasının makinece okunacak alanı tanımlı değil. Serbest metin kırılgan olur.

**Plan değişikliği (§3, §6, §8):** Görev dosyasının tepesine sabit başlık alanları (`Kök:`, `Yazılacak:`, `Rapor:`, `Kabul:`) tanımlanmalı — ayrı kütüphane gerekmez, `is.js` ayrıştırması deterministik olur. Limit kaydı kullanıcı state dizinine alınmalı. Harici orkestratör almamak doğru karar.

## 5. Basit / Orta / Büyük Sınırı

Basit ve Orta sınırı yerinde. Büyük iş tanımında (§1) "birden çok ajan" tek başına tam 3 ajan onayını tetikliyor; mimarisi net bir işi iki işçiye bölmek için ağır kalır.

**Plan değişikliği (§1):** Üç ajan onayı yalnız yeni proje ve mimari değişiklikte zorunlu olmalı; mimarisi net çoklu-ajan işleri `plan.md` + sahip onayı ile ilerleyebilmeli.
