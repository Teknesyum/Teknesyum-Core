Kök: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core
Plan: 00716bf8ec94
Taban: d7aea35
Yazılacak: docs/isler/2026-12-28-uc-ajan-duzeni/onay-codex.md
Kabul: node -e "process.exit(/^Karar: (ONAY|REVİZYON)\r?\nPlan: 00716bf8ec94/.test(require('fs').readFileSync('docs/isler/2026-12-28-uc-ajan-duzeni/onay-codex.md','utf8').replace(/^\uFEFF/,''))?0:1)"
Boy: küçük
Rapor: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-uc-ajan-duzeni\onay-codex.md

# Görev 06: Ek Maddelerin Onayı (Codex)

Önceki metni onaylamıştın. Sahip iki konu ekledi. Yalnız yeni kısımlara bak:

- C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-uc-ajan-duzeni\plan.md: §6, §7 ve §3'teki `Boy:` alanı
- C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-uc-ajan-duzeni\degisiklik.md: son bölüm
- C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-uc-ajan-duzeni\kalibrasyon.md

Yeni kısımlar doğru mu, yapımı engelleyen bir kusur var mı? Özellikle: birim fiyatı hesabını çürütmeye çalış. Tam sayı yüzdeler, paralel oturumlar ve 1/3/8 ağırlıkları yanlış dağıtıma yol açar mı? Daha sade bir hesap varsa söyle.

Rapor dosyasının üzerine yaz; başka dosyaya dokunma, commit atma. İlk iki satır `Karar: ONAY` (ya da `Karar: REVİZYON`) ve `Plan: 00716bf8ec94`. Altına en çok 20 satır. Yalnız yapımı engelleyen kusur için REVİZYON de; küçük notları ONAY altında yaz.

Bitince sahibe iki satır yaz: kararın ve dosyanın tam yolu.
