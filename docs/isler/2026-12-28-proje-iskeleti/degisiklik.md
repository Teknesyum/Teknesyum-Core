# Değişiklik: İlk Onay Turu

Plan `0d88afdbb1f9` için iki karar da REVİZYON: [Codex](onay-codex.md), [Antigravity](onay-antigravity.md). Bu dosyalar ikinci turda yenilenir; ilk halleri git geçmişindedir.

| İtiraz | Kimden | Sonuç |
|---|---|---|
| WPF `JsonFileLoader` `locales/tr.json` okumuyor | İkisi | Alındı, §2: şablonda küçük yükleyici |
| Tema kabulü Teknesyum-UI'ye bağlı, sıra çelişiyor | İkisi | Alındı, §6: iki aşama |
| Teknesyum-UI'de tema klasörü, `rust` hedefi, canlı geçiş yok | Codex | Alındı, §4: sözleşme ve sürüm sabitleme |
| Web'de sarmalayıcı fazla | İkisi | Alındı, §2 |
| Rust `%{ad}`, `build.rs`, görünüm yenileme | Codex | Alındı, §2 |
| `.csproj` jokeri, `import.meta.glob` | Antigravity, Codex | Alındı, §2 |
| Çoğul anahtar kuralı | Antigravity | Alındı, §2 |
| `CA1303` kapı olmasın | Codex | Alındı, §5 |
| `etc/` ve `docs/` alt klasörleri ihtiyaçta açılsın | Antigravity | Alındı, §1 |
| Kabul ölçümleri açık yazılsın | Codex | Alındı, §6 |

Yapım notları: Rust'ta I/İ için `icu_casemap` yerine küçük işlev; .NET'te `{0}` biçimlemesinde argüman sırası dillere ortak, yer değiştiren iki yer tutucu ekranda sınanır; `t!` anahtar denetimini kaybettiği için eksik anahtarı Node denetimi yakalar.
