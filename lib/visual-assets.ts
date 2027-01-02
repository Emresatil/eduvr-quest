import type { ModuleCategoryKey } from "@/lib/gamification-config";

export const VISUAL_ASSETS = {
  HERO_VR_WORLD: "/images/hero-vr-world.jpg",
  DAILY_CHEST: "/images/daily-chest.jpg",
  ARENA_BANNER: "/images/arena-banner.jpg",
  SHOP_BANNER: "/images/shop-banner.jpg",
  CATEGORY_COVERS: {
    SCIENCE: "/images/cat-science.jpg",
    MATH: "/images/cat-math.jpg",
    LANGUAGE: "/images/cat-language.jpg",
    ENGINEERING: "/images/cat-engineering.jpg",
  } as Record<ModuleCategoryKey, string>,
  LAB_SCENES: {
    ORBIT: "/images/labs/lab-orbit.jpg",
    LASER: "/images/labs/lab-laser.jpg",
    ENGINEERING: "/images/labs/lab-engineering.jpg",
    PHYSICS: "/images/labs/lab-physics.jpg",
    CIRCUIT: "/images/labs/lab-circuit.jpg",
    BALANCE: "/images/labs/lab-balance.jpg",
    ECOSYSTEM: "/images/labs/lab-ecosystem.jpg",
    SCANNER: "/images/labs/lab-scanner.jpg",
    ICE_ROAD: "/images/labs/lab-ice-road.jpg",
    WIND_TUNNEL: "/images/labs/lab-wind-tunnel.jpg",
    THEATER: "/images/labs/lab-theater.jpg",
    CITY_MAP: "/images/labs/lab-city-map.jpg",
  },
} as const;

const MODULE_COVER_BY_SLUG: Record<string, string> = {
  "celestial-sandbox": VISUAL_ASSETS.LAB_SCENES.ORBIT,
  "light-ray-reflection-lab": VISUAL_ASSETS.LAB_SCENES.LASER,
  "photon-transmission-filter": VISUAL_ASSETS.LAB_SCENES.LASER,
  "angle-geometry-workshop": VISUAL_ASSETS.LAB_SCENES.ENGINEERING,
  "friction-hunters-ramp-race": VISUAL_ASSETS.LAB_SCENES.ENGINEERING,
  "precision-engineering": VISUAL_ASSETS.LAB_SCENES.ENGINEERING,
  "friction-arena": VISUAL_ASSETS.LAB_SCENES.ICE_ROAD,
  "fluid-drag-terminal-velocity": VISUAL_ASSETS.LAB_SCENES.WIND_TUNNEL,
  "virtual-circuit-desk": VISUAL_ASSETS.LAB_SCENES.CIRCUIT,
  "dual-bench-brightness-lab": VISUAL_ASSETS.LAB_SCENES.CIRCUIT,
  "micro-electron-conductivity-test": VISUAL_ASSETS.LAB_SCENES.CIRCUIT,
  "ecosystem-crisis-room": VISUAL_ASSETS.LAB_SCENES.ECOSYSTEM,
  "biodiversity-balance": VISUAL_ASSETS.LAB_SCENES.ECOSYSTEM,
  "microscope-mold-world": VISUAL_ASSETS.LAB_SCENES.SCANNER,
  "living-world-nano-explorer": VISUAL_ASSETS.LAB_SCENES.SCANNER,
  "vertebrate-safari": VISUAL_ASSETS.LAB_SCENES.SCANNER,
  "idiom-metaphor-stage": VISUAL_ASSETS.LAB_SCENES.THEATER,
  "wayfinding-courier": VISUAL_ASSETS.LAB_SCENES.CITY_MAP,
  "fraction-scale": VISUAL_ASSETS.LAB_SCENES.BALANCE,
  "order-of-operations-tower": VISUAL_ASSETS.LAB_SCENES.BALANCE,
  "molecular-phase-change": VISUAL_ASSETS.LAB_SCENES.PHYSICS,
  "heat-temperature-lab": VISUAL_ASSETS.LAB_SCENES.PHYSICS,
  "dynamometer-workshop": VISUAL_ASSETS.LAB_SCENES.PHYSICS,
  "gigantic-place-values": VISUAL_ASSETS.CATEGORY_COVERS.MATH,
  "exponent-workshop": VISUAL_ASSETS.CATEGORY_COVERS.MATH,
  "survey-city": VISUAL_ASSETS.LAB_SCENES.CITY_MAP,
  "data-detective": VISUAL_ASSETS.CATEGORY_COVERS.MATH,
};

/**
 * Her eğitim modülüne kendi konusuna özel AAA 3B kapak görselini döndürür;
 * yeni eklenen yönetici modülleri için kategori kapağına düşer.
 */
export function getModuleCoverImage(
  slug: string,
  category: ModuleCategoryKey
): string {
  return MODULE_COVER_BY_SLUG[slug] ?? VISUAL_ASSETS.CATEGORY_COVERS[category];
}

export const DAILY_CHEST_REWARDS = [
  { day: 1, coins: 25, bonusFreeze: 0, label: "+25 Altın" },
  { day: 2, coins: 35, bonusFreeze: 0, label: "+35 Altın" },
  { day: 3, coins: 45, bonusFreeze: 0, label: "+45 Altın" },
  { day: 4, coins: 55, bonusFreeze: 0, label: "+55 Altın" },
  { day: 5, coins: 70, bonusFreeze: 0, label: "+70 Altın" },
  { day: 6, coins: 85, bonusFreeze: 0, label: "+85 Altın" },
  { day: 7, coins: 100, bonusFreeze: 1, label: "+100 Altın + Kalkan" },
] as const;

export function getIstanbulDayString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function getPreviousIstanbulDayString(dayStr: string): string {
  const [y, m, d] = dayStr.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  utc.setUTCDate(utc.getUTCDate() - 1);
  return utc.toISOString().slice(0, 10);
}

export function getDailyChestStatus(
  lastChestClaimAt: Date | null,
  chestStreak: number,
  now: Date = new Date()
) {
  const todayStr = getIstanbulDayString(now);
  const yesterdayStr = getPreviousIstanbulDayString(todayStr);

  if (!lastChestClaimAt) {
    return {
      claimedToday: false,
      currentDay: 0,
      nextDay: 1,
    };
  }

  const lastStr = getIstanbulDayString(lastChestClaimAt);
  if (lastStr === todayStr) {
    const safeDay = Math.max(1, Math.min(7, chestStreak || 1));
    return {
      claimedToday: true,
      currentDay: safeDay,
      nextDay: safeDay >= 7 ? 1 : safeDay + 1,
    };
  }

  if (lastStr === yesterdayStr) {
    const safePrev = Math.max(0, Math.min(7, chestStreak));
    const nextDay = safePrev >= 7 ? 1 : safePrev + 1;
    return {
      claimedToday: false,
      currentDay: safePrev >= 7 ? 0 : safePrev,
      nextDay,
    };
  }

  // Seri kırıldıysa 1. günden başlar
  return {
    claimedToday: false,
    currentDay: 0,
    nextDay: 1,
  };
}
