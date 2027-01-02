"use client";

import { useMemo, useState } from "react";
import { Activity, Sparkles } from "lucide-react";
import type { ThermalSliderLabConfig } from "@/lib/module-challenges";
import { playLabSuccessSound, playWrongSound } from "@/lib/sound-effects";
import { VISUAL_ASSETS } from "@/lib/visual-assets";
import { ThreeStageCanvas } from "@/components/modules/labs/three/ThreeStageCanvas";
import {
  createThermal3DScene,
  type Thermal3DState,
} from "@/components/modules/labs/three/thermalScannerScenes";

export function ThermalLab({
  config,
  soundEnabled,
  onComplete,
  isCompleted,
}: {
  config: ThermalSliderLabConfig;
  soundEnabled: boolean;
  onComplete: () => void;
  isCompleted: boolean;
}) {
  const [val, setVal] = useState(config.initialVal);
  const ratio =
    (val - config.minVal) / Math.max(1, config.maxVal - config.minVal);
  const isInZone = val >= config.targetMin && val <= config.targetMax;

  const stateLabel =
    ratio < 0.35
      ? config.lowLabel
      : ratio < 0.72
        ? config.midLabel
        : config.highLabel;

  const sceneState = useMemo<Thermal3DState>(
    () => ({
      visualMode: config.visualMode,
      val,
      unit: config.unit,
      stateLabel,
      ratio,
      isInZone,
    }),
    [config.unit, config.visualMode, isInZone, ratio, stateLabel, val]
  );

  function handleConfirm() {
    if (!isInZone) {
      playWrongSound(soundEnabled);
      return;
    }
    playLabSuccessSound(soundEnabled);
    onComplete();
  }

  const backdropByMode: Record<ThermalSliderLabConfig["visualMode"], string> = {
    ECOSYSTEM: VISUAL_ASSETS.LAB_SCENES.ECOSYSTEM,
    DRAG: VISUAL_ASSETS.LAB_SCENES.WIND_TUNNEL,
    ICE_ROAD: VISUAL_ASSETS.LAB_SCENES.ICE_ROAD,
    PHOTON: VISUAL_ASSETS.LAB_SCENES.LASER,
    MOLECULES: VISUAL_ASSETS.LAB_SCENES.PHYSICS,
    SPRING: VISUAL_ASSETS.LAB_SCENES.PHYSICS,
  };

  const cameraPos: [number, number, number] =
    config.visualMode === "ECOSYSTEM"
      ? [0.8, 2.55, 6.6]
      : config.visualMode === "ICE_ROAD"
        ? [2.2, 2.25, 6.6]
        : config.visualMode === "PHOTON"
          ? [0.2, 1.9, 7.6]
          : [0, 1.55, 7.2];

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-amber-400/35 bg-[#050914] shadow-lg">
        {/* Üst 3D Telemetri */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-amber-300/15 bg-slate-950/85 px-4 py-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-mono font-bold text-amber-300">
            <Activity className="h-3.5 w-3.5 text-cyan-300" />
            3D WEBGL SENSÖRÜ: {val}
            {config.unit}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 font-bold ${
              isInZone
                ? "bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50"
                : "bg-indigo-500/25 text-indigo-100 ring-1 ring-indigo-400/40"
            }`}
          >
            {stateLabel}
          </span>
        </div>

        {/* Gerçek 3D WebGL Sahnesi */}
        <ThreeStageCanvas
          sceneKey={`thermal-3d-${config.visualMode}`}
          state={sceneState}
          cameraPosition={cameraPos}
          cameraTarget={[0, 0.1, 0]}
          backdropImage={backdropByMode[config.visualMode]}
          backdropClassName="opacity-42"
          buildScene={createThermal3DScene}
        >
          <div className="pointer-events-none absolute top-3 left-3 z-20 rounded-xl border border-white/15 bg-slate-950/80 px-3 py-1.5 text-xs text-white backdrop-blur-sm">
            <p className="font-mono text-sm font-black text-amber-300">
              {val}
              {config.unit}
            </p>
            <p className="text-[10px] font-bold text-cyan-200">{stateLabel}</p>
            {config.visualMode === "SPRING" ? (
              <p className="font-mono text-[10px] text-emerald-300">
                Uzama: {(val * 0.2).toFixed(1)} cm
              </p>
            ) : null}
          </div>
        </ThreeStageCanvas>
      </div>

      {/* Alt Sürgü ve Kilit */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-300">
              Parametre:{" "}
              <strong className="font-mono text-indigo-600 dark:text-indigo-300">
                {val}
                {config.unit}
              </strong>
            </span>
            <span
              className={
                isInZone
                  ? "font-bold text-emerald-600 dark:text-emerald-400"
                  : "text-slate-500 dark:text-slate-400"
              }
            >
              {isInZone
                ? "✓ Hedef Bölge Yakalandı!"
                : `Hedef: ${config.targetMin}${config.targetMin === config.targetMax ? "" : `–${config.targetMax}`}${config.unit}`}
            </span>
          </div>
          <input
            type="range"
            min={config.minVal}
            max={config.maxVal}
            step={config.step}
            value={val}
            aria-label="Deney parametresi"
            onChange={(e) => setVal(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-indigo-600"
          />
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          disabled={isCompleted}
          className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
            isCompleted
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200"
              : isInZone
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/30 hover:brightness-110"
                : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {isCompleted ? "Deney Tamamlandı!" : "Deneyi Kilitle"}
        </button>
      </div>
    </div>
  );
}
