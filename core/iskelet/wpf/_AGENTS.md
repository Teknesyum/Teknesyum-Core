# __AD__

WPF, yalnız Windows.

- Kur: `dotnet restore --locked-mode`
- Çalıştır: `dotnet run`
- Derle: `dotnet build -c Release`
- Test: `node tests/diller.mjs`

Ekranda görünen her metin `locales/<dil>.json` içinde durur, koda yazılmaz. Yeni dil bir
dosyadır: `en.json` kopyalanır, çevrilir, yeniden derlenir. Yer tutucu `{ad}`, çoğul
anahtarı `.one` ve `.other`. Türkçede sayıdan sonra isim tekil, değişkene ek gelmez.

Renk, yazı tipi ve boşluk `theme/*.tokens.json` içinde durur, koda yazılmaz. Yeni tema bir
dosyadır: `theme/<kimlik>.tokens.json` yazılır, `node <teknesyum-ui eklentisi>/scripts/temapaket.js --project .`
koşulur, yeniden derlenir. `teknesyum-ui/` üretilir: elle düzenlenmez, depoya girer.
