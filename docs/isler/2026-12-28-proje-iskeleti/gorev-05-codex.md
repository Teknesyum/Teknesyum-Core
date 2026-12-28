Kök: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core
Plan: 01b54c9ce12b
Taban: 193ce4a
Yazılacak: docs/isler/2026-12-28-proje-iskeleti/onay-codex.md
Kabul: node -e "process.exit(/^Karar: (ONAY|REVİZYON)\r?\nPlan: 01b54c9ce12b/.test(require('fs').readFileSync('docs/isler/2026-12-28-proje-iskeleti/onay-codex.md','utf8').replace(/^\uFEFF/,''))?0:1)"
Boy: küçük
Rapor: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-proje-iskeleti\onay-codex.md

# Görev 05: Proje İskeleti Planı, İkinci Tur (Codex)

Oku:

- C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-proje-iskeleti\degisiklik.md
- C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-proje-iskeleti\plan.md

İlk turdaki itirazların plana işlendi. Yalnız değişen yerlere bak: §4 sözleşmesi (girdi, çıktı, sürüm sabitleme) Teknesyum-UI'nin bugünkü koduna göre yapılabilir mi? §2'deki WPF, Rust ve web yolları ilk turdaki kanıtlarını karşılıyor mu? §6 Aşama A, Teknesyum-UI beklenmeden geçebilir mi?

Yalnız rapor dosyasını yaz; içindeki eski kararının yerine geç, başka dosyaya dokunma, commit atma. İlk iki satır `Karar: ONAY` (ya da `Karar: REVİZYON`) ve `Plan: 01b54c9ce12b`. Altına en çok 15 satır; her itiraza kanıt ve düzeltme ekle. Yalnız yapımı engelleyen kusur için REVİZYON de; küçük notları ONAY altında yaz.

Bitince sahibe iki satır yaz: kararın ve dosyanın tam yolu.
