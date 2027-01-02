export type ShopItemCategoryKey = "AVATAR_FRAME" | "PROFILE_TITLE" | "POWERUP";
export type ShopRarity = "COMMON" | "RARE" | "EPIC" | "LEGENDARY";

export interface ShopCatalogItem {
  code: string;
  name: string;
  description: string;
  category: ShopItemCategoryKey;
  priceCoins: number;
  rarity: ShopRarity;
  previewValue: string;
}

export const COIN_RULES = {
  WELCOME_COINS: 100,
  BASE_COINS_BY_DIFFICULTY: {
    EASY: 20,
    MEDIUM: 35,
    HARD: 50,
  },
  HIGH_SCORE_BONUS_COINS: 10,
  PERFECT_SCORE_BONUS_COINS: 20,
  UNITY_VR_BONUS_COINS: 15,
  QUEST_COMPLETION_BONUS_COINS: 40,
  MAX_STREAK_FREEZES: 5,
} as const;

export const SHOP_CATALOG: readonly ShopCatalogItem[] = [
  // 1. Özel Avatar Çerçeveleri
  {
    code: "FRAME_CYBER_NEON",
    name: "Siber Neon",
    description:
      "Elektrik camgöbeği ve mor neon enerji halkasıyla profilinde ve liderlik tablosunda parlayan fütüristik çerçeve.",
    category: "AVATAR_FRAME",
    priceCoins: 120,
    rarity: "RARE",
    previewValue: "FRAME_CYBER_NEON",
  },
  {
    code: "FRAME_FLAME_RING",
    name: "Alev Halkası",
    description:
      "Serisini hiç bozmayan kararlı öğrenciler için kor kırmızısı ve altın geçişli ateş çemberi.",
    category: "AVATAR_FRAME",
    priceCoins: 160,
    rarity: "EPIC",
    previewValue: "FRAME_FLAME_RING",
  },
  {
    code: "FRAME_GALAXY_PRISM",
    name: "Galaksi Prizma",
    description:
      "Kozmik tayf renkleri ve çok katmanlı prizma ışıltısıyla portalın en prestijli efsanevi avatar çerçevesi.",
    category: "AVATAR_FRAME",
    priceCoins: 240,
    rarity: "LEGENDARY",
    previewValue: "FRAME_GALAXY_PRISM",
  },

  // 2. Profil & Liderlik Ünvanları
  {
    code: "TITLE_QUANTUM_EXPLORER",
    name: "Kuantum Kâşifi",
    description:
      "Profilinde ve liderlik tablosunda adının yanında parlayan özel bilimsel keşif ünvanı.",
    category: "PROFILE_TITLE",
    priceCoins: 100,
    rarity: "RARE",
    previewValue: "Kuantum Kâşifi",
  },
  {
    code: "TITLE_VR_CHAMPION",
    name: "VR Şampiyonu",
    description:
      "Sanal gerçeklik simülasyonlarında üstün performans sergileyen öğrenciler için özel rekabet ünvanı.",
    category: "PROFILE_TITLE",
    priceCoins: 150,
    rarity: "EPIC",
    previewValue: "VR Şampiyonu",
  },
  {
    code: "TITLE_LAB_LEGEND",
    name: "Laboratuvar Efsanesi",
    description:
      "Deney ve simülasyonların ustası olduğunu herkese ilan eden altın parıltılı efsanevi ünvan.",
    category: "PROFILE_TITLE",
    priceCoins: 220,
    rarity: "LEGENDARY",
    previewValue: "Laboratuvar Efsanesi",
  },

  // 3. Güçlendirme (Duolingo Tarzı Streak Freeze)
  {
    code: "POWERUP_STREAK_FREEZE",
    name: "Seri Koruma Kalkanı",
    description:
      "Bir gün giriş yapamasan bile günlük serinin yanmasını engeller; kaçırdığın gün otomatik devreye girer (maks. 5 stok).",
    category: "POWERUP",
    priceCoins: 80,
    rarity: "RARE",
    previewValue: "STREAK_FREEZE",
  },
] as const;

export const CUSTOM_FRAME_STYLES: Record<
  string,
  { label: string; outer: string; inner: string; badge: string }
> = {
  FRAME_CYBER_NEON: {
    label: "Siber Neon",
    outer:
      "bg-gradient-to-tr from-cyan-400 via-indigo-500 to-fuchsia-500 shadow-lg shadow-cyan-500/40 ring-2 ring-cyan-400/50",
    inner: "bg-slate-950 text-cyan-200 dark:bg-slate-950 dark:text-cyan-200",
    badge: "bg-gradient-to-r from-cyan-500 to-indigo-600 text-white",
  },
  FRAME_FLAME_RING: {
    label: "Alev Halkası",
    outer:
      "bg-gradient-to-tr from-rose-600 via-orange-500 to-amber-300 shadow-lg shadow-orange-500/45 ring-2 ring-orange-400/60",
    inner: "bg-slate-950 text-amber-200 dark:bg-slate-950 dark:text-amber-200",
    badge: "bg-gradient-to-r from-rose-600 to-amber-500 text-white",
  },
  FRAME_GALAXY_PRISM: {
    label: "Galaksi Prizma",
    outer:
      "bg-gradient-to-tr from-emerald-400 via-sky-400 via-50% to-fuchsia-500 shadow-xl shadow-fuchsia-500/45 ring-2 ring-violet-400/60",
    inner:
      "bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 text-white",
    badge:
      "bg-gradient-to-r from-emerald-400 via-indigo-500 to-fuchsia-500 text-white",
  },
};

export const CUSTOM_TITLE_META: Record<
  string,
  { label: string; pillClass: string }
> = {
  TITLE_QUANTUM_EXPLORER: {
    label: "Kuantum Kâşifi",
    pillClass:
      "border-cyan-200 bg-cyan-50 text-cyan-800 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-200",
  },
  TITLE_VR_CHAMPION: {
    label: "VR Şampiyonu",
    pillClass:
      "border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-500/30 dark:bg-violet-500/15 dark:text-violet-200",
  },
  TITLE_LAB_LEGEND: {
    label: "Laboratuvar Efsanesi",
    pillClass:
      "border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 text-amber-900 dark:border-amber-500/40 dark:from-amber-500/20 dark:to-orange-500/20 dark:text-amber-200",
  },
};

export function getTitleMeta(code: string | null | undefined) {
  if (!code) return null;
  return CUSTOM_TITLE_META[code] ?? null;
}

export function getFrameMeta(code: string | null | undefined) {
  if (!code) return null;
  return CUSTOM_FRAME_STYLES[code] ?? null;
}
