import { Suspense } from "react";
import type { Metadata } from "next";
import { Trophy } from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLeaderboardData } from "@/lib/leaderboard";
import { LeaderboardClient } from "@/components/leaderboard/LeaderboardClient";

export const metadata: Metadata = {
  title: "Liderlik Tablosu",
};

async function LeaderboardContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ scope?: string }>;
}) {
  const [session, resolvedParams] = await Promise.all([
    getServerSession(),
    searchParamsPromise,
  ]);

  const userClassroom = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          classroomId: true,
          classroom: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      })
    : null;

  const classroomId = userClassroom?.classroom?.id ?? null;

  const [
    weeklyEntries,
    allTimeEntries,
    classroomWeeklyEntries,
    classroomAllTimeEntries,
  ] = await Promise.all([
    getLeaderboardData({ range: "weekly", band: "ALL" }),
    getLeaderboardData({ range: "all", band: "ALL" }),
    classroomId
      ? getLeaderboardData({ range: "weekly", band: "ALL", classroomId })
      : Promise.resolve(null),
    classroomId
      ? getLeaderboardData({ range: "all", band: "ALL", classroomId })
      : Promise.resolve(null),
  ]);

  const initialScope =
    classroomId && resolvedParams?.scope === "classroom" ? "classroom" : "all";

  return (
    <LeaderboardClient
      weeklyEntries={weeklyEntries}
      allTimeEntries={allTimeEntries}
      classroomName={userClassroom?.classroom?.name ?? null}
      classroomWeeklyEntries={classroomWeeklyEntries}
      classroomAllTimeEntries={classroomAllTimeEntries}
      initialScope={initialScope}
      currentUserId={session?.user?.id ?? null}
    />
  );
}

export default function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string }>;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Haftalık &amp; Tüm Zamanlar Sıralaması</span>
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Liderlik Tablosu
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Simülasyonları tamamla, günlük serini koru ve haftalık ya da tüm
          zamanlar sıralamasında zirveye çık.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
        }
      >
        <LeaderboardContent searchParamsPromise={searchParams} />
      </Suspense>
    </section>
  );
}
