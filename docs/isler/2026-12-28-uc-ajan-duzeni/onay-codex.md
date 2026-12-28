Karar: REVİZYON
Plan: 00716bf8ec94

§3’teki `Boy:` alanı ve §7’deki önce kısa inceleme veya önce görev gönderme seçimi uygulanabilir. §6’daki `agy` yolu, tek başarılı canlı deneme şartıyla uygun. Yapımı engelleyen kusur, §6’nın birim fiyatını doğrulanmamış ölçülerle dağıtım kararı olarak kullanması.

- **Tam sayı yüzdeler.** Gerçekte 0,4 puan harcayan üç küçük iş, ayrı ölçümlerde üç kez 0 görünebilir. Ortanca 0 ise kalan puanı fiyata bölmek tanımsızdır. Haftalık ölçüm daha kaba. 5 saatlik fiyatı haftalığa taşımayın. Her pencereyi ayrı örnekleyin. Sıfır farkı kesin maliyet olarak kullanmayın, yetersiz ölçümde “ölçülmedi” yazın. [Ölçüm, §Haftalık Pencere ve §Sınırlar](kalibrasyon.md#haftalık-pencere)
- **Paralel oturumlar.** Aynı hesapta görev 2, başka oturum 5 puan harcarsa bu görev 7 görünür. `gorev` ile `kabul` arası bekleme ve başka cihazdaki kullanım da farkın içine girer. §6’da başı ve sonu aynı hesap, model grubu, çaba ve sıfırlanma penceresine ait taze ölçümlerle eşleştirin. Hesabın bu aralıkta tek işe ayrıldığı doğrulanamıyorsa örneği dışarıda bırakın. [Plan, §6](plan.md#kalibrasyon) · [Ölçüm, §Sınırlar](kalibrasyon.md#sınırlar)
- **1/3/8 ağırlıkları.** Bir gözlemde üç küçük işin her biri 3 puan tuttuysa formül büyük iş için 24 puan varsayar. Büyük işin 12 veya 30 puan tutması aynı üç örnekle uyumludur. Elde Codex’in üç görev gözlemi, Claude için toplu ölçüm ve Antigravity için sıfır örnek var. Ağırlıklar planlama etiketi olarak kalabilir. [Ölçüm, §İş Başına Puan](kalibrasyon.md#iş-başına-puan-codex)
- **Daha sade yol.** İlk sürümde iki pencereyi ve ölçüm durumunu gösterin, dağıtımı yönetici yapsın. Yeterli temiz örnek birikince aynı boydaki işlerin ortanca puanını hesap ve pencere başına ayrı tahmin edin. Hedef iş için her iki pencerede de yer olup olmadığına bakın. Yalnız karşılaştırılabilir tahminleri sıralayın ve yöneticinin planlama, kabul ve birleştirme payını dağıtımdan önce ayırın. §8/3 kabulüne sıfır fark, örtüşen oturum ve yalnız tek penceresi ölçülmüş aday örneklerini ekleyin.

Plan özeti doğrulandı. Karşı örnekler aritmetiktir, canlı kalibrasyon denemedim.
