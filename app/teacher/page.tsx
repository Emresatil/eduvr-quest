import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Building2, GraduationCap } from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { getPerformanceAnalytics } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";
import { getLevelInfo } from "@/lib/gamification-config";
import {
  TeacherDashboardClient,
  type TeacherClassroomRow,
} from "@/components/teacher/TeacherDashboardClient";
import type { VrDeviceRow } from "@/components/vr/VrDeviceManager";

export const metadata: Metadata = {
  title: "Öğretmen Paneli",
};

async function TeacherContent() {
  const session = await getServerSession();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/teacher");
  }
  if (session.user.role !== "TEACHER" && session.user.role !== "ADMIN") {
    redirect("/profile");
  }

  const isAdmin = session.user.role === "ADMIN";

  const [teacherUser, classrooms, devices] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        institutionId: true,
        institution: { select: { name: true, city: true } },
      },
    }),
    prisma.classroom.findMany({
      where: isAdmin ? undefined : { teacherId: session.user.id },
      orderBy: { createdAt: "asc" },
      include: {
        students: {
          where: { role: "PLAYER" },
          orderBy: { totalXp: "desc" },
          select: {
            id: true,
            name: true,
            email: true,
            vrCode: true,
            totalXp: true,
            level: true,
            currentStreak: true,
            _count: { select: { sessions: { where: { passed: true } } } },
          },
        },
      },
    }),
    prisma.vrDevice.findMany({
      where: isAdmin
        ? undefined
        : {
            OR: [
              { classroom: { teacherId: session.user.id } },
              { classroomId: null },
            ],
          },
      orderBy: { deviceCode: "asc" },
      include: {
        classroom: { select: { name: true } },
      },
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

  const classroomRows: TeacherClassroomRow[] = classrooms.map((cls) => ({
    id: cls.id,
    name: cls.name,
    joinCode: cls.joinCode,
    educationLevel: cls.educationLevel,
    students: cls.students.map((st) => ({
      id: st.id,
      name: st.name,
      email: st.email,
      vrCode: st.vrCode,
      totalXp: st.totalXp,
      level: st.level,
      levelTitle: getLevelInfo(st.totalXp).current.title,
      currentStreak: st.currentStreak,
      passedSessionsCount: st._count.sessions,
    })),
  }));

  const allStudents = classroomRows.flatMap((c) => c.students);
  const totalSessions = allStudents.reduce(
    (sum, s) => sum + s.passedSessionsCount,
    0
  );
  const avgXp =
    allStudents.length > 0
      ? Math.round(
          allStudents.reduce((sum, s) => sum + s.totalXp, 0) /
            allStudents.length
        )
      : 0;

  const [allReport, ...classroomReports] = await Promise.all([
    getPerformanceAnalytics({
      role: isAdmin ? "ADMIN" : "TEACHER",
      userId: session.user.id,
    }),
    ...classrooms.map((cls) =>
      getPerformanceAnalytics({
        role: isAdmin ? "ADMIN" : "TEACHER",
        userId: session.user.id,
        classroomId: cls.id,
      })
    ),
  ]);

  const institutionLabel = teacherUser?.institution
    ? `${teacherUser.institution.name}${teacherUser.institution.city ? ` (${teacherUser.institution.city})` : ""}`
    : null;

  return (
    <div className="space-y-8">
      {teacherUser?.institution ? (
        <div className="no-print inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
          <Building2
            className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <span>
            Kurum: {teacherUser.institution.name}
            {teacherUser.institution.city
              ? ` (${teacherUser.institution.city})`
              : ""}
          </span>
        </div>
      ) : null}

      <div className="no-print grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Sınıf / Takım
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {classroomRows.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Toplam Öğrenci
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {allStudents.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ortalama Öğrenci XP
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            {avgXp} XP
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Sınıf Oturumları
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            {totalSessions}
          </p>
        </div>
      </div>

      <TeacherDashboardClient
        classrooms={classroomRows}
        devices={deviceRows}
        allReport={allReport}
        classroomReports={classroomReports}
        institutionName={institutionLabel}
      />
    </div>
  );
}

export default function TeacherPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="no-print mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Öğretmen &amp; Sınıf Yönetimi</span>
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Öğretmen Paneli
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Sınıflarını oluştur, davet kodunu öğrencilerinle paylaş ve sınıf içi
          XP ilerlemesini takip et.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
        }
      >
        <TeacherContent />
      </Suspense>
    </section>
  );
}
