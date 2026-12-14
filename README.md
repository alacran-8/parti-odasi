# Parti Odası

Tarayıcıda oynanan Türkçe parti oyunu. Kurulum yok, ücretsiz: https://parti-odasi.netlify.app

- Biri oda kurar (telefon, TV ya da bilgisayar), diğerleri 4 harfli kodla katılır.
- TV gerekmez; iki telefon yeter. Tek telefonu elden ele vererek de oynanır.
- Bilgi yarışı, blöf, çizim, casus, bomba ve daha fazlası.

## Çalıştırma

Derleme adımı yok. `parti/` klasörünü herhangi bir statik sunucuyla aç:

```
python -m http.server 8765 --directory parti
```

Bağlantı için PeerJS kullanılır, internet gerekir.
