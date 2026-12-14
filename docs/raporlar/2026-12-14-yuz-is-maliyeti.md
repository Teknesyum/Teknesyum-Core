# 100 İşlik İstem: Akış ve Maliyet (2026-12-14)

Ölçüm: geçici klasörde 100 satırlık `.claude/jobs.md`, `mod.items` ve `dur.jobs` doğrudan çağrıldı.

| Durum | Sonuç |
|---|---|
| 100 madde işaretli istem (`-`, `1.`) | `items` = 100, kapı 100 satır ister |
| Aynı 100 satır işaretsiz düz metin | `items` = 0, kapı hiç devreye girmez |
| Stop kapısı, 100 iş açık | 5598 karakter, 101 satır (~1,5-2 bin token) |
| Stop kapısı, 10 iş açık | 656 karakter |
| Sonraki istemde defter | en çok 12 satır / 600 karakter (~200 token) |

## Akış

1. İstem 100 madde sayılır. Model jobs.md'ye en az 100 satır yazmazsa Stop "eksik" diye turu geri çevirir. Model seçmez, hepsini yazar.
2. Model işledikçe `[x]` koyar. Turu bitirmeye kalktığında açık satırlar Stop gerekçesiyle geri gelir; iş böyle teker teker erir.
3. Tur gerçekten biterse açık kalanlar deftere taşınır, sonraki istemlerde kısaltılmış olarak hatırlatılır.

## Maliyet

- Bir kez: jobs.md yazımı ~2-3 bin çıktı token, işaret başına küçük bir Edit.
- Her Stop reddinde: açık satırların tamamı. Tavan yok; 100 işte ~2 bin token, ve bağlamda kalır.
- Her istemde: defter, tavanlı, ~200 token.

## Bulgu

Stop gerekçesinde tavan yok; defterde 12 satır / 600 karakter tavanı var. Aynı tavan Stop'a konursa 100 işte red başına ~2 bin token yerine ~200 token gider; model sıradaki işleri jobs.md'den zaten okuyabilir.
