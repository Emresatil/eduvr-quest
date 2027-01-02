# EduVR Quest — K12 ve Yükseköğretim İçin Oyunlaştırılmış VR Eğitim ve Simülasyon Portalı

**EduVR Quest**, K12 ve yükseköğretim öğrencilerinin **Unity tabanlı VR eğitim simülasyonlarını**, **tarayıcı içi gerçek 3D WebGL (`Three.js`) interaktif laboratuvarlarını** veya **60 Saniye Yıldırım Arenası** turlarını tamamlamalarını; sunucu tarafında hesaplanan **XP, Quest Altını, 5 seviye, 7 otomatik rozet, 3 yıldızlı modül derecelendirmesi, günlük seri (streak) + Seri Koruma Kalkanı, 7 günlük ödül sandığı, sanal mağaza, süreli görevler, takım/sınıf liderlik tablosu ve QR kodlu başarı sertifikaları** ile oyunlaştıran full-stack bir Next.js web portalıdır.

- **Canlı Yayın (Production URL):** https://eduvr-quest.vercel.app

---

## Projenin Amacı ve Hedef Kullanıcısı

- **Hedef Roller:**
  - **Öğrenci (`PLAYER`):** K12 ve yükseköğretim düzeyindeki 27 gerçek VR/web simülasyonunu (interaktif 3D WebGL laboratuvar + refleks/eşleştirme + canlı soru turu) ve 60 Saniye Yıldırım Arenası'nı tamamlar; sınıf/takım davet koduyla (`SINIF-XXXX`) sınıfına katılır; 6 haneli tek kullanımlık **VR Hızlı PIN** ile gözlüğünde şifresiz oturum açar; XP, Quest Altını, yıldız, rozet, mağaza kozmetiği ve QR kodlu sertifika kazanır.
  - **Öğretmen (`TEACHER`):** Kurumuna bağlı sınıflar/takımlar oluşturur, davet kodu paylaşır, sınıfındaki VR gözlüklerinin (`GOZLUK-01..04`) canlı durumunu yönetir, modül bazlı performans analitiğini inceler ve **Excel (UTF-8 CSV) / PDF** raporu alır.
  - **Yönetici (`ADMIN`):** Tüm modül kataloğunu, rozet kurallarını, süreli görevleri (ekleme, düzenleme, silme), VR cihaz envanterini, **Canlı Unity VR API Test Konsolu**'nu ve tüm kurum analitiğini yönetir.
- **Oyunlaştırılan Gerçek Etkinlik:** Öğrencilerin Fen & Laboratuvar, Matematik & Geometri, Dil & İletişim ve Mühendislik & Teknoloji alanlarındaki 27 gerçek VR veya web simülasyon deneyini tamamlaması.
- **Çift Kanallı Çalışma Modeli:**
  1. **Unity VR Entegrasyonu (`POST /api/vr/pair` & `POST /api/vr/sessions`):** Öğrenci profilinden ürettiği 6 haneli tek kullanımlık PIN veya VR Kodu (`EDU-4921`) ile Unity gözlüğünde şifresiz eşleşir; simülasyon bittiğinde `EduVRQuestClient.cs` sonucu doğrudan sunucuya iletir ve bağlı `VrDevice` kaydının son oynanan modül/öğrenci durumu canlı güncellenir.
  2. **Web 3D Oyun Modu & Yıldırım Arenası:** VR gözlüğü olmayan öğrenciler her modüldeki **Three.js 3D WebGL** interaktif laboratuvarlarını (360° döndürülebilir yörünge gözlemevi, optik lazer aynası, devre masası + X-Ray wireframe, hidrolik terazi, moleküler ısı beheri, dönen eko-ada, 3'lü hologram kaideler), refleks/eşleştirme ve canlı soru turlarını veya `/arena` 60 saniye hız düellosunu doğrudan tarayıcıdan oynayabilir.
- **Sunucu Güvenliği:** İstemci (tarayıcı veya Unity) yalnızca tamamlanan eylem ve yanıt bilgisini gönderir; kazanılacak XP, Quest Altını, seviye, seri, rozet, görev ilerlemesi ve sertifikaların tamamı **yalnızca sunucuda** hesaplanır.

---

## Teknoloji Yığını

- **Framework:** Next.js `16.5.0` (App Router, Cache Components, Proxy) + React `19.3.1` + TypeScript
- **Stil & 3D / Animasyon:** Tailwind CSS `4.3.3` (Responsive + Dark/Light Mode + `@media print`), `three` (WebGL 3D Laboratuvarlar, `next/dynamic` lazy-load), `motion`, `canvas-confetti`, `lucide-react`, Web Audio API sentezli ses efektleri
- **Veritabanı:** PostgreSQL (Neon — PgBouncer havuzlu çalışma anı) + Prisma ORM (`6.19.3`)
- **Kimlik Doğrulama & Güvenlik:** Auth.js (`next-auth` v5) + `bcryptjs` + Zod (`zod`)
- **Doğrulama & QR:** `qrcode` (sunucu tarafı QR sertifika doğrulama)

---

## Veritabanı Mimarisi (ER Diyagramı)

Şema (`prisma/schema.prisma`) kurum, sınıf/takım, VR cihaz yönetimi, oyunlaştırma, sanal mağaza ve QR sertifikasyon için birbirine ilişkili **15 tablodan** oluşur:

```mermaid
erDiagram
    Institution ||--o{ User : "barindirir"
    Institution ||--o{ Classroom : "sahiptir"
    Institution ||--o{ VrDevice : "tanimlar"
    User ||--o{ Classroom : "yonetir (TEACHER)"
    Classroom ||--o{ User : "icerir (PLAYER)"
    Classroom ||--o{ VrDevice : "baglar"
    User ||--o{ SessionAttempt : "tamamlar"
    User ||--o{ PointLog : "kazanir"
    User ||--o{ UserBadge : "kazanir"
    User ||--o{ UserQuest : "ilerler"
    User ||--o{ VrPairingPin : "uretir"
    User ||--o{ Certificate : "hak_eder"
    User ||--o{ UserShopItem : "satin_alir"
    VrDevice ||--o{ VrPairingPin : "eslesir"
    SimulationModule ||--o{ SessionAttempt : "icerir"
    Badge ||--o{ UserBadge : "verilir"
    Quest ||--o{ UserQuest : "atanir"
    ShopItem ||--o{ UserShopItem : "icerir"

    Institution {
        string id PK
        string name
        string code UK
        string city
        datetime createdAt
    }

    Classroom {
        string id PK
        string name
        string joinCode UK
        enum educationLevel "K12 | HIGHER_ED"
        string institutionId FK
        string teacherId FK
        datetime createdAt
    }

    User {
        string id PK
        string name
        string email UK
        string passwordHash
        enum role "PLAYER | TEACHER | ADMIN"
        enum educationLevel "K12 | HIGHER_ED"
        string vrCode UK
        int totalXp
        int coins
        int level
        int currentStreak
        int longestStreak
        int streakFreezes
        string equippedFrame
        string equippedTitle
        int chestStreak
        datetime lastChestClaimAt
        datetime lastActivityAt
        string institutionId FK
        string classroomId FK
        datetime createdAt
    }

    SimulationModule {
        string id PK
        string slug UK
        string title
        enum category "SCIENCE | MATH | LANGUAGE | ENGINEERING"
        enum levelBand "K12 | HIGHER_ED"
        enum difficulty "EASY | MEDIUM | HARD"
        int baseXp
        string unitySceneKey
        boolean isActive
    }

    SessionAttempt {
        string id PK
        string userId FK
        string moduleId FK
        enum source "WEB | UNITY_VR"
        int scorePercent
        int durationSeconds
        int earnedXp
        boolean passed
        datetime completedAt
    }

    PointLog {
        string id PK
        string userId FK
        int amount
        string reason
        enum sourceType "SESSION | BONUS | STREAK | QUEST"
        string referenceId
        datetime createdAt
    }

    Badge {
        string id PK
        string code UK
        string name
        enum ruleType
        int ruleThreshold
        enum ruleCategory
    }

    UserBadge {
        string id PK
        string userId FK
        string badgeId FK
        datetime earnedAt
    }

    Quest {
        string id PK
        string title
        enum targetCategory
        int targetCount
        int minScorePercent
        int rewardXp
        datetime startsAt
        datetime endsAt
        boolean isActive
    }

    UserQuest {
        string id PK
        string userId FK
        string questId FK
        int progress
        boolean completed
        datetime completedAt
    }

    VrDevice {
        string id PK
        string deviceCode UK
        string label
        enum status "IDLE | ACTIVE | MAINTENANCE"
        string institutionId FK
        string classroomId FK
        string lastStudentName
        string lastModuleTitle
        datetime lastSeenAt
    }

    VrPairingPin {
        string id PK
        string pin UK
        string userId FK
        string deviceId FK
        datetime expiresAt
        datetime usedAt
    }

    Certificate {
        string id PK
        string verifyCode UK
        string uniqueKey
        string userId FK
        string title
        enum type "CATEGORY_MASTERY | LEVEL_MILESTONE"
        enum category
        int levelReached
        datetime issuedAt
    }

    ShopItem {
        string id PK
        string code UK
        string name
        enum category "AVATAR_FRAME | PROFILE_TITLE | POWERUP"
        int priceCoins
        string rarity
        boolean isActive
    }

    UserShopItem {
        string id PK
        string userId FK
        string itemId FK
        datetime purchasedAt
    }
```

---

## Oyunlaştırma Kuralları

> **Sunucu Güvenliği & Anti-Spam:** Tüm XP, Quest Altını, seviye, seri, rozet, görev ve sertifika hesaplamaları sunucuda atomik Prisma transaction içinde gerçekleştirilir. Aynı modül için `60 sn`, Yıldırım Arenası için `40 sn` anti-spam bekleme süresi uygulanır.

### 1. Eylem → Puan (XP) ve Quest Altını Tablosu
| Eylem / Bonus | Koşul | Kazanılan XP | Kazanılan Altın (`🪙`) |
| :--- | :--- | :---: | :---: |
| **Kolay Modül Tamamlama** | Başarı ≥ `%60` | `+60 XP` | `+20 Altın` |
| **Orta Modül Tamamlama** | Başarı ≥ `%60` | `+100 XP` | `+35 Altın` |
| **Zor Modül Tamamlama** | Başarı ≥ `%60` | `+140 XP` | `+50 Altın` |
| **Yüksek Başarı Bonusu** | Başarı `%90 – %99` | `+30 XP` | `+10 Altın` |
| **Tam Puan Bonusu** | Başarı `%100` | `+50 XP` | `+20 Altın` |
| **Unity VR Doğrulama Bonusu** | Oturum `UNITY_VR` kaynağından gelirse | `+25 XP` | `+15 Altın` |
| **Günlük Seri (Streak) Bonusu** | 2+ günlük seride günün ilk başarılı oturumu | `+10 × gün` *(maks. `+70 XP`)* | — |
| **Süreli Görev Tamamlama** | Yönetici tarafından açılan görevin koşulu sağlanınca | `+150` – `+200 XP` | `+40 Altın` |
| **60 Saniye Yıldırım Arenası (`/arena`)** | Doğru başına `+15 XP` + 3+ kombo (`×6`) + `%80` isabet (`+30`) | Maks. `+250 XP / tur` | `+6/doğru` *(maks. `+100 Altın`)* |
| **7 Günlük Ödül Sandığı (`/profile`)** | Art arda her gün 1 kez açılır *(7. günde +1 Seri Kalkanı)* | — | `+25` → `+100 Altın` |

### 2. Seviye Eşikleri ve Avatar Çerçeveleri (5 Seviye)
| Seviye | Ünvan | Varsayılan Çerçeve | Minimum Toplam XP |
| :---: | :--- | :--- | :---: |
| **1** | Meraklı Kaşif | Gri Çerçeve | `0 XP` |
| **2** | Simülasyon Gezgini | Mavi Çerçeve | `250 XP` |
| **3** | Laboratuvar Uzmanı | Mor Çerçeve | `600 XP` |
| **4** | Akademik Yıldız | Altın Çerçeve | `1100 XP` |
| **5** | Baş Bilgin | Parlayan Prizma | `1800 XP` |

### 3. Otomatik Rozetler Tablosu (7 Rozet — Rozet → Koşul)
| Rozet Adı | Sistem Kodu | Kural Tipi | Otomatik Kazanma Koşulu |
| :--- | :--- | :--- | :--- |
| **İlk Adım** | `FIRST_STEP` | `TOTAL_SESSIONS` | İlk başarılı simülasyon veya pratik oturumunu tamamla (`≥ 1`) |
| **Tam İsabet** | `PERFECT_SCORE` | `PERFECT_SCORE` | Herhangi bir modülde `%100` başarı elde et |
| **Fen & Lab Kaşifi** | `SCIENCE_EXPLORER` | `CATEGORY_COUNT` | Fen & Laboratuvar alanında en az `3` başarılı oturum tamamla |
| **Matematik Mimarı** | `MATH_ARCHITECT` | `CATEGORY_COUNT` | Matematik & Geometri alanında en az `3` başarılı oturum tamamla |
| **İletişim Ustası** | `POLYGLOT_STAR` | `CATEGORY_COUNT` | Dil & İletişim alanında en az `3` başarılı oturum tamamla |
| **Çok Yönlü Öğrenci** | `MULTIDISCIPLINARY` | `ALL_CATEGORIES` | `4` farklı eğitim alanının her birinden en az `1` başarılı oturum tamamla |
| **3 Günlük İstikrar** | `STREAK_3` | `STREAK_DAYS` | Art arda `3` gün boyunca günlük çalışma serisi yakala |

### 4. Yıldız Derecelendirmesi, Sanal Mağaza & QR Sertifikalar
- **Modül Yıldız Eşikleri:** Her modülde öğrencinin en yüksek skoruna göre `1 ⭐ (%60–79)`, `2 ⭐ (%80–94)` veya `3 ⭐ (%95–100)` verilir (27 modülde toplam `81 ⭐` koleksiyon hedefi).
- **Sanal Mağaza (`/shop`):** Kazanılan Quest Altınlarıyla özel dönen neon avatar çerçeveleri (*Siber Neon*, *Alev Halkası*, *Galaksi Prizma*), profil/liderlik ünvanları (*Kuantum Kâşifi*, *VR Şampiyonu*, *Laboratuvar Efsanesi*) ve 1 günlük kaçırılan seriyi otomatik kurtaran **Seri Koruma Kalkanı (Streak Freeze)** açılabilir.
- **QR Kodlu Sertifikalar (`/certificates/[code]` & `/verify/[code]`):** Seviye 3+ (`600 XP`), Seviye 5 (`1800 XP`) ve herhangi bir kategorideki tüm aktif modülleri tamamlayan öğrencilere otomatik olarak benzersiz `CERT-XXXX-XXXX` kodlu dijital sertifika üretilir.

---

## Kurulum ve Yerelde Çalıştırma Adımları

1. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```
2. **Ortam değişkenlerini ayarlayın (`.env`):**
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
   DATABASE_URL_POOLED="postgresql://USER:PASSWORD@HOST-pooler/DATABASE?sslmode=require"
   AUTH_SECRET="uzun-rastgele-bir-anahtar"
   AUTH_TRUST_HOST="true"
   VR_API_KEY="unity-vr-gizli-anahtar"
   ```
3. **Veritabanı migration'larını ve örnek veriyi (seed) çalıştırın:**
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```
4. **Geliştirme sunucusunu başlatın:**
   ```bash
   npm run dev
   ```
   Tarayıcıda `http://localhost:3000` adresini açın.

### Demo Hesapları (`prisma/seed.ts`)
| Rol | E-posta | Parola | VR / Sınıf Kodu |
| :--- | :--- | :--- | :---: |
| **Yönetici (`ADMIN`)** | `admin@eduvrquest.dev` | `Admin123!` | `EDU-0001` |
| **Öğretmen (`TEACHER`)** | `ogretmen@eduvrquest.dev` | `Ogretmen123!` | `SINIF-1042`, `SINIF-2084` |
| **Öğrenci (`PLAYER`)** | `ogrenci@eduvrquest.dev` | `Ogrenci123!` | `EDU-4921` |
| **İleri Seviye Öğrenci** | `arda@eduvrquest.dev` | `Ogrenci123!` | `EDU-6194` *(Seviye 4 · Sertifikalı)* |

---

## Ekran Görüntüleri (Masaüstü ve Mobil — Açık & Koyu Tema)

### Masaüstü Görünümleri (`1440×900`)
| Koyu Tema — Ana Sayfa (Hero & Canlı 3B VR HUD) | Açık Tema — Ana Sayfa (Hero & Seviye Özeti) |
| :---: | :---: |
| ![Masaüstü Koyu Tema Ana Sayfa](public/screenshots/desktop-home-dark.png) | ![Masaüstü Açık Tema Ana Sayfa](public/screenshots/desktop-home-light.png) |

| Koyu Tema — 3D WebGL Laboratuvar (Mikroskop & Mantar Kaideleri) | Koyu Tema — 3D WebGL Uçan Ekosistem Adası (%85 Onarım) |
| :---: | :---: |
| ![Masaüstü Koyu Tema 3D WebGL Mantar Laboratuvarı](public/screenshots/desktop-3d-lab-dark.png) | ![Masaüstü Koyu Tema 3D WebGL Ekosistem Adası](public/screenshots/desktop-3d-eco-dark.png) |

| Koyu Tema — 60 Saniye Yıldırım Arenası (`/arena`) | Koyu Tema — Sanal Mağaza & Quest Altını (`/shop`) |
| :---: | :---: |
| ![Masaüstü Koyu Tema 60 Saniye Yıldırım Arenası](public/screenshots/desktop-arena-dark.png) | ![Masaüstü Koyu Tema Sanal Mağaza](public/screenshots/desktop-shop-dark.png) |

| Koyu Tema — Oyuncu Profili, 7 Günlük Ödül Sandığı & VR PIN | Açık Tema — Öğretmen Performans Analizi & CSV/PDF Raporlama |
| :---: | :---: |
| ![Masaüstü Koyu Tema Oyuncu Profili](public/screenshots/desktop-profile-dark.png) | ![Masaüstü Açık Tema Öğretmen Analitik Paneli](public/screenshots/desktop-teacher-analytics-light.png) |

| Açık Tema — QR Kodlu Doğrulanabilir Başarı Sertifikası |
| :---: |
| ![Masaüstü Açık Tema QR Başarı Sertifikası](public/screenshots/desktop-certificate-light.png) |

### Mobil Görünümler (`390×844`)
| Açık Tema — Modül Kataloğu & Yıldız Koleksiyonu | Koyu Tema — Haftalık & Tüm Zamanlar Liderlik Tablosu |
| :---: | :---: |
| ![Mobil Açık Tema Modül Kataloğu](public/screenshots/mobile-modules-light.png) | ![Mobil Koyu Tema Liderlik Tablosu](public/screenshots/mobile-leaderboard-dark.png) |

---

## Ekip ve Katkı Dağılımı

| Üye | GitHub | Geliştirilen Bölümler |
| :--- | :--- | :--- |
| **Emre Satıl** | `@Emresatil` | Proje mimarisi, PostgreSQL + Prisma veritabanı tasarımı (15 tablo, migration, seed), kimlik doğrulama ve 3 rol (`PLAYER`, `TEACHER`, `ADMIN`), sunucu tarafı oyunlaştırma / Sanal Mağaza / Günlük Sandık / Arena & sertifika motorları, Unity VR & Hızlı PIN API'leri, analitik & CSV dışa aktarma, Yönetici Paneli |
| **Hakan Üzer** | `@Hakan460` | Responsive Tailwind CSS arayüzü, Dark/Light Mode ve Mouse-Reactive UI (`motion`, `canvas-confetti`, `GlobalCursorFX`), Three.js 3D WebGL interaktif laboratuvarlar, Modül kataloğu (3 yıldız derecelendirmesi), Yıldırım Arenası & Sanal Mağaza arayüzleri, Oyuncu profili / canlı HUD / PIN kartı / sertifika vitrini, Öğretmen Paneli & VR cihaz yönetimi arayüzü, Takım liderlik tablosu, Mermaid ER diyagramı ve README dokümantasyonu |

---

## Kullanılan Araçlar ve Kaynaklar
- **Çatı ve Kütüphaneler:** Next.js, React, Tailwind CSS, Three.js (`three`), Prisma ORM, Auth.js, `motion`, `canvas-confetti`, `qrcode`, `lucide-react`, `bcryptjs`, `zod`.
- **Dokümantasyon ve Geliştirme Desteği:** Kod geliştirme, 3B laboratuvar illüstrasyon üretimi ve dokümantasyon düzenleme süreçlerinde yapay zekâ araçlarından destek alınmıştır; tüm mimari kararlar, oyunlaştırma kuralları ve entegrasyonlar ekip tarafından doğrulanmıştır.
