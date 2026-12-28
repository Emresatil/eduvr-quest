import { Suspense } from "react";
import type { Metadata } from "next";
import { Glasses } from "lucide-react";
import { getServerSession } from "@/lib/auth";
import {
  getCachedCatalogModules,
  getCachedUserModuleBestScores,
} from "@/lib/cached-data";
import { getModuleStars } from "@/lib/game-utils";
import {
  ModuleCatalogClient,
  type CatalogModuleItem,
} from "@/components/modules/ModuleCatalogClient";

export const metadata: Metadata = {
  title: "Eğitim Modülleri",
};

async function ModulesCatalogContent() {
  const [session, cachedModules] = await Promise.all([
    getServerSession(),
    getCachedCatalogModules(),
  ]);

  const bestScoreByModule = session?.user?.id
    ? await getCachedUserModuleBestScores(session.user.id)
    : {};

  const modules: CatalogModuleItem[] = cachedModules.map((mod) => {
    const bestScore = bestScoreByModule[mod.id] ?? null;
    const earnedStars = getModuleStars(bestScore);
    return {
      ...mod,
      completedByMe: earnedStars > 0,
      bestScore,
      earnedStars,
    };
  });

  const totalEarnedStars = modules.reduce((sum, m) => sum + m.earnedStars, 0);

  return (
    <ModuleCatalogClient
      modules={modules}
      totalEarnedStars={totalEarnedStars}
      isAuthenticated={Boolean(session?.user)}
    />
  );
}

export default function ModulesPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            <Glasses className="h-3.5 w-3.5" aria-hidden="true" />
            <span>K12 &amp; Yükseköğretim Kataloğu</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            VR ve 3D İnteraktif Simülasyon Modülleri
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            İster Unity VR gözlüğünle ister tarayıcıdaki Three.js 3D WebGL
            Laboratuvar + Canlı Oyun Moduyla tamamla; her modülden 3 yıldız, XP ve Quest Altını topla.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="grid gap-6 md:grid-cols-2">
            <div className="h-56 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
            <div className="h-56 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
          </div>
        }
      >
        <ModulesCatalogContent />
      </Suspense>
    </section>
  );
}
