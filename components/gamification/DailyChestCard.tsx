"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import confetti from "canvas-confetti";
import { motion } from "motion/react";
import { Check, Coins, Gift, ShieldCheck, Sparkles } from "lucide-react";
import { claimDailyChestAction } from "@/app/actions/daily-chest";
import { useToast } from "@/components/gamification/ToastProvider";
import { SpotlightCard } from "@/components/ui/motion/SpotlightCard";
import { playLevelUpSound, playVictorySound } from "@/lib/sound-effects";
import { DAILY_CHEST_REWARDS, VISUAL_ASSETS } from "@/lib/visual-assets";

interface DailyChestCardProps {
  initialClaimedToday: boolean;
  initialCurrentDay: number;
  initialNextDay: number;
}

function fireChestConfetti(isDaySeven: boolean) {
  try {
    confetti({
      particleCount: isDaySeven ? 110 : 70,
      spread: isDaySeven ? 90 : 70,
      origin: { y: 0.65 },
      colors: ["#fbbf24", "#38bdf8", "#818cf8", "#34d399", "#f472b6"],
    });
  } catch {
    // Kısıtlı ortamlarda sessiz geçilir
  }
}

export function DailyChestCard({
  initialClaimedToday,
  initialCurrentDay,
  initialNextDay,
}: DailyChestCardProps) {
  const { pushToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [claimedToday, setClaimedToday] = useState(initialClaimedToday);
  const [currentDay, setCurrentDay] = useState(initialCurrentDay);
  const [nextDay, setNextDay] = useState(initialNextDay);
  const [justClaimedReward, setJustClaimedReward] = useState<{
    day: number;
    coins: number;
    freeze: number;
  } | null>(null);

  const upcomingReward =
    DAILY_CHEST_REWARDS[nextDay - 1] ?? DAILY_CHEST_REWARDS[0];

  function handleClaim() {
    if (claimedToday || isPending) return;
    startTransition(async () => {
      const res = await claimDailyChestAction();
      if (res.ok && res.dayClaimed && res.coinsEarned) {
        setClaimedToday(true);
        setCurrentDay(res.dayClaimed);
        setNextDay(res.dayClaimed >= 7 ? 1 : res.dayClaimed + 1);
        setJustClaimedReward({
          day: res.dayClaimed,
          coins: res.coinsEarned,
          freeze: res.bonusFreezeEarned ?? 0,
        });

        const isDaySeven = res.dayClaimed === 7;
        fireChestConfetti(isDaySeven);
        const sfxOn =
          typeof window === "undefined"
            ? true
            : window.localStorage.getItem("eduvr-sfx") !== "off";
        if (isDaySeven) {
          playLevelUpSound(sfxOn);
        } else {
          playVictorySound(sfxOn);
        }

        pushToast({
          variant: "badge",
          title: `Gün ${res.dayClaimed} Ödül Sandığı Açıldı!`,
          description: `+${res.coinsEarned} Quest Altını${
            res.bonusFreezeEarned ? " & +1 Seri Koruma Kalkanı" : ""
          } hesabına eklendi!`,
        });
      } else {
        pushToast({
          variant: "info",
          title: "Sandık Açılamadı",
          description: res.error ?? "Bir hata oluştu.",
        });
      }
    });
  }

  return (
    <SpotlightCard
      activeGlow={!claimedToday}
      spotlightColor="rgba(245, 158, 11, 0.16)"
      borderSpotlightColor="rgba(245, 158, 11, 0.55)"
      className="overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-5 text-white shadow-md sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* Sol: 3B Parlayan Ödül Sandığı Görseli + Bilgi */}
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="relative shrink-0">
            {!claimedToday ? (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-tr from-amber-400/40 via-cyan-400/25 to-fuchsia-500/35 blur-md"
              />
            ) : null}
            <div
              className={`relative h-24 w-24 overflow-hidden rounded-2xl border-2 shadow-lg ${
                claimedToday
                  ? "border-emerald-400/50 opacity-85"
                  : "animate-chest-bounce border-amber-400/80"
              }`}
            >
              <Image
                src={VISUAL_ASSETS.DAILY_CHEST}
                alt="3B Günlük Ödül Sandığı"
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
            {!claimedToday ? (
              <span className="absolute -top-2 -right-2 inline-flex items-center gap-0.5 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950 shadow">
                <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                HAZIR
              </span>
            ) : null}
          </div>

          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/30">
              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
              7 Günlük Giriş Ödül Sandığı
            </div>
            <h2 className="mt-2 text-lg font-extrabold text-white">
              {claimedToday
                ? justClaimedReward
                  ? `Gün ${justClaimedReward.day} Sandığı Açıldı: +${justClaimedReward.coins} Altın!`
                  : "Bugünkü Ödül Sandığını Aldın!"
                : `Gün ${nextDay} Sandığı Seni Bekliyor (${upcomingReward.label})`}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-300">
              {claimedToday
                ? `Harika gidiyorsun! Yarın tekrar giriş yaparak Gün ${nextDay} ödülünü açabilirsin.`
                : "Her gün giriş yaparak sandığını aç; 7. günde +100 Quest Altını ve +1 ücretsiz Seri Koruma Kalkanı kazan!"}
            </p>
          </div>
        </div>

        {/* Sağ: Sandığı Aç Butonu */}
        <div className="shrink-0">
          {claimedToday ? (
            <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-2.5 text-xs font-bold text-emerald-200">
              <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              Bugünkü Ödül Alındı
            </div>
          ) : (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              disabled={isPending}
              onClick={handleClaim}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:from-amber-300 hover:to-orange-300 disabled:opacity-50 lg:w-auto"
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              {isPending ? "Sandık Açılıyor..." : "Günlük Sandığı Aç"}
            </motion.button>
          )}
        </div>
      </div>

      {/* 7 Günlük Ödül Takvimi */}
      <div className="mt-5 grid grid-cols-7 gap-1.5 sm:gap-2">
        {DAILY_CHEST_REWARDS.map((slot) => {
          const isCollected = slot.day <= currentDay;
          const isTodayTarget = !claimedToday && slot.day === nextDay;
          return (
            <div
              key={slot.day}
              className={`flex flex-col items-center justify-center rounded-xl border p-2 text-center transition ${
                isCollected
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                  : isTodayTarget
                    ? "border-amber-400 bg-amber-400/20 text-amber-200 shadow-sm shadow-amber-500/20"
                    : "border-white/10 bg-white/5 text-slate-400"
              }`}
            >
              <span className="text-[10px] font-bold uppercase">
                G{slot.day}
              </span>
              <span className="mt-1 inline-flex items-center gap-0.5 font-mono text-[11px] font-extrabold">
                {isCollected ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <>
                    <Coins className="h-3 w-3 text-amber-400" />
                    {slot.coins}
                  </>
                )}
              </span>
              {slot.bonusFreeze > 0 ? (
                <span className="mt-0.5 inline-flex items-center gap-0.5 text-[9px] font-bold text-cyan-300">
                  <ShieldCheck className="h-2.5 w-2.5" />
                  +Kalkan
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </SpotlightCard>
  );
}
