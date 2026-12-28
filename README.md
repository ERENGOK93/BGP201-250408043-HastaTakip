# Hasta Takip Uygulaması (Onkoloji Takip Asistanı)

**Ders:** BGP 201 Mobil Programlama — Dönem Projesi  
**Öğrenci:** Eren Gök  
**Öğrenci No:** 250408043  
**Depo:** `BGP201-250408043-HastaTakip`
**Proje Sunumu:** [Hasta Takip Uygulaması Sunumu (PDF)](./docs/HastaTakip-Sunum.pdf)
---

## Uygulamanın Amacı
Onkoloji tedavisi gören hastaların günlük tedavi süreçlerini, ilaç takibini, aldığı-çıkardığı (AÇT) sıvı dengesini, tahlil sonuçlarını ve evde bakım rehberlerini tek bir mobil uygulama üzerinden düzenli şekilde takip edebilmelerini sağlamak.

---

## Özellik Listesi
* **Kimlik Doğrulama (Firebase Auth):** E-posta ve şifre ile kayıt olma, giriş yapma ve güvenli çıkış işlemleri.
* **Navigasyon (Stack + Bottom Tabs):** React Navigation ile 9 ekranlı akıcı geçiş yapısı (Giriş, Kayıt, Ana Sayfa, Tedavi Hazırlık, Ameliyat Hazırlık, AÇT & Evde Bakım, Tahliller, Profil, Profil Detay).
* **Harici REST API Entegrasyonu:** Open-Meteo API üzerinden Ankara için anlık sıcaklık, rüzgar ve UV indeksi çekilerek tedaviye uygun günlük uyarı gösterimi (yükleniyor, hata ve aşağı çekip yenileme destekli).
* **Bulut Veritabanı (Firebase Firestore CRUD):** Aldığı-Çıkardığı (AÇT) sıvı kayıtlarının kullanıcıya özel olarak eklenmesi, listelenmesi, `+50 ml` ile güncellenmesi ve silinmesi.
* **Dinamik Liste, Arama ve Filtreleme (`FlatList`):** Kan ve idrar tahlillerinde anlık metin arama ve "Tüm Değerler / Referans Dışı" filtrelemesi.
* **Form Doğrulama ve Klavye Yönetimi:** Giriş, kayıt ve özel AÇT ekleme formlarında boş/hatalı veri kontrolü ve kullanıcı dostu uyarı mesajları.
* **Cihaz Donanımı (Bonus — Kamera/Galeri & İzin Yönetimi):** `expo-image-picker` ile tahlil/reçete fotoğrafı çekme veya galeriden seçme, izin reddi durumunda uyarı gösterimi.
* **Pull-to-Refresh (Bonus):** Ana Sayfa ve AÇT ekranlarında aşağı çekerek güncel verileri yenileme.

---

## Kullanılan Kütüphaneler ve API'ler
* **Framework & Dil:** React Native (Expo), TypeScript
* **Navigasyon:** `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`, `react-native-screens`, `react-native-safe-area-context`
* **Arka Uç & Veritabanı:** `firebase` (Authentication & Cloud Firestore)
* **Donanım & İkonlar:** `expo-image-picker`, `@expo/vector-icons`
* **Harici API:** [Open-Meteo Weather API](https://open-meteo.com/)

---

## Kurulum ve Çalıştırma Adımları

1. Depoyu klonlayın ve proje klasörüne girin:
   ```bash
   git clone [https://github.com/ERENGOK93/BGP201-250408043-HastaTakip.git](https://github.com/ERENGOK93/BGP201-250408043-HastaTakip.git)
   cd BGP201-250408043-HastaTakip
   ```

2. Bağımlılıkları kurun:
   ```bash
   npm install
   ```

3. Proje ana dizininde `.env` dosyası oluşturun ve kendi Firebase proje bilgilerinizi girin:
   ```env
   EXPO_PUBLIC_FIREBASE_API_KEY=your_api_key
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   EXPO_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```

4. TypeScript kontrolünü yapın ve uygulamayı başlatın:
   ```bash
   npx tsc --noEmit
   npx expo start
   ```

5. Açılan QR kodu telefonunuzdaki **Expo Go** uygulamasıyla okutun.

---

## Ekran Görüntüleri

| Giriş Ekranı | Kayıt Ekranı | Profil Ekranı |
| :---: | :---: | :---: |
| ![Giriş](docs/giris.jpeg) | ![Kayıt](docs/kayit.jpeg) | ![Profil](docs/profil.jpeg) |

| Ana Sayfa (Üst) | Ana Sayfa (Orta) | Ana Sayfa (Alt) |
| :---: | :---: | :---: |
| ![Ana Sayfa 1](docs/anasayfa.jpeg) | ![Ana Sayfa 2](docs/anasayfa2.jpeg) | ![Ana Sayfa 3](docs/anasayfa3.jpeg) |

| AÇT & Sıvı Takibi (Üst) | AÇT & Sıvı Takibi (Alt) | Tahliller & Kamera/Galeri |
| :---: | :---: | :---: |
| ![AÇT 1](docs/act.jpeg) | ![AÇT 2](docs/act2.jpeg) | ![Tahliller](docs/tahliller.jpeg) |

| Evde Bakım | Beslenme Rehberi |
| :---: | :---: |
| ![Bakım](docs/bakim.jpeg) | ![Beslenme](docs/beslenme.jpeg) |

---

## Demo Videosu
- [Uygulama Demo Videosunu İzle (Google Drive)](https://drive.google.com/file/d/1_XhtJbpbHURbwTBMcvVnd8qdkEtcxWoV/view?usp=sharing)
- Ayrıca repo içi kopya: `docs/demo.mp4`

---

## Yapay Zekâ Kullanım Beyanı
Bu projenin geliştirme sürecinde TypeScript tip tanımlamaları, Firebase/Firestore entegrasyonu, hata ayıklama ve arayüz bileşenlerinin düzenlenmesi aşamalarında yapay zekâ araçlarından (Gemini) yardımcı kaynak olarak faydalanılmıştır. Üretilen tüm kodlar incelenerek projeye uyarlanmış ve test edilmiştir.
