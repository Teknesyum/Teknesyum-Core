Kök: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core
Plan: e65a170d0047
Taban: 1341756
Yazılacak: core/hooks/limit.js, core/strings-limit.json, core/scripts/bus.js, core/scripts/is.js, test/all.js
Kabul: npm test
Boy: büyük
Rapor: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-uc-ajan-duzeni\rapor-07-codex.md

## Görev

Plan'ın 6. bölümünü ve 8. bölümdeki 3. adımı yap: `bus.js limit` tablosu ve kalibrasyon kaydı. Önce plan.md'nin 6. bölümünü oku; kalibrasyonun sade hali senin önerin. Aynı klasördeki kalibrasyon.md ölçümü, `../2026-12-28-antigravity-limiti/rapor-claude.md` `agy` çıktısının biçimini anlatır.

**Komutlar**

- `node core/scripts/bus.js limit`: üç ajanın iki penceresini, değerin yaşını, sıfırlanma saatini ve kaynağını tek tabloda basar. `--boy=orta` verilirse o boyun tahmini de görünür. Betik ajan seçmez.
- `node core/scripts/bus.js limit <ajan> <5 saatlik kalan> [haftalık kalan]` ya da `<ajan> yok`: elle kayıt. Claude'un masaüstü değeri de böyle yazılır. Sayılar kalan yüzdesidir.

**Okuma**

- Codex: `codex app-server --stdio` üstünden `account/rateLimits/read`. Pencere süre alanından tanınır (300 ve 10080 dakika). `rateLimitsByLimitId` içinde birden çok grup olabilir. `codex.exe` PATH'te değilse `%LOCALAPPDATA%\OpenAI\Codex\bin\*\codex.exe` altında en yenisi. Olmazsa oturum dosyası, "yedek" etiketi ve tarihiyle.
- Antigravity: `agy usage --json`, 10 saniye sınırıyla. Yol: `command.data.groups[].buckets[]`; alanlar `id`, `window`, `remaining_fraction`, `reset_time` (kullanılmamış kovada yok). Neon için `gemini-5h` ve `gemini-weekly`. Giriş başlatma, ham hata ya da hesap adı kaydetme. Olmazsa elle yazılan değer.
- Claude: elle yazılan değer; terminalde statusline verisinden okumak `statusline.js` ister, o dosya alanında değil. Gerekliyse raporda söyle, dokunma.
- Kayıt `~/.claude/teknesyum/` altında durur; yolu `lib.js` yardımcılarıyla kur, `CLAUDE_CONFIG_DIR` geçerli kalsın.
- Oturum anahtarı ya da `oauth_creds.json` okuma. Yeni bağımlılık yok.

**Kalibrasyon**

- `is.js gorev` işçinin limitini okuyup görev kaydına koyar, `is.js kabul` başarılıysa farkı örnek olarak ekler. Okuma başarısızsa görev çıkışı ve kabul durmaz.
- `core/scripts/is.js` yeni yazıldı ve testleri `testIs` içinde; davranışını bozma. `core/hooks/lib.js` alanın dışında.
- Yetersiz ya da kirli örnek kuralları plandaki gibi. Aynı ajanın başka oturumu `.claude/bus/presence/` kayıtlarından ve ajanın oturum dosyalarının değişme saatinden anlaşılır.

**Metinler:** ekran metinleri İngilizce ve Türkçe `core/strings-limit.json` içinde; örnek `core/strings-is.json`. `core/strings.json` sınırına yakın, ona ekleme yapma. Koda yorum yazma.

**Testler:** `test/all.js` içine tek yeni grup. 8. bölümdeki kabul maddelerinin her birine en az bir test. Testler gerçek `codex` ya da `agy` çağırmaz, sahte çıktı kullanır; makinede bunlar yokken de geçer. `testIs` de gerçek limit okumamalı.

**Raporda ayrıca:** `bus.js limit` komutunun bu makinedeki gerçek çıktısı; yüzdeleri `xx` ile gizle, rapor depoya girecek.

## Kurallar

1. Plan "yok" değilse önce özeti sına: `node "C:/Users/Administrator/Desktop/Projeler/Teknesyum-Core/core/scripts/is.js" ozet "C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-uc-ajan-duzeni\plan.md"`. Yukarıdakiyle aynı değilse işe başlama.
2. `git status` çıktısında Yazılacak alanında senin yapmadığın değişiklik varsa işe başlama.
3. Yalnız Yazılacak alanına ve rapora yaz. Commit atma.
4. Raporun ilk satırı `Durum: BİTTİ` ya da `Durum: TAKILDI` olsun. Altına kabul komutunun ham çıktısını, plandan sapmaları ve açık soruları yaz.
