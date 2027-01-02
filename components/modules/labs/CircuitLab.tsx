"use client";

import { useMemo, useState } from "react";
import { Eye, Sparkles, Zap } from "lucide-react";
import type { CircuitLabConfig } from "@/lib/module-challenges";
import {
  playLabSuccessSound,
  playUiClick,
  playWrongSound,
} from "@/lib/sound-effects";
import { ThreeStageCanvas } from "@/components/modules/labs/three/ThreeStageCanvas";
import {
  createCircuit3DScene,
  type Circuit3DState,
} from "@/components/modules/labs/three/circuitBalanceScenes";

const MATERIALS = [
  { id: "plastic", label: "Plastik Cetvel", conductive: false },
  { id: "wood", label: "Kuru Tahta", conductive: false },
  { id: "copper", label: "Bakır Tel", conductive: true },
  { id: "aluminum", label: "Alüminyum Folyo", conductive: true },
] as const;

export function CircuitLab({
  config,
  soundEnabled,
  onComplete,
  isCompleted,
}: {
  config: CircuitLabConfig;
  soundEnabled: boolean;
  onComplete: () => void;
  isCompleted: boolean;
}) {
  const [switchClosed, setSwitchClosed] = useState(false);
  const [batteries, setBatteries] = useState(1);
  const [materialId, setMaterialId] =
    useState<(typeof MATERIALS)[number]["id"]>("plastic");
  const [xrayMode, setXrayMode] = useState(false);

  const activeMat =
    MATERIALS.find((m) => m.id === materialId) ?? MATERIALS[0];
  const isConductive =
    config.mode !== "CONDUCTIVITY" || activeMat.conductive;
  const currentFlowing = switchClosed && isConductive;

  const isGoalMet =
    currentFlowing &&
    (config.mode !== "BRIGHTNESS" || batteries >= (config.targetBatteries ?? 3));

  const voltage = batteries * 1.5;
  const luxValue = currentFlowing ? batteries * 340 : 0;

  const sceneState = useMemo<Circuit3DState>(
    () => ({
      mode: config.mode,
      switchClosed,
      batteries,
      materialId,
      materialLabel: activeMat.label,
      isConductive,
      currentFlowing,
      xrayMode,
    }),
    [
      activeMat.label,
      batteries,
      config.mode,
      currentFlowing,
      isConductive,
      materialId,
      switchClosed,
      xrayMode,
    ]
  );

  function handleLock() {
    if (!isGoalMet) {
      playWrongSound(soundEnabled);
      return;
    }
    playLabSuccessSound(soundEnabled);
    onComplete();
  }

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-amber-400/35 bg-[#050914] shadow-lg">
        {/* Dijital Ölçüm Barı */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-amber-300/15 bg-slate-950/85 px-4 py-2 text-[11px]">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono font-bold ${
              currentFlowing
                ? "bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50"
                : "bg-slate-800/90 text-slate-300"
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-amber-300" />
            {currentFlowing
              ? `3D DEVRE AKTİF · ${voltage.toFixed(1)}V · ${luxValue} LUX`
              : "3D ELEKTRONİK MASA · 0.0V"}
          </span>

          <button
            type="button"
            onClick={() => {
              playUiClick(soundEnabled);
              setXrayMode((v) => !v);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
              xrayMode
                ? "bg-cyan-400 text-slate-950 shadow-sm shadow-cyan-400/40"
                : "border border-amber-300/30 bg-slate-900/90 text-amber-200 hover:border-cyan-400"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            {xrayMode ? "3D Wireframe X-Ray: AÇIK" : "3D X-Ray Modu"}
          </button>
        </div>

        {/* Gerçek 3D WebGL Devre Masası */}
        <ThreeStageCanvas
          sceneKey={`circuit-3d-${config.mode}`}
          state={sceneState}
          cameraPosition={[0, 4.9, 6.0]}
          cameraTarget={[0, 0, 0]}
          backdropImage="/images/labs/lab-circuit.jpg"
          backdropClassName="opacity-38"
          buildScene={createCircuit3DScene}
        >
          <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-wrap gap-1.5">
            <span className="rounded-xl border border-white/15 bg-slate-950/80 px-2.5 py-1 font-mono text-[10px] font-bold text-amber-200">
              {batteries}x Pil ({voltage.toFixed(1)}V)
            </span>
            <span
              className={`rounded-xl border px-2.5 py-1 font-mono text-[10px] font-bold ${
                switchClosed
                  ? "border-emerald-400/40 bg-emerald-950/80 text-emerald-200"
                  : "border-rose-400/40 bg-rose-950/80 text-rose-200"
              }`}
            >
              Anahtar: {switchClosed ? "KAPALI" : "AÇIK"}
            </span>
            {config.mode === "CONDUCTIVITY" ? (
              <span
                className={`rounded-xl border px-2.5 py-1 font-mono text-[10px] font-bold ${
                  isConductive
                    ? "border-emerald-400/40 bg-emerald-950/80 text-emerald-200"
                    : "border-rose-400/40 bg-rose-950/80 text-rose-200"
                }`}
              >
                {activeMat.label}: {isConductive ? "İLETKEN" : "YALITKAN"}
              </span>
            ) : null}
          </div>
        </ThreeStageCanvas>
      </div>

      {/* Kontroller */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
        <button
          type="button"
          onClick={() => {
            playUiClick(soundEnabled);
            setSwitchClosed((v) => !v);
          }}
          className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
            switchClosed
              ? "bg-emerald-600 text-white hover:bg-emerald-500"
              : "bg-rose-600 text-white hover:bg-rose-500"
          }`}
        >
          {switchClosed ? "Anahtar: KAPALI (Aç)" : "Anahtarı KAPAT"}
        </button>

        {config.mode === "BRIGHTNESS" ? (
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 text-xs dark:border-slate-700 dark:bg-slate-900">
            {[1, 2, 3].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => {
                  playUiClick(soundEnabled);
                  setBatteries(count);
                }}
                className={`rounded-lg px-3 py-1 font-mono font-bold transition ${
                  batteries === count
                    ? "bg-indigo-600 text-white"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
              >
                {count} Pil
              </button>
            ))}
          </div>
        ) : null}

        {config.mode === "CONDUCTIVITY" ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {MATERIALS.map((mat) => (
              <button
                key={mat.id}
                type="button"
                onClick={() => {
                  playUiClick(soundEnabled);
                  setMaterialId(mat.id);
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  materialId === mat.id
                    ? "border-indigo-500 bg-indigo-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {mat.label}
              </button>
            ))}
          </div>
        ) : null}

        <button
          type="button"
          onClick={handleLock}
          disabled={isCompleted}
          className={`ml-auto inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
            isCompleted
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200"
              : isGoalMet
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/30 hover:brightness-110"
                : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {isCompleted ? "Devre Onaylandı!" : "Devreyi Doğrula"}
        </button>
      </div>
    </div>
  );
}
