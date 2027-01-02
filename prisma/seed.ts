import {
  DeviceStatus,
  Difficulty,
  EducationBand,
  ModuleCategory,
  PointSourceType,
  PrismaClient,
  Role,
  SessionSource,
  ShopItemCategory,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { BADGE_DEFINITIONS, XP_RULES } from "../lib/gamification-config";
import { SHOP_CATALOG } from "../lib/shop-config";

const prisma = new PrismaClient();

interface PracticeQuestionSeed {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface ModuleSeed {
  slug: string;
  title: string;
  description: string;
  category: ModuleCategory;
  levelBand: EducationBand;
  difficulty: Difficulty;
  estimatedMinutes: number;
  unitySceneKey: string;
  practiceQuestions: PracticeQuestionSeed[];
}

const LEGACY_PLACEHOLDER_SLUGS = [
  "k12-gunes-sistemi-kesfi",
  "uni-sanal-titrasyon-lab",
  "k12-geometrik-cisimler-hacim",
  "uni-vektor-uzaylari-yuzeyler",
  "k12-vr-muze-ingilizce-diyalog",
  "uni-akademik-sunum-mulakat",
  "k12-temel-elektrik-devresi",
  "uni-mikrodenetleyici-hata-ayiklama",
];

const MODULES: ModuleSeed[] = [
  {
    slug: "celestial-sandbox",
    title: "Göksel Kum Havuzu: Evreler ve Yörüngeler",
    description:
      "Dünya'mız ve Gökyüzündeki Komşularımız: Makro Mod ile Dünya ve Ay'ı yörüngeye yerleştirip Dünya'ya ışınlanarak Ay'ın evrelerini ve Güneş-Dünya-Ay sistemini birinci şahıs bakışıyla deneyimleyin.",
    category: "SCIENCE",
    levelBand: "K12",
    difficulty: "EASY",
    estimatedMinutes: 6,
    unitySceneKey: "CelestialSandbox",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Ay'ın Dünya'ya bakan yüzünün tamamen aydınlık göründüğü evre hangisidir?",
        options: ["Yeni Ay", "İlk Dördün", "Dolunay", "Son Dördün"],
        correctIndex: 2,
        explanation: "Dünya, Güneş ile Ay arasında konumlandığında Ay'ın tüm yüzü aydınlanır ve Dolunay evresi görülür.",
      },
      {
        id: "q2",
        prompt: "Güneş, Dünya ve Ay sisteminde Ay kimin etrafında dolanır?",
        options: ["Yalnızca kendi ekseni", "Dünya'nın etrafında", "Mars'ın etrafında", "Sabit kalır"],
        correctIndex: 1,
        explanation: "Ay Dünya'nın doğal uydusudur ve Dünya etrafında yaklaşık 27-29 günde dolanır.",
      },
      {
        id: "q3",
        prompt: "Ay'ın evrelerinin oluşmasının temel nedeni nedir?",
        options: [
          "Ay'ın kendi ışığını üretmesi",
          "Güneş-Dünya-Ay açılarının sürekli değişmesi",
          "Bulutların Ay'ı kapatması",
          "Dünya'nın çok hızlı soğuması",
        ],
        correctIndex: 1,
        explanation: "Ay kendi ışığını üretmez; Güneş'ten aldığı ışığı yansıtma açısı yörünge boyunca değişir.",
      },
    ],
  },
  {
    slug: "precision-engineering",
    title: "Hassas Mühendislik - Ondalık Gösterim İnşası",
    description:
      "Sayılar ve Nicelikler: 1 m, 0,1 m ve 0,01 m ray parçalarını dokunsal geri bildirimle kenetleyerek hedeflenen ondalık uzunluğu inşa edin ve basamaklar arasındaki 10'luk kat ilişkisini somutlaştırın.",
    category: "MATH",
    levelBand: "K12",
    difficulty: "MEDIUM",
    estimatedMinutes: 7,
    unitySceneKey: "PrecisionEngineering",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "2,34 metrelik bir rayı kurmak için 0,1 m'lik (onda bir) raydan kaç adet gerekir?",
        options: ["2", "3", "4", "34"],
        correctIndex: 1,
        explanation: "2,34 sayısında onda birler basamağındaki rakam 3 olduğu için 3 adet 0,1 m'lik parça gerekir.",
      },
      {
        id: "q2",
        prompt: "Bir adet 1 metrelik tam ray, kaç adet 0,01 metrelik yüzde bir raya eşittir?",
        options: ["10", "50", "100", "1000"],
        correctIndex: 2,
        explanation: "1 tam birim, 100 adet yüzde birlik (0,01) parçadan oluşur.",
      },
      {
        id: "q3",
        prompt: "Aşağıdaki ondalık gösterimlerden hangisi en büyüktür?",
        options: ["0,45", "0,409", "0,5", "0,499"],
        correctIndex: 2,
        explanation: "Onda birler basamağı 5 olan 0,5 (= 0,500) diğerlerinden büyüktür.",
      },
    ],
  },
  {
    slug: "light-ray-reflection-lab",
    title: "Işık Işınları ve Yansıma Laboratuvarı",
    description:
      "Işığın Dünyası: VR ortamında katı lazer hatlarına dönüşen ışık ışınlarını aynaları fiziksel olarak döndürerek hedefe ulaştırın; ışığın doğrusal yayılımını ve yansıma kanunlarını analiz edin.",
    category: "SCIENCE",
    levelBand: "K12",
    difficulty: "MEDIUM",
    estimatedMinutes: 6,
    unitySceneKey: "LightRayReflectionLab",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Düz aynaya 35° gelme açısıyla gelen bir ışık ışınının yansıma açısı kaç derecedir?",
        options: ["17,5°", "35°", "55°", "90°"],
        correctIndex: 1,
        explanation: "Yansıma kanununa göre gelme açısı her zaman yansıma açısına eşittir.",
      },
      {
        id: "q2",
        prompt: "Işık bir ortamda engelle karşılaşmadığı sürece nasıl yayılır?",
        options: ["Eğrisel", "Doğrusal ve her yöne", "Zikzak çizerek", "Yalnızca yukarı"],
        correctIndex: 1,
        explanation: "Işık homojen bir ortamda doğrular boyunca yayılır.",
      },
      {
        id: "q3",
        prompt: "Yüzey normaline dik (0° gelme açısıyla) gelen ışın nasıl yansır?",
        options: ["90° sapar", "Kendi üzerinden geri yansır", "Yansımaz", "45° kırılır"],
        correctIndex: 1,
        explanation: "Gelme açısı 0° olduğunda yansıma açısı da 0° olur ve ışın kendi üzerinden geri döner.",
      },
    ],
  },
  {
    slug: "angle-geometry-workshop",
    title: "Açı ve Geometri Atölyesi",
    description:
      "Geometrik Şekiller: Sanal köprü ve kule inşaatında 3D açıölçer kalemle birleşme açılarını belirleyin; renkli yük vektörleriyle dar, dik, geniş açıların yapısal dengeye etkisini inceleyin.",
    category: "MATH",
    levelBand: "K12",
    difficulty: "EASY",
    estimatedMinutes: 6,
    unitySceneKey: "AngleGeometryWorkshop",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Ölçüsü 90° olan açıya ne ad verilir?",
        options: ["Dar açı", "Dik açı", "Geniş açı", "Doğru açı"],
        correctIndex: 1,
        explanation: "Ölçüsü tam 90° olan açılar dik açıdır ve yapılarda temel taşıyıcı dikliği sağlar.",
      },
      {
        id: "q2",
        prompt: "Bir doğru açının ölçüsü kaç derecedir?",
        options: ["90°", "135°", "180°", "360°"],
        correctIndex: 2,
        explanation: "Doğru açı 180°'dir ve iki dik açının toplamına eşittir.",
      },
      {
        id: "q3",
        prompt: "Aşağıdaki açılardan hangisi geniş açıdır?",
        options: ["45°", "89°", "90°", "135°"],
        correctIndex: 3,
        explanation: "90° ile 180° arasındaki açılar geniş açı olarak adlandırılır.",
      },
    ],
  },
  {
    slug: "idiom-metaphor-stage",
    title: "Deyimler ve Mecaz Sahnesi",
    description:
      "Oyun Dünyası: İnteraktif 3D tiyatro sahnesinde deyimlerin gerçek (mottomot) ve mecazi anlamlarını yan yana inceleyip doğru olay örgüsünü karakterlerle eşleştirin.",
    category: "LANGUAGE",
    levelBand: "K12",
    difficulty: "EASY",
    estimatedMinutes: 5,
    unitySceneKey: "IdiomMetaphorStage",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "'Etekleri tutuşmak' deyimi mecaz olarak hangi durumu anlatır?",
        options: [
          "Üşümek",
          "Çok telaşlanmak ve heyecanlanmak",
          "Yavaş yürümek",
          "Uykuya dalmak",
        ],
        correctIndex: 1,
        explanation: "'Etekleri tutuşmak' büyük bir telaşa kapılmak anlamında kullanılan bir deyimdir.",
      },
      {
        id: "q2",
        prompt: "'Kulak kabartmak' deyiminin anlamı nedir?",
        options: [
          "Belli etmeden dikkatle dinlemeye çalışmak",
          "Yüksek sesle bağırmak",
          "Müzik bestelemek",
          "Kulaklık takmak",
        ],
        correctIndex: 0,
        explanation: "Bir konuşmayı gizlice ve dikkatle dinlemeye çalışmak için kullanılır.",
      },
      {
        id: "q3",
        prompt: "Hangi cümlede 'sıcak' sözcüğü mecaz anlamda kullanılmıştır?",
        options: [
          "Sıcak çay elimi yaktı.",
          "Yazın hava çok sıcak olur.",
          "Bize çok sıcak ve samimi davrandılar.",
          "Fırından sıcak ekmek aldık.",
        ],
        correctIndex: 2,
        explanation: "'Sıcak davranmak' içten, samimi olmak anlamında mecaz kullanım içerir.",
      },
    ],
  },
  {
    slug: "living-world-nano-explorer",
    title: "Canlılar Âlemi ve Nano-Kaşif",
    description:
      "Canlıların Yapısına Yolculuk: Bir damla suyun içine küçülerek bakteri, amip, öglena ve paramesyum gibi mikroskobik canlıları sanal mikroskopla dondurup organellerini inceleyin.",
    category: "SCIENCE",
    levelBand: "K12",
    difficulty: "MEDIUM",
    estimatedMinutes: 7,
    unitySceneKey: "LivingWorldNanoExplorer",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Aşağıdakilerden hangisi tek hücreli bir mikroskobik canlıdır?",
        options: ["Eğrelti otu", "Amip", "Kurbağa", "Papatya"],
        correctIndex: 1,
        explanation: "Amip, bakteri, öglena ve paramesyum çıplak gözle görülemeyen mikroskobik canlılardır.",
      },
      {
        id: "q2",
        prompt: "Öglena fotosentez yapabilmesini hangi özelliğine borçludur?",
        options: ["Sillerine", "Yalancı ayaklarına", "Kloroplast taşımasına", "Kabuğuna"],
        correctIndex: 2,
        explanation: "Öglena kloroplast içerdiği için ışık varlığında kendi besinini üretebilir.",
      },
      {
        id: "q3",
        prompt: "Mikroskobik canlıların doğadaki en önemli ekolojik rollerinden biri nedir?",
        options: [
          "Madde döngüsünde ayrıştırıcı olarak görev almak",
          "Yalnızca kayaları parçalamak",
          "Hiçbir canlıyla etkileşime girmemek",
          "Okyanusları kurutmak",
        ],
        correctIndex: 0,
        explanation: "Ayrıştırıcı mikroorganizmalar organik atıkları parçalayarak doğaya geri kazandırır.",
      },
    ],
  },
  {
    slug: "wayfinding-courier",
    title: "Yön Bulma Kuryesi",
    description:
      "Yönler ve Konumlar: 3 boyutlu minyatür şehir maketinde sanal kurye olarak İngilizce yön ve konum yapılarını (turn left, go straight, opposite, between) doğru seçerek hedefe ulaşın.",
    category: "LANGUAGE",
    levelBand: "HIGHER_ED",
    difficulty: "EASY",
    estimatedMinutes: 5,
    unitySceneKey: "WayfindingCourier",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "İngilizcede 'Kavşaktan sola dön' ifadesi hangisidir?",
        options: [
          "Turn right at the corner",
          "Turn left at the junction",
          "Go past the bridge",
          "Stay opposite the bank",
        ],
        correctIndex: 1,
        explanation: "'Turn left' sola dönmeyi, 'junction' ise kavşağı ifade eder.",
      },
      {
        id: "q2",
        prompt: "'The pharmacy is between the bakery and the bank' cümlesinde eczane nerededir?",
        options: [
          "Fırının karşısında",
          "Bankanın arkasında",
          "Fırın ile bankanın arasında",
          "Sokağın sonunda",
        ],
        correctIndex: 2,
        explanation: "'Between ... and ...' iki yerin arasında bulunma durumunu belirtir.",
      },
      {
        id: "q3",
        prompt: "Birine doğrudan ileri yürümesini söylemek için hangi kalıp kullanılır?",
        options: ["Go straight ahead", "Turn back now", "Wait next to", "Cross opposite"],
        correctIndex: 0,
        explanation: "'Go straight ahead' dümdüz ileri git anlamında kullanılır.",
      },
    ],
  },
  {
    slug: "fluid-drag-terminal-velocity",
    title: "Akışkanlar Sürtünmesi ve Limit Hız",
    description:
      "Kuvveti Tanıyalım: 3D paraşüt tasarlayarak hava direnci vektörünün cismin şekli, kesit alanı ve hızıyla ilişkisini ve ağırlık-direnç eşitliğinde oluşan Limit Hız kavramını deneyimleyin.",
    category: "ENGINEERING",
    levelBand: "HIGHER_ED",
    difficulty: "HARD",
    estimatedMinutes: 8,
    unitySceneKey: "FluidDragTerminalVelocity",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Düşen bir paraşütçü 'Limit Hız'a ulaştığında net kuvvet ne olur?",
        options: [
          "Ağırlığın iki katı",
          "Sıfır (hava direnci = ağırlık)",
          "Yalnızca yerçekimi kalır",
          "Sürekli artar",
        ],
        correctIndex: 1,
        explanation: "Yukarı yönlü hava direnci aşağı yönlü ağırlığa eşitlendiğinde net kuvvet 0 olur ve cisim sabit limit hızla düşer.",
      },
      {
        id: "q2",
        prompt: "Aynı kütledeki bir cismin hareket doğrultusuna dik kesit alanı büyütülürse hava direnci nasıl değişir?",
        options: ["Azalır", "Artar", "Değişmez", "Sıfırlanır"],
        correctIndex: 1,
        explanation: "Geniş yüzey alanı daha fazla hava molekülüyle çarpışacağından akışkan sürtünmesi artar.",
      },
      {
        id: "q3",
        prompt: "Hızlı araçların ve uçakların burun kısmının sivri (aerodinamik) yapılmasının temel amacı nedir?",
        options: [
          "Hava direncini azaltmak",
          "Ağırlığı artırmak",
          "Sürtünmeyi maksimize etmek",
          "Limit hızı düşürmek",
        ],
        correctIndex: 0,
        explanation: "Aerodinamik form hava akışını düzenleyerek sürüklenme (drag) kuvvetini azaltır.",
      },
    ],
  },
  {
    slug: "friction-hunters-ramp-race",
    title: "Sürtünme Avcıları: Rampa Yarışı",
    description:
      "Kuvveti Tanıyalım: Dinamik rampa simülasyonunda eğim açısı, yüzey materyali (buz, ahşap, halı, zımpara) ve top çapını değiştirerek bağımlı-bağımsız değişkenleri deneysel olarak test edin.",
    category: "SCIENCE",
    levelBand: "K12",
    difficulty: "MEDIUM",
    estimatedMinutes: 7,
    unitySceneKey: "FrictionHuntersRampRace",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Eğimi ve top çapını sabit tutup sadece yüzeyi buzdan zımparaya değiştirirsek bağımsız değişken nedir?",
        options: ["İniş süresi", "Yüzey materyali (pürüzlülük)", "Rampa eğimi", "Top çapı"],
        correctIndex: 1,
        explanation: "Deneyde araştırmacının bilerek değiştirdiği değişken (yüzey) bağımsız değişkendir.",
      },
      {
        id: "q2",
        prompt: "Aynı koşullarda taş topun en kısa sürede bitiş çizgisine ulaştığı yüzey hangisidir?",
        options: ["Zımpara kağıdı", "Kalın halı", "Buz", "Ham beton"],
        correctIndex: 2,
        explanation: "Buzun sürtünme katsayısı diğerlerine göre çok düşüktür; bu nedenle top daha hızlı iner.",
      },
      {
        id: "q3",
        prompt: "Bu deneyde kronometreden okunan 'tamamlanma süresi' hangi değişken türüdür?",
        options: [
          "Kontrol edilen değişken",
          "Bağımlı değişken",
          "Bağımsız değişken",
          "Sabit katsayı",
        ],
        correctIndex: 1,
        explanation: "Yapılan değişikliklerden etkilenerek ölçülen sonuç değeri bağımlı değişkendir.",
      },
    ],
  },
  {
    slug: "gigantic-place-values",
    title: "Devasa Basamaklar",
    description:
      "Sayılar ve Nicelikler: Birler, binler ve milyonlar bölüğündeki rakamları yükselerek hacimlenen 3D veri kulelerine dönüştürün ve basamakların 10'ar katlık ölçek farkını gözlemleyin.",
    category: "MATH",
    levelBand: "K12",
    difficulty: "EASY",
    estimatedMinutes: 6,
    unitySceneKey: "GiganticPlaceValues",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "45.208.109 sayısında binler bölüğü hangi rakamlardan oluşur?",
        options: ["045", "208", "109", "520"],
        correctIndex: 1,
        explanation: "Sağdan sola üçerli gruplandığında 109 birler bölüğü, 208 binler bölüğü, 45 milyonlar bölüğüdür.",
      },
      {
        id: "q2",
        prompt: "Bir sayıda on milyonlar basamağındaki 1 birim, milyonlar basamağındaki 1 birimin kaç katıdır?",
        options: ["2 katı", "10 katı", "100 katı", "1000 katı"],
        correctIndex: 1,
        explanation: "Onluk sayı sisteminde her basamak bir sağındaki basamağın 10 katı değerindedir.",
      },
      {
        id: "q3",
        prompt: "7.040.300 sayısındaki 4 rakamının basamak değeri kaçtır?",
        options: ["4.000", "40.000", "400.000", "400"],
        correctIndex: 1,
        explanation: "4 rakamı on binler basamağında olduğu için basamak değeri 4 × 10.000 = 40.000'dir.",
      },
    ],
  },
  {
    slug: "order-of-operations-tower",
    title: "İşlem Önceliği Kulesi",
    description:
      "Doğal Sayılarla İşlemler: Dikey enerji iletim kulesinde üslü ifadeler, parantez, çarpma/bölme ve toplama/çıkarma düğümlerini doğru hiyerarşiyle tetikleyerek kısa devreyi önleyin.",
    category: "MATH",
    levelBand: "HIGHER_ED",
    difficulty: "HARD",
    estimatedMinutes: 7,
    unitySceneKey: "OrderOfOperationsTower",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "12 + (8 ÷ 2²) × 5 işleminin doğru sonucu nedir?",
        options: ["22", "50", "42", "32"],
        correctIndex: 0,
        explanation: "Önce 2² = 4, sonra parantez içi 8 ÷ 4 = 2, ardından 2 × 5 = 10 ve son olarak 12 + 10 = 22.",
      },
      {
        id: "q2",
        prompt: "İşlem önceliğinde parantez içindeki ifadelerden önce (veya en başta) hangisi hesaplanır?",
        options: ["Toplama", "Çıkarma", "Üslü ifadeler", "Soldan ilk bölme"],
        correctIndex: 2,
        explanation: "Üslü ifadeler ilk hesaplanan değerlerdir; ardından parantez, çarpma/bölme ve toplama/çıkarma gelir.",
      },
      {
        id: "q3",
        prompt: "24 ÷ 4 × 3 işleminde çarpma ve bölme yan yana olduğunda hangi sırayla yapılır?",
        options: [
          "Önce çarpma yapılır",
          "Soldan sağa sırayla yapılır (sonuç 18)",
          "Sağdan sola yapılır",
          "Sıra fark etmez",
        ],
        correctIndex: 1,
        explanation: "Eşit öncelikli çarpma ve bölme işlemleri soldan sağa sırayla yapılır: (24 ÷ 4) × 3 = 18.",
      },
    ],
  },
  {
    slug: "exponent-workshop",
    title: "Ölçü Sanatı: Üslü Nicelikler Atölyesi",
    description:
      "Doğal Sayılarla İşlemler: Bir sayının karesini 2D ızgara alanıyla, küpünü ise 3D hacimsel bloklarla sentezleyerek taban ve üs ilişkisini mimari tasarımla kavrayın.",
    category: "MATH",
    levelBand: "K12",
    difficulty: "EASY",
    estimatedMinutes: 5,
    unitySceneKey: "ExponentWorkshop",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "4³ ifadesi kaç adet birimküpten oluşan bir 3D blok oluşturur?",
        options: ["12", "16", "48", "64"],
        correctIndex: 3,
        explanation: "4³ = 4 × 4 × 4 = 64 birimküptür.",
      },
      {
        id: "q2",
        prompt: "Bir kenarı 5 birim olan karenin alanı üslü olarak nasıl ifade edilir?",
        options: ["5² = 25", "5³ = 125", "2⁵ = 32", "5 × 2 = 10"],
        correctIndex: 0,
        explanation: "İki boyutlu kare alanı tabanın kendisiyle 2 kez çarpımı (a²) ile hesaplanır.",
      },
      {
        id: "q3",
        prompt: "2⁴ ile 4² ifadeleri arasındaki ilişki nedir?",
        options: [
          "2⁴ daha büyüktür",
          "4² daha büyüktür",
          "İkisi de 16'ya eşittir",
          "Karşılaştırılamaz",
        ],
        correctIndex: 2,
        explanation: "2 × 2 × 2 × 2 = 16 ve 4 × 4 = 16 olduğu için değerleri eşittir.",
      },
    ],
  },
  {
    slug: "fraction-scale",
    title: "Kesir Terazisi",
    description:
      "Kesirler: 3D hidrolik terazide farklı bölümlenmiş sıvı tüplerini dengeleyerek denk kesirleri, genişletme ve sadeleştirme mantığını hacimsel olarak keşfedin.",
    category: "MATH",
    levelBand: "K12",
    difficulty: "MEDIUM",
    estimatedMinutes: 6,
    unitySceneKey: "FractionScale",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "2/3 kesrini 2 ile genişlettiğimizde hangi denk kesri elde ederiz?",
        options: ["4/3", "2/6", "4/6", "6/4"],
        correctIndex: 2,
        explanation: "Hem pay hem payda 2 ile çarpıldığında (2×2)/(3×2) = 4/6 elde edilir.",
      },
      {
        id: "q2",
        prompt: "Terazinin sol kefesinde 6/9 dolu tüp varsa, sağ kefeyi dengeleyen en sade kesir hangisidir?",
        options: ["1/3", "2/3", "3/4", "4/9"],
        correctIndex: 1,
        explanation: "6/9 kesri 3 ile sadeleştirildiğinde 2/3 değerine eşit olur.",
      },
      {
        id: "q3",
        prompt: "Aşağıdaki kesirlerden hangisi diğerlerinden büyüktür?",
        options: ["1/4", "1/3", "1/2", "1/6"],
        correctIndex: 2,
        explanation: "Payları eşit olan birim kesirlerden paydası en küçük olan (1/2) en büyüktür.",
      },
    ],
  },
  {
    slug: "survey-city",
    title: "Kamuoyu Araştırma Şehri",
    description:
      "Veri İşleme: Sanal şehir meydanında NPC'lerle araştırma soruları üzerinden veri toplayıp çetele çizgilerini sayısal sıklık tablolarına dönüştürün.",
    category: "MATH",
    levelBand: "K12",
    difficulty: "EASY",
    estimatedMinutes: 6,
    unitySceneKey: "SurveyCity",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Aşağıdakilerden hangisi birden fazla kişiden veri toplamayı gerektiren bir araştırma sorusudur?",
        options: [
          "Türkiye'nin başkenti neresidir?",
          "Öğrencilerin en sevdiği geri dönüşüm etkinliği hangisidir?",
          "Bir yılda kaç ay vardır?",
          "2 + 5 kaç eder?",
        ],
        correctIndex: 1,
        explanation: "Araştırma sorusu tek bir kesin cevabı olmayan, gruptan farklı veriler toplanabilen sorudur.",
      },
      {
        id: "q2",
        prompt: "Çetele tablosunda 3 adet tam beşli grup ve 2 tek çizginin sayısal sıklık değeri nedir?",
        options: ["13", "15", "17", "23"],
        correctIndex: 2,
        explanation: "(3 × 5) + 2 = 17 olarak sıklık tablosuna aktarılır.",
      },
      {
        id: "q3",
        prompt: "Bir araştırma sonucunda verileri düzenli özetlemek için hangi tablo türü kullanılır?",
        options: ["Çarpım tablosu", "Sıklık tablosu", "Periyodik tablo", "Saat çizelgesi"],
        correctIndex: 1,
        explanation: "Sıklık tablosu her kategoride kaç veri bulunduğunu sayısal olarak gösterir.",
      },
    ],
  },
  {
    slug: "data-detective",
    title: "Veri Dedektifi",
    description:
      "Veri İşleme: Sanal Kriz Yönetim Merkezi'nde 3D holografik sütun grafikleri analiz büyüteciyle inceleyip farkları, toplamları, eğilimleri ve gelecek tahminlerini yorumlayın.",
    category: "MATH",
    levelBand: "HIGHER_ED",
    difficulty: "MEDIUM",
    estimatedMinutes: 7,
    unitySceneKey: "DataDetective",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Bir baraj doluluk grafiğinde en yüksek değer %84, en düşük değer %36 ise aradaki fark kaç puanlık değişimdir?",
        options: ["42", "48", "52", "120"],
        correctIndex: 1,
        explanation: "84 - 36 = 48 puanlık fark bulunur.",
      },
      {
        id: "q2",
        prompt: "Üç ay boyunca elektrik tüketimi sırasıyla 120, 145 ve 170 kWh ise nasıl bir eğilim vardır?",
        options: [
          "Düzenli azalış",
          "Sabit seyir",
          "Her ay +25 kWh düzenli artış",
          "Rastgele dalgalanma",
        ],
        correctIndex: 2,
        explanation: "120 → 145 → 170 dizisi her adımda +25 kWh doğrusal artış eğilimi gösterir.",
      },
      {
        id: "q3",
        prompt: "Aynı artış eğilimi devam ederse 4. ayda beklenen tüketim değeri nedir?",
        options: ["185 kWh", "195 kWh", "205 kWh", "220 kWh"],
        correctIndex: 1,
        explanation: "170 + 25 = 195 kWh tahmini yapılır.",
      },
    ],
  },
  {
    slug: "vertebrate-safari",
    title: "Omurgalı ve Omurgasızlar Safarisi",
    description:
      "Canlıların Yapısına Yolculuk: Sanal Doğa Parkı'nda X-Ray taramasıyla canlıların iç iskelet ve solunum yapılarını görünür kılıp dış görünüşe aldanmadan doğru taksonomi sınıfına yerleştirin.",
    category: "SCIENCE",
    levelBand: "K12",
    difficulty: "MEDIUM",
    estimatedMinutes: 6,
    unitySceneKey: "VertebrateSafari",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Uçabilmesine rağmen yavrularını sütle besleyen yarasa hangi omurgalı sınıfındadır?",
        options: ["Kuşlar", "Memeliler", "Sürüngenler", "Omurgasızlar"],
        correctIndex: 1,
        explanation: "Yarasa doğurarak çoğalır ve yavrularını sütle beslediği için memeliler sınıfındadır.",
      },
      {
        id: "q2",
        prompt: "Denizde yaşamasına rağmen akciğer solunumu yapan balina hangi sınıfa aittir?",
        options: ["Balıklar", "Kurbağalar", "Memeliler", "Yumuşakçalar"],
        correctIndex: 2,
        explanation: "Balinalar solungaç yerine akciğer solunumu yapan ve doğuran memeli canlılardır.",
      },
      {
        id: "q3",
        prompt: "Aşağıdaki canlılardan hangisinin iç iskeleti (omurgası) yoktur?",
        options: ["Penguen", "Yılan", "Kelebek", "Hamsi"],
        correctIndex: 2,
        explanation: "Kelebek bir böcek türü olup omurgasız canlılar grubunda yer alır.",
      },
    ],
  },
  {
    slug: "microscope-mold-world",
    title: "Mikroskop ve Küf Dünyası",
    description:
      "Canlıların Yapısına Yolculuk: Sanal Taramalı Mikroskop ile küf mantarlarının hif/spor yapılarını, maya mantarının gaz çıkışını ve su damlasındaki mikroorganizmaları 3D sınıflandırın.",
    category: "SCIENCE",
    levelBand: "HIGHER_ED",
    difficulty: "MEDIUM",
    estimatedMinutes: 7,
    unitySceneKey: "MicroscopeMoldWorld",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Mantarların bitkilerden ayrılan en temel özelliği aşağıdakilerden hangisidir?",
        options: [
          "Fotosentez yaparak kendi besinini üretememeleri",
          "Toprağa yakın yaşamaları",
          "Hücrelerden oluşmamaları",
          "Çoğalamamaları",
        ],
        correctIndex: 0,
        explanation: "Mantarlar klorofil taşımadıkları için fotosentez yapamaz ve dışarıdan hazır besin alırlar.",
      },
      {
        id: "q2",
        prompt: "Hamurun mayalanıp kabarmasını sağlayan mantar türü hangisidir?",
        options: ["Küf mantarı", "Şapkalı mantar", "Maya mantarı", "Parazit mantarı"],
        correctIndex: 2,
        explanation: "Maya mantarları besinleri parçalarken karbondioksit gazı çıkararak hamuru kabartır.",
      },
      {
        id: "q3",
        prompt: "Küf mantarlarının ekmek üzerinde oluşturduğu ipliksi ağ yapılarına ne ad verilir?",
        options: ["Kök", "Hif", "Polen", "Yaprak damarı"],
        correctIndex: 1,
        explanation: "Küf mantarlarının yayılmasını sağlayan mikroskobik ipliksi yapılara hif denir.",
      },
    ],
  },
  {
    slug: "dynamometer-workshop",
    title: "Dinamometre Atölyesi",
    description:
      "Kuvveti Tanıyalım: Şeffaf dinamometrelerle kuvveti Newton (N) cinsinden ölçün; yay kalınlığı, esneklik sınırı ve uzama miktarı arasındaki doğru orantıyı moleküler ölçekte inceleyin.",
    category: "ENGINEERING",
    levelBand: "K12",
    difficulty: "MEDIUM",
    estimatedMinutes: 6,
    unitySceneKey: "DynamometerWorkshop",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Bir dinamometreye 10 N ağırlık asıldığında yay 2 cm uzuyorsa, esneklik sınırı içinde 25 N asılınca kaç cm uzar?",
        options: ["4 cm", "5 cm", "6 cm", "10 cm"],
        correctIndex: 1,
        explanation: "Esneklik sınırı içinde uzama miktarı kuvvetle doğru orantılıdır: (25 / 10) × 2 = 5 cm.",
      },
      {
        id: "q2",
        prompt: "Çok büyük kuvvetleri ölçebilmek için dinamometrede nasıl bir yay kullanılmalıdır?",
        options: [
          "Çok ince ve gevşek yay",
          "Daha kalın ve sert sarmal yay",
          "Plastik şerit",
          "Esnek olmayan ip",
        ],
        correctIndex: 1,
        explanation: "Kalın ve sert yaylar yüksek kuvvetlere karşı bozulmadan daha yüksek ölçüm aralığı sunar.",
      },
      {
        id: "q3",
        prompt: "Bir dinamometrenin ölçebileceği maksimum değer aşılırsa ne olur?",
        options: [
          "Daha hassas ölçer",
          "Yayın esneklik özelliği kalıcı olarak bozulur",
          "Sıfır gösterir",
          "Kuvvet tersine döner",
        ],
        correctIndex: 1,
        explanation: "Esneklik sınırı aşıldığında yay eski haline dönemez ve kalıcı deformasyona uğrar.",
      },
    ],
  },
  {
    slug: "friction-arena",
    title: "Sürtünme Arenası",
    description:
      "Kuvveti Tanıyalım: Buzlu yolda kayan araca kış lastiği/zincir tasarlayıp yürüyen karakterin tabanına pürüzlü doku ekleyerek günlük hayatta sürtünmeyi artırma/azaltma yöntemlerini uygulayın.",
    category: "SCIENCE",
    levelBand: "K12",
    difficulty: "EASY",
    estimatedMinutes: 5,
    unitySceneKey: "FrictionArena",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Kışın buzlu yolda araç tekerleklerine zincir takılmasının amacı nedir?",
        options: [
          "Sürtünmeyi azaltarak kaymayı hızlandırmak",
          "Sürtünmeyi artırarak güvenli tutunma sağlamak",
          "Aracı hafifletmek",
          "Motor sesini azaltmak",
        ],
        correctIndex: 1,
        explanation: "Kar zinciri yüzey pürüzlülüğünü ve sürtünmeyi artırarak aracın yola tutunmasını sağlar.",
      },
      {
        id: "q2",
        prompt: "Aşağıdaki uygulamalardan hangisi sürtünmeyi azaltmaya yöneliktir?",
        options: [
          "Halı saha ayakkabısına dişli taban yapmak",
          "Kapı menteşelerini yağlamak",
          "Buzlu merdivene kum serpmek",
          "Bisiklet fren pabuçlarını sıkmak",
        ],
        correctIndex: 1,
        explanation: "Yağlama yüzeyler arasındaki sürtünmeyi azaltarak aşınmayı ve gıcırtıyı önler.",
      },
      {
        id: "q3",
        prompt: "Sürtünme kuvveti olmasaydı aşağıdakilerden hangisi mümkün olmazdı?",
        options: [
          "Yürümek, yazı yazmak ve araçların durması",
          "Dünya'nın Güneş etrafında dönmesi",
          "Işığın yayılması",
          "Sesin boşlukta iletilmesi",
        ],
        correctIndex: 0,
        explanation: "Günlük hayatta yere tutunarak yürümek, kalemle yazmak ve fren yapmak sürtünme sayesinde gerçekleşir.",
      },
    ],
  },
  {
    slug: "molecular-phase-change",
    title: "Moleküler Hâl Değişimi",
    description:
      "Madde ve Değişim: Isı aktarım çubuğuyla su moleküllerinin erime, buharlaşma, kaynama ve kuru buzun süblimleşme/kırağılaşma geçişlerini moleküler hareket ölçeğinde gözlemleyin.",
    category: "SCIENCE",
    levelBand: "HIGHER_ED",
    difficulty: "HARD",
    estimatedMinutes: 8,
    unitySceneKey: "MolecularPhaseChange",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Buharlaşma ile kaynama arasındaki temel farklardan biri nedir?",
        options: [
          "Buharlaşma her sıcaklıkta ve yalnızca yüzeyde; kaynama belirli sıcaklıkta ve sıvının her yerinde olur",
          "Kaynama yalnızca 0°C'de gerçekleşir",
          "Buharlaşma sırasında kabarcıklar çıkar",
          "İkisi tamamen aynı olaydır",
        ],
        correctIndex: 0,
        explanation: "Buharlaşma sıvı yüzeyinde her sıcaklıkta gerçekleşirken, kaynama sabit sıcaklıkta sıvının her noktasında oluşur.",
      },
      {
        id: "q2",
        prompt: "Katı bir maddenin sıvı hâle geçmeden doğrudan gaz hâline dönüşmesine ne denir?",
        options: ["Yoğuşma", "Kırağılaşma", "Süblimleşme", "Donma"],
        correctIndex: 2,
        explanation: "Kuru buz ve iyot gibi maddelerin ısı alarak doğrudan gaza geçmesi süblimleşmedir.",
      },
      {
        id: "q3",
        prompt: "Saf su deniz seviyesinde kaynarken sıcaklık nasıl değişir?",
        options: [
          "Sürekli artar",
          "Hâl değişimi süresince 100°C'de sabit kalır",
          "Hızla 0°C'ye düşer",
          "Yarıya iner",
        ],
        correctIndex: 1,
        explanation: "Saf maddelerde hâl değişimi sırasında verilen ısı sıcaklığı değil, moleküller arası bağları değiştirdiği için sıcaklık sabit kalır.",
      },
    ],
  },
  {
    slug: "heat-temperature-lab",
    title: "Isı ve Sıcaklık Laboratuvarı",
    description:
      "Madde ve Değişim: Aynı sıcaklıktaki (80°C) çay bardağı ve dev küvete özdeş buz kütleleri bırakarak kütle ile toplam ısı enerjisi kapasitesi arasındaki farkı holografik enerji havuzlarıyla keşfedin.",
    category: "SCIENCE",
    levelBand: "HIGHER_ED",
    difficulty: "MEDIUM",
    estimatedMinutes: 6,
    unitySceneKey: "HeatTemperatureLab",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Sıcaklıkları aynı (80°C) olan 1 bardak su ile 1 küvet su karşılaştırıldığında hangisinin toplam ısı enerjisi daha fazladır?",
        options: [
          "Çay bardağının",
          "İkisinin de eşittir",
          "Kütlesi çok daha büyük olan küvetin",
          "Isı sıcaklıktan bağımsızdır",
        ],
        correctIndex: 2,
        explanation: "Isı enerji toplamı madde miktarına (kütleye) bağlıdır; bu yüzden büyük kütle daha fazla ısı enerjisi barındırır.",
      },
      {
        id: "q2",
        prompt: "Isı ve sıcaklık kavramları için doğru eşleştirme hangisidir?",
        options: [
          "Isı termometre ile, sıcaklık kalorimetre ile ölçülür",
          "Isı bir enerji türüdür (Joule/Kalori), sıcaklık ortalama kinetik enerji göstergesidir (°C)",
          "İkisi de aynı birimle ölçülür",
          "Sıcaklık daima akış halindedir",
        ],
        correctIndex: 1,
        explanation: "Isı aktarılan termal enerjidir (Joule/Cal); sıcaklık ise °C/Kelvin cinsinden ölçülen bir göstergedir.",
      },
      {
        id: "q3",
        prompt: "Isı alışverişi temas halindeki iki madde arasında hangi yönde gerçekleşir?",
        options: [
          "Soğuktan sıcağa",
          "Sıcaktan soğuğa, sıcaklıklar eşitlenene kadar",
          "Küçük kütleden büyük kütleye",
          "Rastgele yönde",
        ],
        correctIndex: 1,
        explanation: "Isı enerjisi daima sıcaklığı yüksek maddeden düşük olana doğru akar.",
      },
    ],
  },
  {
    slug: "photon-transmission-filter",
    title: "Foton Geçirgenlik Filtresi",
    description:
      "Işığın Dünyası: Cam, buzlu cam, yağlı kâğıt, tahta ve farklı kalınlıktaki katmanları foton demetinin önüne yerleştirerek saydam, yarı saydam ve opak davranışını 3D foton akışıyla gözlemleyin.",
    category: "SCIENCE",
    levelBand: "K12",
    difficulty: "EASY",
    estimatedMinutes: 5,
    unitySceneKey: "PhotonTransmissionFilter",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Işığın bir kısmını geçiren fakat arkasındaki cismin net görülmesini engelleyen madde hangisidir?",
        options: ["Düz pencere camı", "Buzlu cam / Yağlı kâğıt", "Tahta blok", "Metal levha"],
        correctIndex: 1,
        explanation: "Buzlu cam ve yağlı kâğıt ışığı kısmen geçirip dağıttığı için yarı saydamdır.",
      },
      {
        id: "q2",
        prompt: "Bir saydam maddenin kalınlığı aşırı derecede artırılırsa ışık geçirgenliği nasıl değişebilir?",
        options: [
          "Sürekli artar",
          "Yarı saydam veya opak davranışa yaklaşabilir",
          "Hiç değişmez",
          "Ayna olur",
        ],
        correctIndex: 1,
        explanation: "İnce tabakada saydam olan su veya cam, çok kalınlaştığında ışığı soğurarak geçirgenliğini azaltır.",
      },
      {
        id: "q3",
        prompt: "Fotonları tamamen soğuran veya geri yansıtan, arka tarafa hiç geçirmeyen maddelere ne denir?",
        options: ["Saydam", "Yarı saydam", "Opak (Saydam olmayan)", "Işık kaynağı"],
        correctIndex: 2,
        explanation: "Tahta ve metal gibi maddeler ışığı geçirmediği için opak madde sınıfındadır.",
      },
    ],
  },
  {
    slug: "ecosystem-crisis-room",
    title: "Zaman Yolculuğu: Ekosistem Kriz Odası",
    description:
      "İnsan ve Çevre: Zaman kaydırıcısıyla (1950→2026→2050) kirlilik etkilerini gözlemleyin; fabrika bacalarına filtre takıp su yollarındaki mikroplastikleri ve atıkları geri dönüşümle temizleyin.",
    category: "SCIENCE",
    levelBand: "K12",
    difficulty: "MEDIUM",
    estimatedMinutes: 7,
    unitySceneKey: "EcosystemCrisisRoom",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Fabrika bacalarından çıkan kükürt ve azot gazlarının havadaki su buharıyla birleşmesi neye yol açar?",
        options: ["Ozon tabakasının kalınlaşmasına", "Asit yağmurlarına", "Toprak veriminin artmasına", "Tatlı suyun artmasına"],
        correctIndex: 1,
        explanation: "Kirletici gazlar atmosferdeki su buharıyla tepkimeye girerek ormanlara ve sulara zarar veren asit yağmurlarını oluşturur.",
      },
      {
        id: "q2",
        prompt: "Çevre kirliliğini azaltmada en etkili mühendislik yaklaşımı hangisidir?",
        options: [
          "Atıkları nehirlere dökmek",
          "Kirliliği kaynağında filtreleme ve geri dönüşümle önlemek",
          "Plastikleri yakmak",
          "Filtreleri kapatmak",
        ],
        correctIndex: 1,
        explanation: "Kirliliği oluştuğu kaynakta tutmak ve atıkları ayrıştırmak ekosistem tahribatını önler.",
      },
      {
        id: "q3",
        prompt: "Deniz ve göllerde biriken mikroplastikler en çok hangi sorunu tetikler?",
        options: [
          "Besin zinciri yoluyla tüm canlılara zarar verir",
          "Suyu daha berrak yapar",
          "Balık popülasyonunu artırır",
          "Oksijen üretimini iki katına çıkarır",
        ],
        correctIndex: 0,
        explanation: "Mikroplastikler sudaki canlılar tarafından yutularak besin zinciri boyunca üst basamaklara taşınır.",
      },
    ],
  },
  {
    slug: "biodiversity-balance",
    title: "Biyo-Sayımsal Ekosistem Dengesi",
    description:
      "İnsan ve Çevre: Sulak alan ve orman simülatöründe besin zincirinden bir türü çıkardığınızda veya habitatı böldüğünüzde oluşan domino etkisini canlı biyoçeşitlilik sayacıyla izleyin.",
    category: "SCIENCE",
    levelBand: "HIGHER_ED",
    difficulty: "HARD",
    estimatedMinutes: 7,
    unitySceneKey: "BiodiversityBalance",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Bir ekosistemde tozlaşmayı sağlayan arıların azalması ilk olarak neyi olumsuz etkiler?",
        options: [
          "Çiçekli bitkilerin ve meyve üretiminin azalmasını",
          "Kayaların erimesini",
          "Rüzgâr hızının artmasını",
          "Yağmurun durmasını",
        ],
        correctIndex: 0,
        explanation: "Arılar çiçekli bitkilerin tozlaşmasını sağlayarak bitki çeşitliliğini ve besin zincirinin tabanını korur.",
      },
      {
        id: "q2",
        prompt: "Avcı kuşların bir bölgeden tamamen uzaklaşması otçul nüfusunu ve bitki örtüsünü nasıl etkiler?",
        options: [
          "Otçullar aşırı artar ve bitki örtüsü hızla tükenir",
          "Bitki örtüsü güçlenir",
          "Hiçbir değişiklik olmaz",
          "Su kaynakları çoğalır",
        ],
        correctIndex: 0,
        explanation: "Doğal denge bozulduğunda avcı baskısı kalktığı için otçullar kontrolsüz çoğalıp bitki örtüsünü tüketir.",
      },
      {
        id: "q3",
        prompt: "Biyoçeşitliliği tehdit eden en büyük insan kaynaklı faktörlerden biri hangisidir?",
        options: [
          "Millî parklar oluşturmak",
          "Habitat tahribatı (yaşam alanlarının bölünmesi) ve aşırı avlanma",
          "Ağaçlandırma yapmak",
          "Tohum bankası kurmak",
        ],
        correctIndex: 1,
        explanation: "Doğal yaşam alanlarının parçalanması ve aşırı tüketim türlerin neslini tehlikeye atar.",
      },
    ],
  },
  {
    slug: "virtual-circuit-desk",
    title: "Sanal Devre Masası",
    description:
      "Elektrik Devre Elemanları: Pil, ampul, anahtar ve kablolarla kapalı devre kurup neon elektron akışını izleyin; Şematik X-Ray Modu ile evrensel devre sembollerine geçiş yapın.",
    category: "ENGINEERING",
    levelBand: "K12",
    difficulty: "EASY",
    estimatedMinutes: 6,
    unitySceneKey: "VirtualCircuitDesk",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Bir elektrik devresinde ampulün ışık verebilmesi için anahtar hangi konumda olmalıdır?",
        options: ["Açık", "Kapalı", "Kablo kopuk", "Pilsiz"],
        correctIndex: 1,
        explanation: "Anahtar kapalı olduğunda devre tamamlanır ve elektron akışı başlar.",
      },
      {
        id: "q2",
        prompt: "Devre şemasında enerji kaynağını (pili) temsil eden sembol nasıldır?",
        options: [
          "İçinde çarpı olan daire",
          "Biri uzun (+), biri kısa (-) iki paralel çizgi",
          "Zikzaklı çizgi",
          "Düz yuvarlak",
        ],
        correctIndex: 1,
        explanation: "Uzun çizgi pozitif (+), kısa kalın çizgi negatif (-) kutbu gösterir.",
      },
      {
        id: "q3",
        prompt: "Evrensel devre sembollerinin kullanılmasının temel faydası nedir?",
        options: [
          "Tüm dünyada ortak ve anlaşılır bir teknik dil oluşturması",
          "Pilin ömrünü uzatması",
          "Kabloları kısaltması",
          "Ampulü soğutması",
        ],
        correctIndex: 0,
        explanation: "Standart semboller farklı dillerdeki mühendis ve öğrencilerin aynı şemayı kolayca okumasını sağlar.",
      },
    ],
  },
  {
    slug: "dual-bench-brightness-lab",
    title: "Çift Tezgâhlı Parlaklık Laboratuvarı",
    description:
      "Elektrik Devre Elemanları: Karşılaştırmalı test tezgâhlarında pil ve seri ampul sayısını değiştirerek lux-metre üzerindeki parlaklık değişimini bilimsel değişkenlerle kanıtlayın.",
    category: "ENGINEERING",
    levelBand: "K12",
    difficulty: "MEDIUM",
    estimatedMinutes: 7,
    unitySceneKey: "DualBenchBrightnessLab",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Ampul sayısını sabit tutup devreye özdeş bir pil daha seri bağlarsak ampul parlaklığı nasıl değişir?",
        options: ["Azalır", "Artar", "Değişmez", "Söner"],
        correctIndex: 1,
        explanation: "Devreye eklenen seri pil gerilimi ve akımı artırarak ampulün daha parlak yanmasını sağlar.",
      },
      {
        id: "q2",
        prompt: "Pil sayısını sabit tutup seri bağlı ampul sayısını 1'den 3'e çıkarırsak ne gözlemlenir?",
        options: [
          "Ampullerin her biri daha parlak yanar",
          "Enerji paylaşıldığı için parlaklık azalır",
          "Yalnızca ilk ampul yanar",
          "Pil sayısı otomatik artar",
        ],
        correctIndex: 1,
        explanation: "Seri devrede toplam enerji ampuller arasında bölünür; ampul sayısı arttıkça parlaklık azalır.",
      },
      {
        id: "q3",
        prompt: "Pil sayısının parlaklığa etkisini araştırdığımız deneyde sabit tutulan 'ampul sayısı' hangi değişkendir?",
        options: [
          "Bağımsız değişken",
          "Bağımlı değişken",
          "Kontrol edilen (sabit) değişken",
          "Ölçülen sonuç",
        ],
        correctIndex: 2,
        explanation: "Deneyin adil olması için sabit bırakılan şartlar kontrol edilen değişkendir.",
      },
    ],
  },
  {
    slug: "micro-electron-conductivity-test",
    title: "Mikro-Elektron Tüneli ve İletkenlik Testi",
    description:
      "Elektrik Devre Elemanları: Mikro Elektron Bakışı ile bakır, alüminyum, plastik ve tahtanın elektron akışına etkisini inceleyin; kısa devre anındaki aşırı ısınmayı güvenli ortamda gözlemleyin.",
    category: "ENGINEERING",
    levelBand: "HIGHER_ED",
    difficulty: "HARD",
    estimatedMinutes: 8,
    unitySceneKey: "MicroElectronConductivityTest",
    practiceQuestions: [
      {
        id: "q1",
        prompt: "Aşağıdaki maddelerden hangisi test boşluğuna konduğunda serbest elektron akışına izin vererek ampulü yakar?",
        options: ["Plastik cetvel", "Bakır tel / Alüminyum folyo", "Kuru tahta çubuk", "Kauçuk silgi"],
        correctIndex: 1,
        explanation: "Bakır ve alüminyum serbest elektronlara sahip iletken metallerdir.",
      },
      {
        id: "q2",
        prompt: "Bir ampulün iki ucu doğrudan dirençsiz bir iletken kabloyla birleştirildiğinde (Kısa Devre) ne olur?",
        options: [
          "Ampul iki kat parlak yanar",
          "Akım dirençsiz yolu seçer, ampul söner ve pil aşırı ısınır",
          "Devre açık kalır",
          "Yalıtkanlık artar",
        ],
        correctIndex: 1,
        explanation: "Elektrik akımı en düşük dirençli yolu tercih ettiği için ampulü bypass eder ve pilde yüksek akım/ısınma oluşturur.",
      },
      {
        id: "q3",
        prompt: "Elektrik kablolarının dışının plastikle kaplanmasının amacı nedir?",
        options: [
          "Yalıtkan kılıfla çarpılma ve kısa devre riskini önlemek",
          "Akımı hızlandırmak",
          "Kabloyu ağırlaştırmak",
          "Isıyı artırmak",
        ],
        correctIndex: 0,
        explanation: "Plastik yalıtkan olduğu için elektrik akımının dışarı sızmasını engeller.",
      },
    ],
  },
];

async function main() {
  console.log("EduVR Quest veritabanı gerçek VR modülleriyle güncelleniyor...");

  const adminHash = await bcrypt.hash("Admin123!", 10);
  const teacherHash = await bcrypt.hash("Ogretmen123!", 10);
  const studentHash = await bcrypt.hash("Ogrenci123!", 10);

  // 0. Örnek Kurum (Okul)
  const institution = await prisma.institution.upsert({
    where: { code: "ABTK-01" },
    update: {},
    create: {
      name: "Anadolu Bilim ve Teknoloji Koleji",
      code: "ABTK-01",
      city: "İstanbul",
    },
  });

  // 1. Yönetici, Demo Öğretmen ve Demo Öğrenciler
  const admin = await prisma.user.upsert({
    where: { email: "admin@eduvrquest.dev" },
    update: { institutionId: institution.id },
    create: {
      name: "Dr. Can Eğitmen",
      email: "admin@eduvrquest.dev",
      passwordHash: adminHash,
      role: Role.ADMIN,
      educationLevel: EducationBand.HIGHER_ED,
      vrCode: "EDU-0001",
      institutionId: institution.id,
      totalXp: 0,
      level: 1,
    },
  });

  const teacher = await prisma.user.upsert({
    where: { email: "ogretmen@eduvrquest.dev" },
    update: { institutionId: institution.id },
    create: {
      name: "Zehra Aksoy",
      email: "ogretmen@eduvrquest.dev",
      passwordHash: teacherHash,
      role: Role.TEACHER,
      educationLevel: EducationBand.K12,
      vrCode: "EDU-0002",
      institutionId: institution.id,
      totalXp: 0,
      level: 1,
    },
  });

  // Sınıflar (Takımlar)
  const classroomK12 = await prisma.classroom.upsert({
    where: { joinCode: "SINIF-1042" },
    update: {},
    create: {
      name: "Fen & VR Laboratuvar Grubu A",
      joinCode: "SINIF-1042",
      educationLevel: EducationBand.K12,
      institutionId: institution.id,
      teacherId: teacher.id,
    },
  });

  const classroomUni = await prisma.classroom.upsert({
    where: { joinCode: "SINIF-2084" },
    update: {},
    create: {
      name: "Mühendislik Simülasyon Takımı",
      joinCode: "SINIF-2084",
      educationLevel: EducationBand.HIGHER_ED,
      institutionId: institution.id,
      teacherId: teacher.id,
    },
  });

  // 4 VR Gözlüğü Cihazı
  const vrDevicesSeed = [
    {
      deviceCode: "GOZLUK-01",
      label: "Gözlük #01 (Meta Quest 3)",
      status: DeviceStatus.ACTIVE,
      classroomId: classroomK12.id,
      lastStudentName: "Elif Yılmaz",
      lastModuleTitle: "Göksel Kum Havuzu: Evreler ve Yörüngeler",
      lastSeenAt: new Date(Date.now() - 15 * 60 * 1000),
    },
    {
      deviceCode: "GOZLUK-02",
      label: "Gözlük #02 (Meta Quest 3)",
      status: DeviceStatus.IDLE,
      classroomId: classroomK12.id,
      lastStudentName: "Zeynep Demir",
      lastModuleTitle: "Sanal Devre Masası",
      lastSeenAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      deviceCode: "GOZLUK-03",
      label: "Gözlük #03 (Pico 4 Ultra)",
      status: DeviceStatus.ACTIVE,
      classroomId: classroomUni.id,
      lastStudentName: "Mert Kaya",
      lastModuleTitle: "Moleküler Hâl Değişimi",
      lastSeenAt: new Date(Date.now() - 35 * 60 * 1000),
    },
    {
      deviceCode: "GOZLUK-04",
      label: "Gözlük #04 (Meta Quest 3)",
      status: DeviceStatus.IDLE,
      classroomId: classroomUni.id,
      lastStudentName: "Arda Çelik",
      lastModuleTitle: "Mikro-Elektron Tüneli ve İletkenlik Testi",
      lastSeenAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    },
  ];

  for (const dev of vrDevicesSeed) {
    await prisma.vrDevice.upsert({
      where: { deviceCode: dev.deviceCode },
      update: {},
      create: {
        ...dev,
        institutionId: institution.id,
      },
    });
  }

  const demoStudent = await prisma.user.upsert({
    where: { email: "ogrenci@eduvrquest.dev" },
    update: {
      institutionId: institution.id,
      classroomId: classroomK12.id,
    },
    create: {
      name: "Elif Yılmaz",
      email: "ogrenci@eduvrquest.dev",
      passwordHash: studentHash,
      role: Role.PLAYER,
      educationLevel: EducationBand.K12,
      vrCode: "EDU-4921",
      institutionId: institution.id,
      classroomId: classroomK12.id,
      totalXp: 365,
      level: 2,
      currentStreak: 2,
      longestStreak: 2,
      lastActivityAt: new Date(),
    },
  });

  const peerStudents = [
    {
      name: "Mert Kaya",
      email: "mert@eduvrquest.dev",
      educationLevel: EducationBand.HIGHER_ED,
      vrCode: "EDU-7310",
      classroomId: classroomUni.id,
      totalXp: 680,
      level: 3,
      currentStreak: 4,
      longestStreak: 5,
    },
    {
      name: "Zeynep Demir",
      email: "zeynep@eduvrquest.dev",
      educationLevel: EducationBand.K12,
      vrCode: "EDU-2845",
      classroomId: classroomK12.id,
      totalXp: 190,
      level: 1,
      currentStreak: 1,
      longestStreak: 2,
    },
    {
      name: "Arda Çelik",
      email: "arda@eduvrquest.dev",
      educationLevel: EducationBand.HIGHER_ED,
      vrCode: "EDU-6194",
      classroomId: classroomUni.id,
      totalXp: 1180,
      level: 4,
      currentStreak: 6,
      longestStreak: 6,
    },
  ];

  const createdPeers = [];
  for (const peer of peerStudents) {
    const user = await prisma.user.upsert({
      where: { email: peer.email },
      update: {
        institutionId: institution.id,
        classroomId: peer.classroomId,
      },
      create: {
        ...peer,
        institutionId: institution.id,
        passwordHash: studentHash,
        role: Role.PLAYER,
        lastActivityAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
    });
    createdPeers.push(user);
  }

  // Eski yer tutucu modülleri temizle (gerçek 27 modülle çakışmaması için)
  await prisma.simulationModule.deleteMany({
    where: { slug: { in: LEGACY_PLACEHOLDER_SLUGS } },
  });

  // 2. 27 Gerçek Unity VR Eğitim Modülü
  const seededModules = [];
  for (const mod of MODULES) {
    const baseXp = XP_RULES.BASE_XP_BY_DIFFICULTY[mod.difficulty];
    const saved = await prisma.simulationModule.upsert({
      where: { slug: mod.slug },
      update: {
        title: mod.title,
        description: mod.description,
        category: mod.category,
        levelBand: mod.levelBand,
        difficulty: mod.difficulty,
        baseXp,
        estimatedMinutes: mod.estimatedMinutes,
        unitySceneKey: mod.unitySceneKey,
        practiceQuestions: mod.practiceQuestions as unknown as object,
        isActive: true,
      },
      create: {
        slug: mod.slug,
        title: mod.title,
        description: mod.description,
        category: mod.category,
        levelBand: mod.levelBand,
        difficulty: mod.difficulty,
        baseXp,
        estimatedMinutes: mod.estimatedMinutes,
        unitySceneKey: mod.unitySceneKey,
        practiceQuestions: mod.practiceQuestions as unknown as object,
      },
    });
    seededModules.push(saved);
  }

  // 3. 7 Otomatik Rozet
  const seededBadges = [];
  for (const badge of BADGE_DEFINITIONS) {
    const saved = await prisma.badge.upsert({
      where: { code: badge.code },
      update: {
        name: badge.name,
        description: badge.description,
        conditionText: badge.conditionText,
        icon: badge.icon,
        ruleType: badge.ruleType,
        ruleThreshold: badge.ruleThreshold,
        ruleCategory: badge.ruleCategory ?? null,
      },
      create: {
        code: badge.code,
        name: badge.name,
        description: badge.description,
        conditionText: badge.conditionText,
        icon: badge.icon,
        ruleType: badge.ruleType,
        ruleThreshold: badge.ruleThreshold,
        ruleCategory: badge.ruleCategory ?? null,
      },
    });
    seededBadges.push(saved);
  }

  // 4. Aktif Süreli Görevler
  const now = new Date();
  const inSevenDays = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const inFourteenDays = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  const existingQuestCount = await prisma.quest.count();
  let firstQuestId: string | null = null;
  if (existingQuestCount === 0) {
    const q1 = await prisma.quest.create({
      data: {
        title: "Haftalık Fen & Lab Keşfi",
        description:
          "Bu hafta Fen & Laboratuvar kategorisinden 2 modülü en az %70 başarıyla tamamla.",
        targetCategory: "SCIENCE",
        targetCount: 2,
        minScorePercent: 70,
        rewardXp: 150,
        startsAt: now,
        endsAt: inSevenDays,
      },
    });
    firstQuestId = q1.id;

    await prisma.quest.createMany({
      data: [
        {
          title: "Matematik Ustası Meydan Okuması",
          description:
            "Matematik & Geometri alanından 2 simülasyonu en az %80 başarıyla bitir.",
          targetCategory: "MATH",
          targetCount: 2,
          minScorePercent: 80,
          rewardXp: 180,
          startsAt: now,
          endsAt: inSevenDays,
        },
        {
          title: "Genel Simülasyon Maratonu",
          description:
            "Herhangi bir kategoriden toplam 3 eğitim modülünü başarıyla tamamla.",
          targetCategory: null,
          targetCount: 3,
          minScorePercent: 60,
          rewardXp: 200,
          startsAt: now,
          endsAt: inFourteenDays,
        },
      ],
    });
  }

  // 5. Demo Öğrenci için başlangıç oturumları (yeni modüllerle)
  const existingDemoSessions = await prisma.sessionAttempt.count({
    where: { userId: demoStudent.id },
  });

  if (existingDemoSessions === 0 && seededModules.length >= 6) {
    const s1 = await prisma.sessionAttempt.create({
      data: {
        userId: demoStudent.id,
        moduleId: seededModules[0].id, // CelestialSandbox
        source: SessionSource.UNITY_VR,
        scorePercent: 100,
        durationSeconds: 240,
        earnedXp: 135,
        passed: true,
        completedAt: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      },
    });

    const s2 = await prisma.sessionAttempt.create({
      data: {
        userId: demoStudent.id,
        moduleId: seededModules[1].id, // PrecisionEngineering
        source: SessionSource.WEB,
        scorePercent: 90,
        durationSeconds: 195,
        earnedXp: 130,
        passed: true,
        completedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      },
    });

    const s3 = await prisma.sessionAttempt.create({
      data: {
        userId: demoStudent.id,
        moduleId: seededModules[4].id, // IdiomMetaphorStage
        source: SessionSource.WEB,
        scorePercent: 80,
        durationSeconds: 210,
        earnedXp: 100,
        passed: true,
        completedAt: new Date(now.getTime() - 60 * 60 * 1000),
      },
    });

    const existingLogs = await prisma.pointLog.count({
      where: { userId: demoStudent.id },
    });

    if (existingLogs === 0) {
      await prisma.pointLog.createMany({
        data: [
          {
            userId: demoStudent.id,
            amount: 135,
            reason: "Göksel Kum Havuzu (Unity VR · %100 Tam Puan)",
            sourceType: PointSourceType.SESSION,
            referenceId: s1.id,
            createdAt: s1.completedAt,
          },
          {
            userId: demoStudent.id,
            amount: 130,
            reason: "Hassas Mühendislik (Web Pratik · Yüksek Başarı)",
            sourceType: PointSourceType.SESSION,
            referenceId: s2.id,
            createdAt: s2.completedAt,
          },
          {
            userId: demoStudent.id,
            amount: 100,
            reason: "Deyimler ve Mecaz Sahnesi (Web Pratik + Seri)",
            sourceType: PointSourceType.SESSION,
            referenceId: s3.id,
            createdAt: s3.completedAt,
          },
        ],
      });
    }

    const firstStepBadge = seededBadges.find((b) => b.code === "FIRST_STEP");
    const perfectBadge = seededBadges.find((b) => b.code === "PERFECT_SCORE");

    if (firstStepBadge && perfectBadge) {
      await prisma.userBadge.createMany({
        data: [
          { userId: demoStudent.id, badgeId: firstStepBadge.id },
          { userId: demoStudent.id, badgeId: perfectBadge.id },
        ],
        skipDuplicates: true,
      });
    }

    if (firstQuestId) {
      await prisma.userQuest.upsert({
        where: {
          userId_questId: {
            userId: demoStudent.id,
            questId: firstQuestId,
          },
        },
        update: {},
        create: {
          userId: demoStudent.id,
          questId: firstQuestId,
          progress: 1,
          completed: false,
        },
      });
    }
  }

  // Peer öğrencilerin haftalık liderlik tablosu oturumları
  const peerSessionCount =
    createdPeers.length >= 3
      ? await prisma.sessionAttempt.count({
          where: { userId: createdPeers[0].id },
        })
      : 1;

  if (peerSessionCount === 0 && createdPeers.length >= 3 && seededModules.length >= 25) {
    await prisma.sessionAttempt.createMany({
      data: [
        {
          userId: createdPeers[0].id,
          moduleId: seededModules[19].id, // MolecularPhaseChange
          source: SessionSource.UNITY_VR,
          scorePercent: 95,
          durationSeconds: 420,
          earnedXp: 195,
          passed: true,
          completedAt: new Date(now.getTime() - 4 * 60 * 60 * 1000),
        },
        {
          userId: createdPeers[2].id,
          moduleId: seededModules[26].id, // MicroElectronConductivityTest
          source: SessionSource.UNITY_VR,
          scorePercent: 100,
          durationSeconds: 480,
          earnedXp: 215,
          passed: true,
          completedAt: new Date(now.getTime() - 3 * 60 * 60 * 1000),
        },
      ],
    });
  }

  // Seviye 3+ demo öğrencilere örnek doğrulanabilir başarı sertifikası oluştur
  const certEligiblePeers = createdPeers.filter((p) => p.level >= 3);
  for (const peer of certEligiblePeers) {
    const verifyCode = `CERT-${peer.vrCode.replace("EDU-", "")}-LVL3`;
    await prisma.certificate.upsert({
      where: {
        userId_uniqueKey: {
          userId: peer.id,
          uniqueKey: "LEVEL_3",
        },
      },
      update: {},
      create: {
        verifyCode,
        uniqueKey: "LEVEL_3",
        userId: peer.id,
        title: "Laboratuvar Uzmanı Başarı Sertifikası",
        description:
          "EduVR Quest portalında 600+ XP toplayarak Seviye 3 (Laboratuvar Uzmanı) ünvanına ulaşmıştır.",
        type: "LEVEL_MILESTONE",
        levelReached: 3,
      },
    });
  }

  // 6. Sanal Mağaza Ürünleri (Avatar Çerçeveleri, Ünvanlar & Seri Koruma Kalkanı)
  const seededShopItems = [];
  for (const item of SHOP_CATALOG) {
    const saved = await prisma.shopItem.upsert({
      where: { code: item.code },
      update: {
        name: item.name,
        description: item.description,
        category: item.category as ShopItemCategory,
        priceCoins: item.priceCoins,
        rarity: item.rarity,
        previewValue: item.previewValue,
        isActive: true,
      },
      create: {
        code: item.code,
        name: item.name,
        description: item.description,
        category: item.category as ShopItemCategory,
        priceCoins: item.priceCoins,
        rarity: item.rarity,
        previewValue: item.previewValue,
      },
    });
    seededShopItems.push(saved);
  }

  // Demo öğrencilere başlangıç Quest Altını, Seri Kalkanı ve örnek kuşanılmış ödüller tanımla
  if (demoStudent.coins < 200) {
    await prisma.user.update({
      where: { id: demoStudent.id },
      data: {
        coins: 260,
        streakFreezes: Math.max(demoStudent.streakFreezes, 1),
      },
    });
  }

  const shopByCode = new Map(seededShopItems.map((i) => [i.code, i]));
  const mertPeer = createdPeers.find((p) => p.email === "mert@eduvrquest.dev");
  const ardaPeer = createdPeers.find((p) => p.email === "arda@eduvrquest.dev");

  if (mertPeer) {
    const cyberFrame = shopByCode.get("FRAME_CYBER_NEON");
    const quantumTitle = shopByCode.get("TITLE_QUANTUM_EXPLORER");
    if (cyberFrame && quantumTitle) {
      await prisma.userShopItem.createMany({
        data: [
          { userId: mertPeer.id, itemId: cyberFrame.id },
          { userId: mertPeer.id, itemId: quantumTitle.id },
        ],
        skipDuplicates: true,
      });
      await prisma.user.update({
        where: { id: mertPeer.id },
        data: {
          coins: Math.max(mertPeer.coins, 190),
          streakFreezes: Math.max(mertPeer.streakFreezes, 1),
          equippedFrame: mertPeer.equippedFrame ?? cyberFrame.code,
          equippedTitle: mertPeer.equippedTitle ?? quantumTitle.code,
        },
      });
    }
  }

  if (ardaPeer) {
    const galaxyFrame = shopByCode.get("FRAME_GALAXY_PRISM");
    const legendTitle = shopByCode.get("TITLE_LAB_LEGEND");
    if (galaxyFrame && legendTitle) {
      await prisma.userShopItem.createMany({
        data: [
          { userId: ardaPeer.id, itemId: galaxyFrame.id },
          { userId: ardaPeer.id, itemId: legendTitle.id },
        ],
        skipDuplicates: true,
      });
      await prisma.user.update({
        where: { id: ardaPeer.id },
        data: {
          coins: Math.max(ardaPeer.coins, 420),
          streakFreezes: Math.max(ardaPeer.streakFreezes, 2),
          equippedFrame: ardaPeer.equippedFrame ?? galaxyFrame.code,
          equippedTitle: ardaPeer.equippedTitle ?? legendTitle.code,
        },
      });
    }
  }

  console.log(
    `Seed tamamlandı -> Admin: ${admin.email}, Öğretmen: ${teacher.email}, Demo Öğrenci: ${demoStudent.email}, Modüller: ${seededModules.length}, Rozetler: ${seededBadges.length}, Mağaza: ${seededShopItems.length}`
  );
}

main()
  .catch((error) => {
    console.error("Seed sırasında hata oluştu:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
