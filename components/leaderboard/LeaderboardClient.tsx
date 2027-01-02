"use client";

import { useState } from "react";
import { Calendar, Crown, Flame, Globe, Medal, Trophy, Users } from "lucide-react";
import type { LeaderboardEntry } from "@/lib/leaderboard";
import { getTitleMeta } from "@/lib/shop-config";
import { LevelAvatar } from "@/components/gamification/LevelAvatar";
import { MotionReveal } from "@/components/ui/motion/MotionReveal";
import { SpotlightCard } from "@/components/ui/motion/SpotlightCard";

export function LeaderboardClient({
  weeklyEntries,
  allTimeEntries,
  classroomName,
  classroomWeeklyEntries,
  classroomAllTimeEntries,
  initialScope = "all",
  currentUserId,
}: {
  weeklyEntries: LeaderboardEntry[];
  allTimeEntries: LeaderboardEntry[];
  classroomName?: string | null;
  classroomWeeklyEntries?: LeaderboardEntry[] | null;
  classroomAllTimeEntries?: LeaderboardEntry[] | null;
  initialScope?: "all" | "classroom";
  currentUserId: string | null;
}) {
  const [range, setRange] = useState<"weekly" | "all">("weekly");
  const [band, setBand] = useState<"ALL" | "K12" | "HIGHER_ED">("ALL");
  const [scope, setScope] = useState<"all" | "classroom">(
    classroomName && initialScope === "classroom" ? "classroom" : "all"
  );

  const hasClassroom = Boolean(
    classroomName && classroomWeeklyEntries && classroomAllTimeEntries
  );

  const baseEntries =
    scope === "classroom" && hasClassroom
      ? range === "weekly"
        ? classroomWeeklyEntries!
        : classroomAllTimeEntries!
      : range === "weekly"
        ? weeklyEntries
        : allTimeEntries;

  const filtered = baseEntries
    .filter((item) => band === "ALL" || item.educationLevel === band)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  const podium = filtered.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Kapsam Seçici: Genel vs Sınıfım / Takımım */}
      {hasClassroom ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-indigo-50/70 px-4 py-3 dark:border-indigo-500/20 dark:bg-indigo-950/30">
          <div className="inline-flex rounded-xl bg-white p-1 shadow-xs dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setScope("all")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                scope === "all"
                  ? "bg-indigo-600 text-white shadow-xs dark:bg-indigo-500"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              Genel Sıralama
            </button>
            <button
              type="button"
              onClick={() => setScope("classroom")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                scope === "classroom"
                  ? "bg-indigo-600 text-white shadow-xs dark:bg-indigo-500"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Sınıfım / Takımım
            </button>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-indigo-700 shadow-xs dark:bg-slate-900 dark:text-indigo-300">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {classroomName}
          </span>
        </div>
      ) : null}

      {/* Zaman Aralığı & Kademe Filtreleri */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setRange("weekly")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              range === "weekly"
                ? "bg-white text-indigo-700 shadow-xs dark:bg-slate-950 dark:text-indigo-300"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            Haftalık (Son 7 Gün)
          </button>
          <button
            type="button"
            onClick={() => setRange("all")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              range === "all"
                ? "bg-white text-indigo-700 shadow-xs dark:bg-slate-950 dark:text-indigo-300"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
            }`}
          >
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            Tüm Zamanlar
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "ALL", label: "Tüm Öğrenciler" },
              { key: "K12", label: "K12" },
              { key: "HIGHER_ED", label: "Yükseköğretim" },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setBand(item.key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                band === item.key
                  ? "bg-indigo-600 text-white dark:bg-indigo-500"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* İlk 3 Podyumu */}
      {podium.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-3">
          {podium.map((entry, idx) => {
            const isMe = currentUserId === entry.userId;
            const rankBadgeStyle =
              entry.rank === 1
                ? "bg-amber-500 text-white"
                : entry.rank === 2
                  ? "bg-slate-400 text-white"
                  : "bg-orange-500 text-white";

            return (
              <MotionReveal key={entry.userId} delay={idx * 0.08}>
                <SpotlightCard
                  tilt
                  activeGlow={entry.rank === 1}
                  spotlightColor={
                    entry.rank === 1
                      ? "rgba(245, 158, 11, 0.16)"
                      : "rgba(99, 102, 241, 0.11)"
                  }
                  borderSpotlightColor={
                    entry.rank === 1
                      ? "rgba(245, 158, 11, 0.55)"
                      : "rgba(99, 102, 241, 0.45)"
                  }
                  className={`h-full p-5 shadow-xs ${
                    entry.rank === 1
                      ? "bg-gradient-to-br from-amber-50 to-white dark:from-amber-950/30 dark:to-slate-900"
                      : "bg-white dark:bg-slate-900"
                  } ${isMe ? "ring-2 ring-indigo-500" : ""}`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold ${rankBadgeStyle}`}
                    >
                      #{entry.rank}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                      {entry.currentStreak} gün
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <LevelAvatar
                      name={entry.name}
                      level={entry.level}
                      customFrame={entry.equippedFrame}
                      size="md"
                    />
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-bold text-slate-900 dark:text-white">
                        {entry.name}
                        {isMe ? (
                          <span className="ml-2 rounded bg-indigo-100 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                            Sen
                          </span>
                        ) : null}
                      </h2>
                      {(() => {
                        const titleMeta = getTitleMeta(entry.equippedTitle);
                        return titleMeta ? (
                          <span
                            className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${titleMeta.pillClass}`}
                          >
                            <Crown className="h-2.5 w-2.5" aria-hidden="true" />
                            {titleMeta.label}
                          </span>
                        ) : null;
                      })()}
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Seviye {entry.level} · {entry.levelTitle}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {range === "weekly" ? "Haftalık XP" : "Toplam XP"}
                      </p>
                      <p className="font-mono text-xl font-extrabold text-indigo-600 dark:text-indigo-400">
                        {entry.xp} XP
                      </p>
                    </div>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {entry.sessionCount} oturum
                    </span>
                  </div>
                </SpotlightCard>
              </MotionReveal>
            );
          })}
        </div>
      ) : null}

      {/* Sıralama Tablosu */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Bu filtrede henüz öğrenci kaydı bulunmuyor.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Sıra</th>
                  <th className="px-4 py-3 font-semibold">Öğrenci</th>
                  <th className="px-4 py-3 font-semibold">Kademe</th>
                  <th className="px-4 py-3 font-semibold">Seviye</th>
                  <th className="px-4 py-3 font-semibold">Seri</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    {range === "weekly" ? "Haftalık XP" : "Toplam XP"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((entry) => {
                  const isMe = currentUserId === entry.userId;
                  return (
                    <tr
                      key={entry.userId}
                      className={`transition-colors ${
                        isMe
                          ? "bg-indigo-50/85 shadow-[inset_3px_0_0_0_#4f46e5] dark:bg-indigo-950/45 dark:shadow-[inset_3px_0_0_0_#818cf8]"
                          : "hover:bg-slate-50/90 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <td className="px-4 py-3.5 font-mono font-bold text-slate-700 dark:text-slate-200">
                        <span className="inline-flex items-center gap-1.5">
                          {entry.rank <= 3 ? (
                            <Medal
                              className={`h-4 w-4 ${
                                entry.rank === 1
                                  ? "text-amber-500"
                                  : entry.rank === 2
                                    ? "text-slate-400"
                                    : "text-orange-500"
                              }`}
                              aria-hidden="true"
                            />
                          ) : null}
                          #{entry.rank}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900 dark:text-white">
                        <div className="flex items-center gap-2.5">
                          <LevelAvatar
                            name={entry.name}
                            level={entry.level}
                            customFrame={entry.equippedFrame}
                            size="sm"
                            showLevelBadge={false}
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span>{entry.name}</span>
                              {isMe ? (
                                <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                                  Sen
                                </span>
                              ) : null}
                            </div>
                            {(() => {
                              const titleMeta = getTitleMeta(entry.equippedTitle);
                              return titleMeta ? (
                                <span
                                  className={`mt-0.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${titleMeta.pillClass}`}
                                >
                                  <Crown
                                    className="h-2.5 w-2.5"
                                    aria-hidden="true"
                                  />
                                  {titleMeta.label}
                                </span>
                              ) : null;
                            })()}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        {entry.educationLevel === "K12"
                          ? "K12"
                          : "Yükseköğretim"}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                        Sv. {entry.level} · {entry.levelTitle}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-amber-700 dark:text-amber-300">
                        {entry.currentStreak} gün
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {entry.xp} XP
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
