import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Award,
  CheckCircle2,
  Coins,
  Compass,
  Cpu,
  Crown,
  ExternalLink,
  Flame,
  FlaskConical,
  Glasses,
  GraduationCap,
  Languages,
  Lock,
  QrCode,
  Rocket,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { evaluateAndIssueCertificates } from "@/lib/certificates";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, LEVELS, getLevelInfo } from "@/lib/gamification-config";
import { getTitleMeta } from "@/lib/shop-config";
import { getDailyChestStatus } from "@/lib/visual-assets";
import { CopyVrCodeButton } from "@/components/gamification/CopyVrCodeButton";
import { ClassroomJoinCard } from "@/components/gamification/ClassroomJoinCard";
import { DailyChestCard } from "@/components/gamification/DailyChestCard";
import { LevelAvatar } from "@/components/gamification/LevelAvatar";
import { VrPairingPinCard } from "@/components/gamification/VrPairingPinCard";
import { AnimatedCounter } from "@/components/ui/motion/AnimatedCounter";
import { LevelProgressBar } from "@/components/ui/motion/LevelProgressBar";
import { MotionReveal } from "@/components/ui/motion/MotionReveal";
import { SpotlightCard } from "@/components/ui/motion/SpotlightCard";

export const metadata: Metadata = {
  title: "Oyuncu Profili",
};

const BADGE_ICON_MAP = {
  rocket: Rocket,
  target: Target,
  flask: FlaskConical,
  compass: Compass,
  languages: Languages,
  sparkles: Sparkles,
  flame: Flame,
} as const;

const CATEGORY_ICON_MAP = {
  SCIENCE: FlaskConical,
  MATH: Compass,
  LANGUAGE: Languages,
  ENGINEERING: Cpu,
} as const;

const POINT_SOURCE_LABELS = {
  SESSION: "Oturum",
  BONUS: "Bonus",
  STREAK: "Günlük Seri",
  QUEST: "Görev Ödülü",
} as const;

function formatDateTr(date: Date): string {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

async function ProfileContent() {
  const session = await getServerSession();
  if (!session?.user?.id) {
    redirect("/login");
  }

  await evaluateAndIssueCertificates(session.user.id);

  const [user, allBadges, activeModules] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        email: true,
        role: true,
        educationLevel: true,
        vrCode: true,
        totalXp: true,
        coins: true,
        currentStreak: true,
        longestStreak: true,
        streakFreezes: true,
        equippedFrame: true,
        equippedTitle: true,
        chestStreak: true,
        lastChestClaimAt: true,
        institution: {
          select: {
            name: true,
            city: true,
          },
        },
        classroom: {
          select: {
            name: true,
            joinCode: true,
            teacher: {
              select: {
                name: true,
              },
            },
          },
        },
        userBadges: {
          select: { badgeId: true, earnedAt: true },
        },
        sessions: {
          orderBy: { completedAt: "desc" },
          take: 100,
          select: {
            id: true,
            moduleId: true,
            source: true,
            scorePercent: true,
            earnedXp: true,
            passed: true,
            completedAt: true,
            module: {
              select: {
                title: true,
                slug: true,
                category: true,
              },
            },
          },
        },
        pointLogs: {
          orderBy: { createdAt: "desc" },
          take: 15,
          select: {
            id: true,
            amount: true,
            reason: true,
            sourceType: true,
            createdAt: true,
          },
        },
        vrPairingPins: {
          where: {
            usedAt: null,
            expiresAt: { gt: new Date() },
          },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            pin: true,
            expiresAt: true,
          },
        },
        certificates: {
          orderBy: { issuedAt: "desc" },
          select: {
            id: true,
            verifyCode: true,
            title: true,
            description: true,
            type: true,
            issuedAt: true,
          },
        },
      },
    }),
    prisma.badge.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.simulationModule.findMany({
      where: { isActive: true },
      select: { id: true, category: true },
    }),
  ]);

  if (!user) {
    redirect("/login");
  }

  const levelInfo = getLevelInfo(user.totalXp);
  const customTitleMeta = getTitleMeta(user.equippedTitle);
  const chestStatus = getDailyChestStatus(
    user.lastChestClaimAt,
    user.chestStreak
  );
  const earnedBadgeMap = new Map(
    user.userBadges.map((ub) => [ub.badgeId, ub.earnedAt])
  );

  const passedSessions = user.sessions.filter((s) => s.passed);
  const completedModuleIds = new Set(passedSessions.map((s) => s.moduleId));

  return (
    <div className="space-y-8">
      {/* Üst Profil Kartı + VR Eşleştirme Kodu */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SpotlightCard className="h-full bg-white p-6 shadow-xs dark:bg-slate-900">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <LevelAvatar
                name={user.name}
                level={levelInfo.current.level}
                customFrame={user.equippedFrame}
                size="lg"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {user.name}
                  </h1>
                  {customTitleMeta ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${customTitleMeta.pillClass}`}
                    >
                      <Crown className="h-3 w-3" aria-hidden="true" />
                      {customTitleMeta.label}
                    </span>
                  ) : null}
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      user.role === "TEACHER"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                        : user.role === "ADMIN"
                          ? "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                          : "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                    }`}
                  >
                    {user.role === "ADMIN" ? (
                      <>
                        <Shield className="h-3 w-3" aria-hidden="true" />
                        Yönetici
                      </>
                    ) : user.role === "TEACHER" ? (
                      <>
                        <GraduationCap className="h-3 w-3" aria-hidden="true" />
                        Öğretmen
                      </>
                    ) : (
                      <>
                        <GraduationCap className="h-3 w-3" aria-hidden="true" />
                        Öğrenci
                      </>
                    )}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {user.educationLevel === "K12" ? "K12" : "Yükseköğretim"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                <Flame className="h-4 w-4" aria-hidden="true" />
                <span>
                  <AnimatedCounter value={user.currentStreak} /> Günlük Seri (En
                  iyi: {user.longestStreak})
                </span>
              </div>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 font-mono text-xs font-bold text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200 dark:hover:bg-amber-500/25"
              >
                <Coins className="h-4 w-4 text-amber-500" aria-hidden="true" />
                <AnimatedCounter value={user.coins} suffix=" Altın" />
              </Link>
              <Link
                href="/shop"
                title="Duolingo tarzı Seri Koruma Kalkanı"
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-2 text-xs font-semibold text-cyan-800 transition hover:bg-cyan-100 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-200"
              >
                <ShieldCheck
                  className="h-4 w-4 text-cyan-500"
                  aria-hidden="true"
                />
                <span>{user.streakFreezes} Kalkan</span>
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                Mağaza
              </Link>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between text-sm font-medium">
              <span className="text-slate-800 dark:text-slate-200">
                Seviye {levelInfo.current.level} · {levelInfo.current.title}
              </span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400">
                <AnimatedCounter value={user.totalXp} suffix=" XP" />
              </span>
            </div>
            <div className="mt-2">
              <LevelProgressBar percent={levelInfo.progressPercent} />
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {levelInfo.next
                ? `Sonraki seviye (${levelInfo.next.title}) için ${levelInfo.xpRemaining} XP kaldı.`
                : "En yüksek seviyeye ulaştın!"}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Başarılı Oturum
              </p>
              <p className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
                <AnimatedCounter value={passedSessions.length} />
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tamamlanan Modül
              </p>
              <p className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
                {completedModuleIds.size} / {activeModules.length}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Açılan Rozet
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xl font-bold text-slate-900 dark:text-white">
                <Trophy className="h-4 w-4 text-amber-500" aria-hidden="true" />
                {user.userBadges.length} / {allBadges.length}
              </p>
            </div>
          </div>
          </SpotlightCard>
        </div>

        <SpotlightCard className="bg-gradient-to-br from-indigo-50 to-white p-6 shadow-xs dark:from-indigo-950/40 dark:to-slate-900">
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                <Glasses className="h-4 w-4" aria-hidden="true" />
                Unity VR Eşleştirme Kodu
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                VR gözlüğündeki Unity uygulamasında oturumu başlatırken bu kodu
                girerek puanlarını doğrudan hesabına aktarabilirsin.
              </p>
            </div>

            <div className="mt-4">
              <div className="rounded-xl border border-indigo-200 bg-white px-4 py-3 text-center font-mono text-2xl font-extrabold tracking-widest text-indigo-700 shadow-xs dark:border-indigo-500/30 dark:bg-slate-950 dark:text-indigo-300">
                {user.vrCode}
              </div>
              <CopyVrCodeButton vrCode={user.vrCode} />
              <VrPairingPinCard
                initialPin={user.vrPairingPins[0]?.pin ?? null}
                initialExpiresAt={
                  user.vrPairingPins[0]?.expiresAt.toISOString() ?? null
                }
              />
            </div>
          </div>
        </SpotlightCard>
      </div>

      {/* 7 Günlük 3B Ödül Sandığı */}
      <DailyChestCard
        initialClaimedToday={chestStatus.claimedToday}
        initialCurrentDay={chestStatus.currentDay}
        initialNextDay={chestStatus.nextDay}
      />

      {/* Kurum & Sınıf / Takım Eşleşmesi */}
      {user.role === "PLAYER" ? (
        <ClassroomJoinCard
          institutionName={
            user.institution
              ? `${user.institution.name}${user.institution.city ? ` (${user.institution.city})` : ""}`
              : null
          }
          classroom={
            user.classroom
              ? {
                  name: user.classroom.name,
                  joinCode: user.classroom.joinCode,
                  teacherName: user.classroom.teacher.name,
                }
              : null
          }
        />
      ) : null}

      {/* 5 Seviyeli Yol Haritası */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Seviye Yol Haritası
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              XP kazandıkça yeni ünvanlar ve avatar çerçevelerinin kilidini aç.
            </p>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 font-mono text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            Mevcut: Seviye {levelInfo.current.level} / {LEVELS.length}
          </span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {LEVELS.map((lvl) => {
            const isCurrent = lvl.level === levelInfo.current.level;
            const isUnlocked = lvl.level < levelInfo.current.level;
            const xpNeeded = Math.max(0, lvl.minXp - user.totalXp);

            return (
              <div
                key={lvl.level}
                className={`rounded-2xl border p-4 transition ${
                  isCurrent
                    ? "border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/35"
                    : isUnlocked
                      ? "border-emerald-200 bg-emerald-50/50 dark:border-emerald-500/30 dark:bg-emerald-950/20"
                      : "border-slate-200 bg-slate-50/60 opacity-75 dark:border-slate-800 dark:bg-slate-950/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Sv. {lvl.level}
                  </span>
                  {isCurrent ? (
                    <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      Mevcut
                    </span>
                  ) : isUnlocked ? (
                    <CheckCircle2
                      className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <Lock
                      className="h-3.5 w-3.5 text-slate-400"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                  {lvl.title}
                </h3>
                <p className="mt-1 font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {lvl.minXp} XP
                </p>
                <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {isUnlocked
                    ? "Tamamlandı"
                    : isCurrent
                      ? "Aktif kademe"
                      : `${xpNeeded} XP kaldı`}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Alan Bazlı İlerleme Çubukları */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Eğitim Alanlarına Göre İlerleme
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Her kategorideki aktif modülleri tamamladıkça ilerleme çubukların
              dolar.
            </p>
          </div>
          <Link
            href="/modules"
            className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Modüllere Git →
          </Link>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICON_MAP[category.key];
            const totalInCategory = activeModules.filter(
              (m) => m.category === category.key
            ).length;
            const completedInCategory = activeModules.filter(
              (m) =>
                m.category === category.key && completedModuleIds.has(m.id)
            ).length;
            const sessionCountInCategory = passedSessions.filter(
              (s) => s.module.category === category.key
            ).length;
            const percent =
              totalInCategory > 0
                ? Math.round((completedInCategory / totalInCategory) * 100)
                : 0;

            return (
              <div
                key={category.key}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${category.accentClass} text-white`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {category.label}
                    </span>
                  </div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {completedInCategory}/{totalInCategory} modül ·{" "}
                    {sessionCountInCategory} oturum
                  </span>
                </div>
                <div className="mt-3">
                  <LevelProgressBar
                    percent={percent}
                    barClassName={`bg-gradient-to-r ${category.accentClass}`}
                    trackClassName="h-2 bg-slate-200 dark:bg-slate-800"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Rozet Vitrini */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Rozet Vitrini ({user.userBadges.length} / {allBadges.length})
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Kazanma koşulları her simülasyon bitiminde sunucu tarafından otomatik
          kontrol edilir.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {allBadges.map((badge, idx) => {
            const earnedAt = earnedBadgeMap.get(badge.id);
            const isEarned = Boolean(earnedAt);
            const Icon =
              BADGE_ICON_MAP[badge.icon as keyof typeof BADGE_ICON_MAP] ??
              Award;

            return (
              <MotionReveal key={badge.id} delay={idx * 0.04}>
                <SpotlightCard
                  tilt={isEarned}
                  activeGlow={isEarned}
                  spotlightColor={
                    isEarned
                      ? "rgba(245, 158, 11, 0.16)"
                      : "rgba(148, 163, 184, 0.06)"
                  }
                  borderSpotlightColor={
                    isEarned
                      ? "rgba(245, 158, 11, 0.55)"
                      : "rgba(148, 163, 184, 0.25)"
                  }
                  className={`h-full p-4 ${
                    isEarned
                      ? "bg-amber-50/70 dark:bg-amber-950/25"
                      : "bg-slate-50/60 opacity-65 dark:bg-slate-950/40"
                  }`}
                >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                      isEarned
                        ? "bg-amber-500 text-white shadow-xs"
                        : "bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  {isEarned ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Açıldı
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      Kilitli
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  {badge.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {badge.conditionText}
                </p>

                {earnedAt ? (
                  <p className="mt-2.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                    Kazanıldı: {formatDateTr(earnedAt)}
                  </p>
                ) : null}
                </SpotlightCard>
              </MotionReveal>
            );
          })}
        </div>
      </div>

      {/* Başarı Sertifikalarım & QR Doğrulama */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Başarı Sertifikalarım &amp; QR Doğrulama ({user.certificates.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Seviye 3+ (600 XP), Seviye 5 veya bir kategorideki tüm modülleri
              tamamladığında QR doğrulamalı sertifikan otomatik oluşturulur.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
            QR Kodlu Dijital Belge
          </span>
        </div>

        {user.certificates.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-5 text-sm dark:border-slate-700 dark:bg-slate-950/60">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              Henüz kazanılmış bir sertifikan bulunmuyor.
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              İlk sertifikanı hemen açmak için{" "}
              <Link
                href="/modules"
                className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Modüller
              </Link>{" "}
              sayfasından Dil &amp; İletişim alanını tamamlayabilir veya{" "}
              <span className="font-mono font-semibold">600 XP</span> barajına
              (Seviye 3) ulaşabilirsin.
            </p>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {user.certificates.map((cert) => (
              <SpotlightCard
                key={cert.id}
                tilt
                activeGlow
                className="flex flex-col justify-between bg-gradient-to-br from-amber-50/70 via-white to-indigo-50/50 p-5 dark:from-amber-950/20 dark:via-slate-950 dark:to-indigo-950/20"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                      <Award className="h-3.5 w-3.5" aria-hidden="true" />
                      Resmî Başarı Belgesi
                    </span>
                    <span className="font-mono text-xs font-bold text-indigo-700 dark:text-indigo-300">
                      {cert.verifyCode}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                    {cert.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {cert.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 dark:border-slate-800">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Veriliş: {formatDateTr(cert.issuedAt)}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/verify/${cert.verifyCode}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                      Doğrula
                    </Link>
                    <Link
                      href={`/certificates/${cert.verifyCode}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      PDF / Gör
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </div>

      {/* XP Geçmişi ve Son Oturumlar */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Puan (XP) Geçmişi
          </h2>
          {user.pointLogs.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Henüz XP kaydın yok. İlk modülünü tamamlayarak başla!
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {user.pointLogs.map((log) => (
                <li
                  key={log.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-slate-800 dark:text-slate-200">
                      {log.reason}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {POINT_SOURCE_LABELS[log.sourceType]} ·{" "}
                      {formatDateTr(log.createdAt)}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    +{log.amount} XP
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Son Simülasyon Oturumları
          </h2>
          {user.sessions.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Henüz tamamlanmış oturumun yok.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {user.sessions.slice(0, 10).map((attempt) => (
                <li
                  key={attempt.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/modules/${attempt.module.slug}`}
                      className="truncate font-medium text-slate-800 hover:text-indigo-600 dark:text-slate-200 dark:hover:text-indigo-400"
                    >
                      {attempt.module.title}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {attempt.source === "UNITY_VR" ? "Unity VR" : "Web Pratik"}{" "}
                      · %{attempt.scorePercent} ·{" "}
                      {formatDateTr(attempt.completedAt)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${
                      attempt.passed
                        ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {attempt.passed ? `+${attempt.earnedXp} XP` : "Başarısız"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
        }
      >
        <ProfileContent />
      </Suspense>
    </section>
  );
}
