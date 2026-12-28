# Plan: Üç Ajanlı Çalışma Düzeni (Tur 2)

Durum: ikinci onay turu. Dayanak: [arastirma.md](arastirma.md). İlk turun itirazları ve cevapları: [degisiklik.md](degisiklik.md). Antigravity, Codex ve sahip onaylamadan kod yazılmaz.

## Sabit Kısıtlar

- Her turda yüklenen yeni metin yok. Tek ajanla çalışan projede maliyet 0 token.
- Sahip uzun metin taşımaz; istem en çok 5 satır.
- Yeni bağımlılık, sunucu, kalıcı arka plan süreci yok. Var olan kancalar ve `bus.js` genişler.

## 1. Ne Zaman Kullanılır

Ölçü dosya sayısı değil, etki ve bağımlılık.

| İş | Örnek | Yol |
|---|---|---|
| Basit: açık, geri alınabilir, bağımsız | 20 dosyalık mekanik değişiklik de olabilir | Doğrudan yapılır |
| Orta: tasarım kararı var ama mimari net; işçilere bölünmüş olabilir | Net bir özelliği iki işçiye bölmek | Plan ve sahip onayı |
| Büyük: yeni proje, mimari karar, geri dönüşü pahalı değişiklik, birbirine bağımlı teslimler | Tek dosyalık şema geçişi de olabilir | Araştırma > plan > üç ajan onayı > sahip onayı > yapım |

Birden çok ajan tek başına işi büyük yapmaz. Beş dosya yalnız "plan gerekir mi" sorusunu sordurur. Yolu ajan seçer; kararsızsa küçük olanı seçer ve bir cümleyle söyler.

## 2. İş Klasörü

İşin her kâğıdı tek klasörde, git'te:

```
docs/isler/<tarih>-<ad>/
  arastirma.md  plan.md
  onay-<ajan>.md
  gorev-01-codex.md        rapor-01-codex.md
  gorev-02-antigravity.md  rapor-02-antigravity.md
```

Her dosyanın tek yazarı var. `.claude/bus/` canlı durum için, `docs/raporlar/` işe bağlı olmayan raporlar için kalır.

## 3. Görev Ve Rapor

Görev dosyası, betiğin okuyacağı sabit alanlarla başlar; serbest metin altındadır:

```
Kök: <tam yol>
Plan: <plan.md özeti, ilk 12 hane; plansız işte "yok">
Taban: <başlangıç commit'i>
Yazılacak: <virgülle dosya ya da klasör, köke göre>
Kabul: <tek komut>
Boy: <küçük | orta | büyük>
Rapor: <tam yol>
```

Rapor dosyası: `Durum: BİTTİ | TAKILDI`, kabul komutunun ham çıktısı, plandan sapma, açık soru. Özet sayı yazılmaz; sayı çıktının içindedir.

Kurallar:

1. İşçi yalnız `Yazılacak` alanına ve raporuna yazar, commit atmaz.
2. İşçi başlarken plan özetini sınar. Plan değişmişse ya da kendi alanında başkasının commit'lenmemiş değişikliği varsa işe başlamaz, rapora `TAKILDI` yazar.
3. Aynı dosyayı isteyen iki görev sıraya konur. Paralellik şartsa ikincisi ayrı worktree'de koşar; birleşince testler yeniden koşar.
4. Görev çıkarken git durumu kaydedilir. Kabulde `is.js kabul` son durumu onunla karşılaştırır: yeni, silinen, taşınan ve testin ürettiği dosyalar dahil, alan dışına yazılmışsa söyler. Sonra yönetici kabul komutunu kendisi koşar ve commit'ler.
5. Bir görev en çok bir kez geri döner. İkinci redde yönetici işi kendisi bitirir ya da sahibe sorar.

Bu denetim sonradan yakalar, yazmayı engellemez.

## 4. Taşıma

`is.js gorev` dosyayı sınar, geçerse şu istemi basar:

```
Kök: C:\...\Proje
Görevin: C:\...\docs\isler\2026-12-28-ad\gorev-01-codex.md
Dosyayı oku, yap, raporu orada yazan yola koy.
Bitince bana yalnız durumu ve raporun tam yolunu yaz.
```

İşçinin cevabı iki satırdır; sahip onu Claude'a yapıştırır.

Kanca muafiyeti: `Kök:` ve `Görevin:` satırlarıyla başlayan istem iş listesi sayılmaz (`mod.js`), o turun kapanışında tam yol bağlantı istenmez (`dur.js`). Yasak komut listesi bu istemlerde de aynen geçerlidir.

## 5. Onay

- Onay dosyasının başı: `Karar: ONAY` ya da `Karar: REVİZYON`, sonra `Plan: <özet>`. Özet, satır sonları LF'ye çevrilmiş metnin sha256'sıdır; böylece git'in CRLF çevirisi onayı düşürmez.
- Plan değişirse eski onaylar düşer. Gönderimde ve kabulde özet yeniden sınanır, bu yüzden önceden kopyalanmış görev de yakalanır.
- Revizyon en çok iki tur. Hâlâ anlaşma yoksa görüşler yan yana sahibe gider, kararı o verir.
- Sahip en son, sohbette kendi sözüyle onaylar; dosyadaki bir satır onun yerine geçmez.

## 6. Limite Göre Dağıtım

`bus.js limit` üç ajanın kalanını tek tabloda basar. Limit hesaba ait olduğu için kayıt projede değil, kullanıcının `~/.claude/teknesyum/` klasöründe durur.

- **Codex:** birincil yol belgeli `codex app-server --stdio` > `account/rateLimits/read`. Tek istek, süreç hemen kapanır (bu makinede denendi, 0,6 saniye, 0 token). Pencere süre alanından tanınır. Olmazsa oturum dosyası, "yedek" etiketi ve tarihiyle.
- **Claude:** terminalde statusline'dan; masaüstünde yönetici `get_usage` çağırıp yazar.
- **Antigravity:** `agy usage --json`, Google'ın betikler için belgelediği komut ([inceleme](../2026-12-28-antigravity-limiti/rapor-claude.md)). Yalnız dağıtımda bir kez, 10 saniye sınırıyla; zamanlayıcıyla yoklanmaz, giriş başlatılmaz, ham hata ve hesap adı kaydedilmez. İşin model grubunun kovası okunur. Bu makinede denendi: 3,6 saniye, 0 token, ayrı giriş istemedi.
- **Antigravity, yedek:** CLI yoksa, giriş yoksa, süre aşılırsa, JSON boş ya da beklenmedik gelirse, beklenen kova yoksa sahip söyler: `bus.js limit antigravity 60 80` (5 saatlik ve haftalık kalan), tek sayı ya da `yok`.
- Her değerin yaşı yazılır. Sıfırlanması geçmiş, eksik ya da 5 saatten eski değer "bilinmiyor" görünür.

### Kalibrasyon

Ajanların %1'i eşit değil; token sayısı da iş eşdeğeri değil ([ölçüm](kalibrasyon.md)). Karşılaştırılan şey, **aynı boydaki işin her ajanın limitinden kaç puan yediği**. Puan, o pencerenin %1'i.

- **Boy:** yönetici görevi yazarken `küçük`, `orta` ya da `büyük` der. Bu bir etikettir; boylar arasında çarpan yoktur, küçük işten büyük işin fiyatı çıkarılmaz.
- **Örnek:** `is.js gorev` başta, `is.js kabul` sonda limiti okur. Fark, iki pencere için ayrı yazılır. Kayıt: ajan, model, çaba, boy, iki fark, tarih; hesap adı yazılmaz.
- **Temiz sayılmayan örnek hesaba girmez:** pencere arada sıfırlandıysa, okuma eksikse, model grubu değiştiyse, o ajanın başka oturumu aynı aralıkta çalıştıysa. Başka oturum, `bus` kayıtlarından ve ajanın oturum dosyalarının değişme saatinden anlaşılır. Başka cihaz yerelden görülemez; sahip söylerse örnek atılır.
- **Sıfır fark** "bedava" değil, "ölçülemeyecek kadar küçük" demektir; hesaba girmez.
- **Tahmin:** aynı ajan, model, çaba, boy ve pencerede en az 3 temiz örnek varsa son 10'un ortancası. Azsa "ölçülmedi". Bir pencerenin tahmini ötekine taşınmaz.
- Model bilinmiyorsa varsayılan yazılır: Claude Opus 5.6, Codex 6.2 Sol medium, Antigravity Neon medium.

### Dağıtım Kuralı

Tablo iki pencerenin kalanını, yaşını ve varsa o boyun tahminini gösterir; **kararı yönetici verir**, betik dağıtmaz.

1. İşi yapabilecek ajanlar seçilir. Limiti dolmuş olana iş verilmez.
2. Yöneticinin planlama, kabul ve birleştirme payı önce ayrılır.
3. Tahmini olan adayda iki pencerede de yer var mı bakılır. Yalnız iki tahmini de olan adaylar birbiriyle sayıyla sıralanır.
4. Tahmin yoksa yönetici ham kalana bakar: çok yeri kalana çok, az kalana az iş. "Bilinmiyor" tek başına ne iş getirir ne engeller; yönetici sahibe söyler.

Tablo yalnız dağıtımda okunur, her turda değil.

## 7. Yöneticinin Sırası

Yönetici önce istem mi yazsın, önce kendisi mi baksın? Sabit cevabı yok, her işte seçilir:

| Yol | Kazanç | Kayıp |
|---|---|---|
| Önce istem | Üç ajan aynı anda çalışır; işçi yöneticinin bulgusundan etkilenmez, bağımsız bakar | İstem isabetsizse işçinin limiti ve sahibin taşıması boşa gider |
| Önce bakış | İstem isabetli, parçalar doğru bölünür | İşçiler bekler, sahip de bekler |

Ölçü tek soru: **"Bulacağım şey görev metnini değiştirir mi?"**

- **Hayır** (araştırma, bağımsız inceleme, sınırları belli parçalar): önce istem. Yönetici istemleri verir, sonra kendi payını yapar.
- **Evet** (kök nedeni bilinmeyen hata, bölünmesi belirsiz iş): kısa bakış. O soru cevaplanınca durulur, istemler hemen yazılır, işin kalanı paralel yürür.
- **Emin değilse** kısa bakış; en çok 5 araç çağrısı.

İstemler hazır olur olmaz sahibe gösterilir, kapanışta yinelenir. Yönetici seçtiği yolu tek cümleyle söyler. Bir işin sonucu ötekinin girdisiyse paralellik zorlanmaz.

## 8. Yapım Sırası

| Adım | Parça | Kabul |
|---|---|---|
| 1 | `core/scripts/is.js`: `yeni`, `gorev`, `kabul`, `durum`; `mod.js` ve `dur.js` muafiyeti | Eksik alan, olmayan ya da gitignore'daki yol, çakışan `Yazılacak` reddedilir; plan değişince görev ve onay düşer; alan dışı yazma yakalanır; muaf istem 0 iş sayılır, sıradan istemler eskisi gibi sayılır |
| 2 | Canlı deneme A: tek işçi, tek görev | Rapor geldi, kabul komutu yönetici elinde geçti |
| 3 | `bus.js limit` | Belgedeki örnekte eksik pencere ve birden çok limit grubu doğru okunur; bayat değer "bilinmiyor"; `agy` yok, girişsiz ve zaman aşımı durumları yedeğe düşer; sıfır fark, örtüşen oturum, sıfırlanan pencere ve 3'ten az örnek tahmin üretmez; yalnız tek penceresi ölçülmüş aday sıralanmaz |
| 4 | `mod.arastirma` notuna onay adımı; `yordam.md` (§7 sırası dahil), Antigravity ve Codex kural metinleri | Not yalnız yeni projenin ilk isteminde çıkar; tek ajanda ek metin 0 bayt |
| 5 | Canlı deneme B: iki işçi, ayrık dosyalar | Sahibin taşıdığı satır sayısı, harcanan token ve ajan başına puan yazılır |

1-4 bir sürüm; sürüm, deneme A geçmeden çıkmaz.

## Maliyet (tahmin, adım 5'te ölçülecek)

| Kalem | Ne zaman | Token |
|---|---|---|
| Her tur | hep | 0 |
| Yeni proje notundaki ek | proje başına bir kez | ~60 |
| Görev yazmak, raporu okumak | görev başına | ~1.500 |
| Plan onayı | büyük iş başına, ajan başına | ~10-20 bin, o ajanın kendi limitinden |

## Bu Plandan Çıkanlar

- **Proje iskeleti:** ayrı iş oldu: [proje iskeleti planı](../2026-12-28-proje-iskeleti/plan.md).
- **Tek kelimeyle taşıma (`görev`, `rapor`):** deneme B'den sonra değerlendirilir. Önkoşul: üst klasörde açılan Antigravity'nin doğru projeyi bulması.

## Bilerek Yapılmayanlar

- Ajanları CLI'dan sürmek: sahip kullanışsız buldu.
- Antigravity limitini yerel sunucudan çekmek: oturum anahtarına dokunur.
- Dosya kilidi: çöken oturum kilidi açık bırakır (plan AH-F).
- Eski rölenin denetçi ve tur zinciri: ölçümde en pahalı kalem oydu.
