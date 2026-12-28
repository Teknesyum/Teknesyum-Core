Durum: BİTTİ

## Kabul komutunun ham çıktısı

```text
> teknesyum-core@0.94.2 test
> node test/run.js

985 passed, 0 failed
{"suiteSandbox":"C:\\Users\\ADMINI~1\\AppData\\Local\\Temp\\tkc-suite-yUlrqo","summaries":[{"file":"all.js","exitCode":0,"error":null}]}
```

## Bu makinede `node core/scripts/bus.js limit`

Yüzdeler `xx` ile maskelendi.

```text
Ajan         Pencere   Kalan       Yaş   Sıfırlanma (UTC)     Kaynak
claude       5 saat    bilinmiyor  —     —                    —
claude       Haftalık  bilinmiyor  —     —                    —
codex        5 saat    xx         0 dk  2026-12-28 23:03:47  Codex app-server
codex        Haftalık  xx         0 dk  2027-01-04 12:22:29  Codex app-server
antigravity  5 saat    xx    0 dk  2026-12-28 21:52:27  agy usage
antigravity  Haftalık  xx    0 dk  2027-01-04 10:39:50  agy usage
```

## Uygulama ve plandan sapmalar

- Limit tablosu iki pencereyi ayrı satırlarda, sıfırlanma saatini UTC olarak gösterir. `--boy` seçildiğinde varsayılan model ve çaba için tahmin eklenir. Model ve çaba bilgisi örneklerde saklanır. Görev çıkarken `--model=` ve `--caba=` ile belirtilebilir.
- Codex'in birincil kaynağı app-server, yedeği son geçerli oturum olayıdır. Antigravity, Neon'un Gemini kovalarını tek `agy usage --json` çağrısından okur ve gerekirse elle girilmiş değeri gösterir. [Codex App Server](https://developers.openai.com/codex/app-server#6-rate-limits-chatgpt) · [Antigravity CLI usage](https://antigravity.google/docs/cli/commands/usage/)
- Claude'un masaüstü ve terminal değerleri bu görevde elle kaydedilir. Terminalden otomatik okuma için görev kapsamı dışındaki `statusline.js` değişikliği gerekir.
- Elle girilen değer, sıfırlanma saati bilinmeden tabloda gösterilebilir. Kalibrasyonda pencerenin değişmediğini doğrulamak için `--5h-reset=` ve `--weekly-reset=` ile saat dilimli ISO saat girilebilir. Agy'de sıfırlanma saati henüz oluşmamış kullanılmamış kova tabloda görünür. İlk sıfırlanma saati belirlenene kadar o pencereye örnek yazılmaz.
- Örtüşme yerel bus kayıtları ve oturum dosyalarının değişme saatleriyle denetlenir. Yönetici başka bir cihazda eşzamanlı kullanım biliyorsa `is.js kabul <görev.md> --kirli` ile kabulü yapıp örneği atlayabilir.

## Açık sorular

Kabulü engelleyen açık soru yok.
