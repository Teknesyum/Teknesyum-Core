Durum: BİTTİ

## Kabul

`node test/codex-ad.js` çıkış kodu 0. Ham çıktı:

```text
OK Claude kendi yönetici koltuğunu alır
OK Codex ayrı T0 koltuğunu alır
OK Oturum adı kanca çıktısına ve model bağlamına girmez
OK Ad aynı kaldığında yeni çağrı yapılmaz
OK Sonraki oturum iş adını alır
OK Kısaltılmış otomatik ad işçi adına yer açar
OK Stop otomatik ad tekrar gelirse işçi adını bir kez uygular
OK Sahibin elle koyduğu ad önek taşısa da korunur
OK İlk çağrı başarısızsa istem ilerler ve Stop tekrar dener
OK Resmi çağrı el sıkışır ve doğru oturumu okuyup adlandırır
OK Resmi okumadaki ad için yazma gerekmez: Sahibin adı
OK Resmi okumadaki ad için yazma gerekmez: Kök: C:\Projeler\Çok Uzun Bir…
OK Resmi okumadaki ad için yazma gerekmez: --- Oturum Adlari G01
```

`npm test` sonucu `1012 passed, 0 failed`. `git diff --check` temiz.

## Canlı deneme

- Codex CLI sürümü `0.180.0-alpha.5.1`. Yalnız bu görev oturumunda, ayrı bir `codex app-server --stdio` süreciyle `thread/name/set` çağrısı 51 ms içinde onaylandı ve `thread/read` aynı ölçümde yeni adı döndürdü. Açık uygulamanın kenar çubuğu verisi ilk sorguda, komutun başlatılmasından 427 ms sonra yeni adı gösterdi. Uygulama yeniden başlatılmadı.
- Adaptörün gerçek çağrısı, elle konan deneme adını 52 ms içinde okuyup korudu. İlk satırdan türeyen kısaltılmış ad tekrar verildiğinde adaptör 53 ms içinde `--- Oturum Adlari G01` adını uyguladı. Kenar çubuğu sorgusu bu adı doğruladı.
- Yanıt vermeyen sahte alt süreç 1.767 ms içinde sonlandırıldı. İstem kancasının mevcut çıktısı başarısız adlandırmada da döner.

## Uygulama

- `UserPromptSubmit`, Core'un ürettiği `sessionTitle` değerini yerel adaptörde işler. Güncel ad aynıysa ya da sahibin adı korunacaksa alt süreç açılmaz. Yazma gerekirse `thread/read` ile güncel ad doğrulanır ve `thread/name/set` kullanılır. Ad model bağlamına eklenmez.
- Süreç açmadan karar verebilmek için adaptör Codex oturum dizinindeki son ad kaydını salt okunur kullanır. Adın ilk istem satırına veya gözlenen 60 karakterlik üç noktalı biçimine uyması otomatik ad işaretidir. Adaptörün uyguladığı ad Core durumunda tutulur. Diğer güncel adlar, `--- ` ile başlasalar bile, sahibin adı sayılır ve korunur.
- `Stop`, Codex otomatik adı geri koyduğunda ya da ilk çağrı başarısız olduğunda bekleyen adı bir kez daha dener. Aynı ad görünüyorsa tekrar çağrı yapmaz. Bu akış sahte çağrıyla sınandı.

## Sapmalar ve açık noktalar

- Plan yoktu. Göreve `f3b9bbd` üzerine görev belgelerini ekleyen `c5fd883` sürümünde ve temiz yazma alanıyla başlandı. `hooks.json` için değişiklik gerekmedi.
- `thread/read` yanıtında adın kaynağına ilişkin bir alan görünmedi. Sahibin elle girdiği ad otomatik adla birebir aynıysa ayırt edilemiyor. Okuma ve yazma iki ayrı protokol çağrısı olduğundan, aralarında yapılan eşzamanlı bir elle adlandırma için atomik koruma yok.
- `core/hooks/mod.js` içindeki `ad()` yakın zamanda üretilen adı farklı bir `session_title` üstüne yeniden döndürebiliyor. Adaptör bu durumda yazmayı engeller.
