import { cacheLife, cacheTag } from "next/cache";
import {
  Difficulty,
  EducationBand,
  ModuleCategory,
  ShopItemCategory,
} from "@prisma/client";
import { getLevelInfo } from "@/lib/gamification-config";
import type { PracticeQuestion } from "@/lib/gamification";
import { prisma } from "@/lib/prisma";
import type { PlayerHudData } from "@/components/layout/PlayerHudCapsule";

export interface CachedCatalogModule {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: ModuleCategory;
  levelBand: EducationBand;
  difficulty: Difficulty;
  baseXp: number;
  estimatedMinutes: number;
  unitySceneKey: string;
  questionCount: number;
}

export interface CachedModuleDetail {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: ModuleCategory;
  levelBand: EducationBand;
  difficulty: Difficulty;
  baseXp: number;
  estimatedMinutes: number;
  unitySceneKey: string;
  isActive: boolean;
  questions: PracticeQuestion[];
}

export interface CachedArenaModule {
  id: string;
  title: string;
  category: ModuleCategory;
  questions: PracticeQuestion[];
}

export interface CachedShopItem {
  id: string;
  code: string;
  name: string;
  description: string;
  category: ShopItemCategory;
  priceCoins: number;
  rarity: string;
  previewValue: string;
}

export interface CachedNavbarSnapshot {
  name: string;
  equippedFrame: string | null;
  hud: PlayerHudData;
}

export interface CachedUserShopProfile {
  name: string;
  level: number;
  levelTitle: string;
  coins: number;
  currentStreak: number;
  streakFreezes: number;
  equippedFrame: string | null;
  equippedTitle: string | null;
  ownedCodes: string[];
}

export interface CachedArenaLog {
  id: string;
  amount: number;
  reason: string;
  createdAtIso: string;
}

export interface CachedActiveQuest {
  id: string;
  title: string;
  description: string;
  targetCategory: ModuleCategory | null;
  targetCount: number;
  minScorePercent: number;
  rewardXp: number;
  endsAtIso: string;
}

/**
 * 27 aktif VR & 3D simülasyon modülünü hafif alanlarıyla önbelleğe alır.
 * Büyük practiceQuestions JSON'ları istemciye taşınmaz; soru sayısı sunucuda hesaplanır.
 */
export async function getCachedCatalogModules(): Promise<CachedCatalogModule[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("modules");

  const rows = await prisma.simulationModule.findMany({
    where: { isActive: true },
    orderBy: [{ levelBand: "asc" }, { category: "asc" }, { baseXp: "asc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      category: true,
      levelBand: true,
      difficulty: true,
      baseXp: true,
      estimatedMinutes: true,
      unitySceneKey: true,
      practiceQuestions: true,
    },
  });

  return rows.map((mod) => ({
    id: mod.id,
    slug: mod.slug,
    title: mod.title,
    description: mod.description,
    category: mod.category,
    levelBand: mod.levelBand,
    difficulty: mod.difficulty,
    baseXp: mod.baseXp,
    estimatedMinutes: mod.estimatedMinutes,
    unitySceneKey: mod.unitySceneKey,
    questionCount: Array.isArray(mod.practiceQuestions)
      ? mod.practiceQuestions.length
      : 0,
  }));
}

/**
 * Tek bir eğitim modülünün tam detayını slug bazında önbelleğe alır.
 */
export async function getCachedModuleBySlug(
  slug: string
): Promise<CachedModuleDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("modules", `module-${slug}`);

  const mod = await prisma.simulationModule.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      title: true,
      description: true,
      category: true,
      levelBand: true,
      difficulty: true,
      baseXp: true,
      estimatedMinutes: true,
      unitySceneKey: true,
      isActive: true,
      practiceQuestions: true,
    },
  });

  if (!mod || !mod.isActive) return null;

  return {
    id: mod.id,
    slug: mod.slug,
    title: mod.title,
    description: mod.description,
    category: mod.category,
    levelBand: mod.levelBand,
    difficulty: mod.difficulty,
    baseXp: mod.baseXp,
    estimatedMinutes: mod.estimatedMinutes,
    unitySceneKey: mod.unitySceneKey,
    isActive: mod.isActive,
    questions: Array.isArray(mod.practiceQuestions)
      ? (mod.practiceQuestions as unknown as PracticeQuestion[])
      : [],
  };
}

/**
 * 60 Saniye Yıldırım Arenası için tüm aktif modüllerin soru havuzunu önbelleğe alır.
 */
export async function getCachedArenaModules(): Promise<CachedArenaModule[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("modules");

  const rows = await prisma.simulationModule.findMany({
    where: { isActive: true },
    select: {
      id: true,
      title: true,
      category: true,
      practiceQuestions: true,
    },
  });

  return rows.map((mod) => ({
    id: mod.id,
    title: mod.title,
    category: mod.category,
    questions: Array.isArray(mod.practiceQuestions)
      ? (mod.practiceQuestions as unknown as PracticeQuestion[])
      : [],
  }));
}

/**
 * Sanal Mağaza katalog ürünlerini önbelleğe alır.
 */
export async function getCachedShopItems(): Promise<CachedShopItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("shop-items");

  const items = await prisma.shopItem.findMany({
    where: { isActive: true },
    orderBy: [{ category: "asc" }, { priceCoins: "asc" }],
    select: {
      id: true,
      code: true,
      name: true,
      description: true,
      category: true,
      priceCoins: true,
      rarity: true,
      previewValue: true,
    },
  });

  return items;
}

/**
 * Aktif görev tanımlarını önbelleğe alır (tarih filtresi çağıran tarafta uygulanır).
 */
export async function getCachedActiveQuests(): Promise<CachedActiveQuest[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("quests");

  const quests = await prisma.quest.findMany({
    where: { isActive: true },
    orderBy: { endsAt: "asc" },
    select: {
      id: true,
      title: true,
      description: true,
      targetCategory: true,
      targetCount: true,
      minScorePercent: true,
      rewardXp: true,
      endsAt: true,
    },
  });

  return quests.map((q) => ({
    id: q.id,
    title: q.title,
    description: q.description,
    targetCategory: q.targetCategory,
    targetCount: q.targetCount,
    minScorePercent: q.minScorePercent,
    rewardXp: q.rewardXp,
    endsAtIso: q.endsAt.toISOString(),
  }));
}

/**
 * Kullanıcının modül bazlı en yüksek skorlarını önbelleğe alır;
 * /modules ile /modules/[slug] arasında 0 DB turuyla paylaşılır.
 */
export async function getCachedUserModuleBestScores(
  userId: string
): Promise<Record<string, number>> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`user-${userId}`);

  const grouped = await prisma.sessionAttempt.groupBy({
    by: ["moduleId"],
    where: { userId },
    _max: { scorePercent: true },
  });

  const map: Record<string, number> = {};
  for (const row of grouped) {
    if (row._max.scorePercent !== null) {
      map[row.moduleId] = row._max.scorePercent;
    }
  }
  return map;
}

/**
 * Üst menü HUD verisini kullanıcı bazlı önbelleğe alır;
 * XP/Altın/Mağaza mutasyonlarında updateTag(`user-${userId}`) ile anında yenilenir.
 */
export async function getCachedNavbarUserSnapshot(
  userId: string
): Promise<CachedNavbarSnapshot | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`user-${userId}`);

  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      totalXp: true,
      coins: true,
      currentStreak: true,
      streakFreezes: true,
      equippedFrame: true,
    },
  });

  if (!dbUser) return null;

  const levelInfo = getLevelInfo(dbUser.totalXp);
  return {
    name: dbUser.name,
    equippedFrame: dbUser.equippedFrame,
    hud: {
      level: levelInfo.current.level,
      levelTitle: levelInfo.current.title,
      totalXp: dbUser.totalXp,
      progressPercent: levelInfo.progressPercent,
      xpRemaining: levelInfo.xpRemaining,
      currentStreak: dbUser.currentStreak,
      coins: dbUser.coins,
      streakFreezes: dbUser.streakFreezes,
    },
  };
}

/**
 * Kullanıcının Mağaza envanteri ve bakiyesini önbelleğe alır.
 */
export async function getCachedUserShopProfile(
  userId: string
): Promise<CachedUserShopProfile | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`user-${userId}`);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      totalXp: true,
      level: true,
      coins: true,
      currentStreak: true,
      streakFreezes: true,
      equippedFrame: true,
      equippedTitle: true,
      inventory: {
        select: {
          item: { select: { code: true } },
        },
      },
    },
  });

  if (!user) return null;

  return {
    name: user.name,
    level: user.level,
    levelTitle: getLevelInfo(user.totalXp).current.title,
    coins: user.coins,
    currentStreak: user.currentStreak,
    streakFreezes: user.streakFreezes,
    equippedFrame: user.equippedFrame,
    equippedTitle: user.equippedTitle,
    ownedCodes: user.inventory.map((inv) => inv.item.code),
  };
}

/**
 * Kullanıcının son Arena turlarını önbelleğe alır.
 */
export async function getCachedUserArenaLogs(
  userId: string
): Promise<CachedArenaLog[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`user-${userId}`);

  const logs = await prisma.pointLog.findMany({
    where: {
      userId,
      referenceId: "ARENA_BLITZ",
    },
    orderBy: { createdAt: "desc" },
    take: 6,
    select: {
      id: true,
      amount: true,
      reason: true,
      createdAt: true,
    },
  });

  return logs.map((l) => ({
    id: l.id,
    amount: l.amount,
    reason: l.reason,
    createdAtIso: l.createdAt.toISOString(),
  }));
}
