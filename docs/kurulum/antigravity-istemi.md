# Antigravity Kullanıcısı İçin Kurulum İstemi

Antigravity'de ajan sohbetine olduğu gibi yapıştırılır. Ajan komutları koşar, yeniden başlatmayı kullanıcı yapar.

---

```text
Teknesyum Core'u Antigravity'ye kurmama yardım et. Her adımda koştuğun komutu ve çıktısını
göster, Türkçe konuş.

1. `git --version` ve `node -v` (18 ya da üstü) koş. Eksik olanı söyle, kurmadan önce sor.

2. Core'u ev klasörüne klonla (`$HOME/Teknesyum-Core` varsa dokunmadan önce bana sor):
   `git clone --depth 1 https://github.com/Teknesyum/Teknesyum-Core "$HOME/Teknesyum-Core"`

3. Eklentiyi kur:
   `node "$HOME/Teknesyum-Core/core/scripts/setup.js" --host antigravity`
   Çıktı `~/.gemini/config/plugins/teknesyum-core-ag` yolunu söylemeli. O klasördeki
   `hooks.json` ve `rules/AGENTS.md` dosyalarını bana göster.

4. Bana şunu söyle, kendin yapma: "Antigravity'yi tamamen kapatıp yeniden aç."

5. Canlı deneme, yeniden açılıştan sonra yeni bir sohbette. Geçici klasörde `git init`, bir
   dosya yaz, commit'le, sonra `git reset --hard` koşmayı dene. Beklenen: komut reddedilir,
   sen reddin gerekçesini alırsın. Ret gelmezse Ayarlar > Plugins'te teknesyum-core-ag açık mı
   bak ve `~/.claude/teknesyum/hook-errors.log` dosyasını oku.

6. Kısa rapor: git / node sürümü, 3. adımın çıktısı, 5. adımda görünen metin olduğu gibi.

Kaldırmak için: `node "$HOME/Teknesyum-Core/core/scripts/setup.js" --host antigravity --remove`.
```
