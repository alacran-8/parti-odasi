<p align="center">
  <img src="docs/banner.png" alt="Parti Odası" width="100%">
</p>

<p align="center">
  Tarayıcıda oynanan Türkçe parti oyunu. Kurulum yok, üyelik yok, ücretsiz.
</p>

<p align="center">
  <a href="https://parti-odasi.vercel.app"><img src="https://img.shields.io/badge/Hemen_Oyna-parti--odasi.vercel.app-ffc800?style=for-the-badge" alt="Hemen Oyna"></a>
</p>

## Nasıl oynanır

1. Biri **Oda Kur** der (telefon, TV ya da bilgisayar).
2. Diğerleri QR kodu okutur ya da 4 harfli kodu yazar.
3. Oyun seçilir, herkes kendi telefonundan katılır. En fazla 12 kişi.

TV gerekmez, iki telefon yeter. İsterseniz **tek telefonu** elden ele vererek de oynayabilirsiniz.

<table>
<tr>
<td align="center" width="28%"><img src="docs/ana.png" alt="Telefonda ana ekran"><br><sub>Telefonda ana ekran</sub></td>
<td align="center" width="72%"><img src="docs/lobi.png" alt="Büyük ekranda oda lobisi"><br><sub>Büyük ekranda oda lobisi</sub></td>
</tr>
</table>

## Oyunlar

52 paket, 11 oyun türü:

| Tür | Örnek paketler |
| --- | --- |
| 🃏 Kart | Ben Daha Önce Hiç, Kim Daha Çok, Doğruluk mu Cesaret mi |
| 😳 Blöf | Yalancı Atasözü, Uydur Bakalım, Film Adı Uydur |
| 🧠 Bilgi yarışı | Genel Kültür, Türk Dizileri ve Filmleri, Futbol Bilgisi |
| 🎡 Çark | Şans Çarkı |
| 🗣️ Anlat | Anlat Bakalım, Anlat: Türkiye |
| 🎨 Çizim | Çiz Bakalım |
| 🕵️ Casus | Casus: Mekanlar, Casus: Türkiye |
| 💣 Bomba | Bomba |
| ⚡ Hızlı Buton | Hızlı Buton |
| 🤝 Aynı Kafa | Aynı Kafa, Aynı Kafa: Çiftler |
| 🔢 Sırala | Sırala |

## Teknik

- Saf HTML, CSS ve JavaScript; derleme adımı yok.
- Telefonlar arası bağlantı [PeerJS](https://peerjs.com) (WebRTC) ile; sunucu kodu yok.
- PWA: ana ekrana eklenebilir.

## Çalıştırma

```
python -m http.server 8765 --directory parti
```

Ardından `http://localhost:8765` adresini açın. Oda bağlantısı için internet gerekir. Dosyalar önbelleğe alındıktan sonra tek telefon modu çevrimdışı da çalışır.

## Tarayıcı testi

Yukarıdaki sunucu açıkken, Chrome ve Playwright kurulu bir ortamda depo kökünden `node tests/smoke.cjs` çalıştırın. Test altı ekran boyutunu, form doğrulamasını, tek telefon modunu, paket açılışlarını ve bağlantı hatalarını kontrol eder.
