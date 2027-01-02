"use client";

import dynamic from "next/dynamic";
import { motion } from "motion/react";
import { Box, Cpu, Sparkles } from "lucide-react";
import type { MiniLabConfig } from "@/lib/module-challenges";

function Lab3DLoadingFallback() {
  return (
    <div className="flex h-72 w-full flex-col items-center justify-center rounded-2xl border border-indigo-500/25 bg-[#050914] text-xs font-semibold text-cyan-200 sm:h-80">
      <Box className="h-8 w-8 animate-bounce text-amber-300" />
      <p className="mt-2">3D WebGL Laboratuvar Sahnesi Yükleniyor...</p>
    </div>
  );
}

// next/dynamic (ssr: false) ile Three.js yalnızca modül sayfasında tarayıcıda yüklenir
const OrbitLab3D = dynamic(
  () => import("@/components/modules/labs/OrbitLab").then((m) => m.OrbitLab),
  { ssr: false, loading: Lab3DLoadingFallback }
);
const AngleLab3D = dynamic(
  () => import("@/components/modules/labs/AngleLab").then((m) => m.AngleLab),
  { ssr: false, loading: Lab3DLoadingFallback }
);
const CircuitLab3D = dynamic(
  () => import("@/components/modules/labs/CircuitLab").then((m) => m.CircuitLab),
  { ssr: false, loading: Lab3DLoadingFallback }
);
const BalanceLab3D = dynamic(
  () => import("@/components/modules/labs/BalanceLab").then((m) => m.BalanceLab),
  { ssr: false, loading: Lab3DLoadingFallback }
);
const ThermalLab3D = dynamic(
  () => import("@/components/modules/labs/ThermalLab").then((m) => m.ThermalLab),
  { ssr: false, loading: Lab3DLoadingFallback }
);
const ClassifyLab3D = dynamic(
  () => import("@/components/modules/labs/ClassifyLab").then((m) => m.ClassifyLab),
  { ssr: false, loading: Lab3DLoadingFallback }
);

interface MiniLabProps {
  config: MiniLabConfig;
  soundEnabled: boolean;
  onComplete: () => void;
  isCompleted: boolean;
}

export function InteractiveMiniLab({
  config,
  soundEnabled,
  onComplete,
  isCompleted,
}: MiniLabProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-2.5 py-1 text-[11px] font-bold text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300">
            {config.kind === "CIRCUIT" ? (
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Box className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {config.badge}
          </span>
          <h3 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
            {config.title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300">
            {config.instruction}
          </p>
        </div>
      </div>

      {config.kind === "ORBIT" ? (
        <OrbitLab3D
          config={config}
          soundEnabled={soundEnabled}
          onComplete={onComplete}
          isCompleted={isCompleted}
        />
      ) : config.kind === "ANGLE" ? (
        <AngleLab3D
          config={config}
          soundEnabled={soundEnabled}
          onComplete={onComplete}
          isCompleted={isCompleted}
        />
      ) : config.kind === "CIRCUIT" ? (
        <CircuitLab3D
          config={config}
          soundEnabled={soundEnabled}
          onComplete={onComplete}
          isCompleted={isCompleted}
        />
      ) : config.kind === "BALANCE" ? (
        <BalanceLab3D
          config={config}
          soundEnabled={soundEnabled}
          onComplete={onComplete}
          isCompleted={isCompleted}
        />
      ) : config.kind === "THERMAL_SLIDER" ? (
        <ThermalLab3D
          config={config}
          soundEnabled={soundEnabled}
          onComplete={onComplete}
          isCompleted={isCompleted}
        />
      ) : (
        <ClassifyLab3D
          config={config}
          soundEnabled={soundEnabled}
          onComplete={onComplete}
          isCompleted={isCompleted}
        />
      )}

      {isCompleted ? (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-2.5 rounded-2xl border border-emerald-300 bg-emerald-50/90 p-3.5 text-xs font-medium text-emerald-900 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200"
        >
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <strong className="font-bold">
              3D WebGL Laboratuvar Başarıyla Tamamlandı!
            </strong>{" "}
            {config.successNote}
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
