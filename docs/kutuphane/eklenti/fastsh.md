# QwinkleTee/fastsh

- lisans: MIT (`LICENSE`, "fastsh contributors"; GitHub API de MIT diyor)
- kurulum biçimi: eklenti değil — Windows'a özel, tek `.exe` (Rust, ~90 bin satır `src/*.rs`). `fastsh install --with-rules` 23 ajan istemcisinin yapılandırmasına MCP girişi, kural metni ve PreToolUse kancası yazar (`src/install.rs`, `src/agents.rs`). Hazır ikili GitHub Actions'ta derlenir, imzasız (`README.md`: "not yet Authenticode-signed").
- mekanizma: ajanın Bash/PowerShell çağrısını reddedip kendi MCP sunucusuna (`run`, `run_batch`, `session`) yönlendirir. Claude Code için `~/.claude/settings.json` içinde `hooks.PreToolUse` girişi yazılır; kanca `permissionDecision: "deny"` döner, `# allow-shell` yazılırsa ya da `run_in_background` ise geçirir (`src/install.rs` ~857-930, ~1054-1070; `FASTSH_DISABLE_HOOK=1` kapatır). MCP aracı 59 yerleşik komut (rg, fd, awk, jq, sed, diff, outline, slice, fetch…) işleyen tek süreçtir; 64 MB RAM önbelleği `ReadDirectoryChangesW` ile geçersiz kılınır (`src/workspace_cache.rs`); çocuk süreç boruları 150 ms sonra kapatılır (`src/runner_win.rs`); `fetch` HTML'i `smart_digest` ile satır numaralı yapı haritasına indirir ve 1 saat önbellekler (`src/digest.rs`, `src/web.rs`). Yerel kontrol paneli 127.0.0.1'de, telemetri yok (`src/ui.rs`, `src/metrics.rs`).
- sıradan turda bağlama: 3 MCP aracının şeması her turda yüklü kalır (`_meta: anthropic/alwaysLoad: true`, `src/main.rs:282`) + `--with-rules` ile yazılan kural metni (`src/install.rs` ~680-830, yaklaşık 1-2 KB). Şema boyutu ölçülmedi.
- premium: yok
- yaş/kanıt: depo 2026-12-06'da açılmış, 133 işlem, ~2500 yıldız (yıldız kanıt değil)

## Ne yapar
Windows'ta her araç çağrısının yeni bir kabuk süreci açmasını (README: ~150 ms+) ve arka planda boruyu açık bırakan süreçlerde 25-60 sn beklemeyi ortadan kaldırmayı hedefler. Ek olarak çok sayıda bağımsız komutu tek `run_batch` çağrısında toplar ve web sayfalarını bağlama sığacak harita biçimine (<8,8 KB) küçültür.

Kendi ölçümü (`BENCHMARKS.md` §1): aynı 22 kontrollü iş, Claude Code CLI: duvar süresi 39,06 sn -> 21,32 sn, araç süresi 25,21 sn -> 0,75 sn, çağrı 11 -> 2, maliyet 0,4292 $ -> 0,2217 $ (-%48,3). Kaynak yazarın kendisi, tek iş yükü, tekrar sayısı belirtilmemiş; bu yüzden Core ölçümü yerine geçmez.

## Kullanıcıya nasıl hissettirir
Araç çağrıları görünürde aynı kalır ama Bash yerine `mcp__fastsh__run` görünür; Bash çağrılırsa reddedilir ve ajan yeniden dener (her ret bir ek tur). Windows dışında çalışmaz. Kullanıcının `settings.json` dosyası ve ajan yapılandırmaları değişir; `fastsh uninstall` geri alır.

## Core'a alınacak
Her madde için: Core'da nereye girer, kim çağırır, Core'da zaten var mı.

- Bash'i başka bir araca yönlendiren ret kancası: Core'da zaten çatı var — `core/hooks/yasak.js` `forbid()` (PreToolUse, `matcher: Bash|PowerShell`, `core/hooks/hooks.json`) ret döndürüyor. Ama yönlendirilecek hedef harici bir ikili (fastsh.exe); Core'da çağırılacak karşılığı yok ve ikili ölçülmeden alınmaz. -> hayır.
- `smart_digest` (web sayfasını harita + `--section/--query` ile okuma): Core'da WebFetch için kanca yok (`rg WebFetch core/hooks` boş); en yakın örnek `core/hooks/belge.js` (PreToolUse `updatedInput` ile PDF/DOCX'i markdown'a çevirip Read'e verir). WebFetch'te çıktıyı değiştirecek bir kanca noktası yok (PostToolUse çıktıyı yeniden yazamıyor), WebFetch zaten küçük modelle özetliyor. Çağıran olmadığı için -> hayır.
- Yerleşik rg/fd/awk önbelleği (64 MB RAM, süreç içi): Core'da `core/scripts/map.js` repo haritasını üretiyor ama Bash çağrısını yakalayıp önbellekten yanıtlayan bir yol yok; bunu yapmak Bash'i bypass etmek demek (yasak.js reddi + yeni sunucu). Çağıran yok -> hayır.
- `run_batch` (10-15 komutu tek çağrıda): Çağıran olacak yer ajan talimatı (kural metni) — Core'da `core/hooks/` altında toplu çağrıyı zorlayan ya da ölçen kanca yok, `RULES.md` kullanıcının dosyası ve 30 satır tavanında. Fikir olarak "bağımsız komutları tek Bash çağrısında birleştir" notu var, mekanizması yok -> hayır (fikir notu olarak aşağıda).
- 150 ms boru kapatma (öksüz süreç beklemesi): Claude Code'un Bash aracının içinde; Core kancası bunu değiştiremez (PreToolUse yalnız girdiyi değiştirir, çalıştırıcıyı değil). -> hayır.

## Ölçülecek
Alınan madde yok; bu yüzden Core içi A/B kurulmaz. Yalnız fikir notu için sınama önerisi: Claude Code'un yerel Bash'inde Windows'ta gerçekten 25-60 sn boru takılması oluyor mu? `bench/run.js` ile "arka plan süreci başlatan komut" kolu, 3 tekrarla (tavan 3), `bench/rapor.md`'ye. Takılma yoksa fastsh'in kazancının büyük kısmı (araç süresi 25 sn -> 0,75 sn) Core için anlamsızdır.

## Karar
hayır (fikir notu: tek soru kaldı) — her madde "Core'da hangi betik/kanca çağırır" sorusunda düşüyor: yönlendirme hedefi harici imzasız Rust ikilisi, web özetleme için kanca noktası yok, önbellek/boru düzeltmesi Core'un erişemediği katmanda. Kazanç iddiaları (-%48 maliyet) yazarın kendi tek ölçümü; ayrıca her turda yüklü 3 MCP şeması + kural metni bağlam maliyeti ölçülmemiş. Fikir notu: "bağımsız komutları tek çağrıda topla" ilkesi ve Windows boru takılması sorusu, ölçülmeden hiçbiri alınmaz.

Ölçüm (2026-12-17): bu makinede Claude Code Bash aracı arka plan çocuğunu beklemiyor (3 tekrar, ara 3,3-3,7 sn); ayrıntı `bench/rapor.md`. Boru kazancı Core için geçersiz.
