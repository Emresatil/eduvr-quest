"use client";

import { useMemo, useState } from "react";
import { Crosshair, Sparkles } from "lucide-react";
import type { OrbitLabConfig } from "@/lib/module-challenges";
import { playLabSuccessSound, playWrongSound } from "@/lib/sound-effects";
import { ThreeStageCanvas } from "@/components/modules/labs/three/ThreeStageCanvas";
import {
  createOrbit3DScene,
  type Orbit3DState,
} from "@/components/modules/labs/three/spaceOpticsScenes";

function getMoonPhaseInfo(angleDeg: number): {
  name: string;
  illumination: number;
} {
  const norm = ((angleDeg % 360) + 360) % 360;
  const rad = (norm * Math.PI) / 180;
  const illumination = Math.round(((1 - Math.cos(rad)) / 2) * 100);

  if (norm < 22 || norm >= 338) return { name: "Yeni Ay", illumination };
  if (norm < 68) return { name: "Hilal (Büyüyen)", illumination };
  if (norm < 112) return { name: "İlk Dördün", illumination };
  if (norm < 158) return { name: "Şişkin Ay", illumination };
  if (norm < 202) return { name: "Dolunay", illumination };
  if (norm < 248) return { name: "Şişkin Ay (Azalan)", illumination };
  if (norm < 292) return { name: "Son Dördün", illumination };
  return { name: "Hilal (Azalan)", illumination };
}

function angleDiff(a: number, b: number): number {
  return Math.abs((((a - b) % 360) + 540) % 360 - 180);
}

function buildMoonLitPath(
  cx: number,
  cy: number,
  r: number,
  angleDeg: number
): string {
  const norm = ((angleDeg % 360) + 360) % 360;
  if (norm < 3 || norm > 357) return "";
  if (norm > 177 && norm < 183) {
    return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
  }
  const rad = (norm * Math.PI) / 180;
  const rx = Math.max(0.5, Math.abs(Math.cos(rad)) * r);
  const waxing = norm < 180;
  const gibbous = norm > 90 && norm < 270;
  if (waxing) {
    return `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${gibbous ? 1 : 0} ${cx} ${cy - r} Z`;
  }
  return `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rx} ${r} 0 0 ${gibbous ? 0 : 1} ${cx} ${cy - r} Z`;
}

export function OrbitLab({
  config,
  soundEnabled,
  onComplete,
  isCompleted,
}: {
  config: OrbitLabConfig;
  soundEnabled: boolean;
  onComplete: () => void;
  isCompleted: boolean;
}) {
  const [angle, setAngle] = useState(46);

  const phase = getMoonPhaseInfo(angle);
  const isInZone = angleDiff(angle, config.targetAngle) <= config.tolerance;
  const litPath = buildMoonLitPath(26, 26, 22, angle);

  const sceneState = useMemo<Orbit3DState>(
    () => ({
      angle,
      targetAngle: config.targetAngle,
      targetPhaseName: config.targetPhaseName,
      phaseName: phase.name,
      isInZone,
    }),
    [angle, config.targetAngle, config.targetPhaseName, isInZone, phase.name]
  );

  function handleLock() {
    if (!isInZone) {
      playWrongSound(soundEnabled);
      return;
    }
    playLabSuccessSound(soundEnabled);
    onComplete();
  }

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-amber-400/35 bg-[#040714] shadow-lg">
        {/* Üst 3D Telemetri */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-slate-950/85 px-4 py-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-mono font-bold text-amber-300">
            <Crosshair className="h-3.5 w-3.5 text-cyan-300" />
            3D WEBGL GÖZLEMEVİ · YÖRÜNGE {angle}°
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 font-bold ${
              isInZone
                ? "bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50"
                : "bg-indigo-500/25 text-indigo-100 ring-1 ring-indigo-400/40"
            }`}
          >
            {phase.name} · %{phase.illumination} Aydınlık
          </span>
        </div>

        {/* Gerçek 3D Three.js Sahnesi */}
        <ThreeStageCanvas
          sceneKey="orbit-3d"
          state={sceneState}
          cameraPosition={[0.4, 3.7, 7.8]}
          cameraTarget={[-0.4, 0, 0]}
          backdropImage="/images/labs/lab-orbit.jpg"
          backdropClassName="opacity-38"
          buildScene={createOrbit3DScene}
        >
          {/* Sağ Üst: Dünya'dan Canlı Teleskop Önizlemesi */}
          <div className="pointer-events-none absolute top-3 right-3 z-20 flex items-center gap-2.5 rounded-2xl border border-amber-400/40 bg-slate-950/85 px-3 py-2 text-white backdrop-blur-sm">
            <svg viewBox="0 0 52 52" className="h-11 w-11 shrink-0">
              <circle cx="26" cy="26" r="22" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
              {litPath ? <path d={litPath} fill="#fef9c3" /> : null}
            </svg>
            <div className="text-[11px]">
              <p className="font-bold text-amber-300">Dünya&apos;dan Görünüm</p>
              <p className="font-extrabold text-white">{phase.name}</p>
              <p className="font-mono text-[10px] text-slate-300">
                %{phase.illumination} Aydınlık
              </p>
            </div>
          </div>
        </ThreeStageCanvas>
      </div>

      {/* Yörünge Sürgüsü + Aksiyon */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex-1 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-600 dark:text-slate-300">
              Ay Yörünge Açısı:{" "}
              <strong className="font-mono text-indigo-600 dark:text-indigo-300">
                {angle}°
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
                ? `✓ ${config.targetPhaseName} Kilitlendi!`
                : `Hedef: ${config.targetPhaseName} (~${config.targetAngle}°)`}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={359}
            value={angle}
            aria-label="Ay yörünge açısı"
            onChange={(e) => setAngle(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-indigo-600"
          />
        </div>

        <button
          type="button"
          onClick={handleLock}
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
          {isCompleted ? "Dünya'ya Işınlandı!" : "Dünya'ya Işınlan & Kilitle"}
        </button>
      </div>
    </div>
  );
}
