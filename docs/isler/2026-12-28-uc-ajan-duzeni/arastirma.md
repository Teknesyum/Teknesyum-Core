# Araştırma: Üç Ajanlı Çalışma Düzeni (2026-12-28)

Soru: Claude yönetici, Antigravity ve Codex işçi olsun; sahip yalnız birkaç satır taşısın; iş, limiti çok kalana gitsin. Bunun hangi parçası zaten var, hangisi denenmiş?

## 1. Kendi Tecrübemiz

Kaynak: [röle israfı, 124 sözleşme](../../raporlar/rele-israfi-124-sozlesmelik-olcum.md), [süreç kusurları, 127 sözleşme](../../raporlar/rele-surec-kusurlari-127-sozlesmelik-olcum.md). Röle, 0.16'da bir çıkarma sürümüyle eklentiden atıldı.

| Ölçülen | Ders |
|---|---|
| 124 işin 54'ü ek tur gördü, toplam 72 ek tur | Pahalı olan iş değil, düzeltme turu. Tur sayısına tavan gerekir. |
| Ek turların çoğu koddan değil, rapordaki özet cümlenin veriden kaymasından | Rapor sayı anlatmaz, komutun çıktısını yapıştırır. Yönetici cümleyi değil komutu denetler. |
| Başka makineye giden 5 görev paketinin hiçbirinde kapı yoktu; biri hedefte bulunmayan, gitignore'daki klasöre güvendi | Görev, gönderilmeden önce betikle sınanır: yol var mı, gitignore'da mı, kabul komutu yazılı mı. |
| Danışman kuralı yazılıydı, 14 fırsatın 14'ünde işlemedi | Yalnız yazılı kural işlemez. Betiğin sınayamadığı kural konmaz. |

## 2. Bugün Elde Olan

- `.claude/bus/`: kim etkin, hangi dosyaya dokundu, oturum raporları. Tek ajanda 0 token. Git'e girmez.
- `yordam.md`: başka ajana giden istem `Kök: <tam yol>` ile açılır, yollar tamdır.
- `mod.js`: yeni projenin ilk isteminde "önce araştır" notu.
- `scaffold.js`: lisans, imza, dil rozeti. Klasör iskeleti kurmuyor.
- Eksik olan: görev dosyası, onay kaydı, limit okuması, proje iskeleti.

## 3. Hazır Yöntemler

Depo kitapları `docs/kutuphane/eklenti/` altında; web kaynakları arama özetinden okundu, depoların kendisi açılmadı.

| Kaynak | Alınan | Alınmayan |
|---|---|---|
| spec-kit | Araştırma, plan, görev, yapım sırası | CLI ve şablon ailesi |
| OpenSpec | Onay yalnız anlatılan kapsamı örter; kapsam değişince yeniden sorulur | Her turda yüklenen skill listesi (~300 token) |
| BMAD, Task Master | Yok | Sürekli yük: ~1900 ve tahminen 5-15 bin token |
| [agent-work-mem](https://github.com/daystar7777/agent-work-mem) | Claude, Codex ve Antigravity'yi dosyayla buluşturan en yakın örnek; yaklaşımı doğruluyor | Ortak iş günlüğü: herkesin yazdığı tek dosya |
| [Claude yönetici, Codex işçi yazısı](https://ai-muninn.com/en/blog/claude-code-codex-handoff-protocol) | Yönetici kabul komutunu kendisi yeniden koşar | CLI ile sürme (sahip kullanışsız buldu) |
| [FCoP yazısı](https://dev.to/joinwell52/we-replaced-our-multi-agent-middleware-with-a-folder-48-hours-later-the-ai-invented-6-42a9) | Anlam dosya adında: kim, ne, kaçıncı | Kuyruk klasörleri |
| [handover-sync yazısı](https://dev.to/amanbhandari/handover-sync-multi-agent-coordination-without-a-central-scheduler-20dc) | Tek ortak dosya büyüyünce okunmaz olur; iş başına klasör | Tek SYNC dosyası |

## 4. Limitler Okunabiliyor Mu

| Ajan | Kaynak | Durum |
|---|---|---|
| Codex | `~/.codex/sessions/**/rollout-*.jsonl` içindeki `rate_limits`: 5 saatlik (`window_minutes` 300) ve haftalık (10080) yüzde, sıfırlanma saati | Bu makinede okundu. 0 token. Son Codex turu kadar taze. |
| Claude, terminal | statusline girdisinde `rate_limits.five_hour` ve `seven_day` ([belge](https://code.claude.com/docs/en/statusline)) | Belgede var. Masaüstü uygulaması statusline çizmiyor. |
| Claude, masaüstü | Uygulamanın `get_usage` aracı: 5 saatlik ve haftalık yüzde | Çağrıldı, çalıştı. Yalnız model çağırabilir; kanca ya da betik çağıramaz. |
| Antigravity | Ayarlar > Models & Usage ekranı, CLI'da `/usage` (uygulamanın yerel kılavuzu) | Betikle okunacak resmi yol bulunamadı; [resmi API isteği](https://discuss.ai.google.dev/t/feature-request-official-read-only-quota-api-for-third-party-apps/188769) forumda duruyor. |

Antigravity için topluluk araçları, yerel sunucunun oturum anahtarını süreç satırından çekip belgesiz bir uca soruyor. Önerilmiyor: kimlik bilgisine dokunur, sürüm değişince kırılır, bayat değer döndürdüğü yazılmış. Yerine sahip yüzdeyi bir kez söyler, Core saatiyle yazar.

## 5. Sonuç

Hazır bir araç almak gerekmiyor; en yakın örnekler de aynı kalıpta: iş başına klasör, ajan başına görev ve rapor dosyası, kısa istem. Core'un ekleyeceği, dış örneklerde görmediğimiz iki şey: gönderim öncesi betik denetimi ve plan değişince düşen onay.
