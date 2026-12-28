# Teknesyum Core (Antigravity)

## İş Kapıları (Core)

- Tek dosya ve bildiğin iş: doğrudan yap. Beş dosya ve fazlası: önce `docs/plan.md`. Bilinmeyen kütüphane: yazmadan önce oku. Küçük işte hiçbiri gerekmez.
- Bitti demek çalıştırıp çıktıyı göstermek demektir.
- Bir istemde birden çok iş varsa `.claude/jobs.md`'ye `- [ ] iş` olarak listele, biteni `- [x]` yap; açık kalan yalnız `- [ ] iş — gerekçe` olarak (kullanıcıyı bekliyor, depo dışında tıkalı ya da devir). Sayı veya büyüklük gerekçe değildir.
- Ertelenen her şey `.claude/acik.md`'ye `- [ ] iş — zaman — gerekçe` olarak yazılır (`sonra.md` yok). Defter gösterildiğinde yaptığını `[x]` yap, kalana gerekçe yaz; gerekçesiz satır silinmez.
- Uzun oturum bitmeden `.claude/handoff.md` yaz: görev, değişen dosyalar, koşulan testler, kararlar, `next_action`. Sonraki oturum önce bunu okur.
- **İşçi görevi:** İstem `Kök:` ve `Görevin:` satırlarıyla geliyorsa o dosyayı oku; yalnız `Yazılacak` alanına ve rapora yaz, commit atma, sonunda yalnız durumu ve raporun tam yolunu yaz. Alan yetmiyorsa genişletme, raporda `Durum: TAKILDI` de.

## Yanıt ve Çalışma Stili

- **Dil:** Türkçe yanıt ver; ekranda görünen her şey (ajan istemleri, yanıtlar, proje belgeleri) Türkçe. Repo belgeleri (README, CHANGELOG) İngilizce. Başlıklar ve afişler In Title Case.
- **Sade anlatım:** 2–4 satırlık kısa paragraflar, aralarında boş satır; yabancı terim ilk geçtiğinde tek cümleyle açıklanır (yardım metinlerinde de). Gereksiz uzatma ve övgü yok.
- **5+ araç çağrısı sonrası kapanış (iş başına bir kez):**
  - `## Ön Özet` — yalnız gerekirse.
  - `## Özet` — ne yapıldı ve sonuç ne oldu.
  - `### Önbilgilendirme` — yeni ne var + tavsiye; yoksa atla.
  - `## Senden istediklerim` — numaralı, her birinde nasıl yapılacağı, gönderilecek metin kendi kod bloğunda; yoksa tek satır `Yok`.
- **Kanıt birebir:** Danışma kayıtları, ölçümler ve raporlar dosyaya yazılır ve yanıtta tıklanabilir link verilir.
- **Kod ve eylem:** İstenmedikçe koda yorum satırı koyma. Geri alınabilir işi yap, sonra bildir. Renkler ve ölçüler `teknesyum-ui` jetonlarından veya gerçek ölçümden gelir.
- **Araç sınırları:** `git`, `gh`, `push`, `tag`, `release`, `issue`, `PR` gibi araçlarının yapabildiği işleri kendin yap; parola, 2FA, ödeme ve tarayıcı girişi kullanıcıya kalır. Force push, geçmiş yeniden yazma, yeni repo, repo/sürüm silme ve `main`'e zorla itme öncesi tek cümleyle sor.
- **Windows PowerShell 5.1:** Çalıştırılabilir komutlarda `;` veya `if ($?) { }` kullan (`&&`, `||`, üçlü operatör kullanma).
- **Ölü dosya yok:** İşi biten, referanssız dosyalar `trash/` altına taşınır.
- **Kök düzeni (yalnız yeni projede):** Ekosistemin kökte aradığı dosyalar (manifest, kilit dosyaları, `.editorconfig`, `.gitattributes`, `.npmrc`, `tsconfig.json`, `rustfmt.toml`, CI, README, LICENSE, AGENTS/CLAUDE) kökte kalır; `etc/` yalnız ikon ve uygulamanın kendi yardımcı yapılandırması içindir. Mevcut projede taşıma yapılmaz.
- **Maliyet altın kuralı:** Tam okuma yerine grep, geniş aramada alt ajan, modelden önce deterministik araç. Her turda bağlam maliyeti getiren özellik (kanca, her zaman yüklü skill/kural) eklemeden önce tek satırda kabaca payını söyle ve onay al.
