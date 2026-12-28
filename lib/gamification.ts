import {
  BadgeRuleType,
  ModuleCategory,
  PointSourceType,
  SessionSource,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getLevelInfo, XP_RULES } from "@/lib/gamification-config";
import { COIN_RULES } from "@/lib/shop-config";
import {
  evaluateAndIssueCertificates,
  type IssuedCertificateSummary,
} from "@/lib/certificates";

export interface PracticeQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface UnlockedBadgeSummary {
  code: string;
  name: string;
  icon: string;
}

export interface CompletedQuestSummary {
  title: string;
  rewardXp: number;
}

export interface GamificationResult {
  passed: boolean;
  scorePercent: number;
  earnedXp: number;
  earnedCoins: number;
  breakdown: {
    baseXp: number;
    scoreBonus: number;
    vrBonus: number;
    streakBonus: number;
    questXp: number;
  };
  previousLevel: number;
  newLevel: number;
  newLevelTitle: string;
  leveledUp: boolean;
  newTotalXp: number;
  newCoins: number;
  currentStreak: number;
  streakFreezeUsed: boolean;
  remainingStreakFreezes: number;
  unlockedBadges: UnlockedBadgeSummary[];
  completedQuests: CompletedQuestSummary[];
  issuedCertificates?: IssuedCertificateSummary[];
}

function getIstanbulDayKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function getPreviousDayKey(dayKey: string): string {
  const [y, m, d] = dayKey.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d));
  utc.setUTCDate(utc.getUTCDate() - 1);
  return utc.toISOString().slice(0, 10);
}

function calculateStreakUpdate(
  lastActivityAt: Date | null,
  currentStreak: number,
  longestStreak: number,
  streakFreezes: number,
  now: Date
) {
  const todayKey = getIstanbulDayKey(now);
  if (!lastActivityAt) {
    return {
      newStreak: 1,
      newLongestStreak: Math.max(longestStreak, 1),
      streakBonus: 0,
      freezeUsed: false,
      remainingFreezes: streakFreezes,
    };
  }

  const lastKey = getIstanbulDayKey(lastActivityAt);
  if (lastKey === todayKey) {
    const safeCurrent = Math.max(1, currentStreak);
    return {
      newStreak: safeCurrent,
      newLongestStreak: Math.max(longestStreak, safeCurrent),
      streakBonus: 0,
      freezeUsed: false,
      remainingFreezes: streakFreezes,
    };
  }

  const yesterdayKey = getPreviousDayKey(todayKey);
  if (lastKey === yesterdayKey) {
    const incremented = Math.max(1, currentStreak) + 1;
    const bonus = Math.min(
      XP_RULES.STREAK_MAX_BONUS,
      incremented * XP_RULES.STREAK_PER_DAY_BONUS
    );
    return {
      newStreak: incremented,
      newLongestStreak: Math.max(longestStreak, incremented),
      streakBonus: bonus,
      freezeUsed: false,
      remainingFreezes: streakFreezes,
    };
  }

  // Duolingo tarzı Seri Koruma Kalkanı: Tam 1 gün kaçırıldıysa ve kalkan varsa seri kurtulur!
  const dayBeforeYesterdayKey = getPreviousDayKey(yesterdayKey);
  if (
    lastKey === dayBeforeYesterdayKey &&
    streakFreezes > 0 &&
    currentStreak >= 1
  ) {
    const preserved = currentStreak + 1;
    const bonus = Math.min(
      XP_RULES.STREAK_MAX_BONUS,
      preserved * XP_RULES.STREAK_PER_DAY_BONUS
    );
    return {
      newStreak: preserved,
      newLongestStreak: Math.max(longestStreak, preserved),
      streakBonus: bonus,
      freezeUsed: true,
      remainingFreezes: streakFreezes - 1,
    };
  }

  // İki veya daha fazla gün ara verildiyse ya da kalkan yoksa seri sıfırlanır
  return {
    newStreak: 1,
    newLongestStreak: Math.max(longestStreak, 1),
    streakBonus: 0,
    freezeUsed: false,
    remainingFreezes: streakFreezes,
  };
}

/**
 * Tüm XP, seviye, seri, görev ve rozet hesaplamalarını sunucu tarafında
 * atomik veritabanı transaction'ı içinde gerçekleştirir.
 */
export async function processSessionAttempt(params: {
  userId: string;
  moduleId: string;
  source: SessionSource;
  scorePercent: number;
  durationSeconds: number;
}): Promise<GamificationResult> {
  const { userId, moduleId, source, scorePercent, durationSeconds } = params;
  const now = new Date();
  const cooldownStart = new Date(
    now.getTime() - XP_RULES.ANTI_SPAM_COOLDOWN_SECONDS * 1000
  );

  // Salt okunur meta verileri transaction dışında paralel yükle (Neon gecikmesini yarıya indirir)
  const [simModule, allBadges] = await Promise.all([
    prisma.simulationModule.findUnique({
      where: { id: moduleId },
      select: {
        id: true,
        title: true,
        category: true,
        difficulty: true,
        baseXp: true,
        isActive: true,
      },
    }),
    prisma.badge.findMany(),
  ]);

  if (!simModule || !simModule.isActive) {
    throw new Error("Modül bulunamadı veya aktif değil.");
  }

  const txResult = await prisma.$transaction(
    async (tx) => {
      const [user, recentAttempt] = await Promise.all([
        tx.user.findUnique({
          where: { id: userId },
          select: {
            id: true,
            totalXp: true,
            coins: true,
            level: true,
            currentStreak: true,
            longestStreak: true,
            streakFreezes: true,
            lastActivityAt: true,
          },
        }),
        tx.sessionAttempt.findFirst({
          where: {
            userId,
            moduleId,
            passed: true,
            completedAt: { gte: cooldownStart },
          },
          select: { id: true },
        }),
      ]);

      if (!user) {
        throw new Error("Kullanıcı bulunamadı.");
      }

      if (recentAttempt) {
        throw new Error(
          `Aynı modülden tekrar XP kazanmak için lütfen ${XP_RULES.ANTI_SPAM_COOLDOWN_SECONDS} saniye bekleyin.`
        );
      }

      const passed = scorePercent >= XP_RULES.PASSING_SCORE_PERCENT;
      const previousLevelInfo = getLevelInfo(user.totalXp);

      if (!passed) {
        await tx.sessionAttempt.create({
          data: {
            userId,
            moduleId,
            source,
            scorePercent,
            durationSeconds,
            earnedXp: 0,
            passed: false,
            completedAt: now,
          },
        });

        return {
          passed: false,
          scorePercent,
          earnedXp: 0,
          earnedCoins: 0,
          breakdown: {
            baseXp: 0,
            scoreBonus: 0,
            vrBonus: 0,
            streakBonus: 0,
            questXp: 0,
          },
          previousLevel: previousLevelInfo.current.level,
          newLevel: previousLevelInfo.current.level,
          newLevelTitle: previousLevelInfo.current.title,
          leveledUp: false,
          newTotalXp: user.totalXp,
          newCoins: user.coins,
          currentStreak: user.currentStreak,
          streakFreezeUsed: false,
          remainingStreakFreezes: user.streakFreezes,
          unlockedBadges: [],
          completedQuests: [],
        };
      }

      // 1. Puan & Quest Altını bileşenlerini sunucuda hesapla
      const baseXp = simModule.baseXp;
      const scoreBonus =
        scorePercent === 100
          ? XP_RULES.PERFECT_SCORE_BONUS
          : scorePercent >= XP_RULES.HIGH_SCORE_THRESHOLD
            ? XP_RULES.HIGH_SCORE_BONUS
            : 0;
      const vrBonus =
        source === SessionSource.UNITY_VR ? XP_RULES.UNITY_VR_BONUS : 0;

      const baseCoins =
        COIN_RULES.BASE_COINS_BY_DIFFICULTY[simModule.difficulty] ?? 20;
      const scoreCoins =
        scorePercent === 100
          ? COIN_RULES.PERFECT_SCORE_BONUS_COINS
          : scorePercent >= XP_RULES.HIGH_SCORE_THRESHOLD
            ? COIN_RULES.HIGH_SCORE_BONUS_COINS
            : 0;
      const vrCoins =
        source === SessionSource.UNITY_VR
          ? COIN_RULES.UNITY_VR_BONUS_COINS
          : 0;

      const streakState = calculateStreakUpdate(
        user.lastActivityAt,
        user.currentStreak,
        user.longestStreak,
        user.streakFreezes,
        now
      );

      const sessionEarnedXp = baseXp + scoreBonus + vrBonus;

      // Aktif görevler + önceki oturum/rozet durumunu paralel oku
      const [attempt, activeQuests, earnedBadges, prevPassedSessions] =
        await Promise.all([
          tx.sessionAttempt.create({
            data: {
              userId,
              moduleId,
              source,
              scorePercent,
              durationSeconds,
              earnedXp: sessionEarnedXp + streakState.streakBonus,
              passed: true,
              completedAt: now,
            },
          }),
          tx.quest.findMany({
            where: {
              isActive: true,
              startsAt: { lte: now },
              endsAt: { gte: now },
              minScorePercent: { lte: scorePercent },
              OR: [
                { targetCategory: null },
                { targetCategory: simModule.category },
              ],
            },
          }),
          tx.userBadge.findMany({
            where: { userId },
            select: { badgeId: true },
          }),
          tx.sessionAttempt.findMany({
            where: { userId, passed: true },
            select: {
              scorePercent: true,
              module: { select: { category: true } },
            },
          }),
        ]);

      const sourceTag =
        source === SessionSource.UNITY_VR ? "Unity VR" : "Web Pratik";

      const pointLogsToCreate: {
        userId: string;
        amount: number;
        reason: string;
        sourceType: PointSourceType;
        referenceId: string;
        createdAt: Date;
      }[] = [
        {
          userId,
          amount: sessionEarnedXp,
          reason: `${simModule.title} (${sourceTag} · %${scorePercent})`,
          sourceType: PointSourceType.SESSION,
          referenceId: attempt.id,
          createdAt: now,
        },
      ];

      if (streakState.streakBonus > 0) {
        pointLogsToCreate.push({
          userId,
          amount: streakState.streakBonus,
          reason: `${streakState.newStreak} Günlük Çalışma Serisi Bonusu`,
          sourceType: PointSourceType.STREAK,
          referenceId: attempt.id,
          createdAt: now,
        });
      }

      // 2. Aktif süreli görevleri kontrol et ve ilerlet
      let questXp = 0;
      const completedQuests: CompletedQuestSummary[] = [];

      if (activeQuests.length > 0) {
        const existingUserQuests = await tx.userQuest.findMany({
          where: {
            userId,
            questId: { in: activeQuests.map((q) => q.id) },
          },
        });
        const userQuestMap = new Map(
          existingUserQuests.map((uq) => [uq.questId, uq])
        );

        for (const quest of activeQuests) {
          const existingProgress = userQuestMap.get(quest.id);
          if (existingProgress?.completed) {
            continue;
          }

          const nextProgress = (existingProgress?.progress ?? 0) + 1;
          const isNowCompleted = nextProgress >= quest.targetCount;

          await tx.userQuest.upsert({
            where: {
              userId_questId: { userId, questId: quest.id },
            },
            update: {
              progress: Math.min(nextProgress, quest.targetCount),
              completed: isNowCompleted,
              completedAt: isNowCompleted ? now : null,
            },
            create: {
              userId,
              questId: quest.id,
              progress: Math.min(nextProgress, quest.targetCount),
              completed: isNowCompleted,
              completedAt: isNowCompleted ? now : null,
            },
          });

          if (isNowCompleted) {
            questXp += quest.rewardXp;
            completedQuests.push({
              title: quest.title,
              rewardXp: quest.rewardXp,
            });

            pointLogsToCreate.push({
              userId,
              amount: quest.rewardXp,
              reason: `Görev Tamamlandı: ${quest.title}`,
              sourceType: PointSourceType.QUEST,
              referenceId: quest.id,
              createdAt: now,
            });
          }
        }
      }

      // 3. Toplam XP, Seviye ve Rozetleri hesapla
      const totalAddedXp = sessionEarnedXp + streakState.streakBonus + questXp;
      const newTotalXp = user.totalXp + totalAddedXp;
      const nextLevelInfo = getLevelInfo(newTotalXp);

      const allPassedIncludingCurrent = [
        ...prevPassedSessions,
        { scorePercent, module: { category: simModule.category } },
      ];
      // prevPassedSessions az önce oluşturduğumuz attempt'i zaten içerebilir; benzersizleştirmek yerine count >= eşiği güvence altına alır:
      const passedCount = Math.max(
        prevPassedSessions.length,
        allPassedIncludingCurrent.length - 1
      );
      const maxScoreAchieved = allPassedIncludingCurrent.reduce(
        (max, s) => Math.max(max, s.scorePercent),
        0
      );

      // Kategori sayıları için az önce oluşturulan attempt'in zaten prevPassedSessions içinde olup olmadığını kontrol etmeyelim;
      // attempt Promise.all ile aynı anda oluşturulduğu için snapshot izolasyonuna bağlı kalmamak adına sadece prevPassedSessions + mevcut oturum yerine
      // tutarlılık için passedSessions tekrar sayımı yerine prevPassedSessions'ı attempt öncesi almadık; burada güvenli yol:
      const finalPassedSessions = await tx.sessionAttempt.findMany({
        where: { userId, passed: true },
        select: {
          scorePercent: true,
          module: { select: { category: true } },
        },
      });

      const earnedBadgeIds = new Set(earnedBadges.map((eb) => eb.badgeId));
      const finalPassedCount = Math.max(passedCount, finalPassedSessions.length);
      const finalMaxScore = finalPassedSessions.reduce(
        (max, s) => Math.max(max, s.scorePercent),
        maxScoreAchieved
      );

      const categoryCounts: Partial<Record<ModuleCategory, number>> = {};
      const distinctCategories = new Set<ModuleCategory>();
      for (const s of finalPassedSessions) {
        const cat = s.module.category;
        distinctCategories.add(cat);
        categoryCounts[cat] = (categoryCounts[cat] ?? 0) + 1;
      }

      const unlockedBadges: UnlockedBadgeSummary[] = [];
      const badgesToInsert: { userId: string; badgeId: string; earnedAt: Date }[] =
        [];

      for (const badge of allBadges) {
        if (earnedBadgeIds.has(badge.id)) {
          continue;
        }

        let qualifies = false;
        switch (badge.ruleType) {
          case BadgeRuleType.TOTAL_SESSIONS:
            qualifies = finalPassedCount >= badge.ruleThreshold;
            break;
          case BadgeRuleType.PERFECT_SCORE:
            qualifies = finalMaxScore >= badge.ruleThreshold;
            break;
          case BadgeRuleType.CATEGORY_COUNT:
            if (badge.ruleCategory) {
              qualifies =
                (categoryCounts[badge.ruleCategory] ?? 0) >=
                badge.ruleThreshold;
            }
            break;
          case BadgeRuleType.ALL_CATEGORIES:
            qualifies = distinctCategories.size >= badge.ruleThreshold;
            break;
          case BadgeRuleType.STREAK_DAYS:
            qualifies = streakState.newStreak >= badge.ruleThreshold;
            break;
        }

        if (qualifies) {
          badgesToInsert.push({
            userId,
            badgeId: badge.id,
            earnedAt: now,
          });
          unlockedBadges.push({
            code: badge.code,
            name: badge.name,
            icon: badge.icon,
          });
        }
      }

      const earnedCoins =
        baseCoins +
        scoreCoins +
        vrCoins +
        completedQuests.length * COIN_RULES.QUEST_COMPLETION_BONUS_COINS;
      const newCoins = user.coins + earnedCoins;

      // Tüm yazma işlemlerini paralel çalıştır
      await Promise.all([
        tx.pointLog.createMany({ data: pointLogsToCreate }),
        tx.user.update({
          where: { id: userId },
          data: {
            totalXp: newTotalXp,
            coins: newCoins,
            level: nextLevelInfo.current.level,
            currentStreak: streakState.newStreak,
            longestStreak: streakState.newLongestStreak,
            streakFreezes: streakState.remainingFreezes,
            lastActivityAt: now,
          },
        }),
        badgesToInsert.length > 0
          ? tx.userBadge.createMany({
              data: badgesToInsert,
              skipDuplicates: true,
            })
          : Promise.resolve(),
      ]);

      return {
        passed: true,
        scorePercent,
        earnedXp: totalAddedXp,
        earnedCoins,
        breakdown: {
          baseXp,
          scoreBonus,
          vrBonus,
          streakBonus: streakState.streakBonus,
          questXp,
        },
        previousLevel: previousLevelInfo.current.level,
        newLevel: nextLevelInfo.current.level,
        newLevelTitle: nextLevelInfo.current.title,
        leveledUp: nextLevelInfo.current.level > previousLevelInfo.current.level,
        newTotalXp,
        newCoins,
        currentStreak: streakState.newStreak,
        streakFreezeUsed: streakState.freezeUsed,
        remainingStreakFreezes: streakState.remainingFreezes,
        unlockedBadges,
        completedQuests,
      };
    },
    {
      maxWait: 10000,
      timeout: 20000,
    }
  );

  if (!txResult.passed) {
    return txResult;
  }

  const issuedCertificates = await evaluateAndIssueCertificates(userId);
  return {
    ...txResult,
    issuedCertificates,
  };
}
