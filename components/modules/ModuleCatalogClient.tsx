"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Compass,
  Cpu,
  FlaskConical,
  Gamepad2,
  Languages,
  Search,
  Sparkles,
  Star,
  Zap,
} from "lucide-react";
import { CATEGORIES } from "@/lib/gamification-config";
import type { StarCount } from "@/lib/game-utils";
import { getModuleCoverImage, VISUAL_ASSETS } from "@/lib/visual-assets";
import { MagneticButton } from "@/components/ui/motion/MagneticButton";
import { MotionReveal } from "@/components/ui/motion/MotionReveal";
import { SpotlightCard } from "@/components/ui/motion/SpotlightCard";

export interface CatalogModuleItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: "SCIENCE" | "MATH" | "LANGUAGE" | "ENGINEERING";
  levelBand: "K12" | "HIGHER_ED";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  baseXp: number;
  estimatedMinutes: number;
  unitySceneKey: string;
  questionCount: number;
  completedByMe: boolean;
  bestScore: number | null;
  earnedStars: StarCount;
}

const DIFFICULTY_META = {
  EASY: {
    label: "Kolay",
    badgeClass:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  MEDIUM: {
    label: "Orta",
    badgeClass:
      "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  },
  HARD: {
    label: "Zor",
    badgeClass:
      "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
  },
} as const;

const CATEGORY_ICON_MAP = {
  SCIENCE: FlaskConical,
  MATH: Compass,
  LANGUAGE: Languages,
  ENGINEERING: Cpu,
} as const;

export function ModuleCatalogClient({
  modules,
  totalEarnedStars = 0,
  isAuthenticated = false,
}: {
  modules: CatalogModuleItem[];
  totalEarnedStars?: number;
  isAuthenticated?: boolean;
}) {
  const [selectedBand, setSelectedBand] = useState<"ALL" | "K12" | "HIGHER_ED">(
    "ALL"
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const maxPossibleStars = modules.length * 3;
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("tr-TR");
  const filteredModules = modules.filter((mod) => {
    const bandMatch =
      selectedBand === "ALL" || mod.levelBand === selectedBand;
    const categoryMatch =
      selectedCategory === "ALL" || mod.category === selectedCategory;
    const queryMatch =
      normalizedQuery.length === 0 ||
      mod.title.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
      mod.description.toLocaleLowerCase("tr-TR").includes(normalizedQuery) ||
      mod.unitySceneKey.toLocaleLowerCase("tr-TR").includes(normalizedQuery);
    return bandMatch && categoryMatch && queryMatch;
  });

  return (
    <div className="space-y-6">
      {/* 60 Saniye Yıldırım Arenası & Yıldız Ustalık Şeridi */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="relative overflow-hidden rounded-3xl border border-amber-300/60 bg-slate-950 p-5 text-white shadow-md lg:col-span-2">
          <Image
            src={VISUAL_ASSETS.ARENA_BANNER}
            alt="60 Saniye Yıldırım Arenası 3B Stadyum"
            fill
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="pointer-events-none object-cover opacity-45"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/92 via-indigo-950/75 to-slate-950/55" />
          <div className="relative flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/35">
                <Zap className="h-3 w-3 fill-current" />
                ARCADE HIZ MODU
              </span>
              <h2 className="mt-2 text-lg font-extrabold tracking-tight sm:text-xl">
                60 Saniye Yıldırım Arenası
              </h2>
              <p className="mt-1 max-w-lg text-xs leading-relaxed text-slate-300">
                Tüm 27 modülden gelen rastgele hızlı soruları kombo çarpanıyla çöz;
                her 3&apos;lü seride +3 saniye kazan, S-Rütbesine çık ve anında XP + Altın kap!
              </p>
            </div>
            <MagneticButton strength={0.18}>
              <Link
                href="/arena"
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 text-xs font-extrabold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:brightness-110"
              >
                <Zap className="h-4 w-4 fill-current" />
                Arenaya Gir
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </MagneticButton>
          </div>
        </div>

        {/* Toplam Yıldız Koleksiyonu */}
        <div className="flex flex-col justify-between rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50 via-white to-orange-50/70 p-5 shadow-xs dark:border-amber-500/30 dark:from-amber-950/35 dark:via-slate-900 dark:to-orange-950/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Yıldız Koleksiyonun
            </span>
            <Star className="h-5 w-5 fill-amber-400 text-amber-500" />
          </div>
          <div className="mt-2">
            <p className="font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
              {totalEarnedStars}{" "}
              <span className="text-sm font-semibold text-slate-400">
                / {maxPossibleStars} ⭐
              </span>
            </p>
            <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
              {isAuthenticated
                ? "Her modülde %95+ başarıyla 3 altın yıldızı tamamla!"
                : "Yıldızlarını ve en iyi skorlarını biriktirmek için giriş yap."}
            </p>
          </div>
        </div>
      </div>

      {/* Arama ve Filtre Çubuğu */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Modül adı, konu veya Unity App Name ara (ör. CelestialSandbox, Kesir, Devre)..."
              aria-label="Modül ara"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:bg-slate-950"
            />
          </div>
          <span className="shrink-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
            {filteredModules.length} / {modules.length} modül gösteriliyor
          </span>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "ALL", label: "Tüm Kademeler" },
                { key: "K12", label: "K12" },
                { key: "HIGHER_ED", label: "Yükseköğretim" },
              ] as const
            ).map((band) => (
              <button
                key={band.key}
                type="button"
                onClick={() => setSelectedBand(band.key)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  selectedBand === band.key
                    ? "bg-indigo-600 text-white shadow-xs dark:bg-indigo-500"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                {band.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                selectedCategory === "ALL"
                  ? "border border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                  : "border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              Tüm Alanlar
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat.key
                    ? "border border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {cat.shortLabel}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Modül Kartları */}
      {filteredModules.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
          Seçilen filtreye uygun modül bulunamadı.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredModules.map((mod, idx) => {
            const Icon = CATEGORY_ICON_MAP[mod.category];
            const categoryMeta = CATEGORIES.find((c) => c.key === mod.category);
            const difficultyMeta = DIFFICULTY_META[mod.difficulty];
            const coverSrc = getModuleCoverImage(mod.slug, mod.category);

            return (
              <MotionReveal key={mod.id} delay={Math.min(idx, 6) * 0.05}>
                <SpotlightCard
                  tilt
                  className="group h-full overflow-hidden bg-white shadow-xs dark:bg-slate-900"
                >
                  <article className="flex h-full flex-col justify-between">
                    <div>
                      {/* 3B Kategori Kapak Görseli */}
                      <div className="relative h-36 w-full overflow-hidden bg-slate-950">
                        <Image
                          src={coverSrc}
                          alt={`${mod.title} — ${categoryMeta?.label ?? "VR"} 3B Görseli`}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/15" />
                        <div
                          aria-hidden="true"
                          className="animate-sheen-hover pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                        />

                        <div className="absolute inset-x-4 top-3 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="rounded-lg bg-slate-950/85 px-2 py-0.5 text-[11px] font-semibold text-white ring-1 ring-white/15">
                              {mod.levelBand === "K12"
                                ? "K12"
                                : "Yükseköğretim"}
                            </span>
                            <span
                              className={`rounded-lg px-2 py-0.5 text-[11px] font-semibold ${difficultyMeta.badgeClass}`}
                            >
                              {difficultyMeta.label}
                            </span>
                          </div>

                          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600/95 px-2.5 py-1 font-mono text-xs font-bold text-white shadow-sm">
                            <Sparkles
                              className="h-3 w-3 text-amber-300"
                              aria-hidden="true"
                            />
                            +{mod.baseXp} XP
                          </span>
                        </div>

                        <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${
                                categoryMeta?.accentClass ??
                                "from-indigo-500 to-violet-500"
                              } text-white shadow-xs`}
                            >
                              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                            <span className="text-xs font-semibold text-slate-200">
                              {categoryMeta?.label}
                            </span>
                          </div>

                          {/* 3 Yıldız Göstergesi */}
                          <div
                            className="inline-flex items-center gap-1 rounded-full bg-slate-950/85 px-2.5 py-1 ring-1 ring-white/15"
                            title={
                              mod.bestScore !== null
                                ? `En İyi Skor: %${mod.bestScore}`
                                : "Henüz tamamlanmadı"
                            }
                          >
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`h-3.5 w-3.5 ${
                                  s <= mod.earnedStars
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-500"
                                }`}
                              />
                            ))}
                            {mod.bestScore !== null ? (
                              <span className="ml-1 font-mono text-[10px] font-bold text-amber-200">
                                %{mod.bestScore}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <div className="px-6 pt-4">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                          {mod.title}
                        </h2>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                          {mod.description}
                        </p>
                      </div>
                    </div>

                    <div className="mx-6 mt-5 flex items-center justify-between gap-2 border-t border-slate-100 py-4 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />~
                          {mod.estimatedMinutes} dk
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-cyan-700 dark:text-cyan-300">
                          <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                          3D Lab + {mod.questionCount} Tur
                        </span>
                      </div>

                      <MagneticButton strength={0.18}>
                        <Link
                          href={`/modules/${mod.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
                        >
                          Oyna &amp; Deney Yap
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </MagneticButton>
                    </div>
                  </article>
                </SpotlightCard>
              </MotionReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
