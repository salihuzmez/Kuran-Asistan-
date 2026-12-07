# Kur’an Asistanı

Hem çocuklar hem yetişkinler için Kur’an öğrenme yolculuğunu küçük ve düzenli adımlarla destekleyen, mobil uyumlu bir web uygulaması.

## Proje yapısı

```text
.
├── app.js                  # Ders etkileşimleri, sesli okuma ve yerel ilerleme kaydı
├── adult-modules.js        # Tecvid kartları ve hatim/ezber ilerleme çizelgesi
├── cocuklar.html           # Çocuklara özel öğrenme sayfası
├── icons/
│   └── icon.svg            # PWA uygulama simgesi
├── index.html              # Ana sayfa ve uygulama arayüzü
├── learning.js             # Elifba kartları, günlük seri ve puan sistemi
├── manifest.webmanifest    # Ana ekrana ekleme / PWA ayarları
├── practice.js             # ar-SA konuşma tanıma, metin karşılaştırma ve TTS
├── service-worker.js       # Çevrimdışı uygulama kabuğu
├── sureler-data.js         # Namaz surelerinin Arapça, okunuş ve anlam içerikleri
├── sureler.html            # Sure seçimi ve okuma ekranı
├── sureler.js              # Kelime TTS, sure oynatımı ve tamamlama ödülü
├── styles.css              # Mobil öncelikli responsive tasarım
└── yetiskinler.html        # Yetişkinlere özel öğrenme sayfası
```

## Çalıştırma

Statik dosyaları bir HTTP sunucusu üzerinden yayınlayın. Örneğin Python yüklüyse proje klasöründe:

```sh
python3 -m http.server 8000
```

Bilgisayarda `http://localhost:8000` adresini açın. Bu basit sunucu arayüzü bilgisayarda denemek içindir; Android telefonda yalnızca yerel ağ IP adresiyle HTTP üzerinden açmak PWA özelliklerini etkinleştirmez. Service worker, çevrimdışı kullanım ve ana ekrana yükleme için uygulamayı HTTPS üzerinden yayınlayın (veya geliştirme sırasında cihazın kendisinde `localhost` kullanın). Android Chrome gibi desteklenen tarayıcılarda uygulamayı tarayıcı menüsünden ana ekrana ekleyebilirsiniz.

Mikrofon ve Web Speech API özellikleri için HTTPS/localhost, mikrofon izni ve tarayıcıda Arapça (`ar-SA`) konuşma tanıma desteği gerekir. Desteklenmeyen tarayıcılarda okunan metin elle girilebilir. Ses tanıma metin eşleşmesini kontrol eder; tecvid/mahreç için gerçek bir yapay zekâ ya da ses analizi servisi bu başlangıç sürümüne bağlı değildir.

## İlk sürüm

- Ana sayfa: devam edilen ders, öğrenme yolları, günün ayeti ve haftalık ilerleme
- Çocuklar ve yetişkinler için ayrı başlangıç sayfalarına yönlendiren belirgin menü kartları
- Her iki bölümde de harfe dokununca adını, okunuşunu ve telaffuz ipucunu gösteren interaktif Elifba kartları
- Günlük giriş serisi, her yeni harf için puan ve her 50 puanda bir yıldız; bilgiler cihazda `localStorage` ile saklanır
- Çocuklar için görevlerden XP, seviye ilerlemesi, kilit açılan rozetler, konfeti ve Web Audio/TTS tebrikleri
- Mikrofonla Arapça okuma denemesi, kelime eşleşme yüzdesi, yanlış/eksik kelime vurgusu ve Arapça TTS
- Fâtiha, Fîl, Kureyş, Mâûn, Kevser, Kâfirûn, Nasr, Tebbet, İhlâs, Felak ve Nâs sureleri; kelimeye dokunarak TTS ve ayet ayet sure oynatımı
- Sure dinlemesini tamamlayana sure başına tek seferlik 10 puan bonus; çocuk modunda ayrıca XP
- Yetişkinler için Med, Tenvin, İzhar, İdgam, İklab, İhfa ve Kalkale örneklerini seslendiren tecvid kartları
- Yetişkinler için 30 cüz ve 11 surelik ezber çizelgesi; tamamlanma yüzdesi cihazda `localStorage` ile saklanır
- Ders penceresi ve ders tamamlandığında ilerlemenin güncellenmesi
- İlerleme bilgilerinin cihazda `localStorage` ile saklanması
- Tarayıcı destekliyorsa ayetin Arapça metnini sesli okutma
- PWA manifesti, ana ekrana yükleme istemi ve çevrimdışı uygulama kabuğu
