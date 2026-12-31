<!-- lang -->

[<img src="assets/badge-lang.tr.svg" alt="Türkçe seçili, switch to English" width="124" height="44">](README.md)

<img src="assets/icon.svg" alt="Teknesyum Core" width="96" height="96">

# Teknesyum Core

Sayar, Gösterir, Bir Kez Konuşur

---

## Nedir

Teknesyum Core, uzun kodlama oturumlarını yolda tutan bir Claude Code eklentisidir. Bir
oturumun ne kadar iş yaptığını izler ve bunu pencerenin en alt satırında gösterir. Yalnız
sizi ilgilendiren bir şey olunca konuşur: plansız büyük bir değişiklik, tehlikeli bir
komut, unutulan bir iş ya da değişip hiç çalıştırılmamış kod. Oturumun yeri dolduğunda ya da
oturum bittiğinde işin nerede kaldığını kısa bir nota yazar; sonraki oturum tek kelimeyle
kaldığı yerden sürer: "devam". Hiçbir şeyin ters gitmediği turda Claude'un okuduğuna hiçbir
şey eklemez, yani ek bir maliyeti yoktur.

---

## Claude Code Bunu Zaten Yapmıyor Mu?

Kısmen evet. Claude Code işi yardımcı ajanlara verebilir, düzenlemeden önce plan
çıkarabilir, deponun ayrı bir kopyasında çalışabilir, bir durum satırı gösterebilir ve
belirli anlarda sizin küçük betiklerinizi çalıştırabilir (bu betiklere kanca denir). Core
bunların hiçbirine dokunmaz, hiçbirini sarmalamaz.

Core'un üstüne ekledikleri:

- **Sonraki oturum için not.** Kesilen oturumda iş kaybolmaz; yeni oturum baştan başlamak
  yerine notu okur.
- **Doğru anda tek hatırlatma.** İş büyüyüp plan yoksa bunu bir kez duyarsınız, her turda
  değil.
- **"Bitti"den önce denetim.** Mesajınızdaki işlerden biri atlandıysa ya da kod değişip hiç
  çalıştırılmadıysa yanıt bir kez geri tutulur.
- **İstendiğinde açılan kütüphane.** Açık kaynak projelerden uzman notları; yalnız siz
  isteyince okunur, yoksa hiç yüklenmez.

---

## Neler Yapar

Her özellik, sade dille. Her birinin teknik ayrıntısı
[Nasıl Çalışır](#nasıl-çalışır) bölümünde.

- **Sayım ve plan hatırlatması.** Oturumun değiştirdiği dosyaları sayar. İş büyüyüp plan
  dosyası yoksa Claude'a bir kez plan yazmasını ya da atla demesini söyler.
- **Durum satırı.** Pencerenin alt satırı değişen dosyaları, plan olup olmadığını, testlerin
  geçip geçmediğini, konuşmanın ne kadar dolduğunu ve bekleyen bir devir notu olup olmadığını
  gösterir.
- **Ekran bildirimleri.** Core bir iş yaptığında
  `Teknesyum Core > Yasak Liste Bir Komutu Durdurdu` gibi tek bir satır görürsünüz. Satır
  yalnız size çizilir; Claude onu hiç okumaz, bu yüzden maliyeti yoktur.
- **Uzun süren süreç takibi.** Oturumun başlattığı ve yarım saat sonra hâlâ çalışan
  programlar durum satırında sayılır. Hiçbiri durdurulmaz.
- **Sonsuz bekleme koruması.** Süre sınırı olmadan döngüde bekleyen bir komut reddedilir,
  Claude'a nasıl sınır koyacağı söylenir. Yoksa böyle bir döngü sonsuza kadar asılı kalabilir.
- **Devir notu.** Konuşma dolduğunda ya da oturum bittiğinde Core işin nerede kaldığını
  yazar. Sonraki oturum onu okur ve sürdürür.
- **Zil.** Claude sizi beklerken, örneğin bir izin sorusunda, bir ses. Geri kalan her şeyde
  sessizlik.
- **Kütüphane.** Mesajı `??` ya da `++` ile başlatın ya da bitirin; Core açık kaynak
  projelerden uzman notları kataloğunda arar ve en iyi birkaçını Claude'a verir. Hiçbir şey
  kurulmaz.
- **Özel raf.** `pp` herkese açık kütüphane yerine kendi notlarınızı açar, yalnız kendi
  makinenizde.
- **Ajans.** `aa` tasarımcı ya da denetçi gibi bir uzman rolü seçer ve sorunuzu o rolü
  üstlenen bir yardımcı ajana verir.
- **İkinci görüş.** `ff` bir soruyu bir kez daha güçlü bir modele sorar ve cevabını dosyada
  saklar.
- **Bellek taraması.** `mc` geçmiş isteklerinizi gözden geçirir; neyin yapıldığını, neyin
  yapılmadığını ve neyin sizi beklediğini listeler.
- **Arayüz denetimi.** `uc` bir kullanıcı arayüzünü denetleme adımlarını getirir: kontrast,
  yerleşim, tasarım kuralları.
- **Temiz göz.** `cc` Claude'un reddettiği isteği konuşmayı hiç görmemiş taze bir ajana verir;
  olguları önce Claude kendisi doğrular, sizin gerekçe yazmanız gerekmez.
  Bandı ret zincirini `/compact` komutunun kırdığını da hatırlatır; kanca onu sizin yerinize çalıştıramaz.
- **Şimdi ve yardım.** `ss` Claude hâlâ çalışırken bir şeyi hemen istediğinizi söyler. `hh`
  bütün işaretleri örnekle listeler.
- **Devir.** `dv` boştaki bir oturumu devralmaya hazırlar: adı `--- Devir Almaya Hazır` olur,
  `DEVIR-HAZIR.md` yazılır. Devreden oturum `DEVIR.md` notunu oraya koyup haber verir; devralan
  notu okur ve adını işin adına çevirir, yani hâlâ o adı taşıyan oturum boştadır.
- **Her iş, bu turda.** Birkaç işli bir mesaj kontrol listesine yazılır. Biri gerekçesiz
  atlanırsa yanıt bir kez geri tutulur.
- **Claude çalışırken gönderilen mesajlar.** Tur sürerken gönderdiğiniz mesaj kaybolmaz,
  sıraya alınır; elindeki iş bitince sorulur. `Sıraya Alındı` bandı yalnız iki ya da daha fazla
  mesaj beklerken çıkar.
- **Claude çalışırken sorulan sorular.** Tur sürerken sorduğunuz kod sorusu yalnız dosya
  okuyan küçük, ucuz bir okuyucuya gider. Cevap yaklaşık bir dakikada, denetlenmedi etiketiyle
  gelir; Claude işini bırakmaz. Claude'un o an yaptığı işe dair soru işin bitmesini bekler.
- **Ertelenen her şey için tek liste.** Ertelenen her şey gerekçesiyle tek bir listeye
  gider. Her satır yapılana ya da açıklanana kadar yeniden gösterilir.
- **"Bitti"den önce kanıt.** Kod değiştirip hiçbir şey çalıştırmayan oturum bir kez tutulur;
  çalıştırıp çıktıyı göstermesi istenir.
- **Yanıt dili.** Türkçe yanıt istediyseniz uzun bir İngilizce yanıt bir kez tutulur ve
  Türkçe yeniden istenir.
- **Kapanış özeti.** Uzun bir tur kısa bir özet, sizin için yeni olanlar ve Claude'un sizden
  istedikleriyle bitmek zorundadır.
- **Size silme komutu verilmez.** Claude sizden bir silme komutu çalıştırmanızı isteyemez;
  dosyaları kendisi bir `trash/` klasörüne taşır.
- **Arayüz işinden sonra ekran görüntüsü.** Bir ekran dosyası düzenlendiyse Claude'dan
  bitti demeden önce bir ekran görüntüsü ve dışarıdan bir bakış istenir.
- **Kullanılan kitaplar.** Yanıtın altında gerçekten okunan notları ve skill'leri görürsünüz.
  Claude başkalarını sayarsa size söylenir.
- **Yasak liste.** Proje dışında silmek ya da zorla göndermek (force push) gibi yıkıcı
  komutlar, yerine ne yapılacağını söyleyen tek satırla reddedilir.
- **Model koruması.** Siz istemedikçe yardımcı ajanlarda en ucuz model kullanılmaz; iş
  oturumun kendi modelinden üstün bir modele gidince size söylenir.
- **Kurallar gerekçe ister.** Bir kural dosyasına kaynaksız yeni bir yasak yazılınca
  Claude'dan onun yerine riski ve tasarım karşılığını yazması istenir.
- **Hata raporları.** "core'a raporla", "ui'a raporla" ya da "base'e raporla" deyin, Claude o deponun
  `logs/openlogs/` klasörüne yerel bir kayıt açar; GitHub issue açmaz. Açık kayıtlar orada bir sonraki isteğin başında adıyla anılır.
- **Temizlik.** `trash/` ve `tmp/` klasörlerindeki eski dosyalar belli bir süre sonra
  silinir; eski Core sürümleri eklenti önbelleğinden temizlenir.
- **Taze kütüphane.** Kütüphane günde bir kez arka planda güncellenir.
- **Elle çalıştırılan araçlar.** Hangi dosyanın hangisini import ettiğini gösteren harita,
  raporlar için sayı denetçisi, lisans ve imza yazıcı, kurulum betiği, sağlık kontrolü,
  proje taraması ve sürüm betiği.
- **Claude Code dışındaki araçlar.** Aynı denetimler Cursor'un kendi ajanında, Gemini
  CLI'de, Antigravity'de ve Codex'te çalışır. Claude, Antigravity ve Codex aynı proje
  dosyalarını paylaşır; her biri ötekinin ne yaptığını görür.
- **Tasarım ve denetim notları.** Kütüphanede arayüz tasarlamak ve arayüz denetlemek için
  raflar var.

---

## Yapmadıkları

- Claude Code'un kendi yardımcılarının, plan modunun ya da worktree'lerinin yerine geçmez;
  onları model yine kendisi seçer.
- Kütüphaneyi, ajans rollerini ya da herhangi bir skill'i kurmaz; hepsi istenince okunan
  dosyalardır.
- Uzun süren programları durdurmaz; yalnız gösterir.
- Bir görevi ucuzlatmaz. Görevde düz Claude Code ne tutuyorsa onu tutar.
- Durum satırı Cursor ya da VS Code içindeki Claude Code eklentisinde görünmez.

---

## Önce Sayılar

Aynı görevleri düz Claude Code ile ve Core ile koştuk; neye mal olduklarını ve işin bitip
bitmediğini karşılaştırdık.

Aşağıdaki her iddia düz Claude Code'a karşı aynı koltukta (sonnet, düşük efor), temiz
config ile 2026-09-05 ve 2026-09-06'da ölçüldü. Yöntem, tablolar ve ham satırlar
[bench/rapor.md](bench/rapor.md) içinde; bench'in tamamı yaklaşık 40 $ tuttu.

| Ne ölçüldü | Düz Claude Code | Core 0.16 |
|---|---|---|
| Sıradan tur, kancaların bağlama yazdığı bayt (200 tur) | 0 | 0 |
| Sıradan tur, tur başına ek token, p50 / p95 | - | +207 / +427, tamamı cache okuması, 0,0001 $ |
| Görev 02-05, medyan maliyet, beşer koşu | 0,11-0,39 $ | %3 içinde ya da daha ucuz, hepsi geçti |
| Görev 06, dört dosya ve ~185 satır, üç koşu | 0,34 $, 3/3 geçti | 0,37 $, 3/3 geçti, kanca 3/3 sustu |
| Kancanın konuştuğu tek satır, konuştuğunda | - | ~450 token, 0,0007 $, ek araç çağrısı yok |
| Devam: altı turda kesilen oturum, sonraki oturum yalnız "devam et" | 0/3 bitirdi | 3/3 bitirdi; ikinci oturum 0,33 $'a 0,11 $ |
| Sökülen 0.15 makinesi olduğu gibi geri takıldı | - | 4-8 kat maliyet, 7-15 ajan çağrısı, aynı kabul |
| Sökülen her 0.15 parçası tek başına geri takıldı | - | taban aralığının içinde ya da üstünde, kabulün görebildiği hiçbir şey yok |

Tablo Core 0.16.0 üzerinde ölçüldü; kanca yüzeyi v0.16.1'de ve v0.24.0'a kadar yeniden değişti (`count.js`, `handoff.js`, `mod.js`, `loop.js`), tablo yeniden ölçülmedi. v0.39.0'dan beri Bash, Agent ve Stop olaylarının her biri tek node süreci çalıştırır.

Tek nefeste: hiçbir şeyin olmadığı turda Core'un bedeli sıfır. Görevde Core, düz Claude
Code ne tutuyorsa onu tutuyor. Satın aldığı tek şey kesilip yeniden alınabilen oturum;
para oraya gidiyor, çünkü ikinci oturum "iyi görünüyor" demek yerine işi yapıyor.

Son iki satır tasarımın kanıtı. Önceki sürüm çok ajanlı işi sözleşmelerin, rollerin ve
katmanların arkasına alıyordu. Olduğu gibi geri takılınca aynı görevleri dört-sekiz kat
fiyata geçti. Karar kuralı koşudan önce yazılıp parça parça geri takılınca hiçbir parça
kabul sütununu oynatmadı, hiçbiri geri girmedi. Satırlar raporun 8. bölümünde; varyantlar
`bench/varyant/` altında, tek komutla yeniden koşar.

---

## Kurulum

**Windows'ta önerilen: Teknesyum Base.**

1. [`Teknesyum-Base.exe`](https://github.com/Teknesyum/Teknesyum-Base/releases/latest/download/Teknesyum-Base.exe) dosyasını ([`.sha256`](https://github.com/Teknesyum/Teknesyum-Base/releases/latest/download/Teknesyum-Base.exe.sha256)) indirip çalıştırın. Yönetici hakkı gerekmez.
2. Listeden **Teknesyum Core** uygulamasını bulup kurun. Base sonradan güncellemeyi ve kaldırmayı da yapar.

Base henüz imzalı değil; Windows SmartScreen ilk açılışta uyarabilir: *Ek bilgi*'yi, sonra *Yine de çalıştır*'ı seçin. Ayrıntı: [Teknesyum Base](https://github.com/Teknesyum/Teknesyum-Base).

**Diğer platformlar ya da elle:**

### Windows - tek satır

```powershell
irm https://raw.githubusercontent.com/Teknesyum/Teknesyum-Core/v0.98.1/install.ps1 | iex
```

### macOS / Linux - tek satır

```bash
curl -fsSL https://raw.githubusercontent.com/Teknesyum/Teknesyum-Core/v0.98.1/install.sh | bash
```

**Sonra Claude Code'u yeniden başlatın.** Kancalar oturum ortasında yüklenir; masaüstü
istemci ürettiklerini yeniden başlamadan çizmez.

İki tek satır da bir etikete bakar, asla `main`'e değil. v0.24.0'dan itibaren her sürüm dört
asset taşır: `install.ps1`, `install.sh`, `install.ps1.sha256` ve `install.sh.sha256`; her
`.sha256` dosyası `<hex>  <dosya>` satırını tutar, `sha256sum -c` biçimi.

**Gereken:** Claude Code, git, Node.js.

Kurucular kendi terminalinizde setup'ı çalıştırarak biter. Atladıysanız kendiniz çalıştırın:

```bash
node ~/.claude/plugins/cache/teknesyum/teknesyum-core/*/scripts/setup.js
```

Setup `~/.claude/teknesyum/config.json` yazar ve statusline'ı bağlar. Sonraki oturum
başında geçerli olur.

### Cursor, Gemini, Codex Ve Diğer Hostlar

| Nerede | Ne çalışır |
|---|---|
| Herhangi bir editörün terminalinde `claude`, Cursor dahil | Hepsi. Düz Claude Code. |
| Cursor ya da VS Code içinde Claude Code eklentisi | Eklentiler ve kancalar CLI ile ortak; statusline orada görünmez. |
| Cursor'un kendi ajanı | Yasak liste, döngü sınırı, sayım, iş ve kanıt kapıları (tur başına bir takip mesajı), devir. Banner reddedilen komutta görünür. İşaretler ve iş geri verme, Cursor'un istem kancasında olmayan bir bağlam kanalı ister. |
| Gemini CLI | Statusline dışında hepsi: `systemMessage` ile banner, işaretler, yasak liste, kapılar, devir. 0.58.0 üstünde canlı koşuldu. |
| Antigravity | Yasak liste, sayım, iş ve kanıt kapıları, oturum açılış satırı, açık işlerin bir sonraki istemde geri gelmesi; kural bloğuyla birlikte yerli eklenti olarak kurulur. IDE'de henüz canlı koşulmadı. |
| OpenAI Codex | Yasak liste, sayım, iş ve kanıt kapıları, işaretler, devir, ortak veri yolu; `teknesyum-core-codex` eklentisi olarak kurulur. Kancaları ancak Ayarlar → Hooks altında güven onayı verince başlar. Dosya takibi `apply_patch`'i kapsar, kabuk komutunun yazdığı dosyayı kapsamaz. |

Cursor ve Gemini için yalnız Node.js ve Core'un bir kopyası gerekir; Claude Code şart değil.
Klondan bağlayın, çünkü eklenti önbelleğinin yolu her güncellemede değişir:

```bash
git clone --depth 1 --branch v0.98.1 https://github.com/Teknesyum/Teknesyum-Core "$HOME/Teknesyum-Core"
```

```bash
node "$HOME/Teknesyum-Core/core/scripts/setup.js" --host cursor
```

İki satır da bash'te ve PowerShell'de olduğu gibi koşar. Gemini CLI için `--host gemini`, Antigravity için `--host antigravity` (kural bloğu dahil `~/.gemini/config/plugins/teknesyum-core-ag/` yazar, yapıştırılacak bir şey kalmaz),
Codex için `--host codex` (`~/.codex/teknesyum-marketplace/` yazar; ardından bir kez o klasörle `codex plugin marketplace add`, sonra `codex plugin add teknesyum-core-codex@teknesyum-local` koşun),
girdileri geri çıkarmak için `--remove` ekleyin. Sonra hostu yeniden başlatın. Ardından
[adapters/AGENTS.md](adapters/AGENTS.md)'deki bloğu projenin `AGENTS.md` (Cursor) ya da
`GEMINI.md` (Gemini) dosyasına yapıştırın; model kapının istediği iş listesini böyle bilir.
Token tutan tek parça o blok, tur başına yaklaşık 150.

Cursor kullanıcısının ajanına verilecek hazır istem
[docs/kurulum/cursor-prompt.md](docs/kurulum/cursor-prompt.md) içinde.

---

## Nasıl Çalışır

Buradan sonra dil teknik: kanca olayları, bağlama giden baytlar, dosya yolları ve
anahtarlar.

### Kancalar

Aşağıdaki kanıt kapısı on üç kanca kaydından biri. Dokuz olay, on bir dosya, hepsi
`core/hooks/` altında:

```mermaid
flowchart LR
  E["Write / Edit"] --> C{"Kod dosyası mı?"}
  C -->|"yalnız yazı"| Q["Sessiz kalır"]
  C -->|"evet"| T{"Bu ağaçta test koştu mu?"}
  T -->|"evet"| Q
  T -->|"hayır"| A["Eşikte bir kez sorar"]
  A --> K{"git commit?"}
  K -->|"evet"| R["İşi mühürler,<br/>sayaç sıfırlanır"]
```

| Olay | Kanca | Söyler |
|---|---|---|
| `SessionStart` | `count.js` | varsa `Devam: .claude/handoff.md`; varsa `docs/plan.md`nin ilk açık `- [ ]` adımı; her kaynakta, compact dahil, `.claude/acik.md`'nin açık satırları; sıkıştırmadan sonra, sahibin `CLAUDE.md`'si Türkçe istiyorsa `Yanıt dili: Türkçe.`; oturum başına bir kez, `tools.graphify` ayarlıysa ve depoda 400 ya da daha fazla üretim dosyası varsa, çok adımlı yapı sorusunda graphify kullanılabileceğini söyleyen tek satır (~400 B); yoksa hiçbir şey. Günde bir kez `kutuphane.js fetch all --stale 7`yi arka planda ayrık başlatır, hiçbir raf bir haftadan eski kalmaz, ve `cop.js`'in eski state dosyası ve eski eklenti sürümü süpürmesini koşar; model hiçbirini görmez. Sıkıştırma dışında başka makinenin `teknesyum-private/<proje>/durum/` altına bıraktığını geri getirir (pull yalnız açılışta); iki makinede de değişen dosya yerelde kalır, öbür kopya yanına `.onceki` olarak düşer |
| `UserPromptSubmit` | `mod.js` | kendi adı olmayan oturumun ilk isteminde `sessionTitle` alanıyla bu makinede projenin T0 yeri boşsa oturuma `--- <Proje> T0` adı verilir (bir hafta sessiz kalan T0 yeri bırakır), değilse `--- <Konu>` (proje adı yalnız T0'da; README başlığı, yoksa depo klasörü, scratch sohbette `Sohbet`, istemin en çok dört içerik kelimesi); bağlam yok, token yok; yalnız selam olan istemde ad `--- Sohbet` olur, konuyu ilk gerçek istek verir; elle ya da `/rename` ile verilen ad kalır; `--- <Konu>` adı, art arda iki dolu istem (40+ karakter, iki içerik kelimesi) onunla hiç kelime paylaşmazsa işi izler ve ilkinin konusunu alır; `"titles": false` kapatır; önce, Core ya da teknesyum-ui deposunda, `logs/openlogs/` altındaki açık logları adlarıyla sayan ve istekten önce okunup çözülüp arşivlenmesini söyleyen tek satır (defterin zaten andığı loglar atlanır; açık log yoksa satır yok), deponun açık GitHub issue'ları da aynı biçimde; issue listesi, ayrık bir `gh issue list` sürecinin en fazla 30 dakikada bir tazelediği önbellekten okunur (altı saatten eski liste gösterilmez, gh issue close/create önbelleği siler); `??` / `++`de kütüphane bulguları, `pp`de özel kitaplar, `aa`da ajans koltukları, `ff`de fable danışma yordamı, `mc`de bellek tarama yordamı, `uc`de UI denetim yordamı (raftaki `ui-denetim.md`, teknesyum-ui tarayıcısı ve canlı kontrast parçası), `ss`de boştayken hiçbir şey, bir tur sürerken sahibin bunu şimdi istediğini söyleyen tek satır, `dv`de oturum adı `--- Devir Almaya Hazır` olur ve `DEVIR-HAZIR.md` (oturum kimliği, klasör, notta beklenen başlıklar) yazılır, yanına `DEVIR.md` düşünce tek satır notu okumayı, oturumu işin adına çevirmeyi ve hazır dosyasını `trash/` içine taşımayı söyler, `hh`de işaretlerin listesi (liste bağlama değil ekran kanalına gider) — işaret cümlenin başında da sonunda da okunur, `mc` başta yalnız tek başına ya da `2 hafta` gibi kapsamla sayılır; `.claude/jobs.md`'nin (iş listesi, `- [ ] iş — gerekçe`) ve eski `.claude/sonra.md`'nin açık satırları `.claude/acik.md` defterine geçer, dosya `trash/`'e taşınır, defterin `[x]` satırları `trash/`'e budanır, açık satırları bağlama eklenir; Core'a rapor isteyen istem (`core'a raporla`, `teknesyum'a bildir`, `report this to core`) `log.js write` tarifini alır, UI eklentisini anan istem (`ui'a raporla`, `teknesyum-ui'ye bildir`, `report this to ui`) tarifi `--to ui` ile alır ve kayıt hangi projeden olursa olsun teknesyum-ui deposuna düşer; çok maddeli istem durum işareti bırakır, `.claude/jobs.md` yoksa yanıt başlamadan tek satırla listeyi ister; `Senden istediklerim` ile kapanıp cevap almamış bir yanıttan sonra gelen arka plan bildiriminde (biten görev, CI haberi) tek satır o başlığı, maddelerini ve `Önbilgilendirme`yi tekrarlamamasını söyler; bir tur sürerken (son yanıt son yarım saatte bir araç çağrısında durmuş) gelen işaretsiz istem deftere `Sıra: …` olarak yazılır, sıfır tokenli `Sıraya Alındı` bantı ve önce elindeki işi bitirmesini söyleyen tek satır alır, sonraki `Stop` onu bir kez sorar; istem soruysa (soru işareti, `mı`, `hangi`, `nerede` gibi) `Devredildi: …` satırı, `Okuyucuya Verildi` bantı ve soruyu arka planda Haiku üzerinde çalışan, yalnız okuyan `teknesyum-core:okuyucu` ajanına verip cevabı `okuyucu (Haiku), denetlenmedi` etiketiyle aktarmasını söyleyen tek satır alır; okuyucu depoyu okumakla cevaplanamayanı (karar, görüş, değişiklik, eldeki iş) `ana ajana` diyerek geri verir, ana ajan iş bitince kendisi cevaplar (danışma 035, bench §18; kapalı: `araya: false`); son araç çıktısı ya da mesajında sağlayıcının eklediği telif / çoğaltma / "automated reminder" metni (İngilizce kalıp, Teknesyum `<system-reminder>`'ı değil) varsa bir satır bunu sahibin işini değiştirmeyen sağlayıcı paraziti diye işaretler, ekran kanalında `Parazit Süzüldü` bandı gösterilir (silinemez, yalnız işaretlenir; satır modele eski reddini savunmamasını da söyler); son yanıt ret gibi okunuyorsa (Türkçe ya da İngilizce kalıp, `RET`) bir satır modelden isteği baştan değerlendirmesini ve belirleyici olguları sahibinden gerekçe istemeden kendisinin doğrulamasını ister, `Ret Görüldü` bandıyla; şarkının sözlerini isteyen istem (müzik bağlantısı ile `söz` / `dize` / `lyrics`, ya da `şarkı sözü`) önce sözün kaynağının aranmasını söyleyen tek satır alır, çünkü bestelenmiş kamu malı şiir şarkı sözü değildir (`Şarkı Sözü` bandı), son sekiz yanıtta ikinci retten itibaren önceki retlerin yenisini beslediğini ve zinciri `cc`, `/compact` ya da yeni oturumun kırdığını ekler (`Ret Zinciri` bandı); `cc` temiz göz yordamını tura koyar (taze alt ajana yalın istek ve modelin doğruladığı olgular gider, geçmiş gitmez; yordam sonucu tahmin edip atlamayı yasaklar, her zaman çalıştırılır), `RET` son sekiz yanıtın hiçbirini yakalamadıysa yalın `cc` kaçan sözü Core deposunda `logs/openlogs/BUG-ret-kalibi-kacirdi.md` dosyasına yazar, böylece kalıbın kaçırdıkları açık log olarak görünür; yeni bir projenin ilk isteminde (döküm klasöründe önceki oturum yoksa) bir kez, modelden alanın önceden araştırılmış olup olmadığını düşünmesini, kısa bir araştırmayı şiddetle önermesini ve sahip reddederse bunun neyi riske attığını tek tümceyle söylemesini isteyen tek satır; aynı satır sahibin varsayılan yığınını anar (önce Rust, başka dil tek satır gerekçeyle; arayüz varsa teknesyum-ui `scaffold.js hareket` yay yardımcısı) ve özel `tercihler/dustur.md` kitabını gösterir (`Yeni Proje` bandı, `arastirma: false` kapatır); yoksa hiçbir şey; oturumun arka plan işleri sürerken her birini yaşı ve son çıktı satırıyla anan tek satır, ajan sahibin neyi beklediğini söyleyebilsin diye |
| `PostToolUse` | `count.js` | eşikte tek satır, bir kez; `RULES*`, `CLAUDE*`, `AGENTS*`, `SPEC*` ya da `docs/*karar*` / `*decision*` kâğıdına yapılan düzenleme kaynaksız (URL, lisans, yasa, tarih) bir yasak (`yasak`, `asla`, `never`, `forbidden`) eklerse, satırları anarak yasağın yerine riski ve tasarım karşılığını isteyen tek satır; yoksa hiçbir şey. Arka plana gönderilen kabuk çağrısını `bekle.js` kaydeder: `Arka Planda · <iş>` bant satırı, uzun betiğin kendisinin çağırdığı `scripts/progress.js set <etiket> n m` komutunu anan tek bağlam satırı (model beklerken de çubuk ilerler) (iş sürerken liste deftere taşınmaz; defter satırı sayısı ne olursa olsun tek kalır), ve ayrık bir izleyici bitiş bildirimi dökümüne düşene dek her 10 dakikada (`~/.claude/teknesyum/config.json` içinde `bekleAra`, dakika) işi, yaşını, son çıktı satırını ve çubuğu masaüstü bildirimiyle gösterir; token yok |
| `PostToolUseFailure` | `count.js` | hiçbir şey; kalan test komutunu kaydeder |
| `PreToolUse` | `yasak.js` | tehlikeli komutu tek satır gerekçeyle reddeder. Proje içinde silmek serbest; dışına çıkmak değil — hedefi çalışma klasörünün dışına düşen ya da kökün kendisi olan silme, disk yazma, geçmiş silme, commit'lenmemiş işi atan bütün ağaçlık `checkout .` / `restore .` (tek yol ya da `--staged` geçer), depo/sürüm silme, indir-koş boruları, `chmod 777`, bütün süreçleri durdurma (makineyi kapatmak ya da yeniden başlatmak serbest) reddedilir. Bütün ağacı atma, geçmiş silme ya da depo, sürüm, uzak dal silme, sahibin son mesajı onay veriyorsa (`evet`, `onay…`, `sil…`, `kaldır…`, `yes`) geçer; model komutu sahibe vermez, kendisi koşar. Disk yazma, kök silme ve durdurma hiç geçmez; ardından aynı süreçte döngü kapısı: bekleme döngüsünün üst sınırı yoksa ya da ön planda üç dakikadan uzun süre sınırıyla `sleep` ediyorsa tek satır; yoksa hiçbir şey Depo açmak (`gh repo create`, `gh repo fork`, `user/repos` ya da `orgs/<ad>/repos` adresine POST) yalnız kullanıcı istemediyse durur: son istemdeki evet ya da son üç istemden birindeki depo açma isteği (`depoyu aç`, `create a private repo`, `github'a at`) komutu geçirir. `teknesyum.json` dosyası `asset` ya da `run` taşıyan depoda `gh release create` ve `gh release upload` önce `base.js check` koşar; tutmazsa eksikleri sayıp durur |
| `PreToolUse` | `ust.js` | `start_session` ya da `set_session_title` öncesinde `core/oturum-adlari.md` içindeki oturum adı kuralı (T0 yönetici, proje adı yalnız T0'da, öteki üst oturumlar `--- <İş>`, öneksiz alt oturum) bağlama girer, yalnız o çağrılarda ödenir; sahibin son mesajında haiku geçmiyorsa haiku alt ajanını reddeder, sonnet'i gösterir; 15 dakika içinde 16. ajanda (platform bir oturumda aynı anda en çok 20 ajan koşturur) `Ajan Yoğunluğu` bandı ve modele kalanı yan oturumlara taşımayı önermesini söyleyen tek satır, pencere başına bir kez; okuyucu ajanı (`okuyucu`) gerçekten çağrıldığında soruyla birlikte `Haiku Okuyor` bandı; tur, işi oturumun kendi modelinin üstündeki bir modele verdiğinde tek satır — çağrılan model ve işin ne olduğu. Oturumun kendi modeli dökümün sonundan okunur; aynı ya da alt model, model adı geçmeyen çağrı ve istem anında zaten duyurulmuş danışma susar. Aynı süreçte kurulmamış, harcanmış ya da yol satırından uzun fable danışmasını reddeder; geçen her Agent çağrısı `.claude/acik.md` içinde `- [ ] ajan: <açıklama>` satırı açar; modele hiçbir şey gitmez |
| `PreToolUse` | `dur.js` | eksik ya da oturum klasörleri (çalışma klasörü: panel, `additionalDirectories` altında yazılı olsa da kardeş klasörü açmıyor) dışındaki dosya için `SendUserFile` çağrısını reddeder, çünkü dosya paneli onu açamaz. `"links": false` kapatır. |
| `PreToolUse` | `belge.js` | yalnız çalışma klasöründeki bir `.pdf`, `.docx`, `.pptx` ya da `.xlsx` için `Read` çağrısında çalışır: markitdown bulunursa (`~/.claude/teknesyum/config.json` içinde `tools.markitdown`, yoksa PATH) dosyayı bir kez `tmp/belge/` altına markdown'a çevirir ve okumayı o kopyaya yönlendirir. `pages` verilen okuma özgün dosyada kalır. Bağlama hiçbir şey yazmaz |
| `PreToolUse` | `bus.js` | `Write`, `Edit` ya da `MultiEdit` öncesinde, başka bir ajan (Antigravity, Codex, başka bir Claude oturumu) bu oturumun son bakışından beri aynı dosyaya yazdıysa tek satır; yazmadıysa hiçbir şey. Ayrıntı: [Üç Ajan, Tek Proje](#üç-ajan-tek-proje) |
| `Stop` | `dur.js` | eksik ya da oturum klasörleri dışındaki bir dosyaya bağlantı veren yanıt listeyle geri çevrilir (bağlantı oturumun başladığı klasörden de denenir, kabuk klasör değiştirdiyse sahte ret çıkmaz); oturumda var olan bir dosyayı, klasörü ya da defteri bağlantısız anan yanıt ve maddeleri arasında `---` çizgisi olmayan iki ya da daha çok maddelik istek listesi de öyle; `## Özet`'i verilmiş işe gelen arka plan bildirimi ikinci kapanış istemez; kendi ilerleme çubuğunu çizen ya da ilerleme yüzdesini elle yazan yanıt (`İlerleme: %55`; sıkıştırma özetinin diriltebildiği eski kural) `Eski Çubuk` bandıyla bir kez geri çevrilir, çünkü çubuğu Core `.claude/jobs.md`'den son yanıtın altına kendisi basar, sahip çubuk istese bile; telif gerekçesiyle reddeden ve yıl anmayan yanıt bir kez geri çevrilir (olgu kapısı): yazarı ve ölüm yılını bul, kamu malıysa tam ver, değilse reddi bu iki olguyla yaz (kapalı: `olgu: false`); Kapanış kapısı: beş ve üstü araç çağrılı turda yanıtta `## Özet` başlığı yoksa bir kez tutulur, `## Ön Özet` (yalnız ara mesajlardaki önemli olan), `## Özet`, tavsiyeli `### Önbilgilendirme`, `## Senden istediklerim` düzeninde yeniden yazılır; `"closing": false` kapatır. Silme kapısı: `Senden istediklerim` bölümü sahibe silme komutu (`Remove-Item`, `rm -r`, `rmdir`, `del /s`) veren yanıt bir kez tutulur; model hedefi kendisi bir `trash/`'e taşır ya da kalıcı gitmesi şartsa sormadan kendisi koşar. Arayüz kapısı: bu tur bir `.tsx` `.jsx` `.vue` `.svelte` `.css` `.scss` `.less` `.html` `.axaml` ya da `.xaml` dosyasını düzenlediyse ve son düzenlemeden sonra ekran görüntüsü alınmadıysa tur bir kez durdurulur; en küçük boyutta görüntü, işi yapmamış bir alt ajanın bakışı ve "çalışıyor" ile "kullanılabilir" iki ayrı iddia istenir; masaüstü projede (`src-tauri/`, Electron, XAML) tarayıcı görüntüsü sayılmaz. Kapatmak: `ui: false`. Ayrıca aynı süreçte, cevap `Kullanılan kitaplar:` / `Books used:` satırıyla bitiyorsa onu gerçekten okunan kitaplarla karşılaştırır, fark varsa `Kitaplar Uyuşmuyor · Beyan … · Okunan …` satırını kuyruğa koyar; count'un Stop işi: diff'i tazeler, `agency.js show` sonrası koltuğu bir kez sohbet satırı olarak basar. Sonra dosya düzenleyip hiçbir şey koşmayan oturum bir kez durdurulur; kanıt modelin yazdığı kod dosyalarının özetine bağlıdır (düzyazı ve defter sayılmaz), Write ya da Edit olmayan tur hiç sorulmaz, blok tekrarlanmaz. Kapatmak: `evidence: false`. Sahibin yanıt dili Türkçeyken İngilizce okunan 25 sözcük ve üstü yanıt bir kez tutulur. Kapatmak: `langCheck: false`. `Kullanılan kitaplar: yok` kitapsız beyan sayılır. İş kapısı aynı bloğu paylaşır: `.claude/jobs.md`'de gerekçesiz açık satır, liste yazılmamış ya da eksik yazılmış çok maddeli istem (tur sürerken kuyruğa giren her mesaj en az bir iş ekler), ya da `.claude/acik.md`'de açık satır varken 40 karakteri geçmeyen yanıt turu bir kez tutar. Kapatmak: `jobs: false` |
| `SessionEnd` | `handoff.js` | hiçbir şey; devri yazar, sonra `.claude/acik.md`, `.claude/handoff.md` ve `logs/openlogs/` klasörünü `teknesyum-private/<proje>/durum/` altına kopyalar, o klasörü ayrık bir arka plan sürecinde commit edip iter |
| `Notification` | `notify.js` | hiçbir şey; çalar |
| `MessageDisplay` | `bant.js` | hiçbir şey; kuyruktaki `Teknesyum Core > …` satırlarını yalnız ekrana çizer, `## Ön Özet` ve `## Özet` başlıklarını `Özet Bastırılıyor · Ara Özet` ve `Asıl Özet` banner'ı olarak yeniden çizer. Mesajın son parçasında turu konuşma kaydından okur ve cevabın altına `Kullanılan Kitaplar · …` ekler: çağrılan skill'ler, özel raftan, kütüphaneden ya da bir skill klasöründen okunan dosyalar, `kutuphane.js show` adları; kitapsız tur hiçbir şey çizmez, aynı liste iki kez çizilmez |

Bağlama yalnız `count.js` ve `mod.js` yazabilir; test takımı başkasının yazmadığını denetler. Ölçüm: sıradan tur 0 bayt, `??` ~1,7 KB, `pp` ~3,7 KB, `aa` 1 KB altı.

Onuncu dosya `host.js` Claude Code'a hiç bağlanmaz. Cursor ve Gemini onu `host.js <host> <olay>`
diye çağırır; yalnız `count.js` ve `mod.js`'in söylediğini aktarır, takım bunu da denetler.

Bir tur, baştan sona:

```mermaid
sequenceDiagram
  participant Sen
  participant CC as Claude Code
  participant H as Core kancaları
  Sen->>CC: prompt
  CC->>H: UserPromptSubmit
  H-->>CC: işaret yoksa hiçbir şey
  CC->>Sen: model çalışır
  CC->>H: PostToolUse, her düzenlemeden sonra
  H-->>H: dosyayı sayar, statusline'ı tazeler
  CC->>H: Stop
  H-->>CC: tek satır, yalnız eşikte
  CC->>H: SessionEnd
  H-->>H: devir dosyasını yazar
```

### Sayım

Her `Write`, `Edit` ve `NotebookEdit` sonrası kanca dokunulan dosyayı kaydeder ve git'e
kaç satır değiştiğini sorar. Eşiğin altında hiçbir şey yazmaz: bağlama sıfır bayt.

Eşik beş dosya, ya da izlenen dosyalarda yüz elli değişen satır, ya da yolu riskli görünen
tek bir dosya: `migrations/`, `auth`, `secur`, `config`, bir lock dosyası, `.github/`,
bir `Dockerfile`. Yeni dosyaların satırları gösterilir ama satır eşiğine girmez; üç yeni
dosya yazan iş plan isteyen iş değildir. Eşik aşıldığında ve `docs/plan.md` yoksa oturumda
bir kez tek satır gelir:

> 5 dosyaya dokunuldu ve plan yok. docs/plan.md yaz ya da atla de.

Konuşmanın tamamı bu. Model planı yazar ya da atla der; kanca bir daha sormaz.

### Gösterim

Statusline aynı durumu okur: dokunulan dosyalar eklenen ve silinen satırlarla, plan var mı,
oturumun koştuğu testler ve kaçının düştüğü, bağlam yüzdesi, `.claude/jobs.md` dosyasından çizilen ilerleme çubuğu (elli `▰▱` hücre, her biri %2; çift yüzde sabit bir karmayla kimi zaman bir eksik yazılır, böylece tek sayılar da görünür ve sayı asla geri gitmez; oturum yalnız kendi listesini çizer: kendi `jobs-<sid8>.md` dosyasını ya da sahibi olduğu `jobs.md`'yi; satır `(n/m)` alt adım taşıyabilir; kalan süre liste ilk görüldüğünden beri ölçülen hızdan, hiçbir şey bitmeden yazılmaz), bekleyen devir var mı, açık
hata günlükleri, varsa kanca hataları. Test bayatlığı state'teki son düzenleme zamanından okunur; git en çok on saniyede bir çalışır. Düz metin; burada renk ya da ölçü uydurulmaz.

Masaüstü uygulaması statusline çizmez; bu yüzden `.claude/jobs.md` her düzenlendiğinde aynı çubuk banda da düşer (`count.js`, PostToolUse), son işarette dolu; token yok. Oturumdaki ilk düzenleme ayrıca tek bağlam satırı ekler: ilerleme bu dosyadır, yanıta yüzde ya da çubuk yazılmaz. Her son yanıt da aynı çubukla biter (`bant.js`, MessageDisplay, raf bağlantısından sonra); sahip okuduğu yerde görür, token yok, kapatmak: `bar: false`. Bant, yanıt ve arka plan bildirimi çubuğu yalnız beş dakikayı aşan işte çizer (tahmini daha uzun dakika satırı ya da o kadar açık kalan liste); daha kısa işe yazıyla durum yeter. Dakikayla sayılan satır, `progress.js set <etiket> n m --dk` ile `(n/m dk)` ya da aynı m için `~m dk` diyen etiket, çubuğu tek başına sürer: çubuk o satırın n/m oranını gösterir, etiket altına aynen yazılır, kestirilmiş süre eklenmez; yoksa süre açık satırların son değiştiği andan kestirilir, üç saatten sonra hiç gösterilmez. Açık satır varken çubuk %99'da durur, dakika tahmini aşılınca bunu söyler; bütün satırlar işaretli ama arka plan işi sürüyorsa "arka plan sürüyor" diye %99'da kalır. `progress.js` satırı ilk `~` ya da `·` işaretine kadarki etiketle bulur; tahmini değişen etiket yerinde güncellenir. Her Stop bloğu tek satırla biter: yalnız listelenenleri düzelt, yanıtı yeniden yazma.

Oturumun kabuk üzerinden başlattığı ve otuz dakikadan uzun süredir çalışan süreçleri de
sayar: `⏳ 2 süreç 40 dk`. Sayımı ayrık bir süreç en çok dakikada bir tazeler, statusline
onu hiç beklemez; ilk takılı süreç göründüğünde zil bir kez çalar. Hiçbir şey durdurulmaz;
doksan dakikalık iş doksan dakika alabilir, satır yalnız hâlâ orada olduğunu söyler.

### Banner

Bir kanca iş yapınca kullanıcı sohbette tek satır görür: `Teknesyum Core > Kütüphane Döndü · 3
Kitap Uydu · En Çok Üçü Okunacak`, cevabın üstünde blok olarak. Kanca satırı diske kuyruğa
yazar, `bant.js` onu `MessageDisplay` ile çizer; bu olay yalnız ekranı değiştirir, saklanan
mesaj ve modelin bağlamı aynı kalır, satır token tutmaz. Oturum açılışı, işaretler, eşik,
kanıt kapısı, yasak liste, koltuk okuma ve iş listesi birer satır basar.

Gemini'de aynı satır `systemMessage` ile gelir; Gemini onu size gösterir, modele göndermez.
Cursor'da reddedilen kabuk komutunda görünür.

### Sınır

Her `Bash` ve `PowerShell` çağrısından önce kanca üst sınırı olmayan bekleme döngüsü arar:
`sleep` çevresinde `until` ya da `while`, `timeout` yok, sayaç yok, son tarih yok. Böyle bir
döngü beklediği şey gelmezse sonsuza kadar asılı kalır. Çağrı, nasıl sınırlanacağını söyleyen
tek satırla reddedilir; sınırı model işten seçer ve yeniden koşar. Ön planda `sleep` eden ve
süre sınırı üç dakikayı aşan sınırlı bekleme de reddedilir: sahibin mesajları onun arkasında
kuyrukta kalır, bir oturum beş kez on dakikalık yoklamayla bir soruyu 52 dakika cevapsız
bıraktı. Model sahibe tek satır yazar, sonra `run_in_background` ile yeniden koşar; iş bitince
uyandırılır. Hiçbir süreç öldürülmez, veri kaybolmaz. Komutun içinde arka plana atılan iş (sonda `&`, `nohup`, `setsid`, `disown`; PowerShell'de `Start-Job` ya da `-Wait`'siz `Start-Process`) tek satırla reddedilir: `run_in_background` ile yeniden koş. Harness böyle işi izlemez, bitişi hiçbir şeyi uyandırmaz; bir oturum biten render'ı dört saat görmedi. `&&`, `2>&1` ve PowerShell çağrı işleci geçer.
Gerisi tek bayt yazılmadan geçer.

### Yasak Liste

Her kabuk çağrısından önce yıkıcı komut, yerine ne yapılacağını söyleyen tek satırla
reddedilir: çalışma klasörünün dışına çıkan silme, disk yazma, force push ve hard reset, depo
ve sürüm silme, indir-koş boruları, `chmod 777`, bütün süreçleri durdurma (makineyi kapatmak ya da yeniden başlatmak serbest). Proje içinde silmek
serbest. Kuralların tamamı yukarıdaki `yasak.js` satırında.

### Devir

Bağlam yüzde altmışı geçince ya da oturum bitince `.claude/handoff.md` makine tarafından
yazılır. Tek satır kuralla açılır - önce task'ı, sonra değişen dosyaları oku, ilk bitmemiş
parçadan sür, diff'in gösterdiğini yeniden yapma - ve sonra şunları taşır: `task`, oturumun
ilk istemi, transkriptten; `changed_files`, `git diff --stat`'tan; `tests_run`, kancanın
gördüğü komutlar, çıkış kodları ve o anın ağaç karması; `steer`, ilkinden sonraki son üç
istem; varsa `plan`. İki bölüm modele bırakılır, `decisions`
ve `next_action`; eşikte tek satır onları ister:

> Bağlam %64. .claude/handoff.md içinde decisions ve next_action doldur.

Yeniden üretilen devir modelin yazdığını korur. Sonraki oturum başında tek satır söylenir,
`Devam: .claude/handoff.md`, başka hiçbir şey. İş bitince dosya `trash/`e gider.

### Zil

Claude sizi beklerken bir ses - izin sorusu, soru, diyalog - ve sizi gerektirmeyen her şey
için sessizlik. Tek ayarla kapanır.

### Her İş, Bu Turda

Model bir istemin işlerini `.claude/jobs.md` içine `- [ ] iş` diye yazar, her birini `- [x]`
diye işaretler; bir işi yalnız gerekçeyle açık bırakabilir: `- [ ] iş — senin kararını bekliyor`.

Aynı klasördeki iki oturum bu dosyayı paylaşmaz. İlk istem alan oturum, kapanana ya da altı
saat geçene kadar `jobs.md`'nin sahibidir; öteki oturuma `.claude/jobs-<oturum>.md` yazması
söylenir ve yalnız kendi listesinden sorulur.

`Stop`'ta `dur.js` gerekçesiz açık satır varsa ya da istem bir listeydi ve liste yazılmadıysa
ya da istemdeki maddeden az satır yazıldıysa turu bir kez tutar. Model çalışırken attığın mesaj
da sayılır: her biri en az bir iş daha demektir, tutma mesajı onları geri okur. Sonraki istemde
açık satırlar deftere geçer, dosya `trash/`'e gider. Arka plan görev bildirimi istem değildir,
hiçbir şey götürmez.

Bilerek ertelediğin iş rafa gider. "Rafta dursun" ya da "rafa kaldır" de; model işi
`docs/later.md` dosyasına `## N. Ad` başlığıyla, tarih, senin sözün ve varılan planla yazar ve
dokunmaz. Rafta başlık oldukça kapanış mesajı (`Özet` ya da `Senden istediklerim` başlığı taşıyan) `later.md` bağlantısı ve sayıyla biter,
durum satırı `raf N` gösterir. İkisi de ekran tarafında çizilir, model fazladan bir şey okumaz.
İş başlayınca başlığı silinir; istem raftaki bir başlığı anıyorsa model bunun için tek satır
hatırlatma alır. Bağlantı her zaman son satırdır, tek mesajlık yanıtta da; model kendisi
bastıysa ikincisi eklenmez. Ayarlarda `"shelf": false` bunu kapatır.

### Ertelenen Her Şey İçin Tek Defter

Her sohbetin aynı kökte açıldığı `!Tmp` karalama klasörü defteri tek oturuma verebilir: `.claude/t0` sahibin oturum kimliğini (ya da ilk 8 karakterini; satır başına bir tane, `#` sonrası not) tutar. O zaman `.claude/acik.md` ve `.claude/handoff.md` dosyalarını yalnız o oturum görür ve yazar; ötekiler ne defteri, ne devam ipucunu, ne kısa yanıt tutmasını alır, bitişlerinde devir notu da yazılmaz. Başka her klasörde `.claude/t0` yok sayılır, eskisi gibi her oturum paylaşır.

Ertelenen her şey `.claude/acik.md`'ye `- [ ] iş — zaman — gerekçe` olarak gider; `sonra.md`
kalkar. Defteri kancalar yazar: `mod.js` `jobs.md`'nin açık satırlarını taşır, `ust.js` her
Agent çağrısına `- [ ] ajan: <açıklama>` açar (işaretlenmeyen bir gün sonra `trash/` klasörüne gider), eski `.claude/sonra.md` bir kez taşınıp
`trash/`'e gider. Açık satır oldukça defter her istemde ve her `SessionStart`'ta (startup,
resume, compact) en çok 12 satır ve 600 karakterle gelir; `[x]` satırlar
`trash/acik-<zaman>.md`'ye budanır. Defter göründüğünde yaptığını `[x]` işaretle, yapmadığına
gerekçe yaz; gerekçesiz satır silinmez. Açık satır varken 40 karakteri geçmeyen yanıt `Stop`'ta
bir kez tutulur. Boş defterin maliyeti sıfır.

### "Bitti"den Önce Kanıt

Kod düzenleyip hiçbir şey koşmayan oturum `Stop`'ta bir kez tutulur: koş, çıktıyı göster.
Testler, `tsc`, `vite build`, `cargo check|build|clippy`, `scan.js`, `eslint`, `ruff` ve
`dotnet build` kanıt sayılır. Kanıt modelin yazdığı kod dosyalarına bağlıdır; koşudan sonra
yazılan README, not ya da defter satırı ve sürüm artıran bir
yayın betiği kapıyı yeniden açmaz. Bir kez sorar, Write ya da Edit olmayan tur hiç sorulmaz;
commit sayacı sıfırlar.

Sahibin `CLAUDE.md`'si "Answer in Turkish" diyorsa İngilizce okunan uzun yanıt `Stop`'ta bir
kez tutulur ve Türkçe yeniden istenir; sıkıştırmadan sonraki ilk bağlam yanıt dilini tek
satırla taşır. Kapatmak: `langCheck: false`.

### İşaretler

`??` `++` kütüphane, `pp` özel raf, `aa` ajans, `ff` fable danışma, `cc` temiz göz, `mc` bellek taraması, `uc` UI denetimi,
`ss` şimdi, `hh` yardım. Her biri istemin başında da sonunda da okunur; `hh` hepsini örnekle listeler.
`hh` listesi ekran kanalına çizilir: bağlama tek harf gitmez, basılıp basılmayacağına
model karar vermez.

`??` ya da `++` işaretli istem önce kütüphaneyi açar. `hooks/mod.js` kancası kelimeleri
`kutuphane.js find`e verir, model çağrısı yok; en çok sekiz bulgu ve üç satır kural o turun
bağlamına girer; model en çok üç kitabı lean okur, kaynağı tek satırda söyler ve o uzmanlıkla
çalışır. Türkçe kelimeler İngilizce kataloğa çevrilir, eşleşme tam kelimedir. `pp` işaretli
istem ise özel rafı açar: sahibin kendi kitapları, `~/.claude/teknesyum-private/private/`
altında, bütün (8 KB tavan), kullanıcıya `Teknesyum Core > Özel Raf Açıldı` satırıyla; raf yalnız o aynanın
uzak deposu sahibinse vardır, başka makinede `pp` bunu söyler ve durur. `aa` işaretli istem ajansı açar: kelimeler `agency.js find`e gider, en çok üç koltuk ve bir kural
bağlama girer; model koltuğu lean okur, soruyla birlikte Türkçe bir alt ajana verir, cevabı `docs/danisma/`
altına kaydeder. Sıradan tur hiçbirinden bir şey almaz.

```mermaid
flowchart TD
  P["Promptun"] --> M{"İki uçtan birinde işaret var mı?"}
  M -->|"yok"| N["Sıradan tur<br/>hiçbir şey yazılmaz"]
  M -->|"?? ++"| L["Kütüphane<br/>1.968 kitap, model çağrısı yok"]
  M -->|"pp"| S["Özel raf<br/>yalnız sahibinin makinesinde"]
  M -->|"aa"| G["Ajans<br/>bir koltuk, alt ajana verilir"]
  M -->|"ff"| F["Fable<br/>tek danışma, diske yazılır"]
  M -->|"hh"| H["Bütün işaretleri sayar"]
```

### Tek Çekirdek, Dört Host

Aynı kancalar Claude Code'da, Cursor'un kendi ajanında ve Gemini CLI içinde koşar.
`core/hooks/host.js` ince bir adaptör: hostun kanca JSON'unu Claude şemasına çevirir, aynı
sayım, yasak liste, döngü, iş ve devir kodunu çağırır, cevabı geri çevirir. Tek depo, tek
sürüm, tek test takımı.

```mermaid
flowchart LR
  CC["Claude Code<br/>hooks.json"] --> H["count · mod · yasak<br/>loop · dur · handoff"]
  CU["Cursor ajanı<br/>~/.cursor/hooks.json"] --> A["host.js<br/>adaptör"]
  GE["Gemini CLI<br/>~/.gemini/settings.json"] --> A
  AG["Antigravity<br/>~/.gemini/config/plugins"] --> A
  A --> H
  CX["Codex<br/>teknesyum-core-codex"] --> K["codex.js<br/>adaptör"]
  K --> H
```

`setup.js --host cursor` ya da `--host gemini` yalnız kendi girdilerini bağlar, dosyadaki
başka her şeyi korur; `--remove` onları geri çıkarır. `--host antigravity` eklenti klasörünün tamamı Core'undur, `--remove` klasörü siler. Antigravity kancası araç adımından sonra bağlam ekleyemez; aracın söyleyeceği bir sonraki model çağrısına taşınır. `--host codex` için `teknesyum-core-codex`
Core'undur, aynı pazardaki öteki eklentilere dokunmaz. Antigravity ve Codex klasörlerinin her biri kendi `core/` kopyasını taşır. Gemini 0.58.0 üstünde canlı koşuldu: hard reset reddedildi,
banner göründü, iş kapısı turu bir kez tuttu ([kayıt](docs/raporlar/gemini-canli-deneme.md)).

### Üç Ajan, Tek Proje

Claude Code, Antigravity ve Codex aynı depoda çalışabilir. Hangi alt klasörde açılırlarsa
açılsınlar, depo kökündeki dosyalarda buluşurlar:

| Soru | Yanıtın yeri |
|---|---|
| Kim etkin | `.claude/bus/presence/`; 30 dakika sessiz kalan oturum düşer |
| Hangi dosyayı kim yazdı | `.claude/bus/touches.jsonl`, son 200 yazma, kilit altında eklenir |
| Her biri ne yaptı | `.claude/bus/reports/<host>-<oturum>.md`; dosya değiştirmiş ya da test koşmuş oturumda her tur sonunda yeniden yazılır: son istek, dosyalar, testler, açık işler, kapanış sözü. En yeni 40'ı kalır |
| Kalıcı rapor nereye | `docs/raporlar/` |
| İş nerede kaldı | `.claude/handoff.md`, yazanın damgasıyla. O yazan hâlâ etkinse başka oturum `reports/devir-<host>-<oturum>.md` yazar; eski not değiştirilmeden önce oraya ayrılır |
| Açık işler | İlk oturumda `.claude/jobs.md`, ötekilerde `jobs-<oturum>.md`, ertelenenler `.claude/acik.md` |

`node core/scripts/bus.js status` oturumları, yazmaları ve raporları tek ekranda basar. Veri
yolu klasörü kendini git'ten dışlar. Raporlar token tutmaz; oturum, başka ajan etkinse açılışta
bir satır, düzenleyeceği dosyayı başka ajan yazdıysa bir satır alır.

Bir ajan ötekileri yönetebilir. `node core/scripts/is.js` her işi `docs/isler/<tarih>-<ad>/`
klasöründe tutar: `yeni` klasörü ve görev dosyalarını açar, `gorev` görevi denetleyip taşıman
için dört satırlık istem basar, `kabul` işçinin yalnız kendine verilen dosyaları yazdığına bakıp
kabul komutunu koşar, `durum` açık görevleri listeler, `birak` birini bırakır. Onay planın
özetine bağlıdır; plan değişirse yeniden onay gerekir.

Claude'u bu yolda dört kısa satır tutar, her biri yalnız yeri gelince çıkar: açık görev yokken
Codex ile Antigravity'yi birlikte anan istem `is.js`'i gösterir (oturumda bir kez); başka ajana
elle yazılmış uzun istem tur sonunda bir kez geri çevrilir; `gorev` seçilen ajanın kalan
limitini, işe yetmiyorsa sıfırlanma saatini de yazar; biten rapor oturum açılışında yoluyla
duyurulur. `yeni`, bir ajana iş açtığında limit tablosunu basar. Claude değeri bir saatten
eskiyse `yeni` de `gorev` de değer yeniden okunana kadar durur; görev dosyasında yüzdeler değil
yalnız okuma saati kalır. Codex oturumu durum özeti satırı olmadan açılır.

`node core/scripts/bus.js limit` 5 saatlik ve haftalık limitten kalanı gösterir. Codex kendi
uygulama sunucusundan, Antigravity `agy usage --json` ile okunur; ikisi de token harcamaz.
Claude'un değeri elle yazılır: `bus.js limit claude 60 80`; bir saat sonra bayat sayılır. Kabul edilen her görev ne kadar
tuttuğunu örnek olarak ekler; üç temiz örnekten sonra `--boy=orta` ortancayı gösterir. Aynı
tablo her ajanın o boydaki işi kaç dakikada bitirdiğini de ölçüm sayısıyla yazar; süre istemi
aldığı andan kabul edilen raporuna kadardır. Tablo ajan seçmez.

Her uygulamanın kendi `--- <Proje> T0` yeri vardır; işçi oturumu görevinin adını alır:
`--- <İş> G01`. Claude ve Codex adı kendisi koyar, elle verilen ad kalır. Antigravity'de
kanca, uygulama ona kendi yerel adresini verirse adı oradan koyar. Vermezse masaüstü
uygulamasındaki ajandan ad başına bir kez kısa bir komut istenir; CLI'den istenmez. Codex,
Ayarlar > Hooks altında güven verilene kadar hiçbir kancayı çalıştırmaz; Core'un kancaları
beklerken `bus.js limit` bunu söyler.

Uyarır, kilitlemez: Core iş dağıtmaz, birleştirme yapmaz, kabuk komutunun yazdığı dosyayı
görmez. Aynı dosyaları aynı anda değiştirecek iki ajanın her birine ayrı git worktree verin.

`release.js publish` kurulu Antigravity sürümünü de Claude'unkiyle birlikte yayımlanan sürüme
taşır; `release.js sync` yalnız bu adımı koşar. Codex sürümü yalnız sürüm notu `--codex` ile
yazıldıysa ya da `release.js sync --codex` ile taşınır: Codex, eklentideki her değişiklikten
sonra kancalara yeniden güven onayı ister; ona bir şey getirmeyen sürüm onu yerinde bırakır.

### Yalnız Çağrılınca Çalışan Araçlar

| Betik | Ne yapar |
|---|---|
| `scripts/map.js .` | Import grafiği: merkezler, döngüler, yetimler. `map.js who <dosya>` kimin import ettiğini söyler. |
| `scripts/log.js write` | Core'un `logs/openlogs/` klasörüne sabit biçimli kayıt: `--kind hata` (varsayılan), `yontem` (saklanacak yöntem) ya da `teklif` (öneri). Başlığı ya da belirtisi teknesyum-ui'yi ya da betiklerinden birini anan, ya da `--to ui` ile yazılan kayıt teknesyum-ui deposunun kendi `logs/openlogs/` klasörüne gider (Core'un yanında bulunur ya da ayardaki `uiRepo` ile); `list` iki klasörü de gösterir, `archive` kaydı ikisinde de bulur, `route --id X --to ui` birini taşır. `--to base` aynısını Teknesyum-Base deposu için yapar (Core'un yanında ya da ayardaki `baseRepo`). İstemde "core'a raporla", "ui'a raporla", "base'e raporla" hedefi seçer; üçü de bu yerel dosyadır, GitHub issue değildir; sözü yalnız anan tümce ("... dediğimde") rapor sayılmaz. teknesyum-ui'ye düşen kayıt o deponun `.claude/acik.md` defterine `- [ ] Logu oku: logs/openlogs/<dosya>` satırı da bırakır; UI oturumu onu bir sonraki istemde görür, `archive` satırı işaretler. `core'a raporla` ya da `report this to core` gibi bir istem tarifi yalnız o tura getirir. |
| `scripts/base.js init` / `check` | Teknesyum Base'in kurduğu depodan istediği: içinde `teknesyum.json`, `icon.png`, `shot.jpg` ve `full.jpg` olan `.teknesyum/` klasörü. `init` klasörü açar, tarifi kökteki kopyadan (yoksa taslak olarak) yazar, projenin PNG simgesini kopyalar, eksik ekran görüntüsü için deponun görüntü betiğini söyler, betik yoksa deftere satır bırakır. `check [--zip Z]` dört dosyadan biri eksikse, kökteki `teknesyum.json` klasördekiyle `name`, `category`, `asset`, `method` ya da `run` alanında ayrışıyorsa, ya da `run` sürüm zip'inin içinde yoksa (verilen zip, yoksa `asset` kalıbına uyan en yenisi) hata verir. `Base'e kurulabilir yap` gibi bir söz `init` yönergesini yalnız o tura getirir; `yasak.js` içindeki sürüm kapısı `check` koşar. |
| `scripts/advice.js` | `ask --mod gorus --konu <slug> --girdi <dosya>` fable danışmasını `docs/danisma/` altında numaralar, kapıyı tek çağrı için kurar ve dosyayı gösteren tek satırlık Agent istemi basar; girdi bağlama iki kez girmez. `record --mod gorus --ajan <agentId>` cevabı, modeli, çıktı tokenini ve süreyi ajan kaydından okuyup dosyalar. `list` kayıtları gösterir. |
| `scripts/kutuphane.js` | Kütüphane: raflar projenin dışına klonlanır (`fetch`), katalog frontmatter'dan ya da ilk başlık ve paragraftan kurulur, `find <kelimeler>` modelsiz puanlar, `show <slug…> --lean` üç kitap ve 48 KB ile sınırlı, `record` `docs/danisma/` altına yazar, `push private` özel rafı commit'ler ve iter, `stale [gün]` her rafın kaç gün önce çekildiğini listeler, `fetch all --stale 7` yalnız ondan eskileri `fetch --depth 1` ve reset ile günceller, klonlar sığ kalır; `slim` mevcut her klonu bir kez sığlaştırıp çöp toplar. Otuz sekiz raf `core/kutuphane.json` ile gelir (1.968 kitap; MIT, Apache-2.0, CC0, CC BY-SA 4.0 ve bir CC BY-NC-SA 4.0; seçim `docs/kutuphane/` altında; 8 Eylül 2026 piyasa taraması, 1000 depo, 963 okundu, 93 Al, `docs/kutuphane/piyasa-2026-09-08.md`), `raf add <slug> <url> --kind agents|skills|prompts|docs` ekler; tür neyin kitap sayılacağını seçer. Hiçbiri kurulmaz, hiçbir raf bağlama girmez. |
| `scripts/agency.js` | [agency-agents](https://github.com/msitarzewski/agency-agents) deposu artık kütüphanenin `agency` rafı, komutlar aynı (`find` kendi puanlamasını kullanır, `show` ve `record` kütüphaneninkidir): `find ui` seçer, `show <slug> --lean` rolü kişilik ve ölçüt bloklarını atarak alt ajana verir, `record` alışverişi `docs/danisma/` altına yazar. `show` bir koltuk izi bırakır, sonraki `Stop` onu sohbette `Koltuk: <slug> okundu · <n> KB` diye basar; satır bağlama girmez. Hiçbiri ajan olarak kurulmaz; liste bağlama hiç girmez. |
| `scripts/manset.js` | Markdown raporu denetler: düzyazıdaki her sayı aynı bölümün tablosunda ya da listesinde bulunmalı. |
| `scripts/gozcu.js` | Ölçüm için araya giren proxy: oturumu `ANTHROPIC_BASE_URL=http://127.0.0.1:8790` ile ona yönlendirin. Her `/messages` çağrısı `~/.claude/teknesyum/gozcu/<gün>.jsonl` dosyasına bir satır ekler: model, system/tools/messages baytı, system ve tools önekinin özeti (değişirse önbellek kırılmıştır), usage, ilk bayt süresi ve toplam süre. Başlıklar ve mesaj metni hiç yazılmaz. `--upstream` onu başka bir proxy önüne zincirler. Hiçbir kanca başlatmaz. |
| `scripts/scaffold.js` | Lisans, imza bloğu, dil linki: modelin asla yazmadığı sabit metinler. `iskelet <web\|rust\|wpf\|avalonia>` derlenip açılan yeni bir proje kurar: metinler `locales/`, renk ve yazı tipi `theme/` içinde, bağımlılıklar kilitli. Tema dosyaları Teknesyum-UI 0.41.0'dan gelir, pencerede tema seçici vardır. Yeni dil bir dosyadır; yeni tema bir dosya ve Teknesyum-UI'nin tema üreticisini bir kez koşmaktır. İçinde proje olan klasöre hiçbir şey yazmaz. |
| `scripts/setup.js` | Makine ayarı: dil, zil, özel depo, projeler klasörü. Statusline `~/.claude/teknesyum/` altındaki `bridge.js` kopyasını koşar; eski eklenti sürümlerinin budanması onu kırmaz. `--host cursor\|gemini\|antigravity` adaptörü o hosta bağlar, `--remove` çıkarır. |
| `scripts/doctor.js` | Sekiz kontrol: node, git, sürüm, kancalar, statusline, önbellek, harita, günlükler. `cache` deponun kancalarını, betiklerini ve metinlerini kurulu eklentiyle karşılaştırır, henüz canlı olmayan her dosyayı adıyla basar. |
| `scripts/scan.js` | Projenin kendisine sekiz salt okunur kontrol: lisans yüzeyleri, beş dosya eşiğine karşı plan, devir boşlukları, sürüme karşı belgeler, test betiği, `trash/` atıfları, `tmp/` dışında kalmış geçici dosyalar, harita. Yazmaz, model çağırmaz, bağlama taşımaz; profil yalnız belge kümesini genişletir. |
| `scripts/hatirla.js` | Bellek taraması: `topla [--gun N]` geçmiş her isteği kesmeden kanıtıyla — kapanış cevabı, sonraki isteğe kadarki commit'ler, `trash/jobs-*`, `.claude/jobs.md` ve `docs/plan.md` açık satırları — yaklaşık 40 bin karakterlik `tmp/gecmis-N.md` sayfalarına yeniden eskiye yazar, tekrarlanan istek bir kez. Dönemin bütün commit listesi `tmp/gecmis-commitler.md` dosyasına gider. Yalnız dizin basar; her sayfa sonnet'e yoluyla, 4'erli paralel gruplar ve tek birleştiriciyle gider. Her istek maddelerine bölünür, her madde o isteğin ve sonraki bütün isteklerin kapanışı ve commit'leriyle sınanır. `record --ajan <agentId>` raporu `tmp/hatirlatici.md` olarak dosyalar — istek başına ne dedim, sonra `[x]` yapıldı, `[ ]` yapılmadı, `[!]` kararını bekliyor, `[?]` belirsiz — ve tam bitmemiş olanların hepsini 0 tokenle ekrana basar; ikinci kayıt ekrandaki ilkinin yerine geçer. Geçici dosyalar `tmp/` altında durur, git'e girmez. |
| `scripts/cop.js` | `<proje>/trash` klasörünü ve bir günden eski `tmp/` dosyalarını ölçer: `node cop.js .` toplamı ve en büyük on dosyayı basar, 100 MB üstünde `1` ile çıkar; `--hepsi [kök]` bunu `projectsRoot` altındaki her proje için, büyükten küçüğe yapar. `count.js` `Stop` anında, saatte en çok bir kez, `projectsRoot` altındaki bütün projeleri (ayar yoksa yalnız bu projeyi) kendi temizler: `trash/` içindeki bir girdi orada ilk görüldüğünden bir hafta sonra, `tmp/` dosyası bir günlük olunca silinir; biten yanıtın altındaki banner gideni sıfır tokenle söyler. `--sil` çöpü ve eski tmp dosyalarını hemen, kalıcı siler, çünkü geri dönüşüm kutusu yer açmaz; taze tmp dosyaları kalır. Günde bir kez oturum açılışında `~/.claude/teknesyum/` altındaki yedi günden eski state, banner ve advice dosyalarını süpürür (etkin oturumunkini değil); eklenti önbelleğinde kurulu sürüm dahil en yeni iki Teknesyum sürümü dışındakileri `~/.claude/teknesyum/trash/plugin-cache/` altına taşır. |
| `scripts/release.js` | Sürümü `.changes/` altındaki notlardan artırır, kurulum satırlarını yeniler, etiketler; `publish` GitHub sürümünü `vX.Y.Z` başlığıyla açar, iki kurucuyu `.sha256` dosyalarıyla yükler, sonra bu makinedeki eklentiyi günceller (`claude plugin update teknesyum-core@teknesyum`), böylece çalışan kancalar az önce çıkanlar olur; `--no-install` atlar. `cut` öncesi betterleaks bulunursa (`~/.claude/teknesyum/config.json` içinde `tools.betterleaks` yolu, yoksa PATH) son etiketten bu yana commit'leri tarar, bulgu varsa durur; `--no-secrets` taramayı atlar. |

### Ayarlar

| Özellik | Sıradan tur | İş yapınca | Kapatmak |
|---|---|---|---|
| Banner | 0 token | 0 token, yalnız ekran | - |
| İş kapısı | 0 bayt | `Stop`'ta bir blok | `jobs: false` |
| İş geri verme | 0 bayt | açık satırlar deftere geçer | `jobs: false` |
| Araya soru | 0 bayt | tur sürerken gelen soru Haiku okuyucuya gider, boyunu aşanı geri verir | `araya: false` |
| Olgu kapısı | 0 bayt | yıl anmayan telif reddi yazar ve ölüm yılı için bir kez geri çevrilir | `olgu: false` |
| Defter | boşken 0 bayt | satır açıkken istem başına en çok 600 karakter | `jobs: false` |
| Kanıt kapısı | 0 bayt | `Stop`'ta bir blok | `evidence: false` |
| Yanıt dili | 0 bayt | `Stop`'ta bir blok, sıkıştırmadan sonra bir satır | `langCheck: false` |
| Yasak liste | 0 bayt | reddedilen komut başına bir gerekçe | - |
| Host adaptörleri | 0 bayt | Claude Code'dakiyle aynı | `setup.js --host <h> --remove` |

Anahtarlar `~/.claude/teknesyum/config.json` içinde. Kapanış kapısı `"closing": false`,
arayüz kapısı `ui: false` ile kapanır.

### CLAUDE.md Kuralı

Eklenti modele nasıl çalışacağını söylemez. Kendi `CLAUDE.md`'nize koymanızı önerdiği beş
satırlık kural bu; sayım kancası tek yaptırımı, kuralın kendisi de yukarıdaki tablodaki tur
başına ~200 token.

```
- Tek dosya ve bildiğin iş: yap.
- Beş ve üstü dosya: önce docs/plan.md.
- Bilmediğin kütüphane: yazmadan önce oku.
- Bitince çalıştır, çıktıyı göster.
- Küçük iş: bunların hiçbiri.
```

İş listesi ve devirle uzun biçimi [adapters/AGENTS.md](adapters/AGENTS.md) içinde.

### Kullanımda Nasıl Görünür

```
Teknesyum ▸ my-app · bağlam %41 · 3 dosya +82-14 · plan yok · test geçti
Teknesyum ▸ my-app · bağlam %67 · 6 dosya +240-31 · plan · test bayat · devir
```

İlk satır her eşiğin altındaki bir oturum: modele hiçbir şey söylenmemiş. İkincisi planını
yazmış, testlerini koşmuş, sonra dosya değiştirmiş (son kayıt bayat) ve `decisions` ile
`next_action` satırlarını bekleyen bir devri olan oturum. Test sözcüğü yalnız son kayıttır:
çıkış kodundan geçti ya da kaldı, koşu hiçbir şey basmadıysa bilinmiyor, HEAD ya da çalışma
ağacı sonradan değiştiyse bayat.

### Tarama

Buraya neyin gireceğini tahmin etmedik. Piyasayı okuduk.

| | |
|---|---|
| Bakılan depo | 1.000 |
| 45 Opus ajanıyla baştan sona okunan | 963 |
| Kütüphaneye alınan | 93 |
| Fikir notu olarak tutulan, konmayan | 165 |
| Reddedilen | 705 |
| Bugün gelen raf | 38 |
| Kataloğdaki kitap | 1.968 |

Hiçbiri kurulu değil. Katalog diskte bir dosya, modelsiz aranıyor; sıradan bir turun
bağlamına hiçbir raf girmiyor.

### Büyük Araçlar Neden Konmadı

Hepsi okundu. Hiçbiri kötü olduğu için elenmedi; her biri, hiçbir şeyin olmadığı bir turda
ne tuttuğu için elendi.

| Araç | Neden burada değil |
|---|---|
| [Obsidian](https://obsidian.md) | Deponun yanına koca bir not kasası. Ondan ihtiyacımız olan tek şey bir devir dosyasıydı; o da `handoff.js`. |
| [graphify](https://github.com/hongkongkiwi/graphify) | Büyük kod tabanında çok iyi, hâlâ öneriyoruz. O indeksler; biz her oturumda indeks istemedik, `map.js` yalnız çağrılınca koşuyor. |
| [Context7](https://context7.com) | İstendiğinde canlı belge. Tasarımı gereği tur başına bağlam maliyeti; bizim kuralımız sıradan turun bedava olması. |
| [superpowers](https://github.com/obra/superpowers) | En geniş skill çatısı. Kendi lab rafı bizim kütüphanemizde; çatının kendisi her oturumda bağlamda şema tutuyor, yapmadığımız tek şey o. |

Z ile C arasındaki çizgi eklentinin tamamı: Z hiç yazmaz, A yalnız çağrılınca yazar, B
oturum başına şema tutar, C her turda öder. Core Z ve A gönderiyor. Üstünde hiçbir şey yok.

```mermaid
flowchart LR
  Z["Sınıf Z<br/>hiç yazmaz"] --> A["Sınıf A<br/>yalnız çağrılınca"]
  A --> B["Sınıf B<br/>oturum başına şema"]
  B --> C["Sınıf C<br/>her turda öder"]
  Z:::ic
  A:::ic
  B:::dis
  C:::dis
  classDef ic fill:#1b5e20,stroke:#2e7d32,color:#fff
  classDef dis fill:#4e342e,stroke:#6d4c41,color:#fff
```

Yeşil Core'un gönderdiği. Kahverengi reddettiği.

### Tasarım Ve Arayüz Denetimi

Tasarlamak ile tasarımı denetlemek ayrı iki iş, kütüphane ikisini de taşıyor. Piyasanın
ikinci taramasından sonra bunun için beş raf eklendi.

| Raf | Ne işe yarar |
|---|---|
| `ui-ux-pro-max` | Tasarlarken: 67 stil, 96 palet, 57 font eşleşmesi, 13 yığın. |
| `anthropic-skills` | Tasarlarken: `frontend-design`, `brand-guidelines`, `canvas-design`; Anthropic'in kendi deposu. |
| `addyosmani-skills` | İkisinde de: `frontend-ui-engineering` erişilebilir ve duyarlı arayüz kurar, erişilebilirlik listesi onu denetler. |
| `react-best-practices` | Denetlerken: `web-design-guidelines` bitmiş arayüz kodunu Web Interface Guidelines'a göre okur. |
| `pair-design` | Tasarlarken: kullanıcıya değil kullanıcıyla tasarım yürütme çerçevesi. |

Zaten duranların yanına — `refactoring-ui`, `web-design`, `ecc/skills/design-system`,
`ecc/skills/accessibility`, ajansın `design` koltukları. Hiçbiri kurulu değil; `?? tasarım`
ya da `?? arayüzü denetle` bulur, sıradan tur hiçbirini görmez.

```mermaid
flowchart LR
  D["?? tasarım"] --> DS["ui-ux-pro-max<br/>frontend-design<br/>design-system"]
  R["?? arayüzü denetle"] --> RS["web-design-guidelines<br/>accessibility<br/>ui-finish-gate-reviewer"]
```

### Ne Çıktı

0.16 bir çıkarma sürümü. Şunlar eklentiden çıktı; hepsi `v0.15.0` etiketinde duruyor,
`bench/varyant/` ölçtüğü her parçanın kaynağını oradan adlandırıyor:

- sözleşme makinesi: `contract.js`, `risk.js`, `verify-runner.js`, relay'in `handoff.js`'i;
- dokuz kanca: autoclose, closure, cue, embed, guard, notice, schema, seal, watch;
- altı rol metni, `worker` ajanı, relay skill'i, `tiers.json`.

Yerine iki kanca geldi, `count.js` ve `handoff.js`, bir de yukarıdaki beş satırlık kural.
Ajanlar, worktree'ler ve plan modu yerinde; onlar Claude Code'un kendisinin ve model onları
her zamanki gibi kendi seçiyor. Çıkan parça, onun yerine seçen makineydi.

---

## Geliştiriciler İçin

### Düzen

```
.claude/
  handoff.md           iş nerede kaldı, makine yazar, iki satır sizin
  acik.md              defter: ertelenen açık satırlar, makine yazar, model işaretler
  jobs.md              turun iş listesi, sonraki istemde deftere geçer, sonra trash/
  map.md               import grafiği
adapters/
  AGENTS.md            Cursor ve Gemini için metin olarak kurallar
  antigravity/         Antigravity sürümünün kural bloğu
  codex/               Codex sürümünün kancaları, kuralları ve skill'i
docs/
  plan.md              kancanın istediği plan, istediğinde
  danisma/             danışma kayıtları
bench/
  rapor.md             yukarıdaki tablonun arkasındaki rapor
  varyant/             çıkan parçalar, yeniden ölçülmeye hazır
~/.claude/teknesyum/
  config.json          sizin ayarınız
  state-<oturum>.json  sayım
  hook-errors.log      bir kancanın yapamadığı
```

### Testler

```bash
npm test
```

Takım gerçek kancaları geçici bir depodan geçirir: sayım eşiğin altında susar ve sıfır bayt
yazar, üstünde bir kez konuşur, riskli yolu tek başına sebep sayar, diskte plan varken
susar. Devir git'ten üretilir, modelin yazdığını korur, sonraki başlangıçta duyurulur ama
sıkıştırmadan sonra duyurulmaz. Yanında: iki dilde statusline, kişisel kural kapısı,
scaffold, harita, zil, doctor ve bench'in kendi maliyet ve koşu yardımcıları.

Kapılar da aynı yoldan geçer: yasak liste ve döngü sınırı, kanıt kapısı, iş kapısı ve geri
vermesi. Host adaptörlerinin kendi takımı var: Cursor ve Gemini olayları girer, host cevabı
çıkar; setup bağlamasının iki kez koşunca aynı kaldığı ve yabancı kancalara dokunmadığı
denetlenir.

### Tasarım Notları

- [docs/COST-MODEL.md](docs/COST-MODEL.md) - token nereye gidiyor ve ondan çıkan kural
- [docs/DECISIONS.md](docs/DECISIONS.md) - bunu biçimlendiren kararlar ve nedenleri
- [docs/BENCH.md](docs/BENCH.md) - eklenti düz Claude Code'a karşı nasıl ölçülüyor

---

## Katkı

Kod yazmadan önce issue açın - yamanızın bir şeyle çakıştığını sonradan öğrenmekten hızlı.
Pull request'i küçük tutun; tek iş yapan diff aynı gün okunur, beş iş yapan hiç. Yeni
özellik `bench/varyant/` altında bir girdi ve satırlarıyla gelir; çıta en üstteki tablo.

Depo İngilizce yazılır. Katkılar AGPL-3.0-or-later altında iner, buradaki her şey gibi;
imzalanacak CLA, yapılacak tören yok.

Zaman kazandırdıysa [çalışmayı destekleyebilirsiniz](https://github.com/sponsors/Teknesyum).

---

## Destek

Eklenti ücretsiz ve ücretsiz kalıyor - AGPL, ücretli katman yok, satın almanız gereken bir
sürüm için saklanan hiçbir şey yok. Kötü bir merge'den ya da bir öğleden sonradan
kurtardıysa, sponsor olmak bunu söylemenin bir yolu.

Ücretsiz yardım yolları da var: çarptığınız hataları bildirin, eleştirinizi yazın, bir
arkadaşa önerin.

<!-- signature -->
<div align="center">

<a href="https://github.com/sponsors/Teknesyum"><img src="assets/badge-sponsor.svg" alt="Support Teknesyum" height="38"></a>
&nbsp;
<a href="LICENSE"><img src="assets/badge-license.svg" alt="License AGPL-3.0" height="38"></a>

</div>
