# Hafta 10 — Final Projesi Önerisi

## 1. Proje Künyesi
- **Proje Adı:** **EduVR Quest** — K12 ve Yükseköğretim İçin Oyunlaştırılmış VR Eğitim ve Simülasyon Portalı
- **Ders:** Web Programlama — Final Projesi
- **GitHub Deposu:** `https://github.com/Emresatil/eduvr-quest`
- **Grup Üyeleri ve Görev Dağılımı:**
  1. **Emre Satıl** (`Emresatil`) — Veritabanı tasarımı (PostgreSQL + Prisma), Kimlik doğrulama ve rol yönetimi (Auth.js), Sunucu tarafı oyunlaştırma motoru (XP, seviye, rozet, seri, görev), Unity VR API (`Route Handler`), Yönetici Paneli ve canlı dağıtım.
  2. **Hakan Üzer** (`hakanuzer`) — Responsive arayüz (Tailwind CSS), Açık/Koyu tema (Dark Mode), Modül kataloğu ve web pratik arayüzü, Oyuncu profili ve ilerleme çubukları, Liderlik tablosu, Anlık bildirimler (Toast) ve proje dokümantasyonu (`README.md`, ER diyagramı, ekran görüntüleri).

---

## 2. Amaç, Hedef Kullanıcı ve Oyunlaştırılan Etkinlik
- **Hedef Kullanıcılar:** K12 (ortaokul/lise) ve yükseköğretim (üniversite) düzeyindeki öğrenciler ile bu öğrencilerin modüllerini, görevlerini ve rozetlerini yöneten eğitmenler/yöneticiler.
- **Oyunlaştırılan Gerçek Etkinlik:** Öğrencilerin etkileşimli **VR (Sanal Gerçeklik) eğitim simülasyonlarını** (Unity tabanlı) veya **web tabanlı etkileşimli pratik modüllerini** tamamlamaları.
- **Çift Kanallı Çalışma Akışı:**
  1. Öğrenci web portalına kayıt olur ve kendisine özel 6 haneli bir **VR Eşleştirme Kodu** (ör. `EDU-4921`) alır.
  2. Öğrenci ister Unity VR uygulamasındaki bir eğitim simülasyonunu tamamlayarak sonucunu `POST /api/vr/sessions` uç noktasına iletir, ister VR gözlüğü olmadan doğrudan web portalı üzerinden etkileşimli pratik oturumunu tamamlar (Server Action).
  3. **Tüm puan, seviye, seri, görev ve rozet hesaplamaları yalnızca sunucuda yapılır.** İstemci yalnızca tamamlanan modül, başarı yüzdesi ve süre bilgisini gönderir.

---

## 3. Seçilen Oyunlaştırma Ögeleri
Projede yönergedeki **4 zorunlu ögeye** ek olarak **4 seçmeli öge** uygulanacaktır:

- **Zorunlu Ögeler (4/4):**
  1. **Puan (XP):** Eylem bazlı sunucu hesaplaması ve veritabanında saklanan ayrıntılı XP geçmişi (`PointLog`).
  2. **Seviye:** Toplam XP'ye göre 5 kademeli seviye sistemi; profilde mevcut seviye ve sonraki seviyeye kalan XP gösterimi.
  3. **Rozet / Başarım:** Kazanma koşulları sunucu tarafından her oturum sonunda otomatik kontrol edilen 7 rozet.
  4. **Liderlik Tablosu:** **Haftalık** ve **Tüm Zamanlar** olmak üzere 2 zaman aralığı (+ K12 / Yükseköğretim filtresi).
- **Seçmeli Ögeler (4 adet — asgari 2 istenmektedir):**
  1. **Günlük Seri (Streak):** Art arda etkinlik yapılan gün sayısının takibi ve ara verildiğinde sıfırlanması.
  2. **Görevler / Meydan Okumalar:** Yönetici panelinden tanımlanan süreli ve ekstra XP ödüllü görevler.
  3. **İlerleme Çubuğu:** Seviye, görev ve 4 eğitim alanı bazında görsel ilerleme çubukları.
  4. **Anlık Bildirim (Toast):** Oturum bitiminde kazanılan XP, seviye atlama ve yeni rozet açılma anlarında görsel geri bildirim.

---

## 4. İlk Puan, Seviye ve Rozet Kuralları

### Puan (XP) Kuralları
| Eylem / Bonus | Koşul | XP |
| :--- | :--- | :---: |
| Başlangıç (Kolay) Modül Tamamlama | Başarı ≥ `%60` | `+60 XP` |
| Orta Modül Tamamlama | Başarı ≥ `%60` | `+100 XP` |
| İleri (Zor) Modül Tamamlama | Başarı ≥ `%60` | `+140 XP` |
| Yüksek Başarı Bonusu | Başarı `%90 – %99` | `+30 XP` |
| Tam Puan Bonusu | Başarı `%100` | `+50 XP` |
| Unity VR Doğrulama Bonusu | Oturum VR cihazından gelirse | `+25 XP` |
| Günlük Seri Bonusu | 2+ günlük seride günün ilk oturumu | `+10 × gün` (maks. `+70 XP`) |
| Süreli Görev Tamamlama | Yönetici görevinin tamamlanması | `+100 – +250 XP` |

### Seviye Eşikleri (5 Seviye)
| Seviye | Ünvan | Minimum XP |
| :---: | :--- | :---: |
| 1 | Meraklı Kaşif | `0 XP` |
| 2 | Simülasyon Gezgini | `250 XP` |
| 3 | Laboratuvar Uzmanı | `600 XP` |
| 4 | Akademik Yıldız | `1100 XP` |
| 5 | Baş Bilgin | `1800 XP` |

### Otomatik Rozetler (7 Rozet)
| Rozet Adı | Otomatik Kazanma Koşulu |
| :--- | :--- |
| **İlk Adım** | İlk başarılı simülasyon veya pratik oturumunu tamamlamak |
| **Tam İsabet** | Herhangi bir modülde `%100` başarı skoru elde etmek |
| **Fen & Lab Kaşifi** | *Fen & Laboratuvar* kategorisinde en az 3 başarılı oturum tamamlamak |
| **Matematik Mimarı** | *Matematik & Geometri* kategorisinde en az 3 başarılı oturum tamamlamak |
| **İletişim Ustası** | *Dil & İletişim* kategorisinde en az 3 başarılı oturum tamamlamak |
| **Çok Yönlü Öğrenci** | 4 eğitim alanının (Fen, Matematik, Dil, Mühendislik) her birinden en az 1 oturum tamamlamak |
| **3 Günlük İstikrar** | Art arda 3 gün boyunca en az bir başarılı oturum tamamlamak |

---

## 5. Teknik Altyapı Özeti
- **Çatı:** Next.js 16 (App Router) + TypeScript + Tailwind CSS (Responsive & Dark Mode).
- **Veritabanı:** Yönetilen PostgreSQL (Neon/Supabase) + Prisma ORM (8 ilişkili tablo: `User`, `SimulationModule`, `SessionAttempt`, `PointLog`, `Badge`, `UserBadge`, `Quest`, `UserQuest`), migration ve `prisma/seed.ts`.
- **Kimlik Doğrulama & Güvenlik:** Auth.js (hash'li parolalar), `PLAYER` ve `ADMIN` rolleri, Zod ile sunucu tarafı girdi doğrulama, gizli anahtarların `.env` dosyasında tutulması.
- **Dağıtım:** Vercel üzerinde canlı yayın + canlı adreste uçtan uca çalışan demo hesapları.
