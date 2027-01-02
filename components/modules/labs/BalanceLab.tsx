"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Scale, Sparkles } from "lucide-react";
import type { BalanceLabConfig } from "@/lib/module-challenges";
import {
  playLabSuccessSound,
  playUiClick,
  playWrongSound,
} from "@/lib/sound-effects";
import { ThreeStageCanvas } from "@/components/modules/labs/three/ThreeStageCanvas";
import {
  createBalance3DScene,
  type Balance3DState,
} from "@/components/modules/labs/three/circuitBalanceScenes";

export function BalanceLab({
  config,
  soundEnabled,
  onComplete,
  isCompleted,
}: {
  config: BalanceLabConfig;
  soundEnabled: boolean;
  onComplete: () => void;
  isCompleted: boolean;
}) {
  const [currentValue, setCurrentValue] = useState(0);
  const [history, setHistory] = useState<string[]>([]);

  const diff = currentValue - config.targetValue;
  const isBalanced = Math.abs(diff) <= config.tolerance;
  const fillRatio = Math.min(
    1.3,
    Math.max(0, currentValue / Math.max(0.01, config.targetValue))
  );
  const tiltDeg = Math.max(
    -14,
    Math.min(
      14,
      ((currentValue - config.targetValue) / Math.max(1, config.targetValue)) *
        20
    )
  );

  const formattedCurrent =
    Number.isInteger(currentValue) || config.tolerance === 0
      ? String(Math.round(currentValue * 100) / 100)
      : currentValue.toFixed(2).replace(".", ",");

  const currentLabel = `${formattedCurrent}${config.unitSuffix}`;

  const sceneState = useMemo<Balance3DState>(
    () => ({
      visualStyle: config.visualStyle,
      targetLabel: config.targetLabel,
      currentLabel,
      fillRatio,
      tiltDeg,
      isBalanced,
      isOverweight: diff > config.tolerance,
    }),
    [
      config.targetLabel,
      config.tolerance,
      config.visualStyle,
      currentLabel,
      diff,
      fillRatio,
      isBalanced,
      tiltDeg,
    ]
  );

  function addPiece(label: string, val: number) {
    if (isCompleted) return;
    playUiClick(soundEnabled);
    setCurrentValue((prev) => Math.round((prev + val) * 1000) / 1000);
    setHistory((h) => [...h.slice(-5), label]);
  }

  function resetPan() {
    playUiClick(soundEnabled);
    setCurrentValue(0);
    setHistory([]);
  }

  function verifyBalance() {
    if (!isBalanced) {
      playWrongSound(soundEnabled);
      return;
    }
    playLabSuccessSound(soundEnabled);
    onComplete();
  }

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-amber-400/35 bg-[#070b1a] shadow-lg">
        {/* Üst 3D Telemetri */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-amber-300/15 bg-slate-950/85 px-4 py-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-mono font-bold text-amber-300">
            <Scale className="h-3.5 w-3.5 text-cyan-300" />
            3D ALTIN HİDROLİK TERAZİ · HEDEF: {config.targetLabel}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 font-mono font-bold ${
              isBalanced
                ? "bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/50"
                : diff > 0
                  ? "bg-rose-500/25 text-rose-200 ring-1 ring-rose-400/50"
                  : "bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40"
            }`}
          >
            {isBalanced
              ? "✓ 0° DENGE KİLİTLENDİ!"
              : diff > 0
                ? "SAĞ KEFE FAZLA AĞIR"
                : `MEVCUT: ${formattedCurrent}${config.unitSuffix}`}
          </span>
        </div>

        {/* Gerçek 3D WebGL Terazi */}
        <ThreeStageCanvas
          sceneKey={`balance-3d-${config.visualStyle ?? "LIQUID"}`}
          state={sceneState}
          cameraPosition={[0, 1.95, 8.1]}
          cameraTarget={[0, 0.25, 0]}
          backdropImage="/images/labs/lab-balance.jpg"
          backdropClassName="opacity-40"
          buildScene={createBalance3DScene}
        >
          {/* Sol & Sağ Kefe Canlı Sayısal Göstergeleri */}
          <div className="pointer-events-none absolute top-3 left-3 z-20 rounded-xl border border-indigo-400/45 bg-slate-950/85 px-3 py-1.5 text-center backdrop-blur-sm">
            <p className="text-[9px] font-bold uppercase tracking-wider text-indigo-300">
              Sol Kefe (Hedef)
            </p>
            <p className="font-mono text-sm font-black text-white">
              {config.targetLabel}
            </p>
          </div>

          <div
            className={`pointer-events-none absolute top-3 right-3 z-20 rounded-xl border px-3 py-1.5 text-center backdrop-blur-sm ${
              isBalanced
                ? "border-emerald-400/60 bg-emerald-950/85"
                : diff > 0
                  ? "border-rose-400/60 bg-rose-950/85"
                  : "border-cyan-400/45 bg-slate-950/85"
            }`}
          >
            <p className="text-[9px] font-bold uppercase tracking-wider text-cyan-200">
              Sağ Kefe (Senin)
            </p>
            <p className="font-mono text-sm font-black text-white">
              {formattedCurrent}
              {config.unitSuffix}
            </p>
          </div>
        </ThreeStageCanvas>

        {/* Eklenen Parçalar İzi */}
        {history.length > 0 ? (
          <div className="relative z-20 flex flex-wrap items-center gap-1.5 border-t border-amber-300/15 bg-slate-950/85 px-4 py-2 text-[10px]">
            <span className="font-bold text-slate-400">Eklenenler:</span>
            {history.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="rounded-md bg-amber-500/20 px-2 py-0.5 font-mono font-bold text-amber-200 ring-1 ring-amber-400/30"
              >
                {item}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {/* Parça Ekleme & Onay Paneli */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
        {config.pieces.map((piece) => (
          <button
            key={piece.id}
            type="button"
            disabled={isCompleted}
            onClick={() => addPiece(piece.label, piece.value)}
            className={`rounded-xl bg-gradient-to-r ${piece.colorClass} px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:brightness-110 active:scale-95 disabled:opacity-50`}
          >
            {piece.label}
          </button>
        ))}

        <button
          type="button"
          disabled={isCompleted || history.length === 0}
          onClick={resetPan}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Sıfırla
        </button>

        <button
          type="button"
          onClick={verifyBalance}
          disabled={isCompleted}
          className={`ml-auto inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
            isCompleted
              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200"
              : isBalanced
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md shadow-emerald-500/30 hover:brightness-110"
                : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {isCompleted ? "Denge Kilitlendi!" : "Dengeyi Onayla"}
        </button>
      </div>
    </div>
  );
}
