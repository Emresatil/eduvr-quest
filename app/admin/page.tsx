import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Shield } from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { getPerformanceAnalytics } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";
import type { PracticeQuestion } from "@/lib/gamification";
import {
  AdminDashboardClient,
  type AdminBadgeRow,
  type AdminModuleRow,
  type AdminQuestRow,
  type AdminStudentOption,
} from "@/components/admin/AdminDashboardClient";
import type {
  VrDeviceClassroomOption,
  VrDeviceRow,
} from "@/components/vr/VrDeviceManager";

export const metadata: Metadata = {
  title: "Yönetici Paneli",
};

async function AdminContent() {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/admin");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/profile");
  }

  const [badges, quests, modules, students, sessionCount, devices, classrooms] =
    await Promise.all([
      prisma.badge.findMany({
        orderBy: { createdAt: "asc" },
        include: { _count: { select: { userBadges: true } } },
      }),
      prisma.quest.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.simulationModule.findMany({
        orderBy: { createdAt: "asc" },
      }),
      prisma.user.findMany({
        where: { role: "PLAYER" },
        orderBy: { totalXp: "desc" },
        select: { id: true, name: true, vrCode: true, totalXp: true, level: true },
      }),
      prisma.sessionAttempt.count({ where: { passed: true } }),
      prisma.vrDevice.findMany({
        orderBy: { deviceCode: "asc" },
        include: { classroom: { select: { name: true } } },
      }),
      prisma.classroom.findMany({
        orderBy: { createdAt: "asc" },
        select: { id: true, name: true, joinCode: true },
      }),
    ]);

  const deviceRows: VrDeviceRow[] = devices.map((d) => ({
    id: d.id,
    deviceCode: d.deviceCode,
    label: d.label,
    status: d.status,
    classroomId: d.classroomId,
    classroomName: d.classroom?.name ?? null,
    lastStudentName: d.lastStudentName,
    lastModuleTitle: d.lastModuleTitle,
    lastSeenAt: d.lastSeenAt ? d.lastSeenAt.toISOString() : null,
  }));

  const classroomOptions: VrDeviceClassroomOption[] = classrooms;

  const playerCount = students.length;
  const studentOptions: AdminStudentOption[] = students.map((s) => ({
    id: s.id,
    name: s.name,
    vrCode: s.vrCode,
    totalXp: s.totalXp,
    level: s.level,
  }));

  const badgeRows: AdminBadgeRow[] = badges.map((b) => ({
    id: b.id,
    code: b.code,
    name: b.name,
    description: b.description,
    conditionText: b.conditionText,
    icon: b.icon as AdminBadgeRow["icon"],
    ruleType: b.ruleType,
    ruleThreshold: b.ruleThreshold,
    ruleCategory: b.ruleCategory,
    earnedCount: b._count.userBadges,
  }));

  const questRows: AdminQuestRow[] = quests.map((q) => ({
    id: q.id,
    title: q.title,
    description: q.description,
    targetCategory: q.targetCategory,
    targetCount: q.targetCount,
    minScorePercent: q.minScorePercent,
    rewardXp: q.rewardXp,
    startsAt: q.startsAt.toISOString(),
    endsAt: q.endsAt.toISOString(),
    isActive: q.isActive,
  }));

  const moduleRows: AdminModuleRow[] = modules.map((m) => ({
    id: m.id,
    slug: m.slug,
    title: m.title,
    description: m.description,
    category: m.category,
    levelBand: m.levelBand,
    difficulty: m.difficulty,
    baseXp: m.baseXp,
    estimatedMinutes: m.estimatedMinutes,
    unitySceneKey: m.unitySceneKey,
    isActive: m.isActive,
    practiceQuestions: Array.isArray(m.practiceQuestions)
      ? (m.practiceQuestions as unknown as PracticeQuestion[])
      : [],
  }));

  const [allReport, ...classroomReports] = await Promise.all([
    getPerformanceAnalytics({
      role: "ADMIN",
      userId: session.user.id,
    }),
    ...classrooms.map((cls) =>
      getPerformanceAnalytics({
        role: "ADMIN",
        userId: session.user.id,
        classroomId: cls.id,
      })
    ),
  ]);

  return (
    <div className="space-y-8">
      <div className="no-print grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Kayıtlı Öğrenci
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {playerCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Başarılı Oturum
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {sessionCount}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tanımlı Rozet
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {badgeRows.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Eğitim Modülü
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {moduleRows.length}
          </p>
        </div>
      </div>

      <AdminDashboardClient
        badges={badgeRows}
        quests={questRows}
        modules={moduleRows}
        students={studentOptions}
        devices={deviceRows}
        classrooms={classroomOptions}
        allReport={allReport}
        classroomReports={classroomReports}
      />
    </div>
  );
}

export default function AdminPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="no-print mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Yönetici Kontrol Merkezi</span>
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Yönetici Paneli
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Otomatik rozetleri, süreli görevleri ve eğitim modüllerini ekleyin,
          düzenleyin veya kaldırın.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
        }
      >
        <AdminContent />
      </Suspense>
    </section>
  );
}
