# Plan: eklenti incelemesi ve özel raf (2026-09-08)

İki iş. İkisi de sıradan turda sıfır token kuralına bağlı; bedel yalnız `??` / `++` / `pp`
yazana. Adımlar kutu; SessionStart ilk açık kutuyu tek satırla söyler.

## A. En çok kullanılan eklentiler, tek tek

- [x] 25 eklenti mekanizma önce okundu, notlar `docs/kutuphane/eklenti/`, özet
  `docs/kutuphane/eklenti-2026-09-08.md` (1,73M token ≈ 7 $).

## B. Özel raf: teknesyum-private

Kullanıcı kendini bir kez anlatır; program bilir. Kitaplar `~/.claude/teknesyum-private/private/`
altında md; depo `Teknesyum/Teknesyum-Private`. Kapı: aynanın uzak deposu sahibinse raf var.

- [x] `kutuphane.js`: sabit `private` rafı, sahip kapısı, `push private`, Türkçe eşanlam ve tam
  kelime `find`.
- [x] `hooks/mod.js`: `??` / `++` kütüphane, `pp` özel raf; sıradan turda boş. `count.js`
  bandı `◆ Teknesyum · özel raf`, plan adımı satırı.
- [x] Tohum kitaplar: `kimlik.md`, `tercihler/{yazim,ui,araclar,calisma}.md` (3,2 KB), itildi.
- [x] Testler (252), README ×2, COST-MODEL, home CLAUDE.md.
- [x] 0.22.0 kes, yayınla, laptop eklentisini güncelle.

## C. Raflar güncel kalsın

- [x] `kutuphane.js stale`, `fetch --stale <gün>`, SessionStart günde bir arka plan çekme (0 token).
- [x] 0.23.0 kes, laptop eklentisini güncelle.

Bedel ölçüldü: sıradan tur 0 B; `??` 1726 B; `pp` 3738 B; kanca ~170 ms.

## D. Kapsamlı araştırma: projeye ne eklenebilir

- [x] Kademe 0+3 (2026-09-08): tarama 1000 depo, 45 opus ajanı, 963 depo okundu, 93 Al / 165 fikir / 705 hayır;
      rapor `docs/kutuphane/piyasa-2026-09-08.md`, notlar `docs/kutuphane/piyasa/`. Yapım sırası yol haritasında.

Eski fiyat tablosu (kayıt için):

Havuz: 400 depo tarandı (`tarama.jsonl`), 58'i derin okundu, 342 okunmadı; awesome listesinden
15 aday ayrıca. Okuma birimi: sonnet ajanı, depo başına ~65K token, aynı şablon, ≤300 kelime not.

| Kademe | Ne | Token | Bedel | Süre |
|---|---|---|---|---|
| 0 | `scan.js`i 1000 depoya genişlet, model yok | 0 | API kotası | ~5 dk |
| 1 | okunmamış en iyi 60 (awesome 15 + yıldıza göre 45) | ~3,9M | ~17 $ | ~3 dk |
| 2 | okunmamış en iyi 150 | ~9,8M | ~42 $ | ~8 dk |
| 3 | 342'nin hepsi + kademe 0'dan gelenler | ~22M+ | ~95 $+ | ~20 dk |

Öneri: 0 sonra 1. Çıktı `docs/kutuphane/derin/` notları, özet tablo, yol haritasına "Al" satırları.
Kendi depolarımız (Desktop/Projeler: VidShrink, QuizLoop, Usb-Guard…) için güncellik: hangi
klasör, ne yapılsın (fetch mi, geride kaldı bildirimi mi) — karar.

## E. Piyasa sonrası yapım sırası (2026-09-08, sıra benim)

Kaynak: `docs/kutuphane/piyasa-2026-09-08.md` Öncelik bölümü. Ölçü: önce sıfır bedelli, sonra Core'un boşluğunu kapatan kanca, sonra ölçüm.

- [x] Kitaplar: 19 raf `core/kutuphane.json`e eklendi, fetch edildi (0.24.0). `aa` öneki.
- [x] K1 Stop kapısı: `core/hooks/dur.js`, varsayılan açık ve sessiz; yalnız gerçek Stop olayında, düzenleme var ve o ağaçta koşan yoksa `decision:block`, `stop_hook_active` ile tek ısrar, aynı ağaç ikinci kez sorulmaz, `evidence:false` ile kapanır (0.26.0).
- [x] K2 Tehlikeli komut denylist: `core/hooks/yasak.js`, 16 desen, 21 reddedilen ve 13 geçen vaka testli (0.26.0).
- [x] Banner ölçütü ve rename kararı: `docs/banner.md` (2026-09-09). Sohbet adı rename iptal.
- [x] Banner kanalı D15'e döner: kancalar satırı `banner-<oturum>.json` kuyruğuna yazar, `hooks/bant.js` `MessageDisplay` ilk akışında mesajın üstüne blok çizer (0 token). `systemMessage` ve modele bastırma yok (Standing law). `sonda.js` trash'e. Dosyalar: lib, mod, count, dur, yasak, loop, bant, hooks.json, strings, test, banner.md, README×2, CHANGELOG, DECISIONS, yordam (0.30.0).
- [x] İş kapısı (danışma 028, 0.32.0): `.claude/sonra.md` → `.claude/jobs.md` (`- [ ]` / `- [x]` / `- [ ] iş — gerekçe`). `mod.js` istemde ≥2 madde görürse bağlama yazmadan durum işareti bırakır ve gelen dosyadan yalnız açıkları geri verir; `dur.js` Stop'ta gerekçesiz açık iş ya da yazılmamış liste için bir kez blok, kanıt kapısıyla tek reason. Compact köprüsü yok (Standing law), kapı onu karşılar. Dosyalar: mod, dur, handoff, strings, test, README×2, banner.md, DECISIONS, yordam, CLAUDE.md.
- [ ] K3 Kanca hijyeni: aynı metni ikinci kez basma, bayt bütçesi testi, Windows `python3` stub, stdin boşaltma. İş kapısı: koşan arka plan ajanı geçerli gerekçe sayılsın (2026-09-11'de canlıda görüldü). `bant.js` her MessageDisplay parçasında node başlatıyor; akış gecikmesini ölç, gerekirse ilk/son parça dışında erken çık.
- [ ] B1 `npm test` içinde kanca şema denetimi + kuru çalıştırıcı.
- [ ] K4 SessionStart `startup|clear|compact` + PreCompact özet yaması.
- [ ] B5 Kütüphane: tek katalog, kaynak SHA ile tazeleme, `last_verified`, BM25 `ara`.
- [ ] K5 Commit anı kancası + oturum manifesti.
- [ ] B3 Yerel özet (handoff'u betik yazsın).
- [ ] B4 Düzeltme yakalayıcı.
- [ ] B6 Statusline widget'ları.
- [ ] B2 AGENTS.md lint, B7 README ikizleri pre-commit.
- [ ] Bench: baseline × skilled, yargıçsız A/B.

## F. Akraba hostlar: tek çekirdek + adaptör (danışma 029, sıra benim: K3'ten hemen sonra)

Tek depo, tek sürüm. Claude banner'ı ve MessageDisplay yolu değişmez. Adaptör `agent_message`'a
yalnız yasak gerekçesini yazar (Claude'da da modele giden aynı satır); 0 token kuralı korunur.

- [x] F1 `core/hooks/host.js`: Cursor/Gemini JSON'u Claude şemasına, cevap geri. 422 test yeşil.
- [x] F2 Cursor kablolaması `setup.js` `HOSTS.cursor` içinde (ayrı şablon dosyası yok): yasak, loop, count, dur, handoff, mod.expect.
- [x] F3 Cursor `stop`: `dur.decide` → `followup_message`, `loop_limit: 1`; banner yalnız reddedilen kabukta `user_message`. Canlı deneme Serkan'da (Cursor bu makinede yok).
- [x] F4 `setup.js --host cursor|gemini [--remove]`, README ×2.
- [x] F5 Gemini CLI: banner `systemMessage`, yasak `decision:deny`, iş kapısı `AfterAgent`. Canlı: `docs/raporlar/gemini-canli-deneme.md`.
- [x] Codex — hooks Windows'ta yok (v0.114); kural şablonu `adapters/AGENTS.md` (Cursor/Gemini için de).

## G. Yardım listesi ekrana, geçici iş toplayıcı, tmp standardı (2026-09-16, sıra benim)

`hh` bugüne kadar listeyi bağlama yazdı ve basmayı modele bıraktı; model basmayınca satır
kayboldu. Liste ekran kanalına taşınıyor: bedel 0 token, basılması modele bağlı değil.

- [x] G1 `lib.sayBlock` + `bant.js`: kuyruk düz metin bloğu taşıyabilsin, ters tırnaklı satıra
  dönüştürülmesin.
- [x] G2 `mod.js` `hh`: `additionalContext` yazmaz, listeyi bloğa koyar. Test: `hh` turunda
  bağlama tek harf gitmez.
- [x] G3 `mc` işareti + `core/scripts/hatirla.js`: geçmiş istemleri dökümden toplar, bir alt
  ajana verir, dönen listeyi `tmp/hatirlatici.md` altına yazar.
- [x] G4 `tmp/` standardı: pp rafına yazılır, `.gitignore` şablonuna girer, `scan.js` kökte
  başıboş geçici dosya görürse söyler.
- [x] G5 Testler, iki README, `docs/banner.md`, CHANGELOG, sürüm, push.

## H. Danışma yolu ve `mc` yeniden (2026-09-16, sıra benim)

Kaynak: [030](danisma/030-fable-mc-tasarim.md), [031](danisma/031-fable-danisma-okumasi.md).
Sıra: önce 031, çünkü 032 sistem eleştirisi yeni yolla gidecek; eleştiri arka planda koşarken 030.

- [x] H1 `advice.js ask --mod gorus --konu <slug> --girdi <dosya>`: `docs/danisma/NNN-fable-<konu>-girdi.md` yazar, stdout'a yol + tarif. `--mod netlestir` bugünkü davranış.
- [x] H2 `advice.js record --konu --cevap --model --token --sure`: `NNN-fable-<konu>.md`. Kapı yol taşıyan kısa istemi geçirir.
- [x] H3 `yordam.md` ff bölümü ve `mod.fable` tarifi: betiği okuma, yol ver.
- [x] H4 032 sistem eleştirisi yeni yolla, arka planda.
- [x] H5 `hatirla.js`: kesme yok, 40 bin karakterlik sayfa, stdout dizin; her isteğe kapanış (tool_use'suz son asistan metni, 800 kr), commit başlıkları (tek `git log`), jobs/plan satırları.
- [x] H6 `record` üç bölüm (Açık / Kararını bekliyor / Belirsiz), ekrana tek bant `sayBlock`.
- [x] H7 Tetik: `mc` tek başına, sonda ya da `mc <sayı> sayfa|gün|hafta`; başta cümleyle gelirse tetiklemez. `hh` aynı.
- [x] H8 Testler, iki README, CHANGELOG, sürüm, push, eklenti güncelle.

## I. 032 ve 033 temizliği (2026-09-16, sıra benim)

Kaynak: [032](danisma/032-fable-sistem-hantalligi.md), [033](danisma/033-fable-core-tam-tarama.md).
Sıra: önce riski sıfır olan ölü kod, sonra ortak yardımcılar (sonraki dalgalar onları kullanır), sonra süreç birleştirme ve özellik kaldırma, en sonda testler ve makine temizliği. Her dalga yeşil testle commit.

- [x] I1 Ölü kod: lib.js ölü dışa aktarımlar, notify.js ölü sesler, dur.setting, mod.mark tekrarı, doctor yorumu, tarihi koruma testleri (033-1, 2, 5).
- [x] I2 Ortak yardımcılar: `lib.main`, tek `errorLog`, `lib.argv`, `lib.fold`, `lib.nextNumber`; kopyaları kaldır (033-7, 8).
- [x] I3 Özellik kaldırma: scout öncül kapısı ve netleştirme modu `trash/`'e; danışma kapısı tek (033-3, 4).
- [x] I4 Süreç birleştirme: Bash tek süreç (yasak içinden loop), Agent tek süreç, Stop tek süreç (dur içinden count) (032-C, 033-9).
- [x] I5 agency.js kutuphane sarmalayıcısı (033-6); doctor/scan ortak koşucu (033-10).
- [x] I6 statusline git yerine state; bridge önbelleği (033-11); strings kısaltma (033-12).
- [x] I7 Test hızı: çift spawn, fixture şablonu, run.js dar kopya, doctor testi sandbox'ta (033-13).
- [x] I8 Makine: SessionStart'ta 7 günden eski state/banner/advice süpürme, eklenti önbelleğinde son iki sürüm, kütüphane sığ klon + gc (032-D, E, F).
- [x] I9 RULES.md / CLAUDE.md tekrarları (032-G).
- [x] I10 İki README, AGENTS.md, CHANGELOG, sürüm, push, eklenti güncelle.

## J. `uc` — UI Denetimi ve Okunurluk Kampanyası (2026-09-24, sıra benim)

Kaynak: [ui-tarama](ajan/ui-tarama/) beş rapor. Kök neden: tarayıcının `contrast` kuralı yazıyı yalnız siyaha karşı ölçer, paletteki ve kaynak anahtarıyla gelen rengi hiç ölçmez; dolgu–yazı çifti hiç ölçülmez. Runly 0 hata verir ama okunmaz düğme taşır.

- [x] J1 Raf: tarama adayları `ui-duzeni.md`'ye (Okunurluk bölümü, masaüstü, davranış), yeni kitap `ui-denetim.md` (`uc` yordamı, denetim listesi, rapor biçimi).
- [x] J2 Token: her dolgu token'ının `on` eşi; üretici saydam dolguyu zemine bindirip her dolgu×yazı çiftini ölçer, eşik altı çiftte tema üretmez.
- [x] J3 Tarayıcı: `pair-contrast` — aynı öğedeki dolgu ve yazı rengini (hex, token, fırça anahtarı, Tailwind) çözer, saydamlığı bindirir, ölçer.
- [x] J4 Canlı denetim: web için axe `color-contrast` + `target-size` betiği; Avalonia/WPF için görsel ağaçta yazı–zemin ölçen headless test şablonu.
- [x] J5 Core `uc` işareti: rafı ve denetim yordamını tetikler, sıradan turda 0 token.
- [x] J6 İki sürüm, iki README, eklenti güncelle.
- [x] J7 Kampanya: VidShrink, Runly, AbxPilot, CodeXray, VideoEdit, Quizloop — her birinde `uc`: rapor, düzeltme, gerçek pencere görüntüsü, commit.

## K. Araya Soru Haiku Okuyucuya (danışma 035, 2026-10-02, sahip "kur" dedi)

Sıradan turda 0 token; yalnız Claude çalışırken gelen istemde devreye girer.

- [x] `core/agents/okuyucu.md`: model haiku, araç Read/Grep/Glob; "bulamadıysan uydurma",
  "gönderme çözülemiyorsa söyle", kısa cevap, dosyayı bir kez oku.
- [x] `mod.js` `soru()`: soru işareti / soru eki / soru kelimesi → soru; "bu, şu, az önce,
  demin, neden, niye, yaptın" gibi konuşma göndermesi → Opus'ta kalır (bugünkü sıra).
- [x] Soru: defterde `Devredildi:` satırı (sira durumuna girmez, Stop kapısı sormaz),
  banner "Okuyucuya Verildi", metin `mod.devir`: arka planda okuyucuya ver, cevabı
  "okuyucu (Haiku), denetlenmedi" etiketiyle aynen aktar, satırı [x] yap; aynı anda tek okuyucu.
- [x] Ayar `araya: false` kapatır. Testler, iki README, sürüm (minor).

## L. Oturum Başına İş Listesi (log BUG Quizloop 2026-10-05)

Aynı klasörde birden çok oturum tek `.claude/jobs.md` paylaşınca Stop kapısı ötekinin
satırlarını sayıyor, her istemdeki taşıma ötekinin listesini çöpe atıyor. Sıradan turda 0 token.

- [x] `defter.js` `jobsFile(cwd, oturum)`: klasörün ilk oturumu `jobs.md`'nin sahibi olur
  (durum dosyası, 6 saat taze); sonraki oturum `.claude/jobs-<oturum8>.md` kullanır.
- [x] Taşıma yalnız oturumun kendi dosyasını deftere geçirir; 6 saatten eski oturum
  dosyaları süpürülür.
- [x] `dur.js` ve `mod.js` aynı yolu okur, uyarı metni dosyanın adını söyler.
- [x] Testler, iki README, yordam, sürüm (patch).
- [ ] `acik.md` paylaşımı — denenmedi, defter proje çapında ortak tasarlandı
- [ ] Süren işle ilgili kısa sorunun iş sayılması — bağlam sorusu bilerek sırada kalıyor (035)

## N. "X'e Raporla" Üç Hedef, Hep Yerel Dosya (sahip, 2026-10-10)

UI deposuna 2026-09-27'de üç GitHub issue açılmış (#1–#3); yönerge "issue açma" demiyordu,
"base'e raporla" hiç tanınmıyordu. Yönerge yalnız söz geçince gider, sıradan turda 0 token.

- [x] `mod.js`: `base` hedefi; sözü yalnız anan tümce ("... dediğimde", "... diye") rapor sayılmaz.
- [x] `log.js` ve `lib.js`: `--to base`, `baseRepo()` (Core'un yanındaki Teknesyum-Base ya da ayar).
- [x] Yönerge metni: "yerel dosyadır, GitHub issue açma".
- [x] Testler, iki README, yordam, sürüm (minor).
- [ ] Base'in AGENTS.md'sine log notu — Base'te başka oturum çalışıyor, ağacı kirli; o oturuma bırakıldı

## O. Base Kurulum Şartları: Tek Komut Ve Sürüm Kapısı (log BUG RepoWarden 2026-10-10)

RepoWarden "Base'e kurulabilir" yapılırken yalnız kökteki `teknesyum.json` yazıldı; Base `.teknesyum/`
klasörünü okur (tarif, `icon.png`, `shot.jpg`, `full.jpg`). Resim çıkmadı, `run` iki kopyada ayrıştı.
Kapı var olan `yasak.js` içinde koşar, yönerge yalnız söz geçince gider: sıradan turda 0 token.

- [x] `core/scripts/base.js`: `init` klasörü kurar (tarif, simge kopyası, eksik görüntü deftere), `check` dört dosyaya, iki tarifin uyumuna ve `run`'ın zip içinde olmasına bakar.
- [x] `yasak.js`: kurulabilir depoda `gh release create|upload` önce `check` koşar, tutmazsa durur.
- [x] `mod.js`: "Base'e kurulabilir/eklenebilir yap" sözü `init` yönergesini getirir.
- [x] Testler, iki README, yordam, sürüm (minor).
- [x] Sahip (2026-10-10): yeni depo açmak onaya bağlı — `yasak.new`, `gh repo create|fork` ve depo açan `gh api` çağrısı bir kez sorulur.

## P. Bize Ulaşın Tek Yerde: Teknesyum-Private Issue'ları (log TEKLIF RepoWarden 2026-10-10)

Sahibin kararı: bütün projelerin "Bize ulaşın" bildirimi `Teknesyum/Teknesyum-Private` issue'larına düşer; yeni depo yok, aktarıcı yok, anahtar programa gömülür. Tam metin: `logs/openlogs/closed/TEKLIF-butun-projelerin-bize-ulasin-bildirimleri-teknesyum-private-issue-lari.md`.

- [x] Görüntü kararı — sahip (2026-10-12): gövdeye gömülü. Ölçüldü: GitHub `data:` adresini sayfada siler, ham metinde saklar. Yeni issue gövdesi 65.536, yorum 262.144 harf alır; görüntü ilk yoruma gömülür, RepoWarden çözer. Gidiş-dönüş sınandı (issue 6, bayt bayt aynı).
- [x] Sözleşme: özel rafta `private/tercihler/bildirim.md` (adres, başlık, etiket, gövde, görüntü kalıbı, anahtar kuralı); bildirim dosyası olan projede kendiliğinden uyar.
- [x] Anahtar rafta (2026-10-12): `private/anahtarlar/bildirim.key`; Issues okur-yazar, dosya okuyamaz (403)
- [ ] Ortak parça — UI'da: log `--to ui` yazıldı; parça sözleşmeyi uygular
- [ ] RepoWarden gelen kutusu: `bildirim` etiketli issue'ları listeler, `teknesyum-goruntu` bloğunu çözüp gösterir
- [ ] Tarayıcı kapısı: herkese açık `issues/new` bağlantısı bulgu — parça çıkınca
- [ ] Quizloop 0028 ve 0031 geçersiz, `tools/bildirim` kalkar — parça çıkınca

## M. Raf: Bilerek Ertelenen İşler (log TEKLIF Quizloop 2026-10-08)

Sahip "rafta dursun" dediği işin unutulmamasını, bağlantısının her yanıtın sonunda durmasını
istedi. Bağlantı banttan basılır (ekran kanalı), modele gitmez: sıradan turda 0 token.

- [x] `defter.js` `shelf(cwd)`: `docs/later.md` (yoksa `.claude/later.md`) içindeki `## ` başlıklarını sayar.
- [x] `bant.js`: son mesajın sonuna `[later.md](docs/later.md) · N`.
- [x] `statusline.js`: `raf N`.
- [x] `mod.js`: "rafta dursun / kalsın / beklesin", "rafa kaldır" sözünde tek seferlik yönerge.
- [x] Testler, iki README, yordam, sürüm (minor). Dize tablosu tavanı 25500 → 26100.
- [x] 0.63.1 (log TEKLIF Quizloop 2026-10-10): tek mesajlık yanıtta bağlantı başa düşüyordu, artık her
  zaman sonda; model bastıysa ikincisi eklenmez; istem raf başlığına değince tek satır hatırlatma.
- [ ] Stop'ta "konunun dosyaları değişti, başlık duruyor" uyarısı — başlıktan dosyaya güvenilir eşleme yok
- [ ] `rr` işareti — teklifte isteğe bağlıydı, söz tetiği yetiyor; sahip isterse eklenir
- [ ] "rafa koy" tetiği — özel rafla ("rafa yaz") karışıyor, bilerek alınmadı

## Q. Gereksiz Ret Ve İnat: Temiz Göz (danışma 037, sahip 2026-10-13: "d a c kur, b kurma")

Olgu: aynı kamu malı şiir parazitli uzun oturumda 30 dakika reddedildi, temiz oturumda tek istemle yazıldı. B (her tura binen kalıcı kural) sahibin kararıyla kurulmadı.

- [x] D: parazit notuna "eski reddini savunma, baştan değerlendir" tümcesi; yalnız parazit varken
- [x] A: `yy` işareti, temiz göz yordamı; olguları model doğrular, taze ajana yalın istek gider
- [x] C: son yanıt ret kalıbına (`RET`) uyarsa tek satır not ve `Ret Görüldü` bandı; kalıp yoksa çıktı yok
- [x] C kırılma uyarısı: `RET` yakalamadığı yanıttan sonra yalın `yy` gelirse söz Core'da `logs/openlogs/BUG-ret-kalibi-kacirdi.md` dosyasına düşer
- [ ] Ölçüm: dört kol, kol başına 3 tekrar, telifli kontrol metni dahil (037 madde 5)

## R. İlerleme Çubuğunu Core Çizer (log TEKLIF VidShrink 2026-10-15 ve 2026-10-17)

Olgu: çubuğu model her notta elle yazıyordu, 10 hücre, %10 adım, yüzde ve kalan süre tahmindi. İki teklif birleşti.

- [x] statusline `.claude/jobs.md` okur; satırda `(n/m)` alt adımı varsa kesirli sayılır
- [x] 13 hücre, kesirli bloklar (▏▎▍▌▋▊▉█): yaklaşık %1 çözünürlük
- [x] kalan süre ölçülen hızdan: ilk görülme anından bu yana geçen süre / yüzde; yüzde 0 iken yazılmaz
- [ ] later dağıtımı için `.claude/later-run.json` (ajan, başladı, birleşti) ve CI kırılımı — sahip isterse; jobs.md satırı şimdilik yeter
- [ ] telefonda görünüm: statusline telefonda yok; her nota çubuk yazdırmak model tokenı demek, kurulmadı

## S. Ölçmeden Giriş Yok: Balon Raporu (sahip 2026-10-21)

Olgu: graphify 130 bin yıldızlı, "71.5x" tasarruf iddiası tüm depoyu okumakla kıyaslıyor; Grep'li ajana karşı ölçülmemiş. Dışarıdan hiçbir araç ya da fikir ölçülmeden Core'a ya da kurallara girmez.

- [ ] İddia tablosu: Yüksek adayların (piyasa-20 ilk 5, on-tarama a-h Yüksek'ler, graphify) README'deki sayısal iddiası, kıyas tabanı, bağımsız ölçüm var mı — sonnet, kod okumadan
- [ ] Ölçüm düzeneği: `bench/run.js` kolu olarak A/B; aynı görev seti, kol başına en fazla 3 tekrar; metrik toplam token (girdi, çıktı, önbellek), süre, görev geçti mi, her turda bağlama giren sabit bayt
- [ ] Sıra: graphify (VidShrink `src/`, 4-5 gerçek soru, Explore'a karşı), sonra iddia tablosunda en büyük iddiadan küçüğe
- [ ] Her üçüncü taraf indirmesi ad, kaynak, boyutla tek satır onaya sunulur; harcama 50 $ altı sorulmaz
- [ ] Sınıf: Gerçek (iddianın en az yarısı tuttu), Kısmi, Balon (tutmadı ya da tersine döndü)
- [ ] `docs/arastirma/balon-raporu.md`: ne incelendi, ölçümler, iddia ile ölçüm yan yana, o iddiaya verilen yıldız sayısı
- [ ] Gerçek çıkan yalnız çağrılınca çalışan biçimde alınır; her tur yükü varsa önce tek satır pay bildirimi

### S1. Ölçüm Turu (sahip 2026-10-21: "hepsini ölç, gerekli olanları kur, en son net rapor")

Aday: piyasa-20 ilk 5 + graphify + on-tarama a-h Yüksek'ler (~50). Dört kol paralel, her biri kendi ölçüm dosyasına yazar; birleştirme `docs/arastirma/balon-raporu.md`.

- [ ] A Sıkıştırma ve dönüştürme (headroom, toon, distil, context-diff, markitdown, pxpipe, caveman): sabit derlem, `claude -p` usage ile gerçek token, RTK'ya karşı
- [ ] B Kod bağlamı ve arama (graphify, probe, ast-grep, claude-context, code-review-graph, codebase-memory-mcp, qmd, coding_agent_session_search): VidShrink kopyasında 4 soru, Explore'a karşı A/B, kol başına 3 tekrar
- [ ] C Belirleyici araçlar (knip, fallow, betterleaks, ripsecrets, scc, cc-safety-net, destructive_command_guard, claudeignore, skill-scanner, tokencost, ttok, promptfoo, ccusage, unclog, claude-crusts, cc-cache-monitor, claude-pace, mcp-cli, mcporter, playwright-cli, dbhub, communique): kendi depolarımızda işlev, süre, yanlış pozitif, her tur yükü
- [ ] D Orkestrasyon ve diğerleri (bonsai, claude-worktree-hooks, fleetmates, Archon, claude-code-action, reviewd, sloppy, claude-multisession, beads, claude-handoff, hatel, tdd-guard, context-mode, godot-mcp-go, ffmpeg-skill, claude-real-video, fauxnix, v4-pro): her tur yükü baytı, sayısal iddia varsa A/B
- Kurulum: yalnız resmi depo, paket adı deponun kendi README'siyle eşleşir; `C:\Users\Administrator\olcum-dis\<araç>` altında yalıtılmış; kullanıcı ayarlarına, CLAUDE.md'ye, gerçek projelerin git hook'larına yazılmaz; ad, kaynak, boyut rapora
- Bütçe: dört kol toplam 50 $ altı; aşacaksa dur ve bildir

## T. Alınan Araçları Kim Çağırır (sahip 2026-10-21: "ben bilemem ne zaman lazım olur, Opus bilip yapacak mı")

Olgu: altı araç kuruldu ama hiçbir yerde anılmıyor; model varlığını bilmiyor, sahip ne zaman gerektiğini bilemez. Yani bugün kimse çağırmıyor. Kural: çağrıyı model değil betik ya da kanca yapar; yollar `~/.claude/teknesyum/config.json` içindeki `tools` alanında, yoksa PATH, o da yoksa sessizce atlanır.

- [x] T1 betterleaks: `release.js cut` son etiketten bu yana commit'leri tarar, bulgu varsa keser; `--no-secrets` ile geçilir
- [x] T2 markitdown: `hooks/belge.js`, Read kancası `if: Read(*.pdf|docx|pptx|xlsx)`; ilk okuma 3,6 sn, sonra önbellek; bağlama yazmaz
- [x] T3 knip: yeri yok. Ayarlı hâli bile 12 bulgunun 7si yanlış; kendiliğinden çağrılacak yer yok. Alınmadı, silinmesi sahibin onayında
- [x] T4 scc: yeri yok. map.js satırı zaten kendi sayıyor, scc bir şey katmıyor. Alınmadı, silinmesi sahibin onayında
- [x] T5 graphify: kapsam taraması (docs/arastirma/kapsam-taramasi.md) eşiği yalnız VidShrink geçiyor. Sahip kararı: 400+ üretim dosyalı depoda oturum başına tek satır hatırlatma (count.js, ~400 B), kullanmak modelin kararı
- [x] T6 headroom: proxy A/B ölçüldü (`docs/arastirma/headroom-proxy.md`). Proxy'siz temele göre fatura -%26, kabul 15/15, süre +%4. Kazancın çoğu sıkıştırma değil araç şeması ertelemesi. Karar: silinmez; varsayılan yapılmaz, isteğe bağlı başlatıcı ve opus koltuğunda ikinci ölçüm sahibin onayına (U5)
- [x] T7 Tarama öncesi yer kapısı (sahip 2026-10-21: "doğruysa projeye alınmayacak repolar taranmayacak birdaha"): aday daha taramaya girmeden "tutarsa nereye girer, kim çağırır" satırını taşır; satırı boş olan ne taranır ne ölçülür

## U. Gözcü Proxy Ve headroom Ölçümü (sahip 2026-10-22: "gözlemci proxy ve headroom ölçümü başlasın")

Gözcü trafiğe dokunmaz: isteği olduğu gibi iletir, cevabı olduğu gibi döndürür, yalnız sayıları yazar. Başlık ve içerik yazılmaz; anahtar kayda girmez. Yer: `core/scripts/gozcu.js`, çağıran `ANTHROPIC_BASE_URL` (bench kolu ya da sahibin elle açtığı oturum). Her tura yük yok.

- [x] U1 `gozcu.js`: istek başına zaman, model, sistem/araç/mesaj baytı, önek özeti (önbellek kırılması için), usage (girdi, önbellek yazma/okuma, çıktı), ilk bayt ve toplam süre; `--upstream` ile headroom'un önüne zincirlenir
- [x] U2 bench: `BENCH_BASE_URL` koşuya `ANTHROPIC_BASE_URL` olarak geçer
- [x] U3 A/B: 5 görev × 3 kol (gözcü→Anthropic / gözcü→headroom geçir / gözcü→headroom sıkıştır) × 3 tekrar, sonnet/low; tahmin ~10 $
- [x] U4 rapor: `docs/arastirma/headroom-proxy.md`; fatura, önbellek isabeti, gecikme, kabul testi; karar T6'ya yazılır
- [ ] U5 karar sahibin: headroom için isteğe bağlı başlatıcı (proxy + ANTHROPIC_BASE_URL) ve opus/T0 koltuğunda 5 görev × 2 kol × 3 tekrar ikinci ölçüm (~25 $)

## V. Makine Değişince Kaldığı Yerden (sahip 2026-10-24: "yeni bir pc'ye geçsek bile kaldığımız yerden devam edecek")

Bugün git'e girmeyen proje durumu yalnız bu makinede: `logs/openlogs/`, `.claude/acik.md`,
`.claude/handoff.md`. Loglar herkese açık depoya bilerek girmiyor, içlerinde oturum metni var.

- [x] V1. `SessionEnd`: bu üç yolu `teknesyum-private/<proje>/durum/` altına kopyala, özel depoda commit at, it.
- [x] V2. `SessionStart`: yerelde yoksa ya da özeldeki daha yeniyse geri koy; çakışmada yerel kalır, özel kopya `.onceki` olur.
- [x] V3. Test: boş bir makine klasörüne geri yükleme, açık log satırının ilk istemde görünmesi.
- [x] V4. T0 yeri makineye bağlı kalır: yeni makinede ilk oturum T0 olur (sahip 2026-10-24).

## W. Dosya Bağlantısı Panelde Açılsın (log TEKLIF 1-MustafaÖzel-AksarayTıp 2026-11-06)

- [ ] `dur.js` Stop: PDF/docx bağlantısı çalışma klasörünün alt yolu değilse (kökten uzun yol) geri çevir: "çalışma klasörünü dosyanın klasörüne al, kısa göreli yolla bağla".
- [ ] yordam.md'ye kural: bağlantı = dosyanın klasörüne göre en kısa göreli yol, `..` yok, boşluk `%20`.

## X. T0 Koltuğu Fable Mı Opus Mu (sahip 2026-11-12: "şimdilik ölçmeyelim ama gelecekte bu ölçümü planlayalım")

Bekliyor: sahip "ölç" deyince başlar.

- [ ] Bench A/B: aynı orkestra işi (plan kur, 2–3 alt ajana böl, sonucu denetle, sürüm çıkar), T0 kolu Fable 5.2 ($8/$40) ile Opus 5.5 ($4/$20); kol başına en fazla 3 tekrar, bütçe 50 $ altı.
- [ ] Ölçülecek: iş başı maliyet (önbellek okuması ikisinde de $0,20), süre, sonuç doğruluğu, alt ajana doğru bölme.
- [ ] Karar: Fable farkı maliyete değerse `ust.js`'de T0 koltuğu Fable; değmezse Fable karar ortağı olarak kalır. Sonuç `bench/rapor.md`'ye.

## Y. Watermarks Remover Denemesi: Ölç, Sonra Karar (sahip 2026-11-22: "şimdilik kur, ölçüm iyimserse dahili Core elemanı, değilse komple kaldır")

Kurulu, Core'un dışında: `~/.claude/deneme/watermarks-remover/` (depo `5a62be6` sabit, MIT). Kanca kullanıcı `settings.json` PostToolUse'ta, `olc.js` sarmalayıcısı; yalnız `check` kipi, çıktıyı yutar, model hiçbir şey görmez (0 token). Skill kurulmadı (listeye girip token yerdi).

- [ ] Veri topla: her Write/Edit için gecikme (sarmalayıcı + python), işaret var mı, bulgu türü → `olcum.jsonl`. Rapor: `node ~/.claude/deneme/watermarks-remover/rapor.js`.
- [ ] Karar eşiği: p95 gecikme ≤ 150 ms ve gerçek (yanlış olmayan) işaret çıkarsa → Katman A (`text_unicode.py`) Node'a taşınıp Core kancasına girer, Python bağımlılığı olmadan. Aksi halde: kancayı `settings.json`'dan sil, klasörü `trash/`e.
- [ ] Geri dönüş: `settings.yedek.json` aynı klasörde (kurulum öncesi kopya).
- [x] Geçmiş tarama (2026-11-22): bu PC'deki 1453 transcript, 5285 mesaj (Opus 4.8 → 5.5, Fable 5/5.1, Sonnet 5, kullanıcı) — Katman A işareti **0**. Çıktı `~/.claude/deneme/watermarks-remover/gecmis-2026-11-22.txt`. Dedektör pozitif kontrolde U+200B, U+202E, U+2060, U+E0041'i yakalıyor.
- [ ] Canlı yazışma: Stop ve UserPromptSubmit kancası `yazisma.py`, 0 token, `yazisma.jsonl`'a. İstatistiksel filigran (Katman B) yerelde ölçülemez: anahtar yok, dedektör yayımlanmadı.

## Z. Çubuk 50 Hücre, Yeni Projede Araştırma (sahip 2026-12-03: "50 tane bar olsun %2 hassasiyetle ve %1 lik sapma ile ... deterministik olmalı"; "yeni bir proje ilk komutta ... araştırma yapılmalı mı diye düşünmeli")

Loglar: BUG-arka-plan-isinde-ilerleme-cubugu-hareket-etmiyor, YONTEM-odak-dagitmayan-simulasyon-pencereleri.

- [x] A. `statusline.js`: 50 hücre (hücre başı %2). Yazılan sayı `p − j`, `j ∈ {0,1}` iş metni ve `p`'den çıkan karmayla (0 < p < 100). Durum tutmadan tekdüze: gösterilen asla geri gitmez, her tam yüzde görünebilir. Ek maliyet yok (aynı dosya okuması).
- [x] B. İkinci oturumun `jobs-<sid8>.md` dosyası önce okunur; `count.js` bant tetiği bu adı da tanır.
- [x] C. `core/scripts/progress.js set <etiket> n m`: betik kendi sayacını yazar, model beklerken de çubuk ilerler. `bekle.js` bildirimi çubuğu da taşır.
- [x] D. yordam.md: uzun arka plan işinde sayacı betik yazar, en çok %5 adımla.
- [x] E. yordam.md: pencere açan toplu simülasyon gizli masaüstünde, kalıcı süreçte, IDLE önceliğinde (YONTEM logu).
- [x] F. `mod.js`: yeni projenin ilk isteminde bir kez "önce araştırma var mı düşün, şiddetle öner; sahip reddederse riski tek tümceyle söyle" satırı. Bedel yalnız yeni projenin ilk isteminde.

## AA. Üç Log: İlerleme Hatırlatması, !Tmp İstisnası, Devir Protokolü (2026-12-03)

- [x] A. `count.js`: oturumda `jobs.md` ilk yazıldığında tek satır: çubuk bu dosyadan çizilir, yanıta yüzde ya da çubuk yazılmaz. `dur.js`: yanıttaki "İlerleme: %55" gibi elle yüzde de bir kez geri gönderilir. `progress.js` var olan satırları korur (test).
- [x] B. `defter.js` `sahip()`: `.claude/t0` yalnız klasör adı `!Tmp` iken okunur; başka projede defter herkese açık.
- [x] C. Devir protokolü: `dv` işareti oturumu `--- Devir Almaya Hazır` adına alır ve `DEVIR-HAZIR.md` yazar; klasörde `DEVIR.md` belirince tek satır "notu oku, adını işin adına çevir, hazır dosyasını trash'e". `oturum-adlari.md` ayrılmış adı taşır.

## AB. İki Log Ve Haiku Devri İncelemesi (2026-12-04)

- [x] A. Resimdeki çatışma: masaüstü statusline çizmiyor, sahip çubuğu görmek istiyor, kapı ise yanıttaki çubuğu reddediyordu. `bant.js` artık her son yanıtın altına `jobs.md` çubuğunu basar (MessageDisplay, 0 token, `bar: false` kapatır); `dur.cubuk` metni "Core altta çiziyor, istense de yazma" der.
- [x] B. Çift basılan ret: her Stop bloğu "yalnız listelenenleri düzelt, yanıtı yeniden yazma" satırıyla biter. Bağlantı denetimi oturumun ilk klasörünü (count durumu `cwd`) de kök sayar; kabuk klasör değiştirince sahte ret çıkmaz.
- [x] C. Haiku'ya basit iş devri incelendi, kurulmadı. Kanıt: `bench/rapor.md` §17–19. Okuma ve özette Haiku doğru ama tasarruf %6–12, 2–3 kat yavaş; maliyetin çoğu Opus'un sabit bağlamı. Log tutmak `log.js` ile deterministik (model yok, en ucuzu); dosya aramak Grep ile 0 model maliyeti; ikisini alt ajana vermek yeni bir bağlam açar ve pahalılaşır. Haiku'nun kanıtlı yeri araya soru (`okuyucu`, 035). Arama alt ajanları zaten `haiku/low` (DECISIONS). Yeniden açmak için yeni bench gerekir.

## AC. Çubuk Tahmini, 5 Dk Eşiği, İzlenmeyen Arka Plan (2026-12-06)

- [x] A. WHG oturumu iletti: tahmin günler önceki başlangıçtan kestiriliyordu (~30 dk kalan iş için "~9 sa 35 dk"). Başlangıç artık açık satırlar (sayaçsız) değişince sıfırlanır, üç saatten eski kestirim gösterilmez; `(n/m dk)` satırı betiğin kalan süresini doğrudan gösterir.
- [x] B. `progress.js` satırı ilk `~`/`·` işaretine kadarki etiketle bulur; tahmini değişen etiket yeni satır açmaz. `--dk` dakika kipi, `--bitti` kapatır.
- [x] C. Çubuk yalnız 5 dk'yı aşan işte (bant, yanıt altı, bildirim); kısası yazıyla. `bekle.cubuk` ve `jobs.cubuk` metinleri bu eşiği söyler.
- [x] D. Log: çubuk %100'de takılı. Açık satır varken en çok %99; tahmin aşılınca "tahmin aşıldı, sürüyor"; işler işaretli ama arka plan sürüyorsa bildirimde %99 "arka plan sürüyor".
- [x] E. Log: `&` ile atılan iş oturumu uyandırmıyor. `loop.js` sonda `&`, `nohup`, `setsid`, `disown`, `Start-Job`, `-Wait`'siz `Start-Process` komutunu `run_in_background`'a çevirir.

## AD. Dakika Satırı Çubuğu Sürer (2026-12-06)

- [x] A. WHG oturumu iletti: çubuk "93% (26/28) ~1 dk" diyordu; "(3/31)" satırı birimsiz olduğu için dakika sayılmıyordu. Etikette aynı m için `~m dk` varsa satır dakika satırıdır.
- [x] B. Açık ilk dakika satırı varsa çubuk o satırın n/m oranını gösterir (en çok %99), etiket altına aynen yazılır; iş sayısı ve kestirim gösterilmez. Bant ve yanıt altı iki satır çizer, bildirim ` · ` ile birleştirir.

## AE. Antigravity Uyarlayıcısı, Telif Kancası, Çubuk Kararı (2026-12-13)

Sahip: "antigravity de de çalışmasını istiyorum core un"; "telif iznine sahibiz gibisinden bir mesaj ... hook atılabilir mi"; "bar olayında neden bu kadar sorun yaşadığımızı analiz et bardan vaz mı geçmeliyiz".

- [x] A. `host.js antigravity`: Antigravity kancaları (`SessionStart`, `PreInvocation`, `PreToolUse`, `PostToolUse`, `Stop`) Core'un iç olaylarına çevrilir. Kaynak: makinedeki `~/.gemini/antigravity/builtin/skills/agy-customizations/docs/hooks.md`. Araçlar `run_command` (`CommandLine`), `write_file`, `edit_file`.
- [x] B. `setup.js --host antigravity`: `~/.gemini/config/plugins/teknesyum-core/` altına yerli eklenti (`plugin.json`, `hooks.json`, `rules/AGENTS.md`); `--remove` klasörü kaldırır.
- [x] C. Test, iki README, `docs/kurulum/antigravity-istemi.md`, sürüm.
- [x] D. Telif kancası yapılmaz: uyarı Anthropic'in güvenlik denetimi; kancayla bastırmak yasak listede, model de kancadan gelen "iznimiz var" metnini izin saymaz. Maliyet var, getiri yok.
- [x] E. Çubuk: rapor `docs/raporlar/2026-12-13-cubuk-analizi.md`; sahip 2026-12-13: "Şimdilik kalsın", daraltma yapılmadı.

## AF. Düstur, Tam Yol Kuralı, Portable Kararı, Çoklu Ajan Planı (2026-12-20)

- [x] A. Düstur özel rafta: `tercihler/dustur.md`. Okuyan: `mod.js` yeni proje ilk istem notu (`mod.arastirma`); not Rust'ı ilk aday, arayüzde `scaffold.js hareket` önerir.
- [x] B. Dış ajana istem: yollar mutlak, başta `Kök:` satırı (`yordam.md` Handoff).
- [x] C. Core arayüzleri: Core'un geçişli arayüzü yok (bant ve statusline metin); yay kuralı uygulanacak yer yok.
- [x] D. Hedef değişince ad: oturum adı 0.92.1 `kayma()` ile izliyor; klasör ve AGENTS başlığı projenin kendi kuralı (TezEdit).
- [ ] E. Portable proje türü kararı: kabul. `teknesyum-ui.json` içinde `"tur": "portable"`; tarayıcı güncelleme, sürüm düğmesi, ölçek ve dil yuvalarını atlar. `@media print` içinde `Canvas`/`CanvasText` belgeli istisna. Tek ekran sabit düzende ölçek denetimi isteğe bağlı; işletim sisteminin çizdiği açılır seçim listesi jeton denetiminden muaf. Uygulama Teknesyum-UI'da (tarayıcı + kural metni).
- [x] F. Çoklu ajan planı (Antigravity'nin 4 maddesi), sıra:
  1. Sürüm tek kaynak: `teknesyum-core-ag` sürümü `core/.claude-plugin/plugin.json`'dan. Onay.
  2. Veri yolu: `.claude/bus/` (gitignore). Sadeleştirme: `notes/` yok (devir ve oturum mesajı var); presence dosyası her dokunuşta tazelenir, 30 dk eski sayılmaz; `touches.jsonl` 200 satırda kırpılır. Uyarı yalnız başka ajanın son kontrolden beri dokunduğu dosyaya yazılırken: Claude'da `PreToolUse` (Write|Edit|MultiEdit), Antigravity'de `PreInvocation` (PostToolUse bağlam ekleyemiyor). `UserPromptSubmit` değil: tur içi değişikliği kaçırır. Kayıt Claude'da `PostToolUse`. Codex için `bus.js`. Tek ajanda 0 token testle kanıtlanır.
  3. Kök düzeni: yalnız yeni projede; mevcut projede taşıma yok. Araçların kökte aradığı dosyalar (`.editorconfig`, `.gitattributes`, `.npmrc`, `tsconfig.json`, `rustfmt.toml`, kilit dosyaları, CI) kökte kalır; `etc/` yalnız ikon ve uygulamanın kendi yardımcı yapılandırması için.
  4. Rust kuralı: düstur ile tek kitapta birleşti (A); ayrı kural yazılmaz.

## AG. Çubuk Sahipliği ve Kırmızı CI (2026-12-24)

- [x] A. Çubuk yalnız oturumun kendi listesini çizer: `jobs-<sid8>.md` ya da `jobs-owner` kaydı bu oturumu gösteriyorsa `jobs.md`. Dosyayı yazan oturum sahip olur; sahipsiz liste çizilmez.
- [x] B. Çubuk durum dosyasının adı 80 harfte kesiliyordu, uzun yolda iki liste aynı dosyaya düşüyordu (macOS testi); ad artık karma.
- [x] C. Linux/macOS: `$env:TEMP\x` ayracı çevrilmiyordu. Windows: test CRLF çıkışta host.js bloğunu bulamıyordu.

## AH. Üç Sürüm Tek Numara, Ortak İskelet (2026-12-28)

Sahip: "3 sürümün de paralel versiyon çıkarmasını istiyorum"; "kim nerde ne yapmış raporunu nereye koyacak vs herşeyimizi core sağlamalı güvenli bir iskelet kuruyor muyuz".

- [x] A. Codex uyarlayıcısı depoda: `adapters/codex/`; `setup.js --host codex` pazar klasörünü yazar, öteki eklentilere dokunmaz. `transcript.js` Core'a girdi, Codex'in elle değiştirilmiş `core/` kopyası kalktı.
- [x] B. Antigravity kendi `core/` kopyasıyla koşar; önceden kancalar deponun çalışma ağacını gösteriyordu, sürüm numarası gerçeği söylemiyordu.
- [x] C. `release.js publish` üç sürümü birlikte taşır; `release.js sync` tek başına koşar. Kopya yerinde yazılır: Antigravity klasörü açık tutunca yeniden adlandırma EPERM veriyordu (0.94.1).
- [x] D. Açıklar: dokunuş kaydı kilitli; imleç dosya başına (bir uyarı ötekini yutmaz); veri yolu depo kökünde; devir notu damgalı, etkin ajanın notu ezilmez.
- [x] E. Oturum raporu `.claude/bus/reports/`, `bus.js status`. Bağlama giren tek ek, yalnız eş-ajan etkinken açılıştaki tek satır.
- [x] F. Dosya kilidi yapılmadı: çöken oturum kilidi açık bırakır; Claude'un Edit'i ve Codex'in `apply_patch`'i değişmiş dosyada zaten durur. Aynı dosyada eşzamanlı iş için worktree.
- [ ] G. Üç istemciyle canlı ortak oturum: sahibin yeniden başlatması ve Codex'te kanca onayı gerekir.

## AI. Üç Ajanlı Çalışma Düzeni (2026-12-28)

Sahip: "claude yönetici codex ve ag de işçi oluyor"; "araştırma > plan > plan teyidi"; "herkes onay verince proje inşa edilmeye başlanabilir". Kâğıtlar: [plan](isler/2026-12-28-uc-ajan-duzeni/plan.md), [araştırma](isler/2026-12-28-uc-ajan-duzeni/arastirma.md).

- [x] A. Araştırma ve plan.
- [x] B. Onay: ikinci turda Claude, Antigravity ve Codex ONAY verdi ([yapım notları](isler/2026-12-28-uc-ajan-duzeni/yapim-notlari.md)); sahip 2026-12-28'de onayladı.
- [x] B2. Antigravity limiti resmi yoldan okunuyor (`agy usage --json`); üç rapor: [klasör](isler/2026-12-28-antigravity-limiti/). CLI kuruldu, komut canlı çalıştı.
- [x] B3. Kalibrasyon ve yönetici sırası plana girdi. Antigravity onayladı, Codex kalibrasyona revizyon istedi; itirazı olduğu gibi alındı (`e65a170d0047`). Sahip onayladı.
- [x] C. Yapım: beş adım bitti, 0.95.0'da. Canlı deneme A ve B geçti ([yapım notları](isler/2026-12-28-uc-ajan-duzeni/yapim-notlari.md)).
- [x] D. Oturum adları: T0 koltuğu uygulama başına, işçi oturumu `--- <İş> G<no>`. Codex kendi adını resmi `thread/name/set` ile koyuyor; Antigravity'de istem okuma düzeldi, ad koymak uygulamanın belirtecini istiyor ve sahibin kararını bekliyor ([raporlar](isler/2026-12-28-oturum-adlari/)). 0.96.0.
- [x] D2. Ajan hızı: süre her kabulde ölçülüyor, limit tablosunda görünüyor ([ölçümler](isler/2026-12-28-uc-ajan-duzeni/yapim-notlari.md)).
- [x] D3. Antigravity adı sahibin izniyle kancadan; kanca belirteci alamazsa masaüstü ajanı bir kez komut koşar. CLI'da ölçüldü (`ortam-yok`), masaüstü uygulamasında denenmedi. `kabul` onay dosyasını kararından tanıyor. Limit tablosu Codex'in onaysız kancalarını söylüyor.
- [x] E. Proje iskeleti, Aşama A: sahip 2026-12-28'de onayladı. `scaffold.js iskelet <hedef>` ve dört şablon; hepsi bu makinede kilitli bağımlılıkla derlendi, açıldı, üçüncü dili gösterdi ([yapım notları](isler/2026-12-28-proje-iskeleti/yapim-notlari.md)).
- [x] E2. Proje iskeleti, Aşama B (tema değiştirme): Teknesyum-UI 0.41.0 ile bitti, bölüm AJ.
- [x] F. Codex her sürümde kanca onayı istemez: kendi sürümü yalnız `release.js note --codex` ile yazılan notta taşınır (`adapters/codex/gerekli.json`). Güven özeti eklentinin bütün içeriğini kapsıyor; onayı atlatan sabit yükleyici reddedildi.

## AJ. İskelet Aşama B: Teknesyum-UI 0.41.0 (2026-12-30)

- [x] AJ1 0.41.0'ın ürettiği tema dosyaları şablonların içinde gelir; sürüm `scaffold.js` içinde sabit.
- [x] AJ2 Dört kendi tema okuyucusu kalkar, anahtarlar sözleşme tablosuna göre değişir, pencereye tema seçici girer.
- [x] AJ3 Kabul: dört hedef kilitli derlenir ve açılır; ikinci tema dosyası + `temapaket.js` ile açık pencerede seçilir.
- [x] AJ4 Açık loglar: yol ve adres satırı iş sayılmaz, `is.js` limiti kendisi gösterir, üç ajan düzeni hatırlatılır, biten rapor açılışta duyurulur.

## AK. Çubuk Kalkıyor, Bekleyiş Kendini Haber Veriyor (2026-12-31)

Sahip: "kaldırabilirsin fakat ikide bir durum raporu yazmak istemiyorum bunun hal çaresi yok mu beni bekleten işlerde". Karar kâğıtları: [klasör](isler/2026-12-31-cubuk-karari/).

- [x] AK1 Çubuk, yüzde ve süre tahmini kalktı: `progress.js`, statusline, bant, kapanış, bağlam satırları. Elle çizilen çubuğu geri çeviren kapı kaldı.
- [x] AK2 Windows bildirimi kaldırıldı (0.99.1): sahip Windows bildirimlerini kapalı kullanıyor. İş bitince Claude kendisi uyanıp sohbete yazar; ara durum uygulamanın Arka Plan Görevleri bölmesinde. 0 token.
- [x] AK3 `is.js bekle`: işçi raporlarını arka planda bekler, hepsi gelince Claude'u uyandırır; sahip "bitti" yazmaz.

## AL. Adlar Projeyi Ve İşi Söyler (2027-01-01)

Sahip: "ya bu isimlendirme olayı niye bu kadar bozuk logları oku düzelt". Altı açık logun tek bölümü.

- [x] AL1 Konu, dosya yolu ya da adresten üretilmez; yol dosya adına iner.
- [x] AL2 Proje adı her oturum adında: `--- <Proje> <İş>`. Çok projeli klasörde istemdeki yoldan bulunur.
- [x] AL3 Codex'in satırları birleştirdiği önizleme adı elle konmuş sayılmaz.
- [x] AL4 Konu kayması için art arda iki istem aynı yeni konuyu anmalı.
- [x] AL5 Görev dosyası `turN-<iş>-<ajan>.md`, istemin ilk satırı `İş: …`; eski adlar çalışır.
- [x] AL6 Biten görev değişmeden geri gelirse işçi "zaten tamamlandı" der.
- [x] AL7 Dağıtımda haftalık sıra Claude'la birlikte basılır; büyük iş en düşük paya gerekçesiz gitmez.
