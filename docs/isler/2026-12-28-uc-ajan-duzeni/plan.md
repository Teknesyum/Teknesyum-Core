# Plan: Üç Ajanlı Çalışma Düzeni

Durum: onay bekliyor. Dayanak: [arastirma.md](arastirma.md). Dört onay (Claude, Antigravity, Codex, sahip) gelmeden kod yazılmaz.

## Sabit Kısıtlar

- Her turda yüklenen yeni metin yok. Tek ajanla çalışan projede maliyet 0 token.
- Sahip uzun metin taşımaz; istem en çok 5 satır.
- Yeni bağımlılık, sunucu, arka plan süreci yok. Var olan kancalar ve `bus.js` genişler.

## 1. Ne Zaman Kullanılır

| İş | Yol |
|---|---|
| Basit: istek açık, bir oturumda biter, geri alınır | Doğrudan yapılır. Dosya, onay, görev yok. |
| Orta: 5+ dosya, tek ajan | `docs/plan.md` bölümü, sahip onayı (bugünkü K0) |
| Büyük: yeni proje, mimari değişiklik ya da birden çok ajan | Araştırma > plan > üç ajan onayı > sahip onayı > yapım |

Yolu ajan seçer. Kararsızsa küçük olanı seçer ve bir cümleyle söyler.

## 2. İş Klasörü

Büyük işin her kâğıdı tek klasörde, git'te:

```
docs/isler/<tarih>-<ad>/
  arastirma.md
  plan.md
  onay-claude.md  onay-antigravity.md  onay-codex.md
  gorev-01-codex.md        rapor-01-codex.md
  gorev-02-antigravity.md  rapor-02-antigravity.md
```

Her dosyanın tek yazarı var, bu yüzden çakışma olmaz. `.claude/bus/` canlı durum için kalır. `docs/raporlar/` işe bağlı olmayan raporlar için kalır.

## 3. Görev Ve Rapor

Görev dosyası: `Kök` (tam yol), amaç, okunacaklar, yazabileceği dosyalar, dokunmayacağı yerler, kabul komutu, rapor yolu.

Rapor dosyası: `Durum: BİTTİ | TAKILDI`, değişen dosyalar, kabul komutunun ham çıktısı, plandan sapma, açık soru. Özet sayı yazılmaz; sayı çıktının içindedir.

Kurallar:

1. İşçi yalnız kendi dosyalarına yazar, commit atmaz. Yönetici kabul komutunu kendisi koşar, sonra commit'ler.
2. Açık iki görev aynı dosyayı yazamaz. Kaçınılmazsa ikinci görev ayrı worktree'de koşar.
3. Bir görev en çok bir kez geri döner. İkinci redde yönetici işi kendisi bitirir ya da sahibe sorar.

## 4. Taşıma

**Aşama 1, kopyala yapıştır.** `is.js gorev` dosyayı sınar, geçerse şu istemi basar:

```
Kök: C:\...\Proje
Görevin: C:\...\docs\isler\2026-12-28-ad\gorev-01-codex.md
Dosyayı oku, yap, raporu orada yazan yola koy.
Bitince bana yalnız durumu ve raporun tam yolunu yaz.
```

İşçinin cevabı iki satırdır; sahip onu Claude'a yapıştırır.

**Aşama 2, tek kelime.** Dosyaların yeri belli olduğu için yapıştırmaya gerek kalmaz. Sahip işçiye `görev` yazar, kanca o ajanı bekleyen dosyanın yolunu ekler. Claude'a `rapor` yazar, kanca yeni raporların yolunu ekler. Bedeli: yalnız o kelime yazılınca ~40 token (tahmin). Aşama 1 canlıda çalıştıktan sonra yapılır.

## 5. Onay

- Onay dosyasının başı: `Karar: ONAY` ya da `Karar: REVİZYON`, sonra `Plan: <plan.md özeti>` (sha256'nın ilk 12 hanesi).
- Plan değişirse eski onaylar kendiliğinden düşer; `is.js durum` bunu gösterir.
- Revizyon en çok iki tur. Hâlâ anlaşma yoksa görüşler yan yana sahibe gider, kararı o verir.
- Sahip en son onaylar. Onayı yalnız sohbette kendi sözüyle verir; dosyadaki bir satır onun yerine geçmez.

## 6. Limite Göre Dağıtım

`bus.js limit` üç ajanın kalanını tek tabloda basar:

- Codex: oturum dosyasından okunur.
- Claude: terminalde statusline'dan yazılır; masaüstünde yönetici `get_usage` çağırıp yazar.
- Antigravity: sahip söyler (`bus.js limit antigravity 60 80`: kalan 5 saatlik, haftalık).
- Her değerin yanında yaşı durur. Sıfırlanma saati geçmiş ya da 5 saatten eski değer "bilinmiyor" sayılır.

Kalan = 5 saatlik ile haftalıktan küçük olanı. Kural:

| Kalan | Verilecek iş |
|---|---|
| %50 üstü | Büyük |
| %20-50 | Orta ya da küçük |
| %20 altı | İş verilmez; sıfırlanmaya 1 saatten az varsa bekletilir |
| Bilinmiyor | Orta |

Önce iş ajana uygun mu diye bakılır, limit eşitliği bozar. Tablo yalnız dağıtım yapılırken okunur, her turda değil.

## 7. Proje İskeleti

`scaffold.js iskelet` yalnız yeni projede koşar, var olan dosyaya dokunmaz:

```
src/        kod
locales/    tr.json, en.json: ekranda görünen bütün metin
theme/      renk, yazı tipi, boşluk, hareket; kaynağı teknesyum-ui jetonları
assets/     ikon, görsel, yazı tipi dosyaları
tests/
docs/       isler/, raporlar/
etc/        uygulamanın yardımcı yapılandırması
AGENTS.md   en çok 20 satır; CLAUDE.md yalnız @AGENTS.md
```

- Yeni dil, `locales/` içine bir dosya; yeni tema, `theme/` içine bir dosya. Kod değişmez.
- Dilin kendi düzeni kazanır (Cargo, WPF). İskelet boş klasör açmaz, türün gerektirdiğini kurar.
- Denetim: diller arasında eksik anahtar ve kod içinde sabit renk ya da yazı tipi. Arayüz tarafı teknesyum-ui tarayıcısında kalır, Core kopyalamaz.

## 8. Yapım Sırası

| Adım | Parça | Kabul |
|---|---|---|
| 1 | `core/scripts/is.js`: `yeni`, `gorev`, `durum` | Eksik yol, gitignore'daki yol, kabul komutu olmayan görev ve çakışan dosya reddedilir; plan değişince onay düşer |
| 2 | `bus.js limit` | Örnek Codex oturumundan doğru yüzde; bayat değer "bilinmiyor" |
| 3 | `mod.arastirma` notuna onay adımı; `yordam.md`, AG ve Codex kural metinleri | Not yalnız yeni projenin ilk isteminde çıkar; tek ajanda ek metin 0 bayt |
| 4 | `scaffold.js iskelet` | Boş klasörde kurar, dolu klasörde hiçbir dosyayı değiştirmez |
| 5 | Canlı deneme: gerçek küçük bir iş üç ajanla | Üç rapor, sahibin taşıdığı satır sayısı ve harcanan token yazılır |
| 6 | Aşama 2 (`görev` ve `rapor` kelimeleri) | Kelime yoksa 0 bayt |

1-3 bir sürüm, 4 ayrı sürüm. 6, adım 5'in ölçümüne bağlı.

## Maliyet (tahmin, adım 5'te ölçülecek)

| Kalem | Ne zaman | Token |
|---|---|---|
| Her tur | hep | 0 |
| Yeni proje notundaki ek | proje başına bir kez | ~60 |
| Görev yazmak, raporu okumak | görev başına | ~1.500 |
| Plan onayı | büyük iş başına, ajan başına | ~10-20 bin, o ajanın kendi limitinden |

## Bilerek Yapılmayanlar

- Ajanları CLI'dan sürmek: sahip kullanışsız buldu.
- Antigravity limitini yerel sunucudan çekmek: oturum anahtarına dokunur.
- Dosya kilidi: çöken oturum kilidi açık bırakır (plan AH-F).
- Eski rölenin denetçi ve tur zinciri: ölçümde en pahalı kalem oydu.
