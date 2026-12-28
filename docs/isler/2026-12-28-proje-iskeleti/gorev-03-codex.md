Kök: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core
Plan: 0d88afdbb1f9
Taban: e0ff485
Yazılacak: docs/isler/2026-12-28-proje-iskeleti/onay-codex.md
Kabul: node -e "process.exit(/^Karar: (ONAY|REVİZYON)\r?\nPlan: 0d88afdbb1f9/.test(require('fs').readFileSync('docs/isler/2026-12-28-proje-iskeleti/onay-codex.md','utf8').replace(/^\uFEFF/,''))?0:1)"
Boy: küçük
Rapor: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-proje-iskeleti\onay-codex.md

# Görev 03: Proje İskeleti Planının Onayı (Codex)

Oku:

- C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-proje-iskeleti\plan.md
- C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-proje-iskeleti\arastirma-tema.md
- C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-proje-iskeleti\arastirma-ceviri.md

Plan doğru mu, yapımı engelleyen bir kusur var mı? Özellikle: `rust` ve `web` hedefleri bu düzenle derlenir mi? Seçilen kütüphaneler iç içe JSON ve `{ad}` sarmalayıcısıyla gerçekten çalışır mı? §4'teki Core / Teknesyum-UI sınırı ve §6'daki kabul ölçülebilir mi? Tema araştırmanı plan doğru yansıtıyor mu?

Sahibin amacı: ekrandaki metinler ayrı klasörde, yeni dil, yeni tema ve yeni yazı tipi kolay; Core hafif kalsın. Fazla bulduğun parçayı da söyle.

Yalnız rapor dosyasını yaz; başka dosyaya dokunma, commit atma. İlk iki satır `Karar: ONAY` (ya da `Karar: REVİZYON`) ve `Plan: 0d88afdbb1f9`. Altına en çok 25 satır; her itiraza kanıt (dosya, satır ya da bağlantı) ve önerdiğin düzeltmeyi ekle. Yalnız yapımı engelleyen kusur için REVİZYON de; küçük notları ONAY altında yaz.

Bitince sahibe iki satır yaz: kararın ve dosyanın tam yolu.
