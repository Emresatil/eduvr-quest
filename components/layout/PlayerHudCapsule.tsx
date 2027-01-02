"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Coins, Flame, ShieldCheck, Sparkles } from "lucide-react";

export interface PlayerHudData {
  level: number;
  levelTitle: string;
  totalXp: number;
  progressPercent: number;
  xpRemaining: number;
  currentStreak: number;
  coins: number;
  streakFreezes: number;
}

export function PlayerHudCapsule({
  hud,
  variant = "desktop",
  onNavigate,
}: {
  hud: PlayerHudData;
  variant?: "desktop" | "mobile";
  onNavigate?: () => void;
}) {
  const shouldReduceMotion = useReducedMotion();

  if (variant === "mobile") {
    return (
      <div className="mb-3 rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/90 via-white to-amber-50/70 p-3 shadow-xs dark:border-indigo-500/25 dark:from-indigo-950/50 dark:via-slate-900 dark:to-amber-950/30">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/profile"
            onClick={onNavigate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-2.5 py-1 font-mono text-xs font-extrabold text-white shadow-xs"
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Sv. {hud.level}
          </Link>

          <div className="flex items-center gap-3 text-xs font-bold">
            <Link
              href="/profile"
              onClick={onNavigate}
              className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-300"
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{hud.currentStreak} Gün</span>
              {hud.streakFreezes > 0 ? (
                <ShieldCheck
                  className="ml-0.5 h-3.5 w-3.5 text-cyan-500"
                  aria-label={`${hud.streakFreezes} Seri Koruma Kalkanı`}
                />
              ) : null}
            </Link>

            <Link
              href="/shop"
              onClick={onNavigate}
              className="inline-flex items-center gap-1 font-mono text-amber-700 dark:text-amber-300"
            >
              <Coins className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              <span>{hud.coins} Altın</span>
            </Link>
          </div>
        </div>

        {/* Mini XP bar */}
        <div className="mt-2.5 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300">
            <span className="font-semibold">{hud.levelTitle}</span>
            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-300">
              {hud.totalXp} XP
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 transition-all duration-500"
              style={{ width: `${Math.max(4, hud.progressPercent)}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-label={`Oyuncu durumu: Seviye ${hud.level}, ${hud.currentStreak} günlük seri, ${hud.coins} Quest Altını`}
      className="inline-flex items-center divide-x divide-slate-200/90 rounded-xl border border-slate-200/90 bg-gradient-to-r from-indigo-50/80 via-white to-amber-50/70 p-0.5 shadow-xs dark:divide-slate-700/80 dark:border-slate-700/80 dark:from-indigo-950/60 dark:via-slate-900 dark:to-amber-950/35"
    >
      {/* Seviye + Mini XP İlerleme Göstergesi */}
      <Link
        href="/profile"
        title={`Seviye ${hud.level} · ${hud.levelTitle} (${hud.totalXp} XP${hud.xpRemaining > 0 ? ` · Sonraki seviyeye ${hud.xpRemaining} XP` : " · Maksimum Seviye"})`}
        className="group flex items-center gap-1.5 rounded-l-[10px] px-2.5 py-1 text-xs font-extrabold text-indigo-700 transition hover:bg-indigo-100/70 dark:text-indigo-300 dark:hover:bg-indigo-500/20"
      >
        <span className="inline-flex h-4 w-4 items-center justify-center rounded-md bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-xs">
          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
        </span>
        <span className="font-mono whitespace-nowrap">Sv. {hud.level}</span>
      </Link>

      {/* Günlük Seri (+ Kalkan göstergesi) */}
      <Link
        href="/profile"
        title={
          hud.streakFreezes > 0
            ? `${hud.currentStreak} günlük seri · ${hud.streakFreezes} Seri Koruma Kalkanı aktif`
            : `${hud.currentStreak} günlük çalışma serisi`
        }
        className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-orange-600 transition hover:bg-orange-100/60 dark:text-orange-300 dark:hover:bg-orange-500/15"
      >
        <Flame
          className={`h-3.5 w-3.5 shrink-0 ${
            hud.currentStreak > 0
              ? "fill-orange-500 text-orange-500"
              : "text-slate-400"
          }`}
          aria-hidden="true"
        />
        <span className="font-mono whitespace-nowrap">
          {hud.currentStreak}
          <span className="hidden xl:inline"> Gün</span>
        </span>
        {hud.streakFreezes > 0 ? (
          <ShieldCheck
            className="h-3.5 w-3.5 shrink-0 text-cyan-500"
            aria-hidden="true"
          />
        ) : null}
      </Link>

      {/* Quest Altını Bakiyesi -> Sanal Mağaza */}
      <Link
        href="/shop"
        title="Quest Altını Bakiyesi — Sanal Mağazada Harca"
        className="flex items-center gap-1 rounded-r-[10px] px-2.5 py-1 font-mono text-xs font-extrabold text-amber-700 transition hover:bg-amber-100/70 dark:text-amber-300 dark:hover:bg-amber-500/20"
      >
        <Coins
          className="h-3.5 w-3.5 shrink-0 text-amber-500"
          aria-hidden="true"
        />
        <span className="whitespace-nowrap">
          {hud.coins}
          <span className="hidden xl:inline"> Altın</span>
        </span>
      </Link>
    </motion.div>
  );
}
