Kök: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core
Plan: yok
Taban: 1e470ca
Yazılacak: docs/isler/2026-12-28-antigravity-limiti/rapor-01-antigravity.md
Kabul: node -e "process.exit(/^Durum: (BİTTİ|TAKILDI)/.test(require('fs').readFileSync('docs/isler/2026-12-28-antigravity-limiti/rapor-01-antigravity.md','utf8').replace(/^\uFEFF/,''))?0:1)"
Rapor: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-antigravity-limiti\rapor-01-antigravity.md

# Görev 01: Antigravity Limiti Resmi Yoldan Okunabilir Mi (Antigravity)

Amaç: Claude iş dağıtırken Antigravity'nin 5 saatlik ve haftalık kalanını sahibe sormadan öğrenebilsin.

Claude bir yol buldu: `agy usage --json`. Bulgusu: C:\Users\Administrator\Desktop\Projeler\Teknesyum-Core\docs\isler\2026-12-28-antigravity-limiti\rapor-claude.md. Onu doğru sayma, kaynaktan sına.

## Senin Payın

Sen uygulamanın içindesin; dışarıdan göremediğimizi sen gör:

1. Araçların, kancaların, MCP ya da eklenti arayüzün kalan limiti veriyor mu? Kanca girdisinde `quota` benzeri bir alan var mı?
2. Masaüstü uygulaması ya da IDE, CLI kurmadan limiti veren resmi bir komut ya da dosya sunuyor mu?
3. CLI kurulursa uygulamanın girişini kullanır mı, ayrıca Google girişi mi ister? Belgede ne yazıyor?
4. Uygulama ile CLI aynı 5 saatlik ve haftalık limitten mi düşüyor?

## Sınırlar

- Hiçbir şey kurma, giriş yapma, ayar değiştirme.
- OAuth dosyalarını, anahtarlığı, süreç satırındaki oturum anahtarını okuma. Belgesiz uca istek atma.
- Yalnız rapor dosyasına yaz, commit atma.
- Rapora e-posta, hesap adı ya da gerçek limit yüzdesi yazma; dosya GitHub'a gidiyor.

## Rapor

İlk satır `Durum: BİTTİ` ya da `Durum: TAKILDI`. Sonra en çok 40 satır: her sorunun cevabı ve kaynağı (bağlantı ya da yerel dosya yolu), denediysen komutun çıktısı. Doğrulayamadığına "doğrulanmadı" yaz. Son satır önerin: OTOMATİK OKU ya da SAHİP SÖYLESİN, tek cümle gerekçeyle.

Bitince sahibe iki satır yaz: durum ve raporun tam yolu.
