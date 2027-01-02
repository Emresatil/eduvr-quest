"use client";

import { useMemo, useState } from "react";
import { Crosshair, Sparkles } from "lucide-react";
import type { AngleLabConfig } from "@/lib/module-challenges";
import {
  playLabSuccessSound,
  playUiClick,
  playWrongSound,
} from "@/lib/sound-effects";
import { VISUAL_ASSETS } from "@/lib/visual-assets";
import { ThreeStageCanvas } from "@/components/modules/labs/three/ThreeStageCanvas";
import {
  createAngle3DScene,
  type Angle3DState,
} from "@/components/modules/labs/three/spaceOpticsScenes";

const RAMP_SURFACES = [
  { id: "ice", label: "Buz", mu: 0.05, durationFactor: 1.0 },
  { id: "wood", label: "Ahşap", mu: 0.22, durationFactor: 1.45 },
  { id: "carpet", label: "Halı", mu: 0.48, durationFactor: 2.15 },
  { id: "sand", label: "Zımpara", mu: 0.72, durationFactor: 2.85 },
] as const;

export function AngleLab({
  config,
  soundEnabled,
  onComplete,
  isCompleted,
}: {
  config: AngleLabConfig;
  soundEnabled: boolean;
  onComplete: () => void;
  isCompleted: boolean;
}) {
  const [angle, setAngle] = useState(config.initialAngle);
  const [surfaceId, setSurfaceId] =
    useState<(typeof RAMP_SURFACES)[number]["id"]>("ice");

  const diff = Math.abs(angle - config.targetAngle);
  const isInZone = diff <= config.tolerance;
  const accuracyPct = Math.max(0, Math.round(100 - diff * 3.2));

  const activeSurface =
    RAMP_SURFACES.find((s) => s.id === surfaceId) ?? RAMP_SURFACES[0];
  const rad = (angle * Math.PI) / 180;
  const estRollSeconds = Math.max(
    0.75,
    (2.4 / Math.max(0.25, Math.sin(rad))) * activeSurface.durationFactor * 0.55
  );

  const sceneState = useMemo<Angle3DState>(
    () => ({
      mode: config.mode,
      angle,
      targetAngle: config.targetAngle,
      isInZone,
      surfaceId,
      surfaceLabel: activeSurface.label,
    }),
    [activeSurface.label, angle, config.mode, config.targetAngle, isInZone, surfaceId]
  );

  function handleVerify() {
    if (!isInZone) {
      playWrongSound(soundEnabled);
      return;
    }
    playLabSuccessSound(soundEnabled);
    onComplete();
  }

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-amber-400/35 bg-[#050914] shadow-lg">
        {/* Üst 3D Telemetri HUD */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-amber-300/15 bg-slate-950/85 px-4 py-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-mono font-bold text-amber-300">
            <Crosshair className="h-3.5 w-3.5 text-cyan-300" />
            {config.mode === "LASER"
              ? `3D OPTİK TEZGÂH · θ₁ = ${angle}° · θ₂ = ${angle}°`
              : config.mode === "BRIDGE"
                ? `3D MÜHENDİSLİK KÖPRÜSÜ · AÇI = ${angle}°`
                : `3D RAMPA FİZİĞİ · ${activeSurface.label} · ${estRollSeconds.toFixed(2)} sn`}
          </span>

          <span
            className={`rounded-full px-2.5 py-0.5 font-mono font-bold ${
              isInZone
                ? "bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50"
                : "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40"
            }`}
          >
            {isInZone
              ? "✓ HEDEF KİLİTLİ · %100"
              : `HİZALAMA: %${accuracyPct} · HEDEF ${config.targetAngle}°`}
          </span>
        </div>

        {/* Gerçek 3D WebGL Sahne */}
        <ThreeStageCanvas
          sceneKey={`angle-3d-${config.mode}`}
          state={sceneState}
          cameraPosition={
            config.mode === "RAMP" ? [0.6, 2.2, 8.1] : [0, 1.5, 7.8]
          }
          cameraTarget={[0, 0.1, 0]}
          backdropImage={
            config.mode === "LASER"
              ? VISUAL_ASSETS.LAB_SCENES.LASER
              : VISUAL_ASSETS.LAB_SCENES.ENGINEERING
          }
          backdropClassName="opacity-42"
          buildScene={createAngle3DScene}
        >
          <div className="pointer-events-none absolute top-3 left-3 z-20 rounded-xl border border-white/15 bg-slate-950/80 px-3 py-1.5 font-mono text-[11px] font-bold text-cyan-200 backdrop-blur-sm">
            {config.mode === "LASER"
              ? `Gelme: ${angle}° = Yansıma: ${angle}° · Hedef: ${config.targetAngle}°`
              : config.mode === "BRIDGE"
                ? `Kiriş: ${angle}° · ${isInZone ? "Yük Dengeli ✓" : "Gerilim Yüksek!"}`
                : `Eğim: ${angle}° · μ=${activeSurface.mu} · İniş: ${estRollSeconds.toFixed(2)} sn`}
          </div>
        </ThreeStageCanvas>
      </div>

      {/* Rampa Yüzey Seçici */}
      {config.mode === "RAMP" ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            3B Yüzey Materyali:
          </span>
          {RAMP_SURFACES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                playUiClick(soundEnabled);
                setSurfaceId(s.id);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                surfaceId === s.id
                  ? "border-indigo-500 bg-indigo-600 text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              }`}
            >
              {s.label} (μ={s.mu})
            </button>
          ))}
        </div>
      ) : null}

      {/* Alt Sürgü ve Kilit */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-300">
              Açı:{" "}
              <strong className="font-mono text-indigo-600 dark:text-indigo-300">
                {angle}
                {config.unitLabel}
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
                ? "✓ Tam İsabet — Kilitlemeye Hazır!"
                : `Hedef: ${config.targetAngle}°`}
            </span>
          </div>
          <input
            type="range"
            min={config.minAngle}
            max={config.maxAngle}
            value={angle}
            aria-label="Açı ayarlayıcı"
            onChange={(e) => setAngle(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-indigo-600"
          />
        </div>

        <button
          type="button"
          onClick={handleVerify}
          disabled={isCompleted}
          className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
            isCompleted
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200"
              : isInZone
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/30 hover:brightness-110"
                : "bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {isCompleted ? "Açıyı Kilitledin!" : "Açıyı Kilitle"}
        </button>
      </div>
    </div>
  );
}
