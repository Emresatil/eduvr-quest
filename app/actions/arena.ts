"use server";

import { revalidatePath, updateTag } from "next/cache";
import { PointSourceType } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { evaluateAndIssueCertificates } from "@/lib/certificates";
import { getLevelInfo } from "@/lib/gamification-config";
import type { PracticeQuestion } from "@/lib/gamification";
import { getArenaRank, type ArenaRank } from "@/lib/game-utils";
import { arenaSubmitRunSchema } from "@/lib/validations";

const ARENA_COOLDOWN_SECONDS = 40;
const ARENA_MAX_XP_PER_RUN = 250;
const ARENA_MAX_COINS_PER_RUN = 100;

export interface ArenaSubmitResponse {
  ok: boolean;
  error?: string;
  savedToAccount?: boolean;
  correctCount?: number;
  answeredCount?: number;
  accuracyPercent?: number;
  maxCombo?: number;
  earnedXp?: number;
  earnedCoins?: number;
  newTotalXp?: number;
  newCoins?: number;
  newLevel?: number;
  newLevelTitle?: string;
  leveledUp?: boolean;
  rank?: ArenaRank;
  rankTitle?: string;
}

/**
 * 60 Saniye Yıldırım Arenası bitiminde tüm cevapları sunucuda tekrar doğrular,
 * XP ve Quest Altını ödüllerini tek batch transaction ile kullanıcının hesabına işler.
 */
export async function submitArenaRunAction(input: {
  answers: Array<{
    moduleId: string;
    questionId: string;
    selectedIndex: number;
  }>;
  durationSeconds: number;
  categoryFilter?: "ALL" | "SCIENCE" | "MATH" | "LANGUAGE" | "ENGINEERING";
}): Promise<ArenaSubmitResponse> {
  const parsed = arenaSubmitRunSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Arena verisi geçersiz.",
    };
  }

  const { answers, categoryFilter } = parsed.data;

  // Tekrarlanan (moduleId, questionId) gönderimlerini engelle
  const uniqueAnswers: typeof answers = [];
  const seenKeys = new Set<string>();
  for (const item of answers) {
    const key = `${item.moduleId}:${item.questionId}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      uniqueAnswers.push(item);
    }
  }

  const now = new Date();
  const cooldownStart = new Date(now.getTime() - ARENA_COOLDOWN_SECONDS * 1000);
  const moduleIds = Array.from(new Set(uniqueAnswers.map((a) => a.moduleId)));

  const session = await auth();
  const userId = session?.user?.id ?? null;

  // Tüm okuma sorgularını tek paralel turda (1 DB round-trip) çalıştır
  const [modules, user, recentArenaLog] = await Promise.all([
    moduleIds.length > 0
      ? prisma.simulationModule.findMany({
          where: { id: { in: moduleIds }, isActive: true },
          select: { id: true, practiceQuestions: true },
        })
      : Promise.resolve([]),
    userId
      ? prisma.user.findUnique({
          where: { id: userId },
          select: { totalXp: true, coins: true, level: true },
        })
      : Promise.resolve(null),
    userId
      ? prisma.pointLog.findFirst({
          where: {
            userId,
            referenceId: "ARENA_BLITZ",
            createdAt: { gte: cooldownStart },
          },
          select: { id: true },
        })
      : Promise.resolve(null),
  ]);

  const questionLookup = new Map<string, PracticeQuestion>();
  for (const mod of modules) {
    const qs = Array.isArray(mod.practiceQuestions)
      ? (mod.practiceQuestions as unknown as PracticeQuestion[])
      : [];
    for (const q of qs) {
      questionLookup.set(`${mod.id}:${q.id}`, q);
    }
  }

  let correctCount = 0;
  let currentCombo = 0;
  let maxCombo = 0;
  let gradedCount = 0;

  for (const item of uniqueAnswers) {
    const q = questionLookup.get(`${item.moduleId}:${item.questionId}`);
    if (!q) continue;
    gradedCount += 1;
    if (item.selectedIndex === q.correctIndex) {
      correctCount += 1;
      currentCombo += 1;
      if (currentCombo > maxCombo) {
        maxCombo = currentCombo;
      }
    } else {
      currentCombo = 0;
    }
  }

  const accuracyPercent =
    gradedCount > 0 ? Math.round((correctCount / gradedCount) * 100) : 0;
  const rankMeta = getArenaRank(correctCount, accuracyPercent);

  if (!userId || !user) {
    return {
      ok: true,
      savedToAccount: false,
      correctCount,
      answeredCount: gradedCount,
      accuracyPercent,
      maxCombo,
      earnedXp: 0,
      earnedCoins: 0,
      rank: rankMeta.rank,
      rankTitle: rankMeta.title,
    };
  }

  if (correctCount === 0) {
    return {
      ok: true,
      savedToAccount: true,
      correctCount: 0,
      answeredCount: gradedCount,
      accuracyPercent: 0,
      maxCombo: 0,
      earnedXp: 0,
      earnedCoins: 0,
      rank: rankMeta.rank,
      rankTitle: rankMeta.title,
    };
  }

  if (recentArenaLog) {
    return {
      ok: false,
      error: `Yeni bir Yıldırım Arenası ödülü kazanmak için lütfen ${ARENA_COOLDOWN_SECONDS} saniye bekleyin.`,
    };
  }

  const comboXpBonus = maxCombo >= 3 ? maxCombo * 6 : 0;
  const accuracyXpBonus = correctCount >= 5 && accuracyPercent >= 80 ? 30 : 0;
  const earnedXp = Math.min(
    ARENA_MAX_XP_PER_RUN,
    correctCount * 15 + comboXpBonus + accuracyXpBonus
  );

  const comboCoinBonus = maxCombo >= 3 ? maxCombo * 2 : 0;
  const earnedCoins = Math.min(
    ARENA_MAX_COINS_PER_RUN,
    correctCount * 6 + comboCoinBonus
  );

  const categoryLabelMap: Record<string, string> = {
    ALL: "Karışık",
    SCIENCE: "Fen Bilimleri",
    MATH: "Matematik",
    LANGUAGE: "Dil",
    ENGINEERING: "Mühendislik",
  };
  const catTag = categoryLabelMap[categoryFilter] ?? "Karışık";

  const prevLevel = getLevelInfo(user.totalXp).current.level;
  const newTotalXp = user.totalXp + earnedXp;
  const nextLevelInfo = getLevelInfo(newTotalXp);
  const newCoins = user.coins + earnedCoins;
  const leveledUp = nextLevelInfo.current.level > prevLevel;

  // PgBouncer uyumlu tek batch transaction (1 round-trip!)
  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        totalXp: newTotalXp,
        coins: newCoins,
        level: nextLevelInfo.current.level,
        lastActivityAt: now,
      },
    }),
    prisma.pointLog.create({
      data: {
        userId,
        amount: earnedXp,
        reason: `60 sn Yıldırım Arenası (${catTag} · ${correctCount}/${gradedCount} Doğru · Rütbe ${rankMeta.rank})`,
        sourceType: PointSourceType.BONUS,
        referenceId: "ARENA_BLITZ",
        createdAt: now,
      },
    }),
  ]);

  if (leveledUp) {
    await evaluateAndIssueCertificates(userId);
  }

  updateTag(`user-${userId}`);
  updateTag("leaderboard");
  revalidatePath("/", "layout");
  revalidatePath("/arena");
  revalidatePath("/profile");
  revalidatePath("/shop");
  revalidatePath("/leaderboard");

  return {
    ok: true,
    savedToAccount: true,
    correctCount,
    answeredCount: gradedCount,
    accuracyPercent,
    maxCombo,
    earnedXp,
    earnedCoins,
    newTotalXp,
    newCoins,
    newLevel: nextLevelInfo.current.level,
    newLevelTitle: nextLevelInfo.current.title,
    leveledUp,
    rank: rankMeta.rank,
    rankTitle: rankMeta.title,
  };
}
