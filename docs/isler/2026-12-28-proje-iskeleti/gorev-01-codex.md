Kök: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core
Plan: 245057c59124
Taban: 6034bec
Yazılacak: docs/isler/2026-12-28-proje-iskeleti/arastirma-tema.md
Kabul: node -e "const s=require('fs').readFileSync('docs/isler/2026-12-28-proje-iskeleti/arastirma-tema.md','utf8');for(const h of ['Sonuç','Karşılaştırma','Riskler','Kaynaklar'])if(!s.includes('## '+h))throw Error(h);if(s.split(String.fromCharCode(10)).length>151)throw Error('uzun');if((s.match(/https?:/g)||[]).length<5)throw Error('kaynak az');console.log('tamam')"
Boy: orta
Rapor: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-proje-iskeleti\rapor-01-codex.md

## Görev

Yeni projelerde renk, yazı tipi, boşluk ve hareket `theme/` klasöründen gelecek; yeni tema bir dosya eklemek olacak, kod değişmeyecek. Bunun nasıl kurulacağını araştır. Bağlam: aynı klasördeki plan.md (taslak).

1. `C:\Users\Administrator\Desktop\Projeler\Teknesyum-UI` deposunu oku (yazma): jetonlar nerede, hangi biçimde, web, WPF, Avalonia ve Rust/GPUI hedeflerine bugün nasıl iniyor, ne eksik? `scaffold.js` bugün hangi dosyaları üretiyor?
2. Bu dört hedefte tema dosyasının doğal biçimi ne (CSS değişkeni, ResourceDictionary, GPUI teması)? Tek kaynaktan üretmek mi, her hedefte ayrı dosya mı?
3. Hazır jeton biçimi ve dönüştürücü kullanmaya değer mi (W3C Design Tokens biçimi, Style Dictionary gibi)? Elimizdekine göre kazancı ne?
4. Yazı tipi değiştirmek tek dosyada nasıl olur; dosya gömme ve lisans nerede durur?
5. Uygulama açıkken tema değişebilir mi, her hedefte bedeli ne?

Sonucu `docs/isler/2026-12-28-proje-iskeleti/arastirma-tema.md` dosyasına yaz.

**Kaynak kuralı:** her olgunun yanında onu okuduğun sayfanın ya da dosyanın bağlantısı dursun; okumadığını "doğrulanmadı" diye yaz. Kütüphane bilgisi hafızadan yazılmaz, sürüm ve son yayın tarihi kaynağından alınır. Lisansı yaz.

**Biçim:** en çok 150 satır, Türkçe. Başlıklar tam olarak: `## Sonuç` (en çok 10 satır, önerin ve gerekçesi), `## Karşılaştırma` (tablo), `## Riskler`, `## Kaynaklar`. Kod yazma, kütüphane kurma. Öteki işçinin araştırmasını okuma; ikiniz bağımsız bakıyorsunuz.

## Kurallar

1. Plan "yok" değilse önce özeti sına: `node "C:/Users/Administrator/Desktop/Projeler/Teknesyum-Core/core/scripts/is.js" ozet "C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-proje-iskeleti\plan.md"`. Yukarıdakiyle aynı değilse işe başlama.
2. `git status` çıktısında Yazılacak alanında senin yapmadığın değişiklik varsa işe başlama.
3. Yalnız Yazılacak alanına ve rapora yaz. Commit atma.
4. Raporun ilk satırı `Durum: BİTTİ` ya da `Durum: TAKILDI` olsun. Altına kabul komutunun ham çıktısını, plandan sapmaları ve açık soruları yaz.
