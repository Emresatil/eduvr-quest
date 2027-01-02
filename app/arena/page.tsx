import { randomBytes } from "node:crypto";
import { Suspense } from "react";
import type { Metadata } from "next";
import { computeOptionDigest } from "@/lib/answer-digest";
import { getServerSession } from "@/lib/auth";
import {
  getCachedArenaModules,
  getCachedUserArenaLogs,
} from "@/lib/cached-data";
import {
  ArenaClient,
  type ArenaQuestionItem,
  type ArenaRecentRun,
} from "@/components/arena/ArenaClient";

export const metadata: Metadata = {
  title: "60 Saniye Yıldırım Arenası",
  description:
    "Tüm 27 VR ve Web modülünden gelen hızlı soruları 60 saniyede kombo çarpanıyla çöz; S-Rütbesine çık, XP ve Quest Altını kazan!",
};

async function ArenaContent() {
  const [session, modules] = await Promise.all([
    getServerSession(),
    getCachedArenaModules(),
  ]);
  const digestSalt = randomBytes(6).toString("hex");

  const recentRuns: ArenaRecentRun[] = session?.user?.id
    ? await getCachedUserArenaLogs(session.user.id)
    : [];

  // Düz correctIndex gönderilmez; anlık 0ms geri bildirim için tuzlu özet üretilir,
  // nihai XP/Altın puanlaması ise tur bitiminde sunucuda sıfırdan hesaplanır.
  const pool: ArenaQuestionItem[] = [];
  for (const mod of modules) {
    for (const q of mod.questions) {
      pool.push({
        moduleId: mod.id,
        moduleTitle: mod.title,
        category: mod.category,
        questionId: q.id,
        prompt: q.prompt,
        options: q.options,
        checkToken: computeOptionDigest(
          digestSalt,
          `${mod.id}:${q.id}`,
          q.correctIndex
        ),
      });
    }
  }

  const bestArenaXp = recentRuns.reduce((max, l) => Math.max(max, l.amount), 0);

  return (
    <ArenaClient
      pool={pool}
      digestSalt={digestSalt}
      isAuthenticated={Boolean(session?.user)}
      recentRuns={recentRuns}
      bestArenaXp={bestArenaXp}
    />
  );
}

export default function ArenaPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-800" />
        }
      >
        <ArenaContent />
      </Suspense>
    </section>
  );
}
