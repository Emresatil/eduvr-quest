export type ModuleCategoryKey =
  | "SCIENCE"
  | "MATH"
  | "LANGUAGE"
  | "ENGINEERING";

export type EducationLevelBand = "K12" | "HIGHER_ED";

export type ModuleDifficulty = "EASY" | "MEDIUM" | "HARD";

export interface LevelDefinition {
  level: number;
  title: string;
  minXp: number;
  description: string;
}

export interface CategoryDefinition {
  key: ModuleCategoryKey;
  label: string;
  shortLabel: string;
  description: string;
  k12Example: string;
  higherEdExample: string;
  accentClass: string;
}

export interface BadgeRuleDefinition {
  code: string;
  name: string;
  description: string;
  conditionText: string;
  icon: string;
  ruleType:
    | "TOTAL_SESSIONS"
    | "PERFECT_SCORE"
    | "CATEGORY_COUNT"
    | "ALL_CATEGORIES"
    | "STREAK_DAYS";
  ruleThreshold: number;
  ruleCategory?: ModuleCategoryKey;
}

export const XP_RULES = {
  PASSING_SCORE_PERCENT: 60,
  BASE_XP_BY_DIFFICULTY: {
    EASY: 60,
    MEDIUM: 100,
    HARD: 140,
  } as Record<ModuleDifficulty, number>,
  HIGH_SCORE_THRESHOLD: 90,
  HIGH_SCORE_BONUS: 30,
  PERFECT_SCORE_BONUS: 50,
  UNITY_VR_BONUS: 25,
  STREAK_PER_DAY_BONUS: 10,
  STREAK_MAX_BONUS: 70,
  ANTI_SPAM_COOLDOWN_SECONDS: 60,
} as const;

export const LEVELS: readonly LevelDefinition[] = [
  {
    level: 1,
    title: "Meraklı Kaşif",
    minXp: 0,
    description: "VR ve simülasyon dünyasına ilk adımını atan öğrenci.",
  },
  {
    level: 2,
    title: "Simülasyon Gezgini",
    minXp: 250,
    description: "Birden fazla eğitim modülünde aktif deneyim kazanan kaşif.",
  },
  {
    level: 3,
    title: "Laboratuvar Uzmanı",
    minXp: 600,
    description: "Farklı alanlarda yüksek başarı ve istikrar yakalayan uygulayıcı.",
  },
  {
    level: 4,
    title: "Akademik Yıldız",
    minXp: 1100,
    description: "Zorlu simülasyonlarda öne çıkan disiplinli lider öğrenci.",
  },
  {
    level: 5,
    title: "Baş Bilgin",
    minXp: 1800,
    description: "Portalın en yüksek kademesine ulaşmış ustalık seviyesi.",
  },
] as const;

export const CATEGORIES: readonly CategoryDefinition[] = [
  {
    key: "SCIENCE",
    label: "Fen & Laboratuvar",
    shortLabel: "Fen & Lab",
    description:
      "3B astronomi, optik, moleküler hâl değişimi, mikroskobik canlılar ve ekosistem simülasyonları.",
    k12Example: "Göksel Kum Havuzu: Evreler ve Yörüngeler",
    higherEdExample: "Moleküler Hâl Değişimi ve Isı-Sıcaklık Labı",
    accentClass: "from-emerald-500 to-teal-500",
  },
  {
    key: "MATH",
    label: "Matematik & Geometri",
    shortLabel: "Matematik",
    description:
      "Uzamsal geometri, ondalık gösterim inşası, kesir terazisi, üslü nicelikler ve veri analizi.",
    k12Example: "Hassas Mühendislik - Ondalık Gösterim İnşası",
    higherEdExample: "İşlem Önceliği Kulesi ve Veri Dedektifi",
    accentClass: "from-indigo-500 to-blue-500",
  },
  {
    key: "LANGUAGE",
    label: "Dil & İletişim",
    shortLabel: "Dil",
    description:
      "3D interaktif tiyatro sahnesinde deyimler/mecaz ve şehir maketinde yön bulma simülasyonları.",
    k12Example: "Deyimler ve Mecaz Sahnesi (Türkçe)",
    higherEdExample: "Yön Bulma Kuryesi (İngilizce)",
    accentClass: "from-amber-500 to-orange-500",
  },
  {
    key: "ENGINEERING",
    label: "Mühendislik & Teknoloji",
    shortLabel: "Mühendislik",
    description:
      "Sanal devre masası, iletkenlik testi, dinamometre atölyesi ve akışkanlar mekaniği simülasyonları.",
    k12Example: "Sanal Devre Masası ve Parlaklık Laboratuvarı",
    higherEdExample: "Akışkanlar Sürtünmesi, Limit Hız ve Mikro-Elektron Testi",
    accentClass: "from-purple-500 to-fuchsia-500",
  },
] as const;

export const BADGE_DEFINITIONS: readonly BadgeRuleDefinition[] = [
  {
    code: "FIRST_STEP",
    name: "İlk Adım",
    description: "EduVR Quest yolculuğuna ilk başarılı oturumla başladın.",
    conditionText: "İlk başarılı simülasyon veya pratik oturumunu tamamla",
    icon: "rocket",
    ruleType: "TOTAL_SESSIONS",
    ruleThreshold: 1,
  },
  {
    code: "PERFECT_SCORE",
    name: "Tam İsabet",
    description: "Bir eğitim modülünü tek bir hata bile yapmadan tamamladın.",
    conditionText: "Herhangi bir modülde %100 başarı elde et",
    icon: "target",
    ruleType: "PERFECT_SCORE",
    ruleThreshold: 100,
  },
  {
    code: "SCIENCE_EXPLORER",
    name: "Fen & Lab Kaşifi",
    description: "Fen ve laboratuvar simülasyonlarında derin deneyim kazandın.",
    conditionText: "Fen & Laboratuvar alanında en az 3 başarılı oturum tamamla",
    icon: "flask",
    ruleType: "CATEGORY_COUNT",
    ruleThreshold: 3,
    ruleCategory: "SCIENCE",
  },
  {
    code: "MATH_ARCHITECT",
    name: "Matematik Mimarı",
    description: "Geometri ve analitik düşünme modüllerinde ustalaştın.",
    conditionText: "Matematik & Geometri alanında en az 3 başarılı oturum tamamla",
    icon: "compass",
    ruleType: "CATEGORY_COUNT",
    ruleThreshold: 3,
    ruleCategory: "MATH",
  },
  {
    code: "POLYGLOT_STAR",
    name: "İletişim Ustası",
    description: "Dil ve iletişim simülasyonlarında istikrarlı performans gösterdin.",
    conditionText: "Dil & İletişim alanında en az 3 başarılı oturum tamamla",
    icon: "languages",
    ruleType: "CATEGORY_COUNT",
    ruleThreshold: 3,
    ruleCategory: "LANGUAGE",
  },
  {
    code: "MULTIDISCIPLINARY",
    name: "Çok Yönlü Öğrenci",
    description: "Dört temel eğitim alanının tamamında başarıyla pratik yaptın.",
    conditionText: "4 farklı alanın her birinden en az 1 başarılı oturum tamamla",
    icon: "sparkles",
    ruleType: "ALL_CATEGORIES",
    ruleThreshold: 4,
  },
  {
    code: "STREAK_3",
    name: "3 Günlük İstikrar",
    description: "Üç gün üst üste düzenli öğrenme alışkanlığı oluşturdun.",
    conditionText: "Art arda 3 gün boyunca günlük pratik serisi yakala",
    icon: "flame",
    ruleType: "STREAK_DAYS",
    ruleThreshold: 3,
  },
] as const;

export function getLevelInfo(totalXp: number) {
  const safeXp = Math.max(0, totalXp);
  let current = LEVELS[0];
  for (const levelDef of LEVELS) {
    if (safeXp >= levelDef.minXp) {
      current = levelDef;
    }
  }
  const next = LEVELS.find((item) => item.level === current.level + 1) ?? null;
  const xpIntoCurrentLevel = safeXp - current.minXp;
  const xpRequiredForNext = next ? next.minXp - current.minXp : 0;
  const xpRemaining = next ? Math.max(0, next.minXp - safeXp) : 0;
  const progressPercent = next
    ? Math.min(100, Math.round((xpIntoCurrentLevel / xpRequiredForNext) * 100))
    : 100;

  return {
    current,
    next,
    xpRemaining,
    progressPercent,
  };
}
