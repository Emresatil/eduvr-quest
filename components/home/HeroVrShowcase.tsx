"use client";

import type { MouseEvent } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { Award, Coins, Flame, Glasses, Radio, Sparkles } from "lucide-react";
import { VISUAL_ASSETS } from "@/lib/visual-assets";

export function HeroVrShowcase() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 180, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 180, damping: 22 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-8, 8]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const imgX = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const imgY = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative mx-auto w-full max-w-md [perspective:1000px]"
    >
      {/* Arka plan VR yörünge halkaları */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 -z-10 flex items-center justify-center"
      >
        <div className="animate-orbit-slow h-72 w-72 rounded-full border border-dashed border-indigo-400/30 dark:border-indigo-400/20" />
        <div className="absolute h-60 w-60 rounded-full bg-gradient-to-tr from-indigo-500/25 via-violet-500/20 to-cyan-400/20 blur-2xl" />
      </div>

      {/* Yüzen Üst Rozet */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-4 right-4 z-20 hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-white/95 px-3 py-1.5 text-xs font-semibold text-emerald-700 shadow-lg backdrop-blur sm:inline-flex dark:border-emerald-500/40 dark:bg-slate-900/95 dark:text-emerald-300"
      >
        <Radio className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
        Unity VR API Aktif
      </motion.div>

      {/* 3D Tilt Kart */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 shadow-2xl shadow-indigo-500/15 backdrop-blur-md dark:border-slate-700/80 dark:bg-slate-900/95"
      >
        {/* 3B VR Evreni Parallax Sahne Vitrini */}
        <div className="group relative h-44 w-full overflow-hidden bg-slate-950">
          <motion.div
            style={{ x: imgX, y: imgY, scale: 1.08 }}
            className="relative h-full w-full"
          >
            <Image
              src={VISUAL_ASSETS.HERO_VR_WORLD}
              alt="EduVR Quest 3B Sanal Gerçeklik Eğitim Evreni"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 448px"
              className="object-cover"
            />
          </motion.div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
          <div
            aria-hidden="true"
            className="animate-sheen-hover pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />

          <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
                Canlı Öğrenci HUD
              </p>
              <p className="text-base font-extrabold text-white">
                Seviye 3 · Laboratuvar Uzmanı
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-lg bg-amber-400/20 px-2 py-1 font-mono text-[11px] font-bold text-amber-200 ring-1 ring-amber-400/40 backdrop-blur">
                <Coins className="h-3 w-3 text-amber-300" aria-hidden="true" />
                260
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg bg-orange-500/25 px-2 py-1 text-[11px] font-bold text-orange-200 ring-1 ring-orange-400/40 backdrop-blur">
                <Flame className="h-3 w-3 text-orange-300" aria-hidden="true" />5
                Gün
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-600 dark:text-slate-300">
                780 / 1100 XP
              </span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                Sonraki seviye: 320 XP
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "71%" }}
                transition={{
                  duration: 1.1,
                  delay: 0.25,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-500 to-fuchsia-500"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/70 p-3 dark:border-indigo-500/40 dark:bg-indigo-950/40">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-900 dark:text-indigo-200">
                <Glasses className="h-4 w-4" aria-hidden="true" />
                VR Eşleştirme Kodu
              </span>
              <code className="rounded-lg bg-white px-3 py-1 font-mono text-sm font-extrabold tracking-widest text-indigo-700 shadow-xs dark:bg-slate-950 dark:text-indigo-300">
                EDU-4921
              </code>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/70">
              <p className="text-slate-500 dark:text-slate-400">Son Oturum</p>
              <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                Göksel Kum Havuzu
              </p>
              <p className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                %100 · +175 XP
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/70">
              <p className="text-slate-500 dark:text-slate-400">Açılan Rozet</p>
              <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                Tam İsabet
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                <Award className="h-3 w-3" aria-hidden="true" />
                Sunucu Onaylı
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
