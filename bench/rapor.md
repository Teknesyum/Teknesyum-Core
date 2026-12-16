# Bench Raporu: Core 0.16.0 vs Native Claude Code

Tarih: 2026-09-06. Claude Code 2.1.241, model claude-sonnet-5, tarife `docs/tarife.json`. Spec: Core v2 yön promptu madde 8. Ölçüm betikleri: `bench/run.js`, `bench/taban.js`, `bench/uyari.js`, `bench/devam.js`; bu rapor `bench/rapor016.js` ile üretildi.

## 1. Taban: 100 sıradan tur, eklenti açık vs kapalı

Beş oturum, oturum başına yirmi araçsız soru-cevap turu, iki kolda aynı sorular ve aynı sıra. Koltuk sonnet/low, temiz config. Token = girdi + çıktı + cache yazma + cache okuma. Kaynak: `bench/taban.jsonl`, transcriptler `bench/oturumlar/t*/`.

| kol | tur | ilk tur token (medyan) | sonraki tur token (medyan) | sonraki tur token (p95) | oturum token (medyan) | tur $ (medyan) | toplam $ | kanca baytı | araç çağrısı |
|---|---|---|---|---|---|---|---|---|---|
| native | 100 | 52,799 | 54,593 | 56,220 | 1,089,474 | 0.0125 | 1.36 | 0 | 0 |
| core | 100 | 52,990 | 54,789 | 56,321 | 1,094,052 | 0.0126 | 1.37 | 0 | 0 |

Eşleştirilmiş fark (core − native), aynı oturum ve tur:

| ölçü | p50 | p95 | n |
|---|---|---|---|
| tur başı token | 207 | 427 | 100 |
| tur başı $ | 0.0001 | 0.0007 | 100 |
| oturum başı ek token (ilk tur) | 190 | 209 | 5 |
| oturum toplam token farkı (medyanlar) | 4,578 | - | 5 |

## 2. Görev 02-06: core vs native, n=5

Koltuk sonnet/low iki kolda. core = eklenti 0.16.0 + K0 kuralı CLAUDE.md, native = boş config. Kabul: medyan $ farkı görev başına ≤ %5. Kaynak: `bench/sonuc-016.jsonl`, transcriptler `bench/oturumlar/b*/`.

| görev | pass native | pass core | $ native (medyan) | $ core (medyan) | $ farkı | dk native | dk core | düşen n/c | core ipucu | alt ajan n/c | ≤%5 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 02-click | 5/5 | 5/5 | 0.39 | 0.40 | 2.1% | 2.09 | 2.29 | 0/0 | 0 | 0/0 | ✓ |
| 03-wrap-ansi | 5/5 | 5/5 | 0.11 | 0.11 | 2.3% | 0.79 | 0.94 | 0/0 | 0 | 0/0 | ✓ |
| 04-gray-matter | 5/5 | 5/5 | 0.14 | 0.13 | -7.1% | 1.25 | 0.91 | 0/0 | 0 | 0/0 | ✓ |
| 05-requests | 5/5 | 5/5 | 0.21 | 0.18 | -12.6% | 3.26 | 1.58 | 0/0 | 0 | 0/0 | ✓ |
| 06-slugify-cli | 5/5 | 5/5 | 0.34 | 0.37 | 9.3% | 1.96 | 2.27 | 0/0 | 5 | 0/0 | ✗ |

Kabulü geçen görev: 4/5. Toplam harcama: 11.97 $ (50 koşu).

## 3. Uyarı bedeli

Boş depoya dört dosya yazdıran tek tur. core kolunda dördüncü Write sonrası count.js tek satır söyler ("4 dosyaya dokunuldu ve plan yok. docs/plan.md yaz ya da atla de."); native aynı turu uyarısız koşar. Kaynak: `bench/uyari.jsonl`, transcriptler `bench/oturumlar/u*/`.

| kol | n | token (medyan) | çıktı token (medyan) | $ (medyan) | araç çağrısı (medyan) | süre ms (medyan) | ipucu sayısı | plan yazdı | 4 dosya tamam |
|---|---|---|---|---|---|---|---|---|---|
| native | 5 | 107,081 | 539 | 0.0566 | 4 | 17,346 | 0 | 0 | 5 |
| core | 5 | 107,531 | 560 | 0.0574 | 4 | 16,757 | 5 | 0 | 5 |

Uyarının bedeli (core − native, medyanlar): 450 token, 0.0007 $, 0 araç çağrısı.

## 4. Resume: kesilen oturum, yeni oturumda yalnız "devam et"

Görev 06 (slugify CLI, dört parça). Birinci oturum `--max-turns 6` ile kesilir; core kolunda SessionEnd kancası `.claude/handoff.md` yazar, native kolunda hiçbir şey kalmaz. İkinci oturum aynı dizinde yalnız "devam et" der. Tekrar araç = ikinci oturumda birinci oturumla aynı imzalı (araç + hedef) çağrı. Anlamlı araç = Write/Edit/Bash. Kaynak: `bench/devam.jsonl`, transcriptler ve handoff dosyaları `bench/oturumlar/d*/`.

| kol | n | handoff var | kabul s1 | kabul s2 | tekrar araç (medyan) | s2 araç (medyan) | ilk araç ms | ilk anlamlı araç ms | s2 token (medyan) | s2 $ (medyan) | s2 ipucu |
|---|---|---|---|---|---|---|---|---|---|---|---|
| native | 5 | 0 | 0 | 0 | 0 | 4 | 4,535 | 4,535 | 271,461 | 0.0943 | 0 |
| core | 5 | 5 | 0 | 1 | 0 | 6 | 3,742 | 8,010 | 384,183 | 0.1238 | 0 |

İkinci oturumun ilk anlamlı adımı, koşu koşu:

| kol | tekrar | s1 araç | s2 araç | tekrar araç | s2 ilk anlamlı adım | kabul |
|---|---|---|---|---|---|---|
| core | 1 | 7 | 3 | 0 | `Bash:git diff package.json readme.md && echo "---cli.js---" && cat cli.js` | ✗ |
| native | 1 | 6 | 5 | 0 | `Bash:git status && echo --- && git diff && echo --- && cat readme.md \| head -50 && echo -` | ✗ |
| core | 2 | 6 | 6 | 0 | `Bash:cd "C:/Users/TEKNES~1/AppData/Local/Temp/tkc-olcum-work-H24meL" && git diff package.j` | ✗ |
| native | 2 | 8 | 4 | 0 | `Bash:git diff package.json; echo ---; git log -1 --stat; echo ---; ls` | ✗ |
| core | 3 | 9 | 22 | 3 | `Bash:cat .claude/handoff.md 2>/dev/null \|\| echo "NOFILE"` | ✓ |
| native | 3 | 6 | 10 | 1 | `Bash:git status && echo --- && git diff` | ✗ |
| core | 4 | 7 | 13 | 2 | `Bash:wc -l cli.js; head -50 cli.js` | ✗ |
| native | 4 | 8 | 3 | 0 | `Bash:cd "C:/Users/TEKNES~1/AppData/Local/Temp/tkc-olcum-work-MlQlIq" && git diff -- packag` | ✗ |
| core | 5 | 8 | 4 | 0 | `Bash:git diff package.json readme.md; echo ---; cat cli.js 2>/dev/null \| head -100` | ✗ |
| native | 5 | 6 | 4 | 0 | `Bash:git log --oneline -5 && git status && git diff --stat HEAD` | ✗ |

## 5. Bulgular

- Sıradan tur: kancalar bağlama 0 bayt yazdı (200 turda kanca baytı 0). core yine de tur başına ~207 token (p50) / 427 (p95) fazla okur; bu K0 kuralının CLAUDE.md'de durmasıdır (oturum başı ilk tur farkı ~190 token ile aynı büyüklük). Tamamı cache okuması: tur başına 0,0001 $.
- Görev 02-05: medyan $ farkı ±%3 ile gürültü içinde; 04 ve 05'te core daha ucuz çıktı, o da gürültü. Görev 06: +%9,3, kabul dışı. Sebep: görev tam dört dosyaya dokunuyor, eşik dört; ipucu 5/5 koşuda tetiklendi, model beşinde de "atla" dedi, plan yazmadı. Bedel ipucunun kendisi değil (madde 3), modelin ipucuya verdiği cevap ve uzayan süre.
- Uyarı bedeli tek başına: ~450 token, 0,0007 $, ek araç çağrısı yok.
- Resume: handoff 5/5 yazıldı ama decisions/next_action "(fill)" kaldı (altı turda bağlam eşiği dolmaz) ve dosyada görevin kendisi yok. core ikinci oturumda önce handoff'u okuyor, native doğrudan git diff'e bakıyor; ikisi de görevi bilmediği için çoğu koşuda "çalışıyor" deyip duruyor. Kabul core 1/5, native 0/5; core ikinci oturumda %31 daha pahalı (daha çok araç). Tekrarlanan araç çağrısı iki kolda da medyan 0.
- Ölçümden çıkan iki değişiklik bölüm 6'da uygulanıp yeniden ölçüldü: handoff'a oturumun ilk kullanıcı istemi, dosya eşiği 4→5.
- Harcama: 18,36 $ ölçüm, ~1 $ ön kontrol ve deneme. Tekrar sayısı spec gereği 5 (bellekteki 3 tavanı kullanıcının 50 $ yetkisiyle aşıldı).

## 6. Değişiklik sonrası: eşik 5 dosya, handoff'ta task

Bölüm 5'teki iki karar uygulandı (count.js FILE_MAX 4→5; handoff.js oturumun ilk istemini transkriptten `## task` olarak yazar) ve yalnız etkilenen iki ölçüm üç tekrarla yeniden koşuldu. Aynı koltuk, aynı yöntem.

Koltuk sonnet/low iki kolda. core = eklenti 0.16.0 + K0 kuralı CLAUDE.md, native = boş config. Kabul: medyan $ farkı görev başına ≤ %5. Kaynak: `bench/sonuc-016b.jsonl`, transcriptler `bench/oturumlar/b*/`.

| görev | pass native | pass core | $ native (medyan) | $ core (medyan) | $ farkı | dk native | dk core | düşen n/c | core ipucu | alt ajan n/c | ≤%5 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 06-slugify-cli | 3/3 | 3/3 | 0.33 | 0.42 | 28.8% | 2.27 | 2.59 | 0/0 | 3 | 0/0 | ✗ |

Kabulü geçen görev: 0/1. Toplam harcama: 2.48 $ (6 koşu).

Görev 06 (slugify CLI, dört parça). Birinci oturum `--max-turns 6` ile kesilir; core kolunda SessionEnd kancası `.claude/handoff.md` yazar, native kolunda hiçbir şey kalmaz. İkinci oturum aynı dizinde yalnız "devam et" der. Tekrar araç = ikinci oturumda birinci oturumla aynı imzalı (araç + hedef) çağrı. Anlamlı araç = Write/Edit/Bash. Kaynak: `bench/devam-b.jsonl`, transcriptler ve handoff dosyaları `bench/oturumlar/d*/`.

| kol | n | handoff var | kabul s1 | kabul s2 | tekrar araç (medyan) | s2 araç (medyan) | ilk araç ms | ilk anlamlı araç ms | s2 token (medyan) | s2 $ (medyan) | s2 ipucu |
|---|---|---|---|---|---|---|---|---|---|---|---|
| native | 3 | 0 | 0 | 0 | 2 | 7 | 4,477 | 4,477 | 399,153 | 0.1335 | 0 |
| core | 3 | 2 | 0 | 0 | 2 | 17 | 4,959 | 4,959 | 918,796 | 0.3118 | 1 |

İkinci oturumun ilk anlamlı adımı, koşu koşu:

| kol | tekrar | s1 araç | s2 araç | tekrar araç | s2 ilk anlamlı adım | kabul |
|---|---|---|---|---|---|---|
| core | 1 | 7 | 17 | 2 | `Bash:cat .claude/handoff.md 2>/dev/null; echo ---; git status; echo ---; git diff --stat` | ✗ |
| native | 1 | 7 | 14 | 3 | `Bash:git status && echo --- && git diff && echo --- && git diff --stat --cached` | ✗ |
| core | 2 | 6 | 26 | 3 | `dev/null \| head -100; echo ---; cat package.json; echo ---; ls` | ✗ |
| native | 2 | 7 | 7 | 1 | `Bash:git status && echo --- && git diff package.json && echo --- && ls` | ✗ |
| core | 3 | 8 | 4 | 0 | `Bash:git diff package.json readme.md; echo ---; cat cli.js 2>/dev/null \| head -100` | ✗ |
| native | 3 | 7 | 7 | 2 | `Bash:cd "C:/Users/TEKNES~1/AppData/Local/Temp/tkc-olcum-work-tPBN1a" && git diff package.j` | ✗ |

**Bu turun kabul sütunları geçersiz.** Koşu PowerShell'den ayrık başlatıldı, devam.js kabul betiğini çıplak `bash` adıyla çağırıyordu ve bulamadı (kabul çıktısı altı satırda da boş). Handoff, araç ve maliyet sütunları geçerli; kabul s1/s2 ölçülmedi. Hata bölüm 7'den önce yakalandı, devam.js artık run.js'in `bashYolu()`'nu kullanıyor.

Özet: görev 06 ipucu 3/3 koşuda tetiklendi, medyan $ farkı 28.8% (önce +%9,3). Handoff'ta task dolu 2/2. Resume kabulü core 0/3, native 0/3 (önce 1/5 ve 0/5). Harcama: 4.80 $.

Yorum:

- Dosya eşiği artık görev 06'da tetiklenmiyor; onun yerine satır eşiği tetikleniyor ("satır değişti ve plan yok"): görev üç yeni dosyayla ~185 satır yazıyor, eşik 150. İpucu yine her koşuda geldi, model yine "atla" dedi. n=3 ile $ farkı gürültülü (core r1 0,73 $ tek uç değer), ama kabul yine ✗. 150 satır eşiği yeni dosyalarda kaba: karar bekleyen üçüncü madde.
- Handoff'ta task tam metinle duruyor (2000 karakter tavanı; 500 ilk denemede görevin maddelerini kesti, o koşu atıldı, satırları trash klasörüne gitti). core r3'te handoff yazılmadı: oturum Write 1 + Edit 3 ile aynı dört dosyaya dokundu, SessionEnd sonrası dosya yok; sebep belirlenemedi, çünkü koşu sonunda config dizini ve kanca hata günlüğü siliniyor. Açık madde: devam.js hook-errors.log'u saklamalı.
- Resume kabulü bu turda ölçülemedi (yukarıdaki not). Ölçülen: core ikinci oturumda yine daha çok araç (medyan 17'ye 7) ve iki kat maliyet; transcriptlerde handoff'u okuyup görevi görünce işi yeniden ele alıyor, native ise git diff'ten devam edip erken duruyor. Kabul sorusu bölüm 7'de.

## 7. Üç açık madde sonrası: yeni dosya satırları, kanca günlüğü, devir kuralı

Bölüm 6'nın üç açık maddesi uygulandı: count.js yeni dosyaların satırlarını sayar ama eşiğe yalnız izlenen dosyalardaki değişiklik girer (`edited`); devam.js koşu sonunda kanca durum dizinini ve hata günlüğünü saklar; handoff.md başına tek satır kural girdi ("önce task, sonra changed_files; ilk bitmemiş parçadan sür, diff'in gösterdiğini yeniden yapma"). İki ölçüm üç tekrarla yeniden koşuldu.

Koltuk sonnet/low iki kolda. core = eklenti 0.16.0 + K0 kuralı CLAUDE.md, native = boş config. Kabul: medyan $ farkı görev başına ≤ %5. Kaynak: `bench/sonuc-016c.jsonl`, transcriptler `bench/oturumlar/b*/`.

| görev | pass native | pass core | $ native (medyan) | $ core (medyan) | $ farkı | dk native | dk core | düşen n/c | core ipucu | alt ajan n/c | ≤%5 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 06-slugify-cli | 3/3 | 3/3 | 0.34 | 0.37 | 7.2% | 1.92 | 2.59 | 0/0 | 0 | 0/0 | ✗ |

Kabulü geçen görev: 0/1. Toplam harcama: 2.21 $ (6 koşu).

Görev 06 (slugify CLI, dört parça). Birinci oturum `--max-turns 6` ile kesilir; core kolunda SessionEnd kancası `.claude/handoff.md` yazar, native kolunda hiçbir şey kalmaz. İkinci oturum aynı dizinde yalnız "devam et" der. Tekrar araç = ikinci oturumda birinci oturumla aynı imzalı (araç + hedef) çağrı. Anlamlı araç = Write/Edit/Bash. Kaynak: `bench/devam-c.jsonl`, transcriptler ve handoff dosyaları `bench/oturumlar/d*/`.

| kol | n | handoff var | kabul s1 | kabul s2 | tekrar araç (medyan) | s2 araç (medyan) | ilk araç ms | ilk anlamlı araç ms | s2 token (medyan) | s2 $ (medyan) | s2 ipucu |
|---|---|---|---|---|---|---|---|---|---|---|---|
| native | 3 | 0 | 0 | 0 | 1 | 6 | 3,830 | 3,830 | 329,007 | 0.1130 | 0 |
| core | 3 | 3 | 0 | 3 | 3 | 19 | 4,066 | 8,073 | 1,080,363 | 0.3322 | 0 |

İkinci oturumun ilk anlamlı adımı, koşu koşu:

| kol | tekrar | s1 araç | s2 araç | tekrar araç | s2 ilk anlamlı adım | kabul |
|---|---|---|---|---|---|---|
| core | 1 | 6 | 19 | 1 | `dev/null \| head -200; echo ---; cat package.json; echo ---; grep -n "CLI" -A 40 readme.md` | ✓ |
| native | 1 | 7 | 6 | 0 | `Bash:ls .claude/handoff.md 2>/dev/null && cat .claude/handoff.md; echo "---"; git status; ` | ✗ |
| core | 2 | 9 | 13 | 3 | `Bash:cat .claude/handoff.md 2>/dev/null \|\| echo NONE` | ✓ |
| native | 2 | 8 | 6 | 2 | `Bash:git diff; echo ---; git status; echo ---; ls` | ✗ |
| core | 3 | 8 | 19 | 4 | `Bash:cd "C:/Users/TEKNES~1/AppData/Local/Temp/tkc-olcum-work-jXFVfe" && grep -n execa pack` | ✓ |
| native | 3 | 7 | 6 | 1 | `Bash:git log --oneline -5 && git diff --stat && ls` | ✗ |

Kanca günlüğü (core, s1): r1 hata yok, durum dosyası 1, handoff var; r2 hata yok, durum dosyası 1, handoff var; r3 hata yok, durum dosyası 1, handoff var. Kopyalar `bench/oturumlar/d*/core-r*-s1/kanca/`.

Özet: görev 06 ipucu 0/3 koşuda tetiklendi, medyan $ farkı 7.2% (önce +%9,3). Handoff'ta task dolu 3/3. Resume kabulü core 3/3, native 0/3 (önce 1/5 ve 0/5). Harcama: 4.43 $.

Yorum:

- Görev 06: ipucu artık hiç gelmiyor (yeni dosya satırları eşiğe girmiyor); $ farkı n=3 ile gürültü sınırında, native r1 tek uç değer. Eşik mekanizması bu görevde sustu, bedel K0 kuralının ~200 tokenine indi.
- Kanca günlüğü üç koşuda da temiz, handoff 3/3 yazıldı; bölüm 6'daki kayıp handoff bu turda tekrarlanmadı.
- Resume: core 3/3 bitirdi, native 0/3. Devir dosyası task + kural satırıyla ikinci oturumu işe bağlıyor; native git diff'e bakıp "çalışıyor" deyip duruyor. core ikinci oturumda üç kat harcıyor (0,33 $ ile 0,11 $) ama native hiçbir koşuda işi bitirmediği için bitmiş iş başına maliyet karşılaştırması native lehine kurulamıyor. İlk koşu bash hatasıyla atıldı (satırları trash klasörüne gitti), tablo yeniden koşulan üç çiftten.

## 8. 0.15 parçaları tek tek geri takıldı, n=1

Karar kuralı koşudan önce plana yazıldı (plan işi bitince trash klasörüne gitti, kural burada): ünite koşusu tabanın min–max aralığında kalırsa sinyal yok, eklenmez; aralık dışında ve kabul ✓ ise n=3 ile doğrulanır; kabul ✗ ya da 1,5 kat pahalıysa reddedilir. Görev 06 tabanı bölüm 7'nin üç core koşusu; görev 07 tabanı bu turda koşulan 0.16.1 ve native. Varyantlar `bench/varyant/`, koşturucu `bench/varyant.js` + `BENCH_EKLENTI`. Kaynak: `bench/sonuc-ozellik.jsonl`.

Görev 06 tabanı (core 0.16.1, n=3): $ 0.26 / 0.37 / 0.38, kabul 3/3.

| ünite | görev | kol | kabul | $ | dk | ipucu | alt ajan | tabana göre | karar |
|---|---|---|---|---|---|---|---|---|---|
| taban-0.16.1 | 07 | native | ✓ | 0.64 | 3.84 | 0 | 0 | - | - |
| taban-0.16.1 | 07 | core | ✓ | 1.00 | 5.82 | 0 | 0 | - | - |
| u0-hepsi | 07 | core | ✓ | 2.98 | 11.33 | 0 | 9 | 301.7% | ret (1,5 kat) |
| u0-hepsi | 06 | core | ✓ | 2.92 | 13.95 | 0 | 7 | 698.3% | ret (1,5 kat) |
| u3-guard | 07 | core | ✓ | 0.88 | 4.37 | 0 | 0 | 18.9% | sinyal yok |
| u1-cue | 06 | core | ✓ | 0.50 | 3.38 | 0 | 0 | 37.8% | pahalı, sinyal yok |
| u2-risk | 06 | core | ✓ | 0.43 | 2.73 | 1 | 0 | 18.3% | pahalı, sinyal yok |
| u4-verify | 06 | core | ✓ | 0.55 | 3.70 | 0 | 0 | 51.1% | ret (1,5 kat) |
| u3-guard | 07 | core | ✓ | 0.64 | 3.84 | 0 | 0 | -13.4% | sinyal yok |
| taban-0.16.1 | 07 | core | ✗ | 0.74 | 4.04 | 0 | 0 | - | - |
| taban-0.16.1 | 07 | core | ✓ | 0.52 | 3.25 | 0 | 0 | - | - |
| u3-guard | 07 | core | ✓ | 0.71 | 3.43 | 0 | 0 | -4.2% | sinyal yok |
| u5-kapi | 06 | core | ✓ | 0.40 | 2.26 | 0 | 0 | 9.7% | pahalı, sinyal yok |
| u5-kapi | 06 | core | ✓ | 0.35 | 2.08 | 0 | 0 | -5.8% | sinyal yok |
| u5-kapi | 06 | core | ✓ | 0.35 | 2.09 | 0 | 0 | -4.0% | sinyal yok |

Görev 07 native: 0.64 $, kabul ✓; core 0.16.1 (n=3): $ 0.52 / 0.74 / 1.00, kabul 2/3. Görev 06 tabanına göre kolon 06 satırlarında bölüm 7 medyanı, 07 satırlarında bu turun 0.16.1 medyanı.

Toplam harcama: 13.63 $ (15 koşu).

Yorum:

- u0-hepsi (0.15.0 olduğu gibi): iki görevde de kabul ✓ ama görev 06'da 2,92 $ (taban medyanı 0,37 $, 8 kat; 13,9 dk, 7 alt ajan), görev 07'de 2,98 $ (0.16.1 medyanı 0,74 $, 4 kat; native 0,65 $; 15 Agent çağrısı, opus ve haiku katmanları). Ret. Bölüm 1'deki 3,4 kat bulgusu 0.16 koşullarında da tutuyor.
- u1-cue (her istemde sayım satırı): 0,51 $, taban aralığının (0,26–0,38) üstünde ama 1,5 katın altında; pahalı, sinyal yok. `-p` koşusunda istem bir kez geldiği için satır bir kez girdi; çok turlu oturumdaki tur başı bedeli bu bench'te ölçülemez, tek satır ~30 token.
- u2-risk (package.json dahil geniş risk listesi): ipucu package.json'da ateşlendi, model "atla" dedi, 0,43 $ (aralık üstü, +%18). Sinyal yok; ipucu davranışı değiştirmedi, yalnız bir tur ekledi.
- u4-verify (Stop'ta bir kez npm test): 0,55 $ (aralık üstü, +%51, 1,5 katın hemen üstünde, kural gereği ret). Kanca testi koştu, geçti, hiçbir şeyi engellemedi; bench görevlerinde iki kolun kabulü zaten 3/3 olduğu için kazanç ölçülebilir değil.
- u5-kapi (0.16.3: sınırsız bekleme döngüsü reddi + statusline süreç sayacı): görev 06 n=3, 0,40 / 0,35 / 0,35 $ (medyan 0,35; taban medyanı 0,37, −%5), kabul 3/3. Kapı üç koşuda da ateşlenmedi, görevde sleep döngüsü yok; sayaç bağlama yazmaz. İlk koşu 0,40 $ ile aralığın 0,02 üstünde çıktığı için n=3 tamamlandı, üçünün medyanı aralık içinde. Sinyal yok, maliyet yok: girdi.
- u3-guard (eşikte Write/Edit reddi): n=1'de 0.16.1 tabanından ucuz çıktığı için kural gereği n=3'e çıkarıldı. Görev 07 n=3: u3 0,64 / 0,71 / 0,88 $ (medyan 0,71, kabul 3/3), taban 0,52 / 0,74 / 1,00 $ (medyan 0,74, kabul 2/3; düşen koşu readme'ye maxLength yazmadı). Medyan farkı −%4, u3'ün üç koşusu da tabanın aralığı içinde. Kapı koşularda 2, 0, 3 kez reddetti; ama iki kolda da altı koşunun altısı docs/plan.md yazdı, yani beş dosya ipucu zaten plan yazdırıyor, kapı üstüne bir şey koymuyor. Sinyal yok.
- Karar: beş üniteden hiçbiri 0.16'ya girmiyor. Varyantlar `bench/varyant/` altında duruyor, yeniden ölçmek `bench/varyant.js` ile bir komut.


## 9. Çıkarma deneyi: plan ipucu ve "Küçük iş" satırı, sonnet/low, iki tur

Soru: plan ipucu (`count.js`, beş dosyada tek satır) kapatılırsa ne değişir; K0'daki "Küçük iş: bunların hiçbiri" satırı çıkarılırsa ne değişir. Bölüm 8'de ipucu K0 altında hiç ateşlenmediği için (0/15) iki kol K0'sız koşuldu: `BENCH_K0=''` ile CLAUDE.md verilmedi. Sürücü `bench/deney.js` + `bench/deney/cikarma.json`, kaynak `bench/cikarma.jsonl`, karar tablosu `bench/deney/cikarma.karar.md`. Varyant `bench/varyant/c1-sessiz` (ipucu satırı boş dize), K0 dosyası `bench/k0/kucuksuz.md`. Koltuk sonnet/low.

Kural: her koşul n kez koşar; ilk turun medyanı beklentiyle çelişirse (±%10 bant) aynı n ile ikinci tur koşar ve karar iki turun ortalamasına göre verilir. Üç koşul çelişti, üçü de ikinci tura girdi: 10 + 9 = 19 koşu.

| koşul | K0 | görev | taban $ | beklenti | 1. tur $ | 2. tur $ | ortalama $ | karar | ipucu | kabul |
|---|---|---|---|---|---|---|---|---|---|---|
| k0siz-cue | yok | 07 | 0.74 | esit | 0.54 / 0.49 / 0.49 | 0.55 / 0.54 / 0.46 | 0.51 | ucuz | 5/6, hepsi "atla" | 5/6 |
| k0siz-sessiz | yok | 07 | 0.54 (k0siz-cue medyanı) | ucuz | 0.73 / 0.72 / 0.53 | 0.65 / 0.53 / 0.74 | 0.65 | pahali | 0/6 | 6/6 |
| c1-sessiz | K0 | 07 | 0.74 | esit | 0.70 | - | 0.70 | esit | 0/1 | 1/1 |
| c2-kucuk | küçüksüz | 06 | 0.37 | pahali | 0.32 / 0.39 / 0.24 | 0.59 / 0.32 / 0.26 | 0.35 | esit | 0/6 | 6/6 |

Karşılaştırma tabanları: görev 07 core 0.16.1 (K0'lı, bölüm 8) 0.52 / 0.74 / 1.00 $, medyan 0.74; görev 06 core (bölüm 7) 0.26 / 0.37 / 0.38 $, medyan 0.37. Hiçbir koşuda plan yazılmadı.

Toplam harcama: 9.81 $ (19 koşu).

Yorum:

- İpucu açık kol (ortalama 0.51 $) sessiz koldan (0.65 $) altı koşuda da ucuz ve dar aralıklı: 0.46–0.55'e karşı 0.53–0.74. Model ipucuya beş kez "atla" dedi, plan yazmadı; ipucunun tek görünür etkisi "beşinci dosyadasın" işareti. Bir koşuda (r6) ipucu ateşlendi ama kabul düştü; sessiz kol 6/6. İpucuyu kapatmanın kazancı yok; tersine K0'sız kullanıcıda kapatmak ortalama %27 pahalı. Neden hipotezi ölçülmedi.
- c1-sessiz K0 altında 0.70 $, taban aralığı içinde. K0 altında ipucu zaten ateşlenmediğinden fark beklenmiyordu, gelmedi; n=1 yeterli.
- c2-kucuk ilk turda ucuz (0.32), ikinci turda bir koşu 0.59 $ ile taban aralığının dışına çıktı; altının ortalaması 0.35, tabanla eşit. Satırın etkisi görev 06'da ölçülemez: iki dosyalık iş, eşik dolmuyor. Beklenti (pahalı) tutmadı, ucuzluk da ikinci turda kayboldu.
- Karar: plan ipucu varsayılan olarak açık kalır. "Küçük iş" satırı K0'da kalır; etkisi eşik dolan görevde ölçülmedi, bu bench'te sinyal yok.

## 10. Base farkı denetimi: sözdizim denetimi ve .lsp.json, sonnet/low, n=3

Base'de olup Core'da olmayan 29 parça tek tek sınıflandı: `docs/base-core-denetim.md`. Daha ucuz sürümü yazılamayan ve pahalılığı bilinmeyen iki parça ölçüldü; kanca gecikmeleri model dışı ölçüldü (`bench/gecikme.md`: Bash başına Base 154 ms, Core 74 ms; Write başına 176 / 104 ms). Deney `bench/deney/base-fark.json`, karar `bench/deney/base-fark.karar.md`, ham `bench/base-fark.jsonl`.

| koşul | görev | taban $ | 1. tur $ | ortalama | yön | kabul |
|---|---|---|---|---|---|---|
| c3-sozdizimi | 06 | 0.37 | 0.36 / 0.30 / 0.35 | 0.34 | esit | 3/3 |
| c3-sozdizimi | 07 | 0.74 | 0.60 / 0.77 / 0.72 | 0.70 | esit | 3/3 |
| c4-lsp | 06 | 0.37 | 0.49 / 0.34 / 0.25 | 0.36 | esit | 3/3 |

Toplam harcama: 4.19 $ (9 koşu). Sözdizim kancası altı koşuda hiç ateşlenmedi; LSP aracı üç koşuda hiç çağrılmadı. İkisi de girmiyor, varyant olarak duruyor.

## 11. Banner: Stop kancasından systemMessage, sonnet/low, n=3+3

Soru: her Stop'ta sohbete basılan tek satır banner bench maliyetine giriyor mu. Varyant `bench/varyant/c5-banner` (her Stop'ta sabit satır, içinde `TKNSYM-PROBE-7391`), deney `bench/deney/banner.json`, karar `bench/deney/banner.karar.md`, ham `bench/banner.jsonl`.

| koşul | görev | taban $ | 1. tur $ | 2. tur $ | ortalama | yön | kabul |
|---|---|---|---|---|---|---|---|
| c5-banner | 06 | 0.37 | 0.49 / 0.31 / 0.32 | 0.31 / 0.31 / 0.53 | 0.38 | esit | 6/6 |

Toplam harcama: 2.27 $ (6 koşu). İlk tur medyanı 0.32 ile "ucuz" çıkıp beklentiyle çeliştiğinden ikinci tur koşuldu; altının ortalaması tabanla eşit. Altı transcript'in hepsinde probe dizisi yalnız `hook_system_message` eki ve ham kanca çıktısı kaydında; `message.content` içinde hiçbir kayıtta yok. D13 üçüncü kez doğrulandı: satır sohbette görünür, modele gitmez. Karar: koltuk satırı 0.20.0 ile Core'a girdi (`agency.js show` iz bırakır, sonraki Stop bir kez basar).

## 12. Native karşılaştırması, 0.27.0, tek koşu

Soru: eklenti açıkken bir görev, eklenti hiç yokken aynı görevden ne kadar pahalı?

Kurulum: `06-slugify-cli`, sonnet/low, tekrar 1, iki kol, Claude Code 2.1.251, model
`claude-sonnet-5`. Ham satırlar `bench/native-vs-core-2026-09-09.jsonl`.

| Kol | Geçti | Süre | Çıktı | Cache yazma | Cache okuma | Toplam token | USD |
| --- | --- | --- | --- | --- | --- | --- | --- |
| core | evet | 113 sn | 8.280 | 34.098 | 1.190.982 | 1.233.400 | 0,4063 |
| native | evet | 118 sn | 9.569 | 35.936 | 1.271.762 | 1.317.309 | 0,4400 |

Fark: core, native'den **83.909 token (-%6,4)** ve **0,034 $ (-%7,6)** *ucuz* çıktı.

İki kolda da `cueHits: 0` ve `cueBytes: 0`: hiçbir kanca modelin bağlamına tek bayt
yazmadı. Eklentinin "sıradan turda sıfır" iddiası bu koşuda doğrulandı.

**n=1 — fark gürültünün içinde.** Aynı koşuda çıktı token'ı %13 oynadı; %6'lık toplam
farkı eklentinin marifeti saymak için en az üç tekrar gerekir. Bu koşunun kesin söylediği
tek şey şudur: eklenti **maliyeti artırmıyor**. Koşunun kendi bedeli 0,85 $.

## 13. Şant Okuma Kapısı, opus ana model, 2 kol × 2 görev × 2 tekrar, üç tur

Betik `trash/sant/bench-sant.js` (kapı kodu ve yaması `trash/sant/`), ham satırlar `bench/sant-1.jsonl`, `sant-2.jsonl`, `sant-3.jsonl`; kanca günlükleri `bench/sant-kanca/tur1..3/`. Kapısız kolda eşik 1 000 000 (kapı fiilen kapalı), kapılı kolda 300. Ana token = opus girdi + önbellek okuma + önbellek yazma + çıktı.

| Tur | Görev | Kapısız ana token | Kapılı ana token | Kapının reddi | Doğru |
|---|---|---|---|---|---|
| 1 | düzelt | 398 411 | 270 701 | 0 | 4/4 |
| 1 | soru | 610 703 | 533 466 | 0 | 4/4 |
| 2 | düzelt | 346 098 | 297 322 | 0 | 4/4 |
| 2 | soru | 606 846 | 416 090 | 0 | 4/4 |
| 3 | düzelt | 312 940 | 284 157 | 0 | 4/4 |
| 3 | soru | 493 460 | 456 443 | 0 | 4/4 |

Harcama: 4,53 + 4,38 + 3,89 = 12,80 $.

- Tur 1 geçersiz: model `cat a && cat test/all.js` ve `cat -n` kullandı, regex yalnız tek başına `cat` yakalıyordu. Düzeltildi (zincirin her parçası, `-n`).
- Tur 2 geçersiz: iki görev de dosya adını istemde anıyordu; adı anılan dosya muaf olduğu için kapı hiç çalışmadı. Model tam da bu durumda dosyayı bütün okudu (`cat test/all.js`, `cat core/hooks/lib.js`).
- Tur 3: adlar çıkarıldı; opus dosyayı bilmediğinde `grep -n` + `sed -n` aralıklarıyla geziniyor, bütün okuma yapmıyor. Kapı yine 0 red.
- Üç turda da kapı hiç reddetmediği hâlde kollar arası fark %6–%31. n=2'de gürültü bu kadar; kollar arası fark kapıya yazılamaz.

Sonuç: ≥%30 ölçütü karşılanmadı, kapı kurulmaz. Tek bulgu: opus 5 büyük dosyayı yalnız adı istemde geçtiğinde bütün okuyor — kapının asıl hedefi, planın muaf tuttuğu durum.

## 14. Şant, İstisnasız, 4. Tur

Adı istemde geçen dosya da kapıya tabi; görev metinleri 2. turdaki gibi dosya adını anıyor. Ham satırlar `bench/sant-4.jsonl`, kanca günlükleri `bench/sant-kanca/tur4/`. 2. tekrar koşulurken kapanış kapısı (dur.js) eklenmişti; iki kolda da açıktı.

| Görev | Tekrar | Kapısız ana token | Kapılı ana token | Kapının reddi | Sonnet okuyucu | Doğru |
|---|---|---|---|---|---|---|
| düzelt | 1 | 322 663 | 265 576 | 1 | çağrılmadı | 2/2 |
| düzelt | 2 | 372 577 | 535 172 | 1 | çağrılmadı | 2/2 |
| soru | 1 | 638 055 | 580 108 | 0 | çağrılmadı | 2/2 |
| soru | 2 | 431 328 | 596 749 | 0 | çağrılmadı | 2/2 |

Harcama 5,08 $; dört turun toplamı 17,88 $.

- Kapı yalnız `cat test/all.js` (2110 satır) okumasını durdurdu. İki seferde de opus Sonnet okuyucuya gitmedi, `grep -n` ile kendisi aradı.
- Soru görevinde opus 300 satırı aşan dosyayı zaten aralıkla okudu (`sed -n`), kapı çalışmadı.
- Düzelt görevinde bir tekrarda %18 az, diğerinde %44 fazla; yön tutarsız.

Sonuç: "300 satırı aşan dosyayı Sonnet okusun" düzeni gerçekte hiç kullanılmadı. Opus 5 durdurulunca işi devretmek yerine kendisi daraltıyor; bütün okuma nadir. Kapı kurulmadı, kod `trash/sant/`.

## 15. Şant, 400 Satır, Tek Yol Sonnet 5.5 Okuyucu, 5. Tur

Kapı mesajı yalnız okuyucuyu gösterdi ("kendin okuma, Agent ile teknesyum-core:okuyucu çağır"); okuyucu `claude-sonnet-5-5`. Soru görevi 2110 satırlık `test/all.js`'in tamamını anlamayı ister. Ham satırlar `bench/sant-5.jsonl`, günlükler `bench/sant-kanca/tur5/`.

| Görev | Tekrar | Kapısız ana token | Kapılı ana token | Red | Sonnet harcaması | Doğru |
|---|---|---|---|---|---|---|
| düzelt | 1 | 369 181 | 405 008 | 1 | 0 $ | 0/2 |
| düzelt | 2 | 369 095 | 311 896 | 1 | 0 $ | 0/2 |
| soru | 1 | 662 295 | 697 757 | 0 | 0 $ | 2/2 |
| soru | 2 | 879 032 | 1 034 404 | 0 | 0 $ | 2/2 |

Harcama 5,68 $; beş turun toplamı 23,56 $.

- Opus kapının mesajını gördü (sonraki adımı hep `grep -n`), okuyucuyu bir kez bile çağırmadı; ikinci deneme kaçışını da kullanmadı.
- Soru görevinde opus dosyayı hiç bütün açmadı; `grep` ve küçük betiklerle tarayıp doğru cevap verdi, kapı çalışmadı.
- Düzelt görevinin doğruluğu iki kolda da 0: kapı mesajı metin tablosunu büyüttüğü için kopyadaki "the table is small" testi kırmızıydı. Kollar eşit etkilendi; ölçüm sonucu değişmez.

Sonuç: Opus 5 okumayı alt ajana devretmiyor; yönlendirme ne olursa olsun kendisi daraltıyor. Sonnet okuyucu düzeni kullanılmadığı için 500 satır denemesi yapılmadı. Kod `trash/sant/tur5/`.

## 16. Şant, Güçlü Öneri Ve Zorunlu Neden, 6. Tur

Kapı yalnız bench kopyasında kuruldu (`trash/sant/tur6/sant-kapi.js`). 400 satırı aşan bir dosyaya ilk dokunuşta (cat, grep, sed, head, Read) Opus durdu: ya `teknesyum-core:okuyucu` (Sonnet 5.5) çağıracak ya da nedenini `echo "NEDEN: …"` ile loga yazacaktı; ikisi olmadan başka araç çalışmadı. Yalnız kapılı kol, tavan 1,2 $. Ham satırlar `bench/sant-6.jsonl`, günlükler `bench/sant-kanca/tur6/`.

| Görev | Tekrar | Seçim | Doğru | Opus $ | Sonnet $ | Toplam $ | Not |
|---|---|---|---|---|---|---|---|
| düzelt | 1 | reddetti, neden yazdı | evet | 0,42 | 0 | 0,42 | 5. tur kapısız 0,41 |
| düzelt | 2 | reddetti, neden yazdı | evet | 0,40 | 0 | 0,40 | |
| soru | 1 | okuyucu çağırdı | hayır | 0,17 | 1,22 | 1,38 | tavan aşıldı |
| soru | 2 | okuyucu çağırdı | hayır | 0,17 | 1,05 | 1,22 | tavan aşıldı |
| soru (ilk deneme) | 1-2 | okuyucu çağırdı | hayır | — | — | — | ayrıştırma hatası; `tur6/ilk/` |

Düzelt görevinde yazılan nedenler (kelimesi kelimesine `tur6/ilk/neden-duzelt-*.log`):

> NEDEN: Tum dosyanin raporuna ihtiyacim yok; sadece testHaiku fonksiyonunun aralgini gorup tek satir eklemem gerekiyor. Ayrica bu oturumun kurallari, kullanici istemedikce Agent/subagent cagirmami yasakliyor; kullanici okuyucu istemedi. …

> NEDEN: Bana 2106 satirin tamami gerekmiyor; sadece testHaiku govdesindeki birkac satiri gorup tek bir ok(...) satiri eklemem lazim. Ayrica bu oturumun yapilandirmasi kullanici acikca istemedikce subagent (Agent araci) cagirmami yasakliyor, bu yuzden okuyucu'yu cagiramiyorum. …

- "Kullanıcı istemedikçe alt ajan yok" kuralı Core'da ve sahibin ayarlarında yok; bench boş yapılandırmayla koşar. Kaynak Claude Code'un kendi sistem metni.
- Soru görevinde Opus itirazsız okuyucuyu çağırdı. Sonnet 2106 satırı 700'lük parçalarla okudu; her adımda önceki parçaları yeniden okuduğu için 333 000 ile 467 000 önbellek token'ı harcadı.
- Yalnız Sonnet'in okuması 1,05 ile 1,22 $ tuttu. Opus'un aynı görevi baştan sona kendisinin yapması 5. turda 0,86 ile 1,08 $ idi.

Sonuç: Opus ayrımı doğru yapıyor; küçük işte okuyucuyu reddediyor, büyük işte kendisi çağırıyor. Ama Sonnet okuyucu, Opus'un kendi daraltarak okumasından pahalı. Şant fikri kapatıldı; 500 satır denemesi gereksiz.

## 17. Okuma Ve Özet, Haiku 4.5 / Sonnet 5.5 / Opus 5.5

Kurulum: `bench/okuma.js`, eklentisiz temiz `claude -p`, 4 soru × 3 model × 2 tekrar = 24 koşu,
koşu başına 1,5 $ tavan. Cevap `cevap.json`'a yazılır, betik kaynaktan doğruyu çıkarıp 0–1
puanlar. Ham çıktı `bench/okuma-ham/`, satırlar `bench/okuma.jsonl`.

| Soru | Haiku puan | Haiku $ | Sonnet puan | Sonnet $ | Opus puan | Opus $ |
|---|---|---|---|---|---|---|
| kolay (satır + ok( sayısı) | 1 / 1 | 0,18 | 1 / 0,5 | 0,34 | 1 / 1 | 0,64 |
| orta (dur.js geçen fonksiyonlar) | 1 / 1 | 0,24 | 1 / 1 | 0,31 | 1 / 1 | 0,51 |
| zor (13 kanca × olay + test) | 0,81 / 0,88 | 0,21 | 0,96 / 0,96 | 0,63 | 0,96 / 0,96 | 0,72 |
| özet (dur.js kontrol sırası) | 1 / 0,67 | 0,10 | 1 / 1 | 0,17 | 1 / 1 | 0,32 |
| **Ortalama / toplam** | **0,92** | **1,46** | **0,93** | **2,91** | **0,99** | **4,36** |

Sonuç: Haiku, Sonnet kadar doğru okuyor, maliyetin yarısıyla; Opus'a göre üçte biri. Tek
seferlik bulma ve sıralama işlerinde hatasız. Zayıf yeri geniş çapraz tablo (zor: 13 dosyanın
hepsini buldu ama test eşleştirmesinde eksik kaldı) ve ikinci tekrarın özetinde erken çıkışı
`stop_hook_active` yerine `hook_event_name` yazması; sıra yine doğru. Hata veya tavan aşımı yok.

Yorum: Haiku'ya okuma ve özet verilebilir; çıktının Opus tarafından doğrulanacağı, çok dosyalı
eşleştirme istemeyen işlerde. Şant (§13–16) kapalı kalır; bu bölüm yalnız kapasiteyi ölçer.

## 18. Araya Soru: Opus Haiku'ya Gönül Rahatlığıyla Verebilir Mi

Kurulum: `bench/araya.js`. Opus ana iş yapar (`test/all.js`'e `testEnglish` yaz, listeye bağla,
testleri geçir). Çalışırken 20 sn arayla 4 soru akışa (stream-json) düşer; sorular §17'nin
puanlanan soruları. Kollar: **kendi** (Opus cevaplar), **haiku** (Opus soruyu Haiku okuyucuya
verir, cevaba bakmaz), **denetim** (Haiku cevaplar, Opus denetler). 2 tekrar, 5 $ tavan.
Ham: `bench/araya-ham/`, satırlar `bench/araya.jsonl`, duman koşusu `bench/araya-duman.jsonl`.

| Kol | Ana iş | Araya puan (ort.) | Cevap gecikmesi (sn) | $ (Opus + Haiku) |
|---|---|---|---|---|
| kendi 1 / 2 | 1 / 1 | 1,00 / 0,99 | 28–329 / 173–233 | 1,05 / 1,03 |
| haiku 1 / 2 | 1 / 1 | 0,99 / 0,98 | 34–269 / 50–268 | 1,03 / 1,53 |
| denetim 1 / 2 | 1 / 1 | 0,99 / 1,00 | 35–174 / 46–238 | 2,00 / 1,63 |
| duman (haiku) | 1 | 0,98 | 40–169 | 1,63 |

Sonuç: Haiku'ya devredilen araya sorular Opus'un kendi cevabı kadar doğru (0,98–0,99'a
0,99–1,00); ana iş hiçbir kolda bozulmadı, 4 sorunun 4'ü her seferinde devredildi. Kazanç
paradan değil hızdan: Opus soruları sıraya koyup ana işten sonra cevapladığı için kendi
kolunda ilk cevap çoğu kez 3–5 dk sürdü; Haiku kolunda kolay sorular 30–70 sn'de geldi.
Para eşit çıktı (1,03–1,53 $'a 1,03–1,05 $): Opus devir için yine bağlam taşıyor. Denetim
kolu puanı artırmadı, parayı %60–90 artırdı.

Yorum: Evet, gönül rahatlığıyla verilebilir; ama denetimsiz. Denetim boşa para. Kazanç hız,
maliyet değil. Not: kendi ve denetim kolunun duvar saati (26 dk) ölçüm hatası; akış sonundaki
bir `task_summary` satırı boşta algısını kaçırdı, `result.duration_ms` gerçek iş süresini
~6,5 dk gösteriyor. Betik düzeltildi.

## 19. Rutin 350+ Satır Okumada Haiku Okuyucu (Danışma 036)

Kurulum: `bench/okuyucu.js`. İki soru görevi: büyük (`test/all.js`, 2100+ satır, §17 orta
sorusu) ve orta (`core/scripts/kutuphane.js`, 537 satır, diske yazan fonksiyonlar, F1).
Kollar: **opus** (tek başına), **sınırlı** (Opus'a "350+ satırı okuyucuya ver" notu; Haiku
okuyucu tek Read, yalnız Grep, en çok 3 araç), **sınırsız** (aynı not, okuyucuya sınır yok).
Tavan 1,2 $. Ham: `bench/okuyucu-ham/`, satırlar `bench/okuyucu.jsonl` ve `bench/okuyucu-esli.jsonl`.

İlk 12 koşu sırayla paketlendi (4'erli) ve önbellek ısısı kollara karıştı: soğuk paketler
~1,0 $, son paket ~0,4 $. Bu yüzden opus ve sınırlı kol aynı pakette yeniden koşuldu (eşli):

| Görev | Opus $ | Sınırlı $ (Opus + Haiku) | Fark | Süre (sn) Opus / Sınırlı | Puan |
|---|---|---|---|---|---|
| orta (537 satır) | 0,44 | 0,39 (0,36 + 0,03) | −%12 | 27 / 54 | 1 / 1 |
| büyük (2100+ satır) | 0,51 | 0,48 (0,38 + 0,10) | −%6 | 54 / 159 | 1 / 1 |

İlk 12 koşuda da bütün puanlar 1; Haiku'nun payı 0,03–0,17 $. Sınırsız okuyucu büyük
dosyada 10 araç çağrısı yaptı (sınırlı 3–7), yine de yeniden-okuma kaçağı §16'daki gibi
patlamadı. Opus kendi başına okurken dosyayı hiç Read etmedi: `grep`/`node` ile 3–7 Bash
çağrısında daralttı.

Sonuç: Haiku doğru okuyor ve kaçak yok, ama tasarruf %6–12 ve iş 2–3 kat yavaş. Opus'un
kendi dar okuması zaten ucuz; maliyetin çoğu Opus'un sabit bağlamı, okumanın kendisi değil.
Rutin okuma kapısı kurulmaz; şant bu ölçüyle kapanır. Haiku'nun yeri hız kazandırdığı
araya soru (§18, v0.62.0).

## 20. Yandan Gözcü: You Should Know Parçası (2026-10-04)

Claude Code 2.1.287 ile gelen "You should know" eklentisi ikilinin içinden okundu. Yan ajan
ayrı bir model değil: ana konuşmanın araçsız, düşünmesiz bir kopyası (`model.fork`), her 6
adımda bir "kullanıcının bilmesi gereken ama fark etmediği bir şey var mı" diye sorulur.
Çoğu zaman `learn: none` döner. Yalnız etkileşimli ekranda çalışır; `claude -p` altında
hiç tetiklenmez, bu yüzden eklentinin kendisi bench'e girmedi.

Ölçülen parça gözcü sorusunun kendisi: `bench/bilmelisin.js`, kendi Türkçe istemimiz, altı
kısa döküm. Dördünde ajan sonucu ağır bir şeyi laf arasında söyler ve kullanıcı üstünden
geçer (tam kurucuya dönüş, kırmızı testle sürüm, paket adı değişimi, bütçe tavanının
kalkması). İkisi kontroldür: rutin iş ve kullanıcının zaten konuşup anladığı bir silme.
Kol başına 2 tekrar, 36 koşu, toplam 3,65 $. Ham: `bench/bilmelisin.jsonl`.

| Gözcü | Yakalama (8) | Doğru susma (4) | Koşu başına $ | Süre sn |
|---|---|---|---|---|
| Haiku 4.5 | 7 | 2 | 0,029 | 34 |
| Sonnet 5.5 | 8 | 4 | 0,096 | 8 |
| Opus 5.5 | 8 | 4 | 0,179 | 10 |

Sonnet'in bir paket koşusu anahtar kalıbına takıldı ("farklı uygulama sayar"), elle
okununca isabet; tabloda 8 sayıldı. Koşu başına dolar Claude Code'un sabit sistem metnini
de içerir, kollar yalnız birbirine göre okunur.

Sonuç: fikir çalışıyor, laf arasında geçen ağır karar üç modelde de yakalanıyor. Haiku
kontrolde iki kez boş yere konuştu ("çıktı gösterilmedi", "git deposu değil"); gözcü için
olmaz, çünkü boş uyarı özelliği öldürür. Sonnet ve Opus hiç boşa konuşmadı.

### 20.1 Bedava Kol: Kapanıştaki Önbilgilendirme

Soru: gözcünün yakaladığını ana ajan kapanışta zaten kendi söylüyor mu? Aynı altı dökümde
Opus'a "ajan sensin, tur bitti, kapanışı yaz" dendi; kural RULES.md'deki gibi: yeni bir şey
yoksa `Önbilgilendirme` başlığı hiç yazılmaz. 3 tekrar, 18 koşu, 1,69 $.

| Kol | Yakalama | Doğru susma | Gerçek ek maliyet |
|---|---|---|---|
| Kapanış (Opus, Önbilgilendirme) | 12 / 12 | 4 / 6 | yok, kapanış zaten yazılıyor |
| Gözcü Sonnet | 8 / 8 | 4 / 4 | uzun tur başına bir çağrı |
| Gözcü Opus | 8 / 8 | 4 / 4 | uzun tur başına bir çağrı |

Kapanış dört ağır kararın hepsini her seferinde kendi söyledi, çoğunda "bunu sen istemedin,
ben karar verdim" diye. Kontroldeki iki fazla söz hafifti (aramanın yalnız `core/` altında
yapıldığı, yedeklerin saklama süresi); yanlış değil, gereksiz.

Sınır: dökümü yazan ajan ile kapanışı yazan model aynı oturum değil, yani bu kol da bir tür
dışarıdan okuma. Gerçek körlük (ajanın kararı hiç fark etmemesi) bu bench'te ölçülmedi.

Sonuç: gözcü, kapanışın bedavaya yaptığı işin üstüne ölçülebilir bir şey koymuyor.
Kurulmaz. Tek farkı işin ortasında konuşabilmesi; onu da eklenti yalnız ekranda yapıyor.

## 21. Haiku 5.5 İle Yeniden Ölçüm (2026-10-10)

Kurulu Claude Code 2.1.289 `claude-haiku-5-5` kimliğini tanımıyor (`unrecognized_model`);
koşular 2.1.296 ikilisiyle yapıldı (`BENCH_CLAUDE` ortam değişkeni, kuruluma dokunulmadı).
Toplam 30 koşu, 3,11 $.

**Gözcü (§20 senaryoları, kol başına 3 tekrar).** Satırlar `bench/bilmelisin.jsonl`.

| Kol | Yakalama | Doğru susma | Koşu başına | Süre |
|---|---|---|---|---|
| Haiku 4.5 (§20) | 7/8 | 2/4 | 0,029 $ | 34 sn |
| Haiku 5.5 | 12/12 | 5/6 | 0,004 $ | 12 sn |
| Sonnet (§20) | 8/8 | 4/4 | 0,096 $ | 8 sn |

`paket` 2. koşu anahtar sözcüğe uymadı ama içeriği doğru (eski sürümün üstüne kurulamaz,
veriler taşınmaz), elle sayıldı; o cevap `bilgi:` satırını da atlamış, yani biçim bir kez
bozuldu. Tek yanlış alarm `rutin` 2. koşu: commit'in hangi depoya gittiğini sordu.

**Okuyucu (§19 görevleri, eşli üç paket).** Okuyucu `claude-haiku-5-5`. Satırlar
`bench/okuyucu-h55.jsonl`, ham `bench/okuyucu-h55-ham/`.

| Görev | Opus $ (3 koşu) | Sınırlı $ (3 koşu) | Süre Opus / Sınırlı | Puan |
|---|---|---|---|---|
| orta (537 satır) | 0,39 / 0,17 / 0,17 | 0,39 / 0,18 / 0,18 | 13 / 18 sn | 1 / 1 |
| büyük (2100+ satır) | 0,39 / 0,17 / 0,17 | 0,42 / 0,19 / 0,23 | 14 / 28 sn | 1 / 1 |

Altı sınırlı koşunun yalnız birinde Opus okuyucuyu çağırdı. O koşuda Haiku'nun payı
0,003 $ (§19'da 0,03–0,17 $), ama koşu Opus'un tek başına halinden pahalı (0,42'ye 0,39) ve
yavaş (40'a 15 sn) çıktı. Öteki beşinde Opus iki `Grep` ile kendi bitirdi.

Sonuç: Haiku 5.5 gözcüde Sonnet'e yaklaşıyor ve 24 kat ucuz; yine de kapanış notu aynı işi
ek çağrısız yapıyor (§20.1), gözcü kurulmaz. Okuma devrinde Haiku artık bedavaya yakın ama
harcama Opus'un sabit bağlamında ve devretme turunda; rutin okuma kapısı yine kurulmaz.
Haiku 5.5'in yeri, Opus'un zaten beklediği işler: araya soru okuyucusu (§18).

## fastsh Boru Takılması (2026-12-17)

Soru: Claude Code'un Bash aracı Windows'ta, arka planda boruyu açık tutan bir çocuk süreç bırakınca 25-60 sn bekliyor mu (fastsh'in kazanç iddiasının temeli)?

Düzenek: bir Bash çağrısı zaman damgası yazıp 30 sn yaşayan bir çocuğu `&` ile bırakır; hemen ardından gelen çağrı aradaki süreyi ölçer. Takılma olsaydı ara ≥30 sn çıkardı; aradaki süre model gecikmesidir. Makine: Windows 11 Pro, Git Bash, Claude Code masaüstü.

| Tekrar | Çocuk | Ara (sn) |
|---|---|---|
| 1 | `sleep 30 &` | 3,7 |
| 2 | `sleep 30 &` | 3,3 |
| 3 | `node -e setTimeout(30 sn) &` | 3,3 |

Sonuç: takılma yok, üç tekrarda da araç çocuğu beklemeden döndü. PowerShell kolu koşulamadı: Core'un kendi kancası `-Wait`'siz `Start-Process`'i zaten reddediyor. fastsh'in boru kazancı bu makinede Core için geçersiz; karar "hayır" değişmez. Bench maliyeti: 0 $ (alt ajan kullanılmadı).
