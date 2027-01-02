/**
 * 27 VR modülünün tamamı için İnteraktif 3D WebGL Laboratuvar, Hızlı Doğru/Yanlış
 * ve 3'lü Kavram Eşleştirme tanımları + yeni admin modülleri için kategori yedekleri.
 */

export type ModuleCategoryKey = "SCIENCE" | "MATH" | "LANGUAGE" | "ENGINEERING";

export type OrbitLabConfig = {
  kind: "ORBIT";
  badge: string;
  title: string;
  instruction: string;
  targetAngle: number; // 0 = Yeni Ay, 90 = İlk Dördün, 180 = Dolunay, 270 = Son Dördün
  tolerance: number;
  targetPhaseName: string;
  successNote: string;
};

export type AngleLabConfig = {
  kind: "ANGLE";
  mode: "BRIDGE" | "LASER" | "RAMP";
  badge: string;
  title: string;
  instruction: string;
  minAngle: number;
  maxAngle: number;
  initialAngle: number;
  targetAngle: number;
  tolerance: number;
  unitLabel: string;
  successNote: string;
};

export type CircuitLabConfig = {
  kind: "CIRCUIT";
  mode: "BASIC_SWITCH" | "BRIGHTNESS" | "CONDUCTIVITY";
  badge: string;
  title: string;
  instruction: string;
  targetBatteries?: number;
  targetSwitchClosed?: boolean;
  targetMaterial?: "copper" | "aluminum";
  successNote: string;
};

export type BalancePiece = {
  id: string;
  label: string;
  value: number;
  colorClass: string;
};

export type BalanceLabConfig = {
  kind: "BALANCE";
  visualStyle?: "LIQUID" | "RAIL" | "TOWER" | "BLOCKS" | "BARS";
  badge: string;
  title: string;
  instruction: string;
  targetLabel: string;
  targetValue: number;
  unitSuffix: string;
  tolerance: number;
  pieces: BalancePiece[];
  successNote: string;
};

export type ThermalSliderLabConfig = {
  kind: "THERMAL_SLIDER";
  visualMode: "MOLECULES" | "PHOTON" | "SPRING" | "ECOSYSTEM" | "DRAG" | "ICE_ROAD";
  badge: string;
  title: string;
  instruction: string;
  minVal: number;
  maxVal: number;
  step: number;
  initialVal: number;
  targetMin: number;
  targetMax: number;
  unit: string;
  lowLabel: string;
  midLabel: string;
  highLabel: string;
  successNote: string;
};

export type ClassifyItem = {
  id: string;
  label: string;
  hint: string;
  targetBucketId: string;
};

export type ClassifyBucket = {
  id: string;
  label: string;
  accent: "indigo" | "emerald" | "amber";
};

export type ClassifyVisualTheme =
  | "FUNGI"
  | "MICROBES"
  | "ANIMALS"
  | "THEATER"
  | "CITY_MAP";

export type ClassifyLabConfig = {
  kind: "CLASSIFY";
  visualTheme: ClassifyVisualTheme;
  badge: string;
  title: string;
  instruction: string;
  buckets: ClassifyBucket[];
  items: ClassifyItem[];
  successNote: string;
};

export type MiniLabConfig =
  | OrbitLabConfig
  | AngleLabConfig
  | CircuitLabConfig
  | BalanceLabConfig
  | ThermalSliderLabConfig
  | ClassifyLabConfig;

export interface TrueFalseChallenge {
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export interface MatchPair {
  id: string;
  left: string;
  right: string;
}

export interface ModuleChallengePack {
  lab: MiniLabConfig;
  trueFalse: TrueFalseChallenge;
  matchPairs: [MatchPair, MatchPair, MatchPair];
}

const MODULE_PACKS: Record<string, ModuleChallengePack> = {
  "celestial-sandbox": {
    lab: {
      kind: "ORBIT",
      badge: "3D Yörünge Simülatörü",
      title: "Göksel Kum Havuzu: Dolunay Konumunu Kur",
      instruction:
        "Ay'ı Dünya etrafındaki yörüngede sürükleyerek Güneş'in tam karşısına (≈ 180°) getir ve Dolunay evresini oluştur.",
      targetAngle: 180,
      tolerance: 16,
      targetPhaseName: "Dolunay",
      successNote:
        "Mükemmel! Dünya Güneş ile Ay arasına girdiğinde Ay'ın bize bakan yüzü tamamen aydınlanır ve Dolunay oluşur.",
    },
    trueFalse: {
      statement:
        "Ay kendi ışığını üretmez; Güneş'ten aldığı ışığı Dünya'ya yansıttığı için evreler oluşur.",
      isTrue: true,
      explanation:
        "Doğru! Ay doğal bir ışık kaynağı değildir; yörünge boyunca Güneş'le yaptığı açı değiştikçe farklı evrelerde görünür.",
    },
    matchPairs: [
      { id: "m1", left: "Dolunay", right: "Ay'ın tamamı aydınlık görünür" },
      { id: "m2", left: "Yeni Ay", right: "Karanlık yüzü Dünya'ya bakar" },
      { id: "m3", left: "İlk Dördün", right: "Sağ yarısı D harfi gibi parlar" },
    ],
  },

  "precision-engineering": {
    lab: {
      kind: "BALANCE",
      visualStyle: "RAIL",
      badge: "3D Ray İnşası Laboratuvarı",
      title: "Hassas Ondalık Ray Montajı (2,34 m)",
      instruction:
        "1 m, 0,1 m ve 0,01 m ray parçalarını ekleyerek tam olarak 2,34 metre uzunluğundaki köprü rayını dengele.",
      targetLabel: "2,34 m",
      targetValue: 2.34,
      unitSuffix: " m",
      tolerance: 0.004,
      pieces: [
        { id: "p1", label: "+1 m (Tam)", value: 1, colorClass: "from-indigo-500 to-blue-600" },
        { id: "p2", label: "+0,1 m (Onda bir)", value: 0.1, colorClass: "from-cyan-500 to-teal-500" },
        { id: "p3", label: "+0,01 m (Yüzde bir)", value: 0.01, colorClass: "from-amber-500 to-orange-500" },
      ],
      successNote:
        "Harika mühendislik! 2 tam + 3 onda bir + 4 yüzde bir parçayla 2,34 m ray kilitlendi ve tren güvenle geçti!",
    },
    trueFalse: {
      statement: "0,5 ondalık gösterimi 0,499 değerinden daha küçüktür.",
      isTrue: false,
      explanation:
        "Yanlış! 0,5 = 0,500 demektir ve onda birler basamağı 5 olduğu için 0,499'dan büyüktür.",
    },
    matchPairs: [
      { id: "m1", left: "1 tam metre", right: "100 adet 0,01 m ray" },
      { id: "m2", left: "Onda birler", right: "Virgülden sonraki 1. basamak" },
      { id: "m3", left: "Yüzde birler", right: "0,01 birimlik hassas ölçek" },
    ],
  },

  "light-ray-reflection-lab": {
    lab: {
      kind: "ANGLE",
      mode: "LASER",
      badge: "3D Lazer Yansıma Laboratuvarı",
      title: "Düz Aynada 35° Lazer Hizalaması",
      instruction:
        "Gelme açısını tam 35°'ye ayarlayarak yansıyan lazer demetini hedef fotodedektöre kilitle.",
      minAngle: 10,
      maxAngle: 80,
      initialAngle: 62,
      targetAngle: 35,
      tolerance: 4,
      unitLabel: "° Gelme = Yansıma",
      successNote:
        "Lazer hedefi tam isabetle vurdu! Yansıma kanununa göre 35° gelme açısı daima 35° yansıma açısı üretir.",
    },
    trueFalse: {
      statement:
        "Yüzey normaline dik (0° gelme açısıyla) gelen bir ışık ışını kendi üzerinden geri yansır.",
      isTrue: true,
      explanation:
        "Doğru! Gelme açısı 0° olduğunda yansıma açısı da 0° olur ve ışın geldiği yoldan geri döner.",
    },
    matchPairs: [
      { id: "m1", left: "Gelme Açısı", right: "Gelen ışın ile normal arasındaki açı" },
      { id: "m2", left: "Yüzey Normali", right: "Aynaya 90° dik hayalî çizgi" },
      { id: "m3", left: "Doğrusal Yayılım", right: "Işığın homojen ortamda düz ilerlemesi" },
    ],
  },

  "angle-geometry-workshop": {
    lab: {
      kind: "ANGLE",
      mode: "BRIDGE",
      badge: "3D Yapısal Açıölçer",
      title: "Köprü Taşıyıcı Kirişini 90° Dik Açıya Sabitle",
      instruction:
        "Sürgüyü hareket ettirerek köprü kirişini tam 90° dik açıya getir ve yük vektörlerini yeşil dengeye oturt.",
      minAngle: 20,
      maxAngle: 160,
      initialAngle: 45,
      targetAngle: 90,
      tolerance: 4,
      unitLabel: "° Kiriş Açısı",
      successNote:
        "Yapısal denge sağlandı! 90° dik açı yükü zemine dengeli aktararak köprüyü sabitler.",
    },
    trueFalse: {
      statement: "Ölçüsü 135° olan bir açı dar açı sınıfına girer.",
      isTrue: false,
      explanation:
        "Yanlış! 90° ile 180° arasındaki açılar geniş açıdır; dar açılar 90°'den küçüktür.",
    },
    matchPairs: [
      { id: "m1", left: "Dar Açı", right: "0° ile 90° arasında (örn. 45°)" },
      { id: "m2", left: "Dik Açı", right: "Tam 90° yapısal diklik" },
      { id: "m3", left: "Doğru Açı", right: "Tam 180° düz hat" },
    ],
  },

  "idiom-metaphor-stage": {
    lab: {
      kind: "CLASSIFY",
      visualTheme: "THEATER",
      badge: "3D İnteraktif Tiyatro Sahnesi",
      title: "Deyimleri Doğru Anlam Panosuna Yerleştir",
      instruction:
        "Sahnedeki her deyim kartını seçip temsil ettiği mecaz duygu/durum panosuna gönder.",
      buckets: [
        { id: "telas", label: "Telaş & Heyecan", accent: "amber" },
        { id: "dikkat", label: "Gizlice Dinleme", accent: "indigo" },
        { id: "samimi", label: "İçtenlik & Değer", accent: "emerald" },
      ],
      items: [
        { id: "i1", label: "Etekleri tutuşmak", hint: "Büyük telaş anı", targetBucketId: "telas" },
        { id: "i2", label: "Kulak kabartmak", hint: "Fark ettirmeden dinlemek", targetBucketId: "dikkat" },
        { id: "i3", label: "Gözüne girmek", hint: "Sevgi ve güven kazanmak", targetBucketId: "samimi" },
      ],
      successNote:
        "Perde alkışlarla kapandı! Deyimlerin gerçek kelimelerinden sıyrılıp kazandığı mecaz bağlamı tam yakaladın.",
    },
    trueFalse: {
      statement:
        "'Bize çok sıcak davrandılar' cümlesinde 'sıcak' sözcüğü gerçek (ısı) anlamıyla kullanılmıştır.",
      isTrue: false,
      explanation:
        "Yanlış! Buradaki 'sıcak' sözcüğü samimi ve içten davranmak anlamında mecaz kullanım içerir.",
    },
    matchPairs: [
      { id: "m1", left: "Etekleri tutuşmak", right: "Çok telaşlanmak" },
      { id: "m2", left: "Kulak kabartmak", right: "Belli etmeden dikkatle dinlemek" },
      { id: "m3", left: "Gözden düşmek", right: "Eski değerini ve güvenini yitirmek" },
    ],
  },

  "living-world-nano-explorer": {
    lab: {
      kind: "CLASSIFY",
      visualTheme: "MICROBES",
      badge: "3D Sanal Taramalı Mikroskop",
      title: "Su Damlasındaki Nano-Canlıları Sınıflandır",
      instruction:
        "Mikroskop altındaki 3 mikroskobik canlıyı ayırt edici yapılarına göre doğru tarama tüpüne yerleştir.",
      buckets: [
        { id: "foto", label: "Kloroplastlı (Fotosentez)", accent: "emerald" },
        { id: "yalanci", label: "Yalancı Ayaklı", accent: "indigo" },
        { id: "ayristirici", label: "Ayrıştırıcı Prokaryot", accent: "amber" },
      ],
      items: [
        { id: "i1", label: "Öglena", hint: "Kamçılı & yeşil kloroplastlı", targetBucketId: "foto" },
        { id: "i2", label: "Amip", hint: "Şekilsiz & yalancı ayakla hareket", targetBucketId: "yalanci" },
        { id: "i3", label: "Bakteri", hint: "Madde döngüsü ayrıştırıcısı", targetBucketId: "ayristirici" },
      ],
      successNote:
        "Nano-tarama tamamlandı! Tüm mikroskobik canlılar dijital laboratuvar envanterine kaydedildi.",
    },
    trueFalse: {
      statement:
        "Öglena kloroplast taşıdığı için ışık varlığında kendi besinini üretebilir.",
      isTrue: true,
      explanation:
        "Doğru! Öglena hem fotosentez yapabilen hem de karanlıkta dışarıdan beslenebilen tek hücreli bir canlıdır.",
    },
    matchPairs: [
      { id: "m1", left: "Amip", right: "Yalancı ayaklarla hareket eder" },
      { id: "m2", left: "Öglena", right: "Kloroplast ile fotosentez yapar" },
      { id: "m3", left: "Ayrıştırıcılar", right: "Organik atıkları doğaya döndürür" },
    ],
  },

  "wayfinding-courier": {
    lab: {
      kind: "CLASSIFY",
      visualTheme: "CITY_MAP",
      badge: "3D Şehir Haritası Kuryesi",
      title: "İngilizce Yön Komutlarını Haritaya Eşle",
      instruction:
        "Kuryenin paketi doğru adrese götürmesi için her İngilizce yön komutunu doğru rota noktasına aktar.",
      buckets: [
        { id: "left", label: "Sola Dönüş", accent: "indigo" },
        { id: "straight", label: "Dümdüz İleri", accent: "emerald" },
        { id: "between", label: "İki Bina Arası", accent: "amber" },
      ],
      items: [
        { id: "i1", label: "Turn left at the junction", hint: "Kavşakta sol rota", targetBucketId: "left" },
        { id: "i2", label: "Go straight ahead", hint: "Doğrudan ilerle", targetBucketId: "straight" },
        { id: "i3", label: "Between bakery and bank", hint: "Fırın ile banka arası", targetBucketId: "between" },
      ],
      successNote:
        "Paket tam zamanında teslim edildi! İngilizce yön ve konum kalıplarını haritada hatasız uyguladın.",
    },
    trueFalse: {
      statement:
        "'Go straight ahead' ifadesi birine geri dönmesini söylemek için kullanılır.",
      isTrue: false,
      explanation:
        "Yanlış! 'Go straight ahead' doğrudan, dümdüz ileri git anlamındadır.",
    },
    matchPairs: [
      { id: "m1", left: "Turn left", right: "Sola dön" },
      { id: "m2", left: "Opposite", right: "Karşısında" },
      { id: "m3", left: "Between", right: "İki yerin arasında" },
    ],
  },

  "fluid-drag-terminal-velocity": {
    lab: {
      kind: "THERMAL_SLIDER",
      visualMode: "DRAG",
      badge: "3D Rüzgâr Tüneli Simülatörü",
      title: "Paraşüt Kesit Alanıyla Limit Hız Dengesi Kur",
      instruction:
        "Paraşüt kesit alanını sürgüyle 70–85 m² bandına getirerek hava direncini ağırlığa eşitle ve güvenli Limit Hız'a ulaş.",
      minVal: 10,
      maxVal: 100,
      step: 5,
      initialVal: 20,
      targetMin: 70,
      targetMax: 85,
      unit: " m²",
      lowLabel: "Çok Hızlı Düşüş",
      midLabel: "Dengeleniyor",
      highLabel: "Güvenli Limit Hız",
      successNote:
        "Hava direnci vektörü ağırlığa eşitlendi! Net kuvvet 0 N oldu ve paraşütçü sabit limit hızla güvenle süzülüyor.",
    },
    trueFalse: {
      statement:
        "Düşen bir cisim Limit Hız'a ulaştığında yukarı yönlü hava direnci aşağı yönlü ağırlığa eşit olur.",
      isTrue: true,
      explanation:
        "Doğru! Kuvvetler dengelendiğinde net kuvvet sıfırlanır ve cisim hızlanmayı bırakıp sabit limit hızla düşer.",
    },
    matchPairs: [
      { id: "m1", left: "Limit Hız", right: "Hava direnci = Ağırlık (Net F = 0)" },
      { id: "m2", left: "Geniş Kesit Alanı", right: "Akışkan sürtünmesini artırır" },
      { id: "m3", left: "Aerodinamik Burun", right: "Sürüklenme kuvvetini azaltır" },
    ],
  },

  "friction-hunters-ramp-race": {
    lab: {
      kind: "ANGLE",
      mode: "RAMP",
      badge: "3D Dinamik Rampa Deneyi",
      title: "30° Optimum Deney Rampasını Ayarla",
      instruction:
        "Kontrol edilen deney rampasını tam 30° eğim açısına getirerek taş topun iniş süresini ölç.",
      minAngle: 10,
      maxAngle: 65,
      initialAngle: 52,
      targetAngle: 30,
      tolerance: 4,
      unitLabel: "° Rampa Eğimi",
      successNote:
        "Kronometre kaydedildi! Eğimi sabit tuttuğumuzda artık yalnızca yüzey materyalini (bağımsız değişken) adil şekilde test edebiliriz.",
    },
    trueFalse: {
      statement:
        "Aynı eğimdeki rampada taş top zımpara yüzeyinde buz yüzeyine göre daha kısa sürede aşağı iner.",
      isTrue: false,
      explanation:
        "Yanlış! Zımpara yüksek sürtünme uyguladığı için topu yavaşlatır; buz yüzeyinde sürtünme çok düşük olduğundan iniş daha kısa sürer.",
    },
    matchPairs: [
      { id: "m1", left: "Bağımsız Değişken", right: "Deneyde bilerek değiştirdiğimiz yüzey" },
      { id: "m2", left: "Bağımlı Değişken", right: "Kronometrede ölçülen iniş süresi" },
      { id: "m3", left: "Kontrol Değişkeni", right: "Sabit tutulan rampa eğimi ve top çapı" },
    ],
  },

  "gigantic-place-values": {
    lab: {
      kind: "BALANCE",
      visualStyle: "TOWER",
      badge: "3D Veri Kulesi Basamak İnşası",
      title: "45.000 Sayısını Basamak Bloklarıyla Kur",
      instruction:
        "On binler (+10.000) ve binler (+1.000) bloklarını kuleye yerleştirerek tam 45.000 değerini oluştur.",
      targetLabel: "45.000",
      targetValue: 45000,
      unitSuffix: "",
      tolerance: 0,
      pieces: [
        { id: "p1", label: "+10.000 (On binler)", value: 10000, colorClass: "from-violet-500 to-indigo-600" },
        { id: "p2", label: "+1.000 (Binler)", value: 1000, colorClass: "from-cyan-500 to-blue-600" },
        { id: "p3", label: "+5.000 (5 Binlik)", value: 5000, colorClass: "from-emerald-500 to-teal-600" },
      ],
      successNote:
        "Veri kulesi yükseldi! Her basamak bir sağındaki basamağın tam 10 katı hacme sahiptir.",
    },
    trueFalse: {
      statement: "45.208.109 sayısında binler bölüğü '208' rakamlarından oluşur.",
      isTrue: true,
      explanation:
        "Doğru! Sağdan sola üçerli bölükler: 109 (birler), 208 (binler), 45 (milyonlar).",
    },
    matchPairs: [
      { id: "m1", left: "Birler Bölüğü", right: "Sağdan ilk 3 basamak" },
      { id: "m2", left: "Binler Bölüğü", right: "Ortadaki 3 basamak" },
      { id: "m3", left: "10'luk Kat İlişkisi", right: "Sola her adımda 10 kat büyüme" },
    ],
  },

  "order-of-operations-tower": {
    lab: {
      kind: "BALANCE",
      visualStyle: "TOWER",
      badge: "3D Enerji Kulesi Denklem Devresi",
      title: "12 + (8 ÷ 2²) × 5 Sonucunu Kuleye Pompala",
      instruction:
        "İşlem önceliğine göre sonucu hesapla ve doğru enerji paketleriyle kuleyi tam 22 birime dengele!",
      targetLabel: "22 Birim",
      targetValue: 22,
      unitSuffix: " MW",
      tolerance: 0,
      pieces: [
        { id: "p1", label: "+12 (Sabit)", value: 12, colorClass: "from-indigo-500 to-violet-600" },
        { id: "p2", label: "+10 (2×5)", value: 10, colorClass: "from-emerald-500 to-teal-500" },
        { id: "p3", label: "+4 (2²)", value: 4, colorClass: "from-amber-500 to-orange-500" },
      ],
      successNote:
        "Kısa devre önlendi! 2²=4 → 8÷4=2 → 2×5=10 → 12+10=22 sırasıyla kule yeşil enerjiyle doldu!",
    },
    trueFalse: {
      statement:
        "24 ÷ 4 × 3 işleminde çarpma ve bölme yan yana olduğu için soldan sağa sırayla yapılır ve sonuç 18 olur.",
      isTrue: true,
      explanation:
        "Doğru! Eşit öncelikli çarpma/bölme işlemlerinde soldan sağa gidilir: (24 ÷ 4) × 3 = 6 × 3 = 18.",
    },
    matchPairs: [
      { id: "m1", left: "1. Öncelik", right: "Üslü ifadeler ve parantez içleri" },
      { id: "m2", left: "2. Öncelik", right: "Çarpma ve bölme (soldan sağa)" },
      { id: "m3", left: "3. Öncelik", right: "Toplama ve çıkarma" },
    ],
  },

  "exponent-workshop": {
    lab: {
      kind: "BALANCE",
      visualStyle: "BLOCKS",
      badge: "3D Üslü Blok Sentezleyici",
      title: "4² + 2³ Toplam Hacmini Bloklarla İnşa Et",
      instruction:
        "4² (= 16) ve 2³ (= 8) bloklarını masaya yerleştirerek toplam 24 birimlik mimari hacmi dengele.",
      targetLabel: "24 Birim",
      targetValue: 24,
      unitSuffix: " br",
      tolerance: 0,
      pieces: [
        { id: "p1", label: "+16 (4²)", value: 16, colorClass: "from-indigo-500 to-violet-600" },
        { id: "p2", label: "+8 (2³)", value: 8, colorClass: "from-cyan-500 to-blue-600" },
        { id: "p3", label: "+4 (2²)", value: 4, colorClass: "from-amber-500 to-orange-500" },
      ],
      successNote:
        "Geometrik sentez başarılı! 4² iki boyutlu 16 kareyi, 2³ ise üç boyutlu 8 küpü temsil eder.",
    },
    trueFalse: {
      statement: "2⁴ ile 4² üslü ifadelerinin her ikisi de 16'ya eşittir.",
      isTrue: true,
      explanation: "Doğru! 2×2×2×2 = 16 ve 4×4 = 16 olduğundan değerleri eşittir.",
    },
    matchPairs: [
      { id: "m1", left: "a² (Kare)", right: "2 boyutlu alan ızgarası" },
      { id: "m2", left: "a³ (Küp)", right: "3 boyutlu hacimsel blok" },
      { id: "m3", left: "4³ Değeri", right: "64 birimküp" },
    ],
  },

  "fraction-scale": {
    lab: {
      kind: "BALANCE",
      visualStyle: "LIQUID",
      badge: "3D Hidrolik Kesir Terazisi",
      title: "Sol Kefedeki 2/3 Sıvıyı Denk Kesirle Dengele",
      instruction:
        "Sağ kefeye 1/6'lık tüplerden ekleyerek 2/3 (= 4/6 ≈ 0,67) değerine ulaştır ve teraziyi yatay dengeye getir!",
      targetLabel: "2/3 (4/6)",
      targetValue: 4,
      unitSuffix: "/6",
      tolerance: 0,
      pieces: [
        { id: "p1", label: "+1/6 Tüp", value: 1, colorClass: "from-cyan-500 to-blue-600" },
        { id: "p2", label: "+2/6 (= 1/3)", value: 2, colorClass: "from-indigo-500 to-violet-600" },
        { id: "p3", label: "+3/6 (= 1/2)", value: 3, colorClass: "from-emerald-500 to-teal-600" },
      ],
      successNote:
        "Terazi mükemmel dengelendi! 2/3 kesrini 2 ile genişlettiğimizde payda 6, pay 4 olur ve 4/6 aynı hacmi taşır.",
    },
    trueFalse: {
      statement: "6/9 kesrinin en sade denk kesri 2/3'tür.",
      isTrue: true,
      explanation: "Doğru! Pay ve payda 3 ile bölündüğünde 6÷3 = 2 ve 9÷3 = 3 elde edilir.",
    },
    matchPairs: [
      { id: "m1", left: "2/3 Genişletme (×2)", right: "4/6 denk kesri" },
      { id: "m2", left: "6/9 Sadeleştirme (÷3)", right: "2/3 en sade hâl" },
      { id: "m3", left: "En Büyük Birim Kesir", right: "Paydası en küçük olan (1/2)" },
    ],
  },

  "survey-city": {
    lab: {
      kind: "BALANCE",
      visualStyle: "BARS",
      badge: "3D Çetele & Sıklık Masası",
      title: "3 Beşli Çetele + 2 Çizgi = 17 Sıklık Oluştur",
      instruction:
        "Şehir anketinden gelen beşli çetele gruplarını ve tekli çizgileri toplayıp 17 sıklık değerine ulaş.",
      targetLabel: "17 Yanıt",
      targetValue: 17,
      unitSuffix: " kişi",
      tolerance: 0,
      pieces: [
        { id: "p1", label: "+5 (Beşli Çetele)", value: 5, colorClass: "from-indigo-500 to-blue-600" },
        { id: "p2", label: "+1 (Tek Çizgi)", value: 1, colorClass: "from-emerald-500 to-teal-500" },
        { id: "p3", label: "+2 (İkili Yanıt)", value: 2, colorClass: "from-amber-500 to-orange-500" },
      ],
      successNote:
        "Anket raporu hazır! Çetele çizgileri otomatik olarak sayısal sıklık tablosuna dönüştürüldü.",
    },
    trueFalse: {
      statement:
        "'Türkiye'nin başkenti neresidir?' sorusu birden fazla kişiden farklı veri toplamayı gerektiren bir araştırma sorusudur.",
      isTrue: false,
      explanation:
        "Yanlış! Tek bir kesin yanıtı olan sorular araştırma sorusu değildir; gruptan değişken veri toplanabilmelidir.",
    },
    matchPairs: [
      { id: "m1", left: "Araştırma Sorusu", right: "Odak gruptan değişken veri toplar" },
      { id: "m2", left: "Çetele Tablosu", right: "Beşli çizgi demetleriyle sayım" },
      { id: "m3", left: "Sıklık Tablosu", right: "Kategorilerin sayısal özeti" },
    ],
  },

  "data-detective": {
    lab: {
      kind: "BALANCE",
      visualStyle: "BARS",
      badge: "3D Holografik Grafik Analizi",
      title: "Baraj Doluluk Farkını Tespit Et (%84 - %36)",
      instruction:
        "Kriz merkezindeki en yüksek (%84) ve en düşük (%36) baraj değerleri arasındaki 48 puanlık farkı analiz panelinde oluştur.",
      targetLabel: "48 Puan",
      targetValue: 48,
      unitSuffix: " puan",
      tolerance: 0,
      pieces: [
        { id: "p1", label: "+20 Puan", value: 20, colorClass: "from-indigo-500 to-violet-600" },
        { id: "p2", label: "+10 Puan", value: 10, colorClass: "from-cyan-500 to-blue-600" },
        { id: "p3", label: "+4 Puan", value: 4, colorClass: "from-amber-500 to-orange-500" },
      ],
      successNote:
        "Analiz doğrulandı! 84 - 36 = 48 puanlık değişim kriz yönetim haritasına işlendi.",
    },
    trueFalse: {
      statement:
        "120, 145 ve 170 kWh şeklinde ilerleyen aylık tüketimde aynı eğilim sürerse 4. ayda 195 kWh beklenir.",
      isTrue: true,
      explanation:
        "Doğru! Her ay +25 kWh düzenli doğrusal artış olduğu için 170 + 25 = 195 kWh öngörülür.",
    },
    matchPairs: [
      { id: "m1", left: "Aralık / Fark", right: "En yüksek − En düşük değer" },
      { id: "m2", left: "Doğrusal Eğilim", right: "Her adımda sabit artış veya azalış" },
      { id: "m3", left: "Gelecek Tahmini", right: "Mevcut eğilimi sonraki adıma taşıma" },
    ],
  },

  "vertebrate-safari": {
    lab: {
      kind: "CLASSIFY",
      visualTheme: "ANIMALS",
      badge: "3D X-Ray Taksonomi Tarayıcı",
      title: "Dış Görünüşe Aldanma: X-Ray Sınıflandırma",
      instruction:
        "Her canlının X-Ray özelliğine bakarak doğru taksonomi sınıfına yönlendir.",
      buckets: [
        { id: "memeli", label: "Memeliler", accent: "indigo" },
        { id: "kus", label: "Kuşlar", accent: "emerald" },
        { id: "omurgasiz", label: "Omurgasızlar", accent: "amber" },
      ],
      items: [
        { id: "i1", label: "Yarasa & Balina", hint: "Doğurur & akciğerli", targetBucketId: "memeli" },
        { id: "i2", label: "Penguen", hint: "Tüylü & yumurtlar", targetBucketId: "kus" },
        { id: "i3", label: "Kelebek", hint: "İç omurgası yoktur", targetBucketId: "omurgasiz" },
      ],
      successNote:
        "X-Ray doğrulandı! Yarasa uçsa da memelidir, balina yüzse de akciğer solunumu yapan bir memelidir.",
    },
    trueFalse: {
      statement: "Balinalar denizde yaşadıkları için balıklar sınıfında yer alır.",
      isTrue: false,
      explanation:
        "Yanlış! Balinalar solungaç yerine akciğer solunumu yapan ve yavrularını sütle besleyen memelilerdir.",
    },
    matchPairs: [
      { id: "m1", left: "Yarasa", right: "Uçabilen memeli" },
      { id: "m2", left: "Balina", right: "Akciğer solunumlu memeli" },
      { id: "m3", left: "Kelebek", right: "İç iskeletsiz omurgasız" },
    ],
  },

  "microscope-mold-world": {
    lab: {
      kind: "CLASSIFY",
      visualTheme: "FUNGI",
      badge: "3D Mikrobiyoloji Tezgâhı",
      title: "Mantar Türlerini Görevlerine Göre Ayır",
      instruction:
        "Laboratuvardaki mantar örneklerini ekolojik ve günlük yaşam rollerine göre tüplere yerleştir.",
      buckets: [
        { id: "maya", label: "Hamur Kabartma", accent: "amber" },
        { id: "kuf", label: "Hif Ağı / Çürüme", accent: "indigo" },
        { id: "besin", label: "Klorofilsiz Hazır Besin", accent: "emerald" },
      ],
      items: [
        { id: "i1", label: "Maya Mantarı", hint: "CO₂ kabarcığı üretir", targetBucketId: "maya" },
        { id: "i2", label: "Ekmek Küfü", hint: "İpliksi hif ağı kurar", targetBucketId: "kuf" },
        { id: "i3", label: "Şapkalı Mantar", hint: "Fotosentez yapamaz", targetBucketId: "besin" },
      ],
      successNote:
        "Mikroskop analizi tamamlandı! Mantarlar bitki değildir; klorofil taşımazlar ve dışarıdan beslenirler.",
    },
    trueFalse: {
      statement:
        "Mantarlar toprağa bağlı büyüdükleri için bitkiler gibi fotosentez yaparak kendi besinlerini üretirler.",
      isTrue: false,
      explanation:
        "Yanlış! Mantarlar klorofil taşımaz, bu yüzden fotosentez yapamaz ve bitkiler âleminde yer almazlar.",
    },
    matchPairs: [
      { id: "m1", left: "Maya Mantarı", right: "CO₂ gazıyla hamuru kabartır" },
      { id: "m2", left: "Hif Yapısı", right: "Küf mantarlarının ipliksi ağı" },
      { id: "m3", left: "Mantarların Ortak Özelliği", right: "Kendi besinini üretememe" },
    ],
  },

  "dynamometer-workshop": {
    lab: {
      kind: "THERMAL_SLIDER",
      visualMode: "SPRING",
      badge: "3D Şeffaf Dinamometre Tezgâhı",
      title: "25 N Kuvvette 5 cm Yay Uzamasını Test Et",
      instruction:
        "10 N kuvvet yayı 2 cm uzatıyor. Sürgüyle kuvveti tam 25 N'a çekerek yayın 5 cm uzamasını gözlemle (esneklik sınırını aşma!).",
      minVal: 0,
      maxVal: 40,
      step: 5,
      initialVal: 10,
      targetMin: 25,
      targetMax: 25,
      unit: " N",
      lowLabel: "Hafif Gerilim",
      midLabel: "Doğru Orantı Bölgesi",
      highLabel: "Esneklik Sınırı Riski!",
      successNote:
        "Mükemmel ölçüm! 25 N kuvvet altında yay tam 5 cm uzadı; kuvvet ile uzama doğru orantılıdır.",
    },
    trueFalse: {
      statement:
        "Bir dinamometreye ölçebileceği maksimum değerden daha ağır bir cisim asılırsa yayın esnekliği kalıcı olarak bozulabilir.",
      isTrue: true,
      explanation:
        "Doğru! Esneklik sınırı aşıldığında sarmal yay eski formuna dönemez ve yanlış ölçüm yapar.",
    },
    matchPairs: [
      { id: "m1", left: "Kuvvet Birimi", right: "Newton (N)" },
      { id: "m2", left: "Kalın Sarmal Yay", right: "Büyük kuvvetleri ölçer" },
      { id: "m3", left: "Esneklik Sınırı", right: "Aşılırsa kalıcı deformasyon oluşur" },
    ],
  },

  "friction-arena": {
    lab: {
      kind: "THERMAL_SLIDER",
      visualMode: "ICE_ROAD",
      badge: "3D Buzlu Yol Tutunma Simülatörü",
      title: "Kış Lastiği & Zincirle Güvenli Tutunma Sağla",
      instruction:
        "Buzlu yolda kayan aracın yüzey tutunma (sürtünme) seviyesini %75–90 güvenli aralığına yükselt.",
      minVal: 10,
      maxVal: 100,
      step: 5,
      initialVal: 15,
      targetMin: 75,
      targetMax: 90,
      unit: "% Tutunma",
      lowLabel: "Buzda Kayıyor!",
      midLabel: "Kısmi Kontrol",
      highLabel: "Güvenli Frenleme",
      successNote:
        "Araç güvenle durdu! Kar zinciri ve dişli kış lastiği sürtünmeyi artırarak hayati tutunma sağlar.",
    },
    trueFalse: {
      statement:
        "Kapı menteşelerini yağlamak yüzeyler arasındaki sürtünmeyi artırmak için yapılan bir işlemdir.",
      isTrue: false,
      explanation:
        "Yanlış! Yağlama sürtünmeyi azaltarak aşınmayı, ısınmayı ve gıcırtıyı önler.",
    },
    matchPairs: [
      { id: "m1", left: "Kar Zinciri", right: "Sürtünmeyi artırır" },
      { id: "m2", left: "Menteşe Yağlama", right: "Sürtünmeyi azaltır" },
      { id: "m3", left: "Yürümek & Fren", right: "Sürtünmenin faydalı rolü" },
    ],
  },

  "molecular-phase-change": {
    lab: {
      kind: "THERMAL_SLIDER",
      visualMode: "MOLECULES",
      badge: "3D Mikro-Termal Simülatör",
      title: "Su Moleküllerini 100°C Kaynama Noktasına Çıkar",
      instruction:
        "Isı aktarım sürgüsünü artırarak buz kristalini erit ve tam 100°C kaynama fazına ulaştır!",
      minVal: -10,
      maxVal: 120,
      step: 5,
      initialVal: -5,
      targetMin: 100,
      targetMax: 105,
      unit: "°C",
      lowLabel: "Katı (Buz Kafesi)",
      midLabel: "Sıvı (Yüzey Buharlaşması)",
      highLabel: "Kaynama (100°C Kabarcıklar)",
      successNote:
        "Kaynama başladı! 100°C'de sıvının her noktasından buhar kabarcıkları yükselir ve hâl değişimi boyunca sıcaklık sabit kalır.",
    },
    trueFalse: {
      statement:
        "Buharlaşma yalnızca sıvı yüzeyinde ve her sıcaklıkta gerçekleşirken kaynama belirli sıcaklıkta sıvının her yerinde oluşur.",
      isTrue: true,
      explanation:
        "Doğru! Bu temel fark buharlaşma ile kaynamayı birbirinden ayırır.",
    },
    matchPairs: [
      { id: "m1", left: "Süblimleşme", right: "Katıdan doğrudan gaza geçiş" },
      { id: "m2", left: "Buharlaşma", right: "Her sıcaklıkta yalnızca yüzeyde" },
      { id: "m3", left: "Kaynama", right: "Sabit sıcaklıkta sıvının her yerinde" },
    ],
  },

  "heat-temperature-lab": {
    lab: {
      kind: "THERMAL_SLIDER",
      visualMode: "MOLECULES",
      badge: "3D Termal Denge Laboratuvarı",
      title: "80°C Küvet & Buz Termal Enerji Deneyi",
      instruction:
        "Su kütlesini 80°C denge sıcaklığına (75–85°C) getirerek büyük kütlenin barındırdığı yüksek ısı kapasitesini test et.",
      minVal: 10,
      maxVal: 100,
      step: 5,
      initialVal: 25,
      targetMin: 75,
      targetMax: 85,
      unit: "°C",
      lowLabel: "Düşük Kinetik Enerji",
      midLabel: "Ilık Havuz",
      highLabel: "80°C Yüksek Isı Havuzu",
      successNote:
        "Aynı sıcaklıkta olsalar bile kütlesi büyük olan küvet, çay bardağından çok daha fazla toplam ısı enerjisi barındırır!",
    },
    trueFalse: {
      statement:
        "Temas hâlindeki iki madde arasında ısı akışı daima sıcaklığı yüksek maddeden düşük olana doğru gerçekleşir.",
      isTrue: true,
      explanation:
        "Doğru! Isı enerjisi sıcaklıklar eşitlenene kadar sıcak maddeden soğuk maddeye aktarılır.",
    },
    matchPairs: [
      { id: "m1", left: "Isı", right: "Aktarılan enerji (Joule / Kalori)" },
      { id: "m2", left: "Sıcaklık", right: "Ortalama kinetik enerji (°C)" },
      { id: "m3", left: "Büyük Kütle (80°C)", right: "Daha fazla toplam ısı kapasitesi" },
    ],
  },

  "photon-transmission-filter": {
    lab: {
      kind: "THERMAL_SLIDER",
      visualMode: "PHOTON",
      badge: "3D Foton Optik Test Tezgâhı",
      title: "Yarı Saydam (Buzlu Cam) Filtre Bandını Yakala",
      instruction:
        "Malzeme geçirgenlik kaydırıcısını %40–60 yarı saydam bandına getirerek fotonların kısmen saçılıp geçmesini gözlemle.",
      minVal: 0,
      maxVal: 100,
      step: 10,
      initialVal: 100,
      targetMin: 40,
      targetMax: 60,
      unit: "% Geçirgenlik",
      lowLabel: "Opak (Tahta/Metal)",
      midLabel: "Yarı Saydam (Buzlu Cam)",
      highLabel: "Saydam (Düz Cam)",
      successNote:
        "Foton dağılımı yakalandı! Yarı saydam maddeler ışığın bir kısmını geçirip saçtığı için arkası bulanık görünür.",
    },
    trueFalse: {
      statement:
        "Saydam bir maddenin kalınlığı aşırı derecede artırılırsa ışık geçirgenliği azalarak yarı saydam veya opak davranışa yaklaşabilir.",
      isTrue: true,
      explanation:
        "Doğru! Örneğin ince tabaka su saydamken çok derin okyanus tabakaları ışığı soğurur.",
    },
    matchPairs: [
      { id: "m1", left: "Düz Pencere Camı", right: "Saydam (tam geçirgen)" },
      { id: "m2", left: "Buzlu Cam / Yağlı Kâğıt", right: "Yarı saydam (kısmi/dağıtıcı)" },
      { id: "m3", left: "Tahta / Metal Blok", right: "Opak (ışığı geçirmez)" },
    ],
  },

  "ecosystem-crisis-room": {
    lab: {
      kind: "THERMAL_SLIDER",
      visualMode: "ECOSYSTEM",
      badge: "3D Ekolojik Onarım Konsolu",
      title: "2050 Ekosistemini Filtre & Geri Dönüşümle Kurtar",
      instruction:
        "Fabrika filtreleme ve geri dönüşüm oranını en az %80'e çıkararak asit yağmuru krizini durdur ve gölü berraklaştır!",
      minVal: 10,
      maxVal: 100,
      step: 5,
      initialVal: 20,
      targetMin: 80,
      targetMax: 100,
      unit: "% Onarım",
      lowLabel: "Kriz: Asit Yağmuru",
      midLabel: "Toparlanıyor",
      highLabel: "Temiz Ekosistem",
      successNote:
        "Ekosistem kurtarıldı! Kirliliği kaynağında filtrelemek ve mikroplastikleri önlemek doğanın dengesini korur.",
    },
    trueFalse: {
      statement:
        "Deniz ve göllerdeki mikroplastikler yalnızca su yüzeyinde kalır ve besin zincirindeki canlıları etkilemez.",
      isTrue: false,
      explanation:
        "Yanlış! Mikroplastikler sudaki canlılar tarafından yutularak besin zinciri yoluyla tüm canlılara taşınır.",
    },
    matchPairs: [
      { id: "m1", left: "Baca Gazları + Su Buharı", right: "Asit yağmurları" },
      { id: "m2", left: "Kaynakta Filtreleme", right: "En etkili mühendislik çözümü" },
      { id: "m3", left: "Mikroplastikler", right: "Besin zinciriyle canlılara zarar" },
    ],
  },

  "biodiversity-balance": {
    lab: {
      kind: "THERMAL_SLIDER",
      visualMode: "ECOSYSTEM",
      badge: "3D Biyoçeşitlilik Denge Sayacı",
      title: "Habitat Koruma Endeksini Yeşil Bölgeye Taşı",
      instruction:
        "Tozlaştırıcı arılar ve avcı kuşların koruma oranını %85 ve üzerine çıkararak ekosistem domino etkisini dengele.",
      minVal: 15,
      maxVal: 100,
      step: 5,
      initialVal: 30,
      targetMin: 85,
      targetMax: 100,
      unit: "% Biyoçeşitlilik",
      lowLabel: "Kırmızı Kriz Bölgesi",
      midLabel: "Kırılgan Denge",
      highLabel: "Güçlü Biyoçeşitlilik",
      successNote:
        "Besin ağı dengelendi! Her türün ekosistemde kritik bir görevi vardır; bir halkanın kopması tüm ağı etkiler.",
    },
    trueFalse: {
      statement:
        "Bir bölgede avcı kuşların tamamen yok olması, otçul nüfusunun kontrolden çıkıp bitki örtüsünü hızla tüketmesine yol açabilir.",
      isTrue: true,
      explanation:
        "Doğru! Doğal av-avcı dengesi bozulduğunda ekosistemde zincirleme domino etkisi oluşur.",
    },
    matchPairs: [
      { id: "m1", left: "Arılar", right: "Çiçekli bitkilerde tozlaşma" },
      { id: "m2", left: "Habitat Bölünmesi", right: "Biyoçeşitlilik için ana tehdit" },
      { id: "m3", left: "Ayrıştırıcılar", right: "Besin zincirini toprağa bağlar" },
    ],
  },

  "virtual-circuit-desk": {
    lab: {
      kind: "CIRCUIT",
      mode: "BASIC_SWITCH",
      badge: "3D Neon Elektron Devresi",
      title: "Sanal Devre Masası: Kapalı Devreyi Kur & Yak",
      instruction:
        "Anahtarı KAPALI konuma getirerek neon elektron akışını başlat ve ampulü yak (istersen Şematik X-Ray Modunu da dene!).",
      targetSwitchClosed: true,
      successNote:
        "Devre tamamlandı! Anahtar kapandığında elektronlar pilin kutupları arasında kesintisiz akarak ampulü yakar.",
    },
    trueFalse: {
      statement:
        "Standart devre şemalarında pil sembolü biri uzun (+), biri kısa kalın (-) iki paralel çizgiyle gösterilir.",
      isTrue: true,
      explanation:
        "Doğru! Evrensel semboller dünyanın her yerinde aynı teknik dille devre okumayı sağlar.",
    },
    matchPairs: [
      { id: "m1", left: "Kapalı Anahtar", right: "Akım geçer, ampul yanar" },
      { id: "m2", left: "Uzun / Kısa Paralel Çizgi", right: "Pil (enerji kaynağı) sembolü" },
      { id: "m3", left: "Evrensel Semboller", right: "Ortak uluslararası teknik dil" },
    ],
  },

  "dual-bench-brightness-lab": {
    lab: {
      kind: "CIRCUIT",
      mode: "BRIGHTNESS",
      badge: "3D Lux-Metre Parlaklık Tezgâhı",
      title: "3 Seri Pil ile Maksimum Parlaklığa Ulaş",
      instruction:
        "Ampul sayısını sabit (1 ampul) tut, anahtarı kapat ve pil sayısını 3'e çıkararak lux-metre parlaklığını zirveye taşı!",
      targetSwitchClosed: true,
      targetBatteries: 3,
      successNote:
        "Maksimum parlaklık! Ampul sayısı sabitken seri pil sayısı arttıkça devre gerilimi ve ampul parlaklığı artar.",
    },
    trueFalse: {
      statement:
        "Pil sayısı sabit tutularak devreye seri bağlı ampul sayısı 1'den 3'e çıkarılırsa her bir ampul daha parlak yanar.",
      isTrue: false,
      explanation:
        "Yanlış! Seri devrede pilin enerjisi ampuller arasında paylaşıldığı için ampul sayısı arttıkça parlaklık azalır.",
    },
    matchPairs: [
      { id: "m1", left: "Seri Pil Artışı", right: "Ampul parlaklığını artırır" },
      { id: "m2", left: "Seri Ampul Artışı", right: "Enerji paylaşılır, parlaklık azalır" },
      { id: "m3", left: "Sabit Tutulan Eleman", right: "Kontrol edilen değişken" },
    ],
  },

  "micro-electron-conductivity-test": {
    lab: {
      kind: "CIRCUIT",
      mode: "CONDUCTIVITY",
      badge: "3D Mikro-Elektron İletkenlik Probu",
      title: "Boşluğa Doğru İletkeni Yerleştirip Elektronları Akıt",
      instruction:
        "Test boşluğuna plastik veya tahta yerine iletken bir metal (Bakır Tel veya Alüminyum Folyo) yerleştirip anahtarı kapat.",
      targetSwitchClosed: true,
      targetMaterial: "copper",
      successNote:
        "Serbest elektronlar aktı! Bakır ve alüminyum gibi metaller iletkendir; plastik ve kuru tahta ise yalıtkan olup akımı durdurur.",
    },
    trueFalse: {
      statement:
        "Ampulün iki ucu doğrudan dirençsiz bir kabloyla birleştirildiğinde (kısa devre) ampul iki kat parlak yanar.",
      isTrue: false,
      explanation:
        "Yanlış! Akım dirençsiz yolu seçip ampulü bypass ettiği için ampul söner ve pil aşırı ısınır.",
    },
    matchPairs: [
      { id: "m1", left: "Bakır & Alüminyum", right: "Serbest elektronlu iletken" },
      { id: "m2", left: "Plastik & Kuru Tahta", right: "Akımı geçirmeyen yalıtkan" },
      { id: "m3", left: "Kısa Devre", right: "Ampul söner, pil aşırı ısınır" },
    ],
  },
};

const CATEGORY_FALLBACKS: Record<ModuleCategoryKey, ModuleChallengePack> = {
  SCIENCE: MODULE_PACKS["molecular-phase-change"],
  MATH: MODULE_PACKS["fraction-scale"],
  ENGINEERING: MODULE_PACKS["virtual-circuit-desk"],
  LANGUAGE: MODULE_PACKS["idiom-metaphor-stage"],
};

export function getModuleChallengePack(
  slug: string,
  category: ModuleCategoryKey
): ModuleChallengePack {
  return MODULE_PACKS[slug] ?? CATEGORY_FALLBACKS[category];
}
