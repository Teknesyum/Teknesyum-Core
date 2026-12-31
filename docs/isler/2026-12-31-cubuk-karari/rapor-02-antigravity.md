Durum: BİTTİ
Karar: B
Plan: 8d8b60808022

- **Seçim nedeni (B — Tamamen kaldır):** Sorun yalnız hesap değil, kanal uyumsuzluğu. Plan §2'deki "yanıt bitmeden kıpırdamıyor" sorunu A'da da sürer: Claude masaüstü statusline çizmez (`plan.md:8`), `core/hooks/bant.js:46` yalnız `j.final`'da çalışır, Antigravity ve Codex'te `bant.js` hiç bağlı değildir (`core/scripts/setup.js:343-351`, `adapters/codex/hooks/codex.js:27-71`).
- **Plandaki eksik tespit:** `core/hooks/bekle.js` Antigravity'de hiç tetiklenmez; `core/hooks/host.js:186` `tool_response` içine `backgroundTaskId` koymaz (`bekle.js:61` boş döner) ve `bekle.js:31` çıktı yolunu sabit `tmpdir/claude/...` kurar. Varsayılan 10 dk toast aralığı (`bekle.js:22`) canlı ilerleme için yetersiz; buna karşın `bekle.js:90-93` zaten işin gerçek son satırını (`sonSatir`) taşır, çubuk gerekmez.
- **A ve C'nin bedeli:** A (`progress.js` daraltması) canlı güncelleme vermez, elle `(n/m)` ile betik farkını çözmez (`plan.md:22`), modelin betiği `progress.js` ile sarmasını beklediği için model bağımlılığını bitirmez ve `statusline.js`+`bant.js`+`dur.js`+`count.js` bakım yükünü korur. C (ayrı tray/panel/harici gösterge) kod ve test yükünü artırarak plan §4 ölçütünü bozar.
- **Antigravity'de ne görünür:** Antigravity'de Core çubuğu `bant.js` veya statusline ile hiç çizilmez; yalnız `.claude/jobs.md` 5 dk+ açıkken `count.js:308` → `host.js:156` üzerinden sonraki `PreInvocation`'da tek satır `user_markdown` düşebilir (canlı denemedim, koddan doğrulandı). B ile ilerleme Antigravity'nin yerleşik `update_steps` canlı adım listesi ve `update_focus` durum özetinde görünür; Claude'da görev listesi + çubuksuz `bekle.js` son-satır toast'u, Codex'te kendi plan görünümü kalır.
- **Silinecek dosya:** `core/scripts/progress.js`.
- **Değişecek dosyalar:** `core/scripts/statusline.js:76-184` (`oran`, `yuzde`, `cubuk`, `progressPart`, `uzun`, `bant`, `durum`, `sure` kalkar), `core/hooks/bant.js:31-35,47,60` (`cubukSatiri`), `core/hooks/count.js:308-314,320` (`jobs.cubuk`, `bekle.cubuk`, `bant` çağrısı), `core/hooks/dur.js:97-106,364` (`cubuk` engeli), `core/hooks/bekle.js:120-122` (`bant` eki), `core/strings.json:44-45,60-61,63,165` (6 metin), `test/all.js:148,293,466-515,579-590`. (`adapters/antigravity/RULES.md`'de çubuk kuralı yok, değişmez.)
- **Sahibin bilmesi gereken risk:** Uzun render/indirmede `▰▰▰▱▱ %55` gibi görsel bar kalkar; sahip ilerlemeyi Claude'da 10 dk'lık `bekle.js` son-satır toast'undan veya ajanına sorarak alır (Antigravity'de `bekle.js` zaten çalışmadığı için kayıp yok). `dur.js:101` kalkarsa modelin arada elle yüzde yazması engellenmez; bu risk küçük ve `RULES.md` sade anlatımıyla yönetilir.
- **Denenmeyenler:** Masaüstü UI'da canlı `update_steps` / toast görünümü ve `npm test` (kod değiştirilmediği için) bu turda görsel olarak denenmedi; tüm tespitler dosya okumasına dayanır.

Kabul çıktısı:
```text
(boş çıktı)
Çıkış kodu: 0
```
