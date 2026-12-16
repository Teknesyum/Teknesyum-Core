# mattpocock/skills

- lisans: MIT (kökte LICENSE, Copyright 2026 Matt Pocock; plugin.json `license: MIT`)
- kurulum biçimi: plugin (`claude plugin install mattpocock-skills@claude-plugins-official`, kendini günceller; sürüm 1.3.2) | alternatif `npx skills@latest add` ile düzenlenebilir kopya; Codex, Copilot, Gemini CLI için ayrı yollar
- mekanizma: kanca yok, komut yok, ajan yok, MCP yok — yalnız skill metinleri (plugin.json 27 skill sayar; depoda toplam 39 SKILL.md: engineering 20, productivity 7, in-progress 9, misc 3). Tek çalıştırılabilir parça: `misc/git-guardrails-claude-code/scripts/block-dangerous-git.sh` (kullanıcı kopyalayıp settings'e kendisi bağlar; plugin.json'da listeli değil, `misc` donmuş). Depo betikleri (`scripts/*.mjs`, `link-skills.sh`) yalnız bakımcı içindir. İndirilen hiçbir şey çalıştırılmadı.
- sıradan turda bağlama: yalnız skill description'ları (27 plugin skill'i; ~12'si `disable-model-invocation: true` olduğundan description bile bağlama girmez, yalnız elle çağrılır). Gövdeler tetiklenmeden okunmaz. Büyük gövdeler: ask-matt 12.7 KB, wayfinder 12.4 KB, writing-for-agents 11 KB, teach 9.9 KB. Kesin token ölçülmedi (tahmin: model-çağrılabilir ~15 description, ~1-1.5 bin token).
- premium: yok (bülten kaydı teşvik ediliyor, kilit yok)

## Skill listesi (ad — ne yapar — mekanizma/metin)
engineering:
- ask-matt — hangi skill'in uyduğunu soran yönlendirici — yalnız metin
- code-review — sabit noktadan beri değişikliği Standartlar + Spec eksenlerinde inceler — yalnız metin
- codebase-design — derin modül, dikiş (seam) sözlüğü; DEEPENING/DESIGN-IT-TWICE yan dosyaları — yalnız metin
- diagnosing-bugs — zor hata için kapılı teşhis döngüsü; `hitl-loop.template.sh` şablonu — metin (+ şablon betik)
- domain-modeling — GLOSSARY.md ve ADR yazımı/biçimi — yalnız metin
- grill-with-docs — grilling + ADR/sözlük üretir — yalnız metin
- implement — spec/ticket'tan iş yapar — yalnız metin
- implement-spec — /to-spec + /to-tickets sonucunu koda döker — yalnız metin
- improve-codebase-architecture — derinleştirme fırsatlarını HTML rapora döker, seçilene grill — yalnız metin
- pr — PR gövdesi yazım kuralı — yalnız metin
- prototype — tasarım sorusunu atılabilir prototiple yanıtlar — yalnız metin
- research — yüksek güvenli kaynaklardan araştırır, Markdown'a yazar — yalnız metin
- retro — oturum retrospektifi — yalnız metin
- setup-matt-pocock-skills — issue tracker, etiket, doküman yerini repoya sorup yazar — yalnız metin
- tdd — kırmızı-yeşil-refactor — yalnız metin
- to-spec — konuşmayı spec'e çevirip tracker'a yayınlar — yalnız metin
- to-tickets — planı bağımlılık kenarlı ince dilim ticket'lara böler — yalnız metin
- triage — issue/PR'ı rol durum makinesiyle sınıflar — yalnız metin
- wayfinder — çok oturumluk işi karar-ticket haritası olarak planlar — yalnız metin
- wizard — insana adım adım yaptıracak etkileşimli bash sihirbazı üretir — metin (üretilen betik)
productivity:
- grill-me — grilling'e yönlendirir (3 satır) — yalnız metin
- grilling — plan/karar hakkında tur tur numaralı soru + önerilen yanıt; "olgular ajanla bulunur, karar kullanıcının" — yalnız metin
- handoff — konuşmayı tarihli devir belgesine sıkıştırır, TMPDIR'e yazar, sırları gizler — yalnız metin
- teach — yeni kavram öğretir — yalnız metin
- to-questionnaire — cevaplanamayan kararı başkasına anket yapar — yalnız metin
- wait-what — "son mesaj anlaşılmadı, yeniden anlat" (ASD-STE100 sadelik) — yalnız metin
- writing-for-agents — ajan belgesi (skill, AGENTS.md) yazma rehberi; bağlam göstergesi, iki yük ilkesi — yalnız metin
in-progress (plugin'e girmiyor): claude-handoff (arka plan ajana devir), ea (yönetici asistan), loop-me, perfect-docs, setup-ts-deep-modules (dependency-cruiser kurar), software-factory, writing-beats/fragments/shape — hepsi yalnız metin.
misc (donmuş): git-guardrails-claude-code (PreToolUse kancası kurar + bash betiği), migrate-to-shoehorn, scaffold-exercises — ilki mekanizma, ikisi metin.

## Ne yapar
Matt Pocock'un günlük mühendislik akışı: hizalama için grilling, ortak dil (sözlük/ADR), spec -> ticket -> implement hattı, TDD, teşhis, kod incelemesi. Süreci sahiplenmeyen, küçük, birleştirilebilir skill'ler. SCOPE.md: yeni skill önerileri kapalı, öneri "gerçek oturumda gözlenmiş hata" şartı arar.

## Kullanıcıya nasıl hissettirir
Sessiz ve el ile: çoğu skill `/komut` ile çağrılır, kendiliğinden tetiklenmez. Statusline, banner ya da kancaya dokunmaz. Grilling turları görünür (numaralı sorular, emoji başlıklı) ama yalnız çağrılınca.

## Core'a alınacak
- git-guardrails'ten `git checkout .` / `git restore .` desenleri: Core'da girdiği yer `core/hooks/yasak.js` içindeki `RULES` dizisi (şu an `yasak.hist` satırları 18-21; `checkout .`/`restore .` yok, grep ile doğrulandı) + ileti için `core/strings.json`; çağıran `core/hooks/hooks.json` içindeki PreToolUse `yasak.js` girdisi. `push`, `reset --hard`, `clean -f`, `branch -D` zaten var; RULES.md'de git yasağı yok. -> tek gerçek boşluk; ama iş kaybı (commit edilmemiş değişiklik) sınıfı, `yasak.hist` değil yeni bir anahtar gerekir.
- handoff: "belgeye tarih yaz, her iddia o an doğruydu, durumu (dal, PR) doğrula" cümlesi: Core'da `core/hooks/handoff.js` (`handoff.rule` metni, strings.json 95) zaten task + changed_files ile devir yazıyor; çağıran hooks.json'daki handoff girdisi. Eksik tek şey bayatlık uyarısı = bir cümle. Ayrı mekanizma değil.
- grilling: Core'da karşılığı yok (grep: grill/sorgula çıkmadı), ama çağıran kanca/betik yok; `??` kütüphanesi (`core/hooks/kitap.js` + `core/scripts/kutuphane.js`) metni çağırabilir. Kanca olarak alınacak bir şey yok -> yalnız kitap.
- diğer 36 skill (spec/ticket/tdd/triage/wayfinder/ea...): Core'un hedefi (token, kapı, yasak, banner, devir) dışında; Core'da girecek yer ve çağıran yok -> hayır.
- writing-for-agents "bağlam göstergesi / iki yük" ilkesi: Core'da zaten AGENTS.md ≤20 satır ve "maliyet altın kuraldır" (CLAUDE.md) var; yeni mekanizma getirmiyor -> hayır.

## Ölçülecek
- `checkout .`/`restore .` deseni: Core'un kendi oturum günlüklerinde (core/scripts/log.js çıktısı) bu komutların kaç kez meşru kullanıldığı (yanlış-pozitif oranı); bench A/B gerekmez, deterministik regex, sıfır token.
- handoff bayatlık cümlesi: ölçülecek bir şey yok, metin çakışması yeterli.

## Karar
- git `checkout .`/`restore .` yasağı: al (ölçülecek aday; yer `core/hooks/yasak.js` RULES, çağıran hooks.json PreToolUse).
- grilling (+ grill-me, wait-what, handoff metni): raf (yalnız kütüphane kitabı, `??` ile çağrılır).
- handoff bayatlık cümlesi: fikir notu (handoff.rule'a bir cümle).
- kalan skill'ler ve depo bütünü: hayır — mekanizma yok, Core'un işi dışında; yıldız ve ün kanıt değil.
