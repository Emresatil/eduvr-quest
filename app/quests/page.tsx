import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Clock, Sparkles, Target } from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { getCachedActiveQuests } from "@/lib/cached-data";
import { prisma } from "@/lib/prisma";
import { CATEGORIES } from "@/lib/gamification-config";
import { LevelProgressBar } from "@/components/ui/motion/LevelProgressBar";
import { MagneticButton } from "@/components/ui/motion/MagneticButton";
import { MotionReveal } from "@/components/ui/motion/MotionReveal";
import { SpotlightCard } from "@/components/ui/motion/SpotlightCard";

export const metadata: Metadata = {
  title: "Süreli Görevler",
};

function getRemainingDaysText(endsAt: Date, now: Date): string {
  const diffMs = endsAt.getTime() - now.getTime();
  if (diffMs <= 0) return "Süresi doldu";
  const hours = Math.ceil(diffMs / (1000 * 60 * 60));
  if (hours < 24) return `${hours} saat kaldı`;
  const days = Math.ceil(hours / 24);
  return `${days} gün kaldı`;
}

async function QuestsContent() {
  const [session, allActiveQuests] = await Promise.all([
    getServerSession(),
    getCachedActiveQuests(),
  ]);
  if (!session?.user?.id) {
    redirect("/login");
  }

  const now = new Date();
  const quests = allActiveQuests
    .map((q) => ({ ...q, endsAt: new Date(q.endsAtIso) }))
    .filter((q) => q.endsAt >= now);

  const userQuests = await prisma.userQuest.findMany({
    where: { userId: session.user.id },
  });

  const progressMap = new Map(userQuests.map((uq) => [uq.questId, uq]));

  if (quests.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
        Şu anda aktif süreli görev bulunmuyor. Yönetici yeni görev eklediğinde
        burada görünecek.
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {quests.map((quest, idx) => {
        const userProgress = progressMap.get(quest.id);
        const currentCount = userProgress?.progress ?? 0;
        const completed = userProgress?.completed ?? false;
        const percent = Math.min(
          100,
          Math.round((currentCount / quest.targetCount) * 100)
        );
        const categoryMeta = quest.targetCategory
          ? CATEGORIES.find((c) => c.key === quest.targetCategory)
          : null;

        return (
          <MotionReveal key={quest.id} delay={idx * 0.06}>
            <SpotlightCard
              spotlightColor={
                completed
                  ? "rgba(16, 185, 129, 0.14)"
                  : "rgba(99, 102, 241, 0.11)"
              }
              borderSpotlightColor={
                completed
                  ? "rgba(16, 185, 129, 0.5)"
                  : "rgba(99, 102, 241, 0.45)"
              }
              className={`h-full p-6 shadow-xs ${
                completed
                  ? "bg-emerald-50/50 dark:bg-emerald-950/20"
                  : "bg-white dark:bg-slate-900"
              }`}
            >
              <article className="flex h-full flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                      {categoryMeta ? categoryMeta.label : "Tüm Alanlar"}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 font-mono text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />+
                      {quest.rewardXp} XP
                    </span>
                  </div>

                  <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                    {quest.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {quest.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span>Min. Başarı: %{quest.minScorePercent}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {getRemainingDaysText(quest.endsAt, now)}
                    </span>
                  </div>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700 dark:text-slate-200">
                      İlerleme: {currentCount} / {quest.targetCount}
                    </span>
                    {completed ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        Tamamlandı
                      </span>
                    ) : (
                      <span className="text-indigo-600 dark:text-indigo-400">
                        %{percent}
                      </span>
                    )}
                  </div>
                  <div className="mt-2">
                    <LevelProgressBar
                      percent={percent}
                      barClassName={
                        completed
                          ? "bg-emerald-500"
                          : "bg-gradient-to-r from-indigo-600 to-violet-500"
                      }
                      trackClassName="h-2.5 bg-slate-100 dark:bg-slate-800"
                    />
                  </div>

                  {!completed ? (
                    <div className="mt-4">
                      <MagneticButton className="w-full" strength={0.14}>
                        <Link
                          href="/modules"
                          className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                        >
                          İlgili Modüllere Git →
                        </Link>
                      </MagneticButton>
                    </div>
                  ) : null}
                </div>
              </article>
            </SpotlightCard>
          </MotionReveal>
        );
      })}
    </div>
  );
}

export default function QuestsPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
          <Target className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Süreli Meydan Okumalar</span>
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Aktif Görevler
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Eğitmen tarafından açılan süreli görevleri tamamlayarak ekstra bonus
          XP kazan.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="h-60 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
            <div className="h-60 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
          </div>
        }
      >
        <QuestsContent />
      </Suspense>
    </section>
  );
}
