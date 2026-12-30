# __AD__

Rust ve GPUI.

- Kur: `cargo fetch --locked`
- Çalıştır: `cargo run --locked`
- Derle: `cargo build --release --locked`
- Test: `cargo test --locked`

Ekranda görünen her metin `locales/<dil>.json` içinde durur, koda yazılmaz. Yeni dil bir
dosyadır: `en.json` kopyalanır, çevrilir, yeniden derlenir. Yer tutucu `{ad}`, çoğul
anahtarı `.one` ve `.other`. Türkçede sayıdan sonra isim tekil, değişkene ek gelmez.

Renk, yazı tipi ve boşluk `theme/*.tokens.json` içinde durur, koda yazılmaz. Yeni tema bir
dosyadır: `theme/<kimlik>.tokens.json` yazılır, `node <teknesyum-ui eklentisi>/scripts/temapaket.js --project .`
koşulur, yeniden derlenir. `teknesyum-ui/` üretilir: elle düzenlenmez, depoya girer.
