# Codex Desktop çok satırlı istem başlığını otomatik ad olarak tanımıyor

## Canlı sonuç

VideoEdit gölge iyileştirme işçi sohbetinin başlığı iki görev turundan sonra hâlâ `Kök: C:\Users\Administrator\Desktop\Projeler\VideoEdit Göre…` idi. Başlığı Codex Desktop üzerinden `--- VideoEdit Gölge İyileştirme` olarak düzelttim. Aynı sohbeti yeniden okuyup yeni başlığı doğruladım.

## Tekrar üretim

İlk istem, sonunda ters eğik çizgi bulunan bir `Kök:` satırı ve ayrı bir `Görevin:` satırıyla başlıyor. Desktop'ta görülen ad 60 karakter. Kök satırının son ters eğik çizgisini almıyor ve ikinci satırdan `Göre` parçasını içeriyor.

Core çalışma kopyası `e105e66` ve kurulu Codex adaptörü `0.96.2` aynı ilk satır kontrolünü kullanıyor. `adapters/codex/hooks/titles.js:54` ilk satırı alıyor ve yalnız onun tam hâlini veya 60 karakterlik kısaltmasını kabul ediyor. `prepare()` bu denetimi geçemeyen mevcut adı elle konmuş sayıyor. `applyName()` de sunucu okumasında aynı denetimi kullanıyor.

Canlı olaydan alınan istem ve adla `prepare('UserPromptSubmit', …)` tekrar üretimi:

| Verilen oturum adı | Elle konmuş ad gibi korundu | Adlandırma çağrısı |
|---|---|---|
| İstemin tam ilk satırı | Hayır | 1 |
| Desktop'ın gösterdiği `Kök: …VideoEdit Göre…` | Evet | 0 |
| `Sahibin adı` | Evet | 0 |

`node test/codex-ad.js` mevcut 13 kontrolü geçti. Canlı örnek mevcut test kapsamının dışında kalıyor. Bu tekrar üretimi, gözlenen ad adaptöre ulaştığında yanlış sınıflandığını doğruluyor. Canlı turda kancanın hangi değeri aldığı ayrıca kaydedilmedi.

## Core için takip

Kök ve görev satırlarını birleştiren otomatik başlık biçiminin tam örneğini test girdisine ekle. Aynı girdiyi hem `prepare()` hem sunucudan gelen `thread.name` denetiminde kullan. Kullanıcının elle verdiği yakın ama farklı adın korunduğunu da sınamaya devam et. Core kaynak kodu bu bildirim kapsamında değiştirilmedi.
