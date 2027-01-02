import { Role, SessionSource } from "@prisma/client";
import { CATEGORIES } from "@/lib/gamification-config";
import { prisma } from "@/lib/prisma";

export interface ModuleAnalyticsRow {
  moduleId: string;
  slug: string;
  title: string;
  category: "SCIENCE" | "MATH" | "LANGUAGE" | "ENGINEERING";
  categoryLabel: string;
  levelBand: "K12" | "HIGHER_ED";
  attempts: number;
  passedCount: number;
  passRate: number;
  avgScore: number;
  avgDurationSeconds: number;
  uniqueStudents: number;
}

export interface StudentAnalyticsRow {
  id: string;
  name: string;
  email: string;
  vrCode: string;
  classroomName: string | null;
  level: number;
  totalXp: number;
  currentStreak: number;
  attempts: number;
  passedCount: number;
  avgScore: number;
  totalDurationSeconds: number;
  vrAttempts: number;
}

export interface PerformanceAnalyticsData {
  classroomId: string | null;
  scopeLabel: string;
  summary: {
    totalSessions: number;
    passedSessions: number;
    vrSessions: number;
    webSessions: number;
    avgScore: number;
    passRate: number;
    avgDurationSeconds: number;
    activeStudentsCount: number;
  };
  moduleStats: ModuleAnalyticsRow[];
  strugglingModules: ModuleAnalyticsRow[];
  topModules: ModuleAnalyticsRow[];
  studentRows: StudentAnalyticsRow[];
}

export async function getPerformanceAnalytics(params: {
  role: "TEACHER" | "ADMIN";
  userId: string;
  classroomId?: string | null;
}): Promise<PerformanceAnalyticsData> {
  const { role, userId, classroomId } = params;
  const cleanClassroomId = classroomId || null;

  let scopeLabel =
    role === "ADMIN" ? "Tüm Kurum & Portal Geneli" : "Tüm Sınıflarım";
  let resolvedClassroomId: string | null = cleanClassroomId;

  if (cleanClassroomId) {
    const cls = await prisma.classroom.findUnique({
      where: { id: cleanClassroomId },
      select: { id: true, name: true, joinCode: true, teacherId: true },
    });

    if (!cls || (role === "TEACHER" && cls.teacherId !== userId)) {
      resolvedClassroomId = "__UNAUTHORIZED__";
    } else {
      scopeLabel = `${cls.name} (${cls.joinCode})`;
    }
  }

  if (resolvedClassroomId === "__UNAUTHORIZED__") {
    return {
      classroomId: cleanClassroomId,
      scopeLabel: "Yetkisiz Sınıf",
      summary: {
        totalSessions: 0,
        passedSessions: 0,
        vrSessions: 0,
        webSessions: 0,
        avgScore: 0,
        passRate: 0,
        avgDurationSeconds: 0,
        activeStudentsCount: 0,
      },
      moduleStats: [],
      strugglingModules: [],
      topModules: [],
      studentRows: [],
    };
  }

  const studentWhere =
    role === "ADMIN"
      ? {
          role: Role.PLAYER,
          ...(resolvedClassroomId ? { classroomId: resolvedClassroomId } : {}),
        }
      : {
          role: Role.PLAYER,
          ...(resolvedClassroomId
            ? { classroomId: resolvedClassroomId }
            : { classroom: { teacherId: userId } }),
        };

  const students = await prisma.user.findMany({
    where: studentWhere,
    orderBy: { totalXp: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      vrCode: true,
      level: true,
      totalXp: true,
      currentStreak: true,
      classroom: { select: { name: true } },
      sessions: {
        select: {
          id: true,
          moduleId: true,
          source: true,
          scorePercent: true,
          durationSeconds: true,
          passed: true,
          module: {
            select: {
              id: true,
              slug: true,
              title: true,
              category: true,
              levelBand: true,
            },
          },
        },
      },
    },
  });

  let totalSessions = 0;
  let passedSessions = 0;
  let vrSessions = 0;
  let webSessions = 0;
  let scoreSum = 0;
  let durationSum = 0;
  const activeStudentIds = new Set<string>();

  const moduleMap = new Map<
    string,
    {
      moduleId: string;
      slug: string;
      title: string;
      category: ModuleAnalyticsRow["category"];
      levelBand: ModuleAnalyticsRow["levelBand"];
      attempts: number;
      passedCount: number;
      scoreSum: number;
      durationSum: number;
      studentIds: Set<string>;
    }
  >();

  const studentRows: StudentAnalyticsRow[] = students.map((st) => {
    let stScoreSum = 0;
    let stDurationSum = 0;
    let stPassedCount = 0;
    let stVrCount = 0;

    if (st.sessions.length > 0) {
      activeStudentIds.add(st.id);
    }

    for (const s of st.sessions) {
      totalSessions += 1;
      if (s.passed) {
        passedSessions += 1;
        stPassedCount += 1;
      }
      if (s.source === SessionSource.UNITY_VR) {
        vrSessions += 1;
        stVrCount += 1;
      } else {
        webSessions += 1;
      }
      scoreSum += s.scorePercent;
      durationSum += s.durationSeconds;
      stScoreSum += s.scorePercent;
      stDurationSum += s.durationSeconds;

      const existing = moduleMap.get(s.module.id);
      if (existing) {
        existing.attempts += 1;
        if (s.passed) existing.passedCount += 1;
        existing.scoreSum += s.scorePercent;
        existing.durationSum += s.durationSeconds;
        existing.studentIds.add(st.id);
      } else {
        moduleMap.set(s.module.id, {
          moduleId: s.module.id,
          slug: s.module.slug,
          title: s.module.title,
          category: s.module.category,
          levelBand: s.module.levelBand,
          attempts: 1,
          passedCount: s.passed ? 1 : 0,
          scoreSum: s.scorePercent,
          durationSum: s.durationSeconds,
          studentIds: new Set([st.id]),
        });
      }
    }

    return {
      id: st.id,
      name: st.name,
      email: st.email,
      vrCode: st.vrCode,
      classroomName: st.classroom?.name ?? null,
      level: st.level,
      totalXp: st.totalXp,
      currentStreak: st.currentStreak,
      attempts: st.sessions.length,
      passedCount: stPassedCount,
      avgScore:
        st.sessions.length > 0
          ? Math.round(stScoreSum / st.sessions.length)
          : 0,
      totalDurationSeconds: stDurationSum,
      vrAttempts: stVrCount,
    };
  });

  const moduleStats: ModuleAnalyticsRow[] = Array.from(moduleMap.values())
    .map((m) => ({
      moduleId: m.moduleId,
      slug: m.slug,
      title: m.title,
      category: m.category,
      categoryLabel:
        CATEGORIES.find((c) => c.key === m.category)?.label ?? m.category,
      levelBand: m.levelBand,
      attempts: m.attempts,
      passedCount: m.passedCount,
      passRate: Math.round((m.passedCount / m.attempts) * 100),
      avgScore: Math.round(m.scoreSum / m.attempts),
      avgDurationSeconds: Math.round(m.durationSum / m.attempts),
      uniqueStudents: m.studentIds.size,
    }))
    .sort((a, b) => b.attempts - a.attempts || b.avgScore - a.avgScore);

  const strugglingModules = [...moduleStats]
    .sort((a, b) => a.avgScore - b.avgScore || a.passRate - b.passRate)
    .slice(0, 5);

  const topModules = [...moduleStats]
    .sort((a, b) => b.avgScore - a.avgScore || b.attempts - a.attempts)
    .slice(0, 5);

  return {
    classroomId: resolvedClassroomId,
    scopeLabel,
    summary: {
      totalSessions,
      passedSessions,
      vrSessions,
      webSessions,
      avgScore: totalSessions > 0 ? Math.round(scoreSum / totalSessions) : 0,
      passRate:
        totalSessions > 0
          ? Math.round((passedSessions / totalSessions) * 100)
          : 0,
      avgDurationSeconds:
        totalSessions > 0 ? Math.round(durationSum / totalSessions) : 0,
      activeStudentsCount: activeStudentIds.size,
    },
    moduleStats,
    strugglingModules,
    topModules,
    studentRows,
  };
}
