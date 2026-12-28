# Antigravity Limiti: Claude'un Bulgusu

Durum: BİTTİ. Komut bu makinede çalıştı; sonuç "Canlı Deneme" bölümünde.

Soru: Antigravity'nin 5 saatlik ve haftalık limitini betikle okumanın resmi bir yolu var mı?

**Cevap: var.** İlk araştırmada "bulunamadı" yazmıştım; yanlıştı. O araştırma yerel kılavuza dayanıyordu, kılavuz yalnız etkileşimli `/usage` komutunu anlatıyor.

## Yollar

| Yol | Kaynak | Not |
|---|---|---|
| `agy usage --json` | [Google belgesi](https://antigravity.google/docs/cli/commands/usage/), [komut başvurusu](https://antigravity.google/docs/cli/reference/) | Sürüm 1.5.22 ile geldi. Belge "betikler için" diyor. API anahtarıyla girişte çalışmaz. |
| Durum satırı betiğine gelen JSON'daki `quota` alanı | [Google belgesi](https://antigravity.google/docs/cli/statusline/) | `remaining_fraction`, `reset_time`, `reset_in_seconds`. Yalnız CLI açıkken gelir; masaüstü uygulaması kullanan için işe yaramaz. |

Kullanıcı örneğinde kova adları `gemini-5h`, `gemini-weekly`, `3p-5h`, `3p-weekly` ([kayıt 543](https://github.com/google-antigravity/antigravity-cli/issues/543)). Bu, durum satırının verisi; `agy usage --json` çıktısının tam biçimini belgede bulamadım.

## Kurallar İzin Veriyor Mu

Kaynaklar tam örtüşmüyor:

- **SSS (Google'ın sayfası):** değiştirilmemiş CLI'ı başsız kipte, başka bir araçtan çağırarak da koşmak serbest. OAuth anahtarını üçüncü taraf yazılımda kullanmak yasak. [SSS](https://antigravity.google/docs/faq/)
- **Kayıt 543, 22 Aralık:** depo ortağı komutu "betik ve otomasyon için" diye duyurdu.
- **Forum, 23 Kasım:** bir yanıtlayan, uygulamanın `agy -p /usage` komutunu sarmasını ya da düzenli yoklamasını "desteklenmiyor" saydı; kullanıcının kendi terminalinde koşmasını uygun buldu. [Konu 203369](https://discuss.ai.google.dev/t/203369)

Okumam: iş dağıtılırken tek sefer koşmak SSS'ye uyuyor. Zamanlayıcıyla yoklamak yapılmamalı.

## Canlı Deneme

2026-12-28, Windows 11, `agy` 1.6.4 (winget, `Google.AntigravityCLI`):

- `agy usage --json` çıkış kodu 0, 3,6 saniye, `num_turns` 0, token 0.
- Ayrı Google girişi istemedi. Çıkıştan sonra `agy` süreci kalmadı.
- Dört kova geldi: `gemini-weekly`, `gemini-5h`, `3p-weekly`, `3p-5h`. Yol: `command.data.groups[].buckets[]`; alanlar `id`, `window`, `remaining_fraction`, `reset_time`. Hiç kullanılmamış kovada `reset_time` yok.
- `remaining_fraction` tam sayı yüzde değil, ondalıklı; küçük işler de ölçülebilir.
- Neon, `Gemini Models` grubunda.

## CLI Dışında Yol

Resmi ve betikle okunabilen başka yol bulunamadı:

- Masaüstü uygulaması ve IDE eklentileri limiti yalnız ekranda gösteriyor; kanca girdisinde de yok ([Antigravity raporu](rapor-01-antigravity.md)).
- Durum satırı verisi de CLI'ın parçası.
- Uygulamanın yerel sunucusuna ya da OAuth anahtarına dokunmak [koşullara](https://antigravity.google/terms/) aykırı; yapılmadı.
- Ekran görüntüsünden okumak ya da sahibin yazması mümkün; ilki pahalı, ikincisi yedek yol.

## Doğrulanmayan

CLI ile uygulamanın aynı limiti gösterdiği belgede yazıyor; ekrandaki sayıyla karşılaştırılmadı.
