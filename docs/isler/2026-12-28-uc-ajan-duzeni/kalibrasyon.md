# Kalibrasyon Ölçümü

2026-12-28, bu makinenin oturum kayıtlarından. "Puan", 5 saatlik limitin %1'i. Modeller: Claude Opus 5.6, Codex GPT-6.2 Sol medium.

## 1 Puana Düşen Token

| Ajan | Ölçülen aralık | Yanıt | Önbellek dışı girdi | Önbellek yazma | Önbellek okuma | Çıktı |
|---|---|---|---|---|---|---|
| Claude | 20 puan | 47 | 94 | 847.509 | 6.814.130 | 68.727 |
| Codex | 80 puan | 301 | 546.521 | ayrı verilmiyor | 42.098.499 | 103.679 |

Puan başına toplam token: Claude ~386 bin, Codex ~534 bin. **Bu, iş eşdeğeri değildir:** token türlerinin limitteki ağırlığı bilinmiyor, modeller aynı işi farklı sayıda tokenla yapıyor.

## İş Başına Puan (Codex)

| Görev | Puan | Çağrı |
|---|---|---|
| Plan onayı, ilk tur | en çok 5 | 7 |
| Plan onayı, ikinci tur | 2 | 5 |
| Antigravity limiti araştırması | 3 | 11 |

Ortanca 3 puan. Claude'un aynı aralıktaki 20 puanı bu işleri yönetmeye gitti (onayları okumak, planı düzeltmek, araştırma, görev yazmak); görev başına ayrılmış ölçümü yok. Antigravity'nin hiç ölçümü yok.

## Haftalık Pencere

Codex'te 80 puan haftalığın yaklaşık 12 puanı, Claude'da 20 puan yaklaşık 2 puanı. Yüzdeler tam sayı geldiği için Claude oranı kaba.

## Sınırlar

- Claude tarafında yalnız iki limit okuması vardı, yani tek aralık.
- Aynı hesapta başka oturum ya da başka cihaz çalışırsa puan ona da gider.
- Yüzde tam sayı: 2-3 puanlık bir iş ±1 puan hata taşır.
