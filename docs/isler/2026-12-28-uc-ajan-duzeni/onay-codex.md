Karar: ONAY
Plan: 6702faefb081

İlk turdaki itirazlar işlendi. §1 iş boyutunu etki ve bağımlılığa bağlıyor. §3 ve §5 görevi plan özeti, taban commit’i ve yazma kapsamıyla ilişkilendiriyor. §6 belgeli kota okumasını birincil yol yapıyor ve sabit yüzde eşiklerini kaldırıyor. §7 tek işçiyle denemeyi kota işinden önceye alıyor. Proje iskeleti ayrı plana taşınmış.

Yapımı engelleyen yeni bir kusur görmedim. Uygulamada iki küçük netleştirme yeterli.

- §3 ve §7/1 kapsamında yönetici kabul komutunu koştuktan sonra, commit’ten önce yazma kapsamını tekrar denetlesin. Böylece yönetici testinin ürettiği dosyalar da görülür. Kapsam dışı bulgu kabulü durdursun ve commit yalnız görev dosyalarını içersin.
- §5’te görev ve onay için aynı özet biçimi kullanılsın. LF’ye çevrilmiş metnin SHA-256 özetinin ilk 12 hanesini doğruladım. §6’da kota yüzdesi, uygun adaylar arasında yöneticiye yardımcı bir sinyal olarak kalsın.

Planı ve özeti doğruladım. Bu turda canlı kota sorgusunu ve çok istemcili denemeyi çalıştırmadım.
