Kök: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core
Plan: 8d8b60808022
Taban: cb8c67c
Yazılacak: docs/isler/2026-12-31-cubuk-karari/rapor-01-codex.md
Kabul: node -e "process.exit(/^Durum: BİTTİ\r?\nKarar: [ABC]\r?\nPlan: 8d8b60808022/.test(require('fs').readFileSync('docs/isler/2026-12-31-cubuk-karari/rapor-01-codex.md','utf8').replace(/^\uFEFF/,''))?0:1)"
Boy: küçük
Limit: okundu 2026-12-31 11:46
Rapor: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-31-cubuk-karari\rapor-01-codex.md

# Görev 01: İlerleme Çubuğu Kararı (Codex)

Oku:

- C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-31-cubuk-karari\plan.md
- C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\raporlar\2026-12-13-cubuk-analizi.md

Planın §3'ündeki A, B ve C arasından birini seç. Bağımsız düşün: A'yı Claude önerdi, bu onu doğru yapmaz. Plandaki bir tespit yanlışsa kanıtıyla söyle. Öteki ajanın raporunu okuma.

Sana özel bakış:

- Codex masaüstünde kullanıcı ilerlemeyi bugün nerede görüyor? Uygulamanın kendi plan ya da görev listesi çalışma sırasında güncelleniyor mu? Core'un `bant.js` satırı Codex'te hiç çiziliyor mu (`adapters/codex/`)?
- A seçilirse betiğin yazdığı sayaç elle yazılandan en az kodla nasıl ayrılır? `core/scripts/progress.js`, `core/scripts/statusline.js` ve `core/hooks/bekle.js` üzerinden somut öneri ver.

## Kurallar

1. Yalnız rapor dosyasını yaz. Kod değiştirme, commit atma.
2. İlk üç satır tam olarak şöyle: `Durum: BİTTİ`, `Karar: A` (ya da B, C), `Plan: 8d8b60808022`. Yapamazsan ilk satır `Durum: TAKILDI`.
3. Altına en çok 30 satır: seçimin nedeni, seçmediğin yolların bedeli, senin uygulamanda ne görüneceği, yapılırsa silinecek ve değişecek dosyalar, sahibin bilmesi gereken risk. Her iddiaya kanıt ekle (dosya ve satır, bağlantı ya da denediğin şey); denemediğini açıkça yaz.
4. Kabul komutunu koş, ham çıktısını ve çıkış kodunu sona ekle.
5. Bitince sahibe iki satır yaz: kararın ve raporun tam yolu.
