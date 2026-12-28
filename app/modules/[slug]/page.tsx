import { randomBytes } from "node:crypto";
import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock, Glasses, Lock, Sparkles, Star } from "lucide-react";
import { buildSafeHintText, computeOptionDigest } from "@/lib/answer-digest";
import { getServerSession } from "@/lib/auth";
import {
  getCachedModuleBySlug,
  getCachedUserModuleBestScores,
} from "@/lib/cached-data";
import { getModuleStars } from "@/lib/game-utils";
import { CATEGORIES } from "@/lib/gamification-config";
import { getModuleCoverImage } from "@/lib/visual-assets";
import {
  PracticeRunner,
  type SanitizedPracticeQuestion,
} from "@/components/modules/PracticeRunner";

export const metadata: Metadata = {
  title: "Modül Detayı",
};

async function ModuleDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [session, { slug }] = await Promise.all([getServerSession(), params]);
  const digestSalt = randomBytes(6).toString("hex");

  const [simModule, bestScoresMap] = await Promise.all([
    getCachedModuleBySlug(slug),
    session?.user?.id
      ? getCachedUserModuleBestScores(session.user.id)
      : Promise.resolve({} as Record<string, number>),
  ]);

  if (!simModule) {
    notFound();
  }

  const bestScore: number | null = bestScoresMap[simModule.id] ?? null;
  const earnedStars = getModuleStars(bestScore);
  const categoryMeta = CATEGORIES.find((c) => c.key === simModule.category);
  const rawQuestions = simModule.questions;

  // Düz correctIndex gönderilmez; anlık 0ms geri bildirim için tuzlu özet üretilir,
  // resmi XP, Altın, Yıldız ve Rozet puanlaması sunucuda sıfırdan doğrulanır.
  const sanitizedQuestions: SanitizedPracticeQuestion[] = rawQuestions.map(
    (q) => ({
      id: q.id,
      prompt: q.prompt,
      options: q.options,
      checkToken: computeOptionDigest(
        digestSalt,
        `${simModule.id}:${q.id}`,
        q.correctIndex
      ),
      hintText: buildSafeHintText(
        q.explanation,
        q.options[q.correctIndex] ?? ""
      ),
      explanation: q.explanation,
    })
  );

  return (
    <div className="space-y-8">
      <Link
        href="/modules"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Tüm Modüllere Dön
      </Link>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="relative h-48 w-full overflow-hidden bg-slate-950 sm:h-56">
          <Image
            src={getModuleCoverImage(simModule.slug, simModule.category)}
            alt={`${simModule.title} 3B VR Sahne Kapağı`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-slate-950/20" />
          <div className="absolute inset-x-6 bottom-5 sm:inset-x-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-indigo-500/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                {categoryMeta?.label}
              </span>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur">
                {simModule.levelBand === "K12" ? "K12" : "Yükseköğretim"}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/25 px-3 py-1 font-mono text-xs font-bold text-emerald-200 ring-1 ring-emerald-400/40 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />+
                {simModule.baseXp} Temel XP
              </span>
              {session?.user ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-bold text-amber-200 ring-1 ring-amber-400/35 backdrop-blur">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`h-3.5 w-3.5 ${
                        s <= earnedStars
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-500"
                      }`}
                    />
                  ))}
                  {bestScore !== null ? (
                    <span className="ml-1 font-mono">%{bestScore}</span>
                  ) : null}
                </span>
              ) : null}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white drop-shadow-xs sm:text-3xl">
              {simModule.title}
            </h1>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            {simModule.description}
          </p>

          <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 text-xs sm:grid-cols-2 dark:border-slate-800">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Clock className="h-4 w-4 text-indigo-500" aria-hidden="true" />
              <span>Tahmini Süre: ~{simModule.estimatedMinutes} dakika</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <Glasses className="h-4 w-4 text-indigo-500" aria-hidden="true" />
              <span>
                Unity VR Sahne Anahtarı:{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                  {simModule.unitySceneKey}
                </code>
              </span>
            </div>
          </div>
        </div>
      </div>

      {session?.user ? (
        <PracticeRunner
          moduleId={simModule.id}
          slug={simModule.slug}
          category={simModule.category}
          questions={sanitizedQuestions}
          digestSalt={digestSalt}
          baseXp={simModule.baseXp}
          difficulty={simModule.difficulty}
          bestScore={bestScore}
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
          <Lock
            className="mx-auto h-8 w-8 text-indigo-600 dark:text-indigo-400"
            aria-hidden="true"
          />
          <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
            3D WebGL Laboratuvar, XP ve 3 Yıldız İçin Giriş Yap
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            İnteraktif 3D WebGL laboratuvarını ve canlı oyun modunu tamamlayıp
            puanlarının hesabına yazılması için öğrenci hesabınla oturum açmalısın.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              href={`/login?callbackUrl=/modules/${simModule.slug}`}
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Giriş Yap
            </Link>
            <Link
              href="/register"
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Kayıt Ol
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ModuleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
        }
      >
        <ModuleDetailContent params={params} />
      </Suspense>
    </section>
  );
}
