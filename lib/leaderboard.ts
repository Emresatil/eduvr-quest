import { cacheLife, cacheTag } from "next/cache";
import { EducationBand, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getLevelInfo } from "@/lib/gamification-config";

export type LeaderboardRange = "weekly" | "all";
export type LeaderboardBandFilter = "ALL" | "K12" | "HIGHER_ED";

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  educationLevel: EducationBand;
  xp: number;
  totalXp: number;
  level: number;
  levelTitle: string;
  currentStreak: number;
  sessionCount: number;
  equippedFrame: string | null;
  equippedTitle: string | null;
}

export async function getLeaderboardData(params: {
  range: LeaderboardRange;
  band: LeaderboardBandFilter;
  classroomId?: string | null;
}): Promise<LeaderboardEntry[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(
    "leaderboard",
    params.classroomId ? `classroom-${params.classroomId}` : "leaderboard-global"
  );

  const { range, band, classroomId } = params;
  const bandWhere = band === "ALL" ? undefined : band;
  const classroomWhere = classroomId ? { classroomId } : {};

  if (range === "all") {
    const users = await prisma.user.findMany({
      where: {
        role: Role.PLAYER,
        ...(bandWhere ? { educationLevel: bandWhere } : {}),
        ...classroomWhere,
      },
      orderBy: [{ totalXp: "desc" }, { currentStreak: "desc" }, { createdAt: "asc" }],
      take: 30,
      select: {
        id: true,
        name: true,
        educationLevel: true,
        totalXp: true,
        level: true,
        currentStreak: true,
        equippedFrame: true,
        equippedTitle: true,
        _count: {
          select: {
            sessions: { where: { passed: true } },
          },
        },
      },
    });

    return users.map((user, idx) => ({
      rank: idx + 1,
      userId: user.id,
      name: user.name,
      educationLevel: user.educationLevel,
      xp: user.totalXp,
      totalXp: user.totalXp,
      level: user.level,
      levelTitle: getLevelInfo(user.totalXp).current.title,
      currentStreak: user.currentStreak,
      sessionCount: user._count.sessions,
      equippedFrame: user.equippedFrame,
      equippedTitle: user.equippedTitle,
    }));
  }

  // Haftalık (son 7 gün): PointLog ve SessionAttempt toplamı tek paralel turda
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [players, weeklyPointSums, weeklySessionAgg] = await Promise.all([
    prisma.user.findMany({
      where: {
        role: Role.PLAYER,
        ...(bandWhere ? { educationLevel: bandWhere } : {}),
        ...classroomWhere,
      },
      select: {
        id: true,
        name: true,
        educationLevel: true,
        totalXp: true,
        level: true,
        currentStreak: true,
        equippedFrame: true,
        equippedTitle: true,
      },
    }),
    prisma.pointLog.groupBy({
      by: ["userId"],
      where: { createdAt: { gte: sevenDaysAgo } },
      _sum: { amount: true },
    }),
    prisma.sessionAttempt.groupBy({
      by: ["userId"],
      where: { passed: true, completedAt: { gte: sevenDaysAgo } },
      _count: { _all: true },
      _sum: { earnedXp: true },
    }),
  ]);

  const weeklyXpMap = new Map(
    weeklyPointSums.map((row) => [row.userId, row._sum.amount ?? 0])
  );
  const weeklySessionMap = new Map(
    weeklySessionAgg.map((row) => [row.userId, row._count._all])
  );
  const attemptXpMap = new Map(
    weeklySessionAgg.map((row) => [row.userId, row._sum.earnedXp ?? 0])
  );

  const sorted = players
    .map((player) => {
      const logXp = weeklyXpMap.get(player.id) ?? 0;
      const attemptXp = attemptXpMap.get(player.id) ?? 0;
      const weeklyXp = Math.max(logXp, attemptXp);
      return {
        userId: player.id,
        name: player.name,
        educationLevel: player.educationLevel,
        xp: weeklyXp,
        totalXp: player.totalXp,
        level: player.level,
        levelTitle: getLevelInfo(player.totalXp).current.title,
        currentStreak: player.currentStreak,
        sessionCount: weeklySessionMap.get(player.id) ?? 0,
        equippedFrame: player.equippedFrame,
        equippedTitle: player.equippedTitle,
      };
    })
    .sort((a, b) => {
      if (b.xp !== a.xp) return b.xp - a.xp;
      return b.totalXp - a.totalXp;
    })
    .slice(0, 30);

  return sorted.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
}
