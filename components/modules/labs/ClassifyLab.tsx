"use client";

import { useCallback, useMemo, useState } from "react";
import { motion } from "motion/react";
import { CheckCircle2, MousePointerClick, ScanLine, Sparkles } from "lucide-react";
import type { ClassifyLabConfig } from "@/lib/module-challenges";
import {
  playCorrectSound,
  playLabSuccessSound,
  playUiClick,
  playWrongSound,
} from "@/lib/sound-effects";
import { VISUAL_ASSETS } from "@/lib/visual-assets";
import { ThreeStageCanvas } from "@/components/modules/labs/three/ThreeStageCanvas";
import {
  createClassify3DScene,
  type Classify3DState,
} from "@/components/modules/labs/three/thermalScannerScenes";

export function ClassifyLab({
  config,
  soundEnabled,
  onComplete,
  isCompleted,
}: {
  config: ClassifyLabConfig;
  soundEnabled: boolean;
  onComplete: () => void;
  isCompleted: boolean;
}) {
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    config.items[0]?.id ?? null
  );
  const [placedMap, setPlacedMap] = useState<Record<string, string>>({});
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);

  const placedCount = Object.keys(placedMap).length;
  const activeSpecimen = config.items.find((it) => it.id === selectedItemId);

  const handleBucketClick = useCallback(
    (bucketId: string) => {
      if (isCompleted || !selectedItemId) return;
      const activeItem = config.items.find((it) => it.id === selectedItemId);
      if (!activeItem) return;

      if (activeItem.targetBucketId === bucketId) {
        const nextPlaced = { ...placedMap, [activeItem.id]: bucketId };
        setPlacedMap(nextPlaced);
        setWrongFlash(null);

        const nextUnplaced = config.items.find((it) => !nextPlaced[it.id]);
        setSelectedItemId(nextUnplaced?.id ?? null);

        if (!nextUnplaced) {
          playLabSuccessSound(soundEnabled);
          onComplete();
        } else {
          playCorrectSound(soundEnabled, Object.keys(nextPlaced).length);
        }
      } else {
        playWrongSound(soundEnabled);
        setWrongFlash(
          `"${activeItem.label}" (${activeItem.hint}) bu 3D kaideye uymuyor — başka bir numaralı kaideyi seç!`
        );
      }
    },
    [config.items, isCompleted, onComplete, placedMap, selectedItemId, soundEnabled]
  );

  const sceneState = useMemo<Classify3DState>(
    () => ({
      visualTheme: config.visualTheme,
      buckets: config.buckets.map((b) => {
        const matched = config.items.find((it) => placedMap[it.id] === b.id);
        return {
          id: b.id,
          label: b.label,
          matchedLabel: matched?.label ?? null,
        };
      }),
      selectedSpecimenLabel: activeSpecimen?.label ?? null,
      allDone: isCompleted,
      onSelectBucket: handleBucketClick,
    }),
    [
      activeSpecimen?.label,
      config.buckets,
      config.items,
      config.visualTheme,
      handleBucketClick,
      isCompleted,
      placedMap,
    ]
  );

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl border border-amber-400/35 bg-[#050914] text-white shadow-lg">
        {/* Üst Telemetri */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-amber-300/15 bg-slate-950/85 px-4 py-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 font-mono font-bold text-amber-300">
            <ScanLine className="h-3.5 w-3.5 text-cyan-300" />
            3D HOLOGRAFİK X-RAY KAİDELERİ · {placedCount} / {config.items.length} KİLİTLİ
          </span>
          {activeSpecimen ? (
            <span className="rounded-full bg-cyan-500/25 px-2.5 py-0.5 font-bold text-cyan-100 ring-1 ring-cyan-400/45">
              Seçili: {activeSpecimen.label}
            </span>
          ) : (
            <span className="rounded-full bg-emerald-500/30 px-2.5 py-0.5 font-bold text-emerald-200 ring-1 ring-emerald-400/50">
              ✓ Tüm 3D Kaideler Aktif!
            </span>
          )}
        </div>

        {/* Gerçek 3D WebGL 3'lü Konuya Özel 3D Kaide Sahnesi (Doğrudan Tıklanabilir!) */}
        <ThreeStageCanvas
          sceneKey={`classify-3d-${config.visualTheme}`}
          state={sceneState}
          cameraPosition={[0, 1.9, 8.2]}
          cameraTarget={[0, 0.35, 0]}
          backdropImage={
            config.visualTheme === "THEATER"
              ? VISUAL_ASSETS.LAB_SCENES.THEATER
              : config.visualTheme === "CITY_MAP"
                ? VISUAL_ASSETS.LAB_SCENES.CITY_MAP
                : VISUAL_ASSETS.LAB_SCENES.SCANNER
          }
          backdropClassName="opacity-45"
          buildScene={createClassify3DScene}
        >
          <div className="pointer-events-none absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-slate-950/85 px-3 py-1 text-[10px] font-bold text-cyan-200">
            <MousePointerClick className="h-3 w-3 text-amber-300" />
            <span>3D Kaideye Doğrudan Tıklayabilirsin!</span>
          </div>
        </ThreeStageCanvas>

        {/* 1. Örnek Seçimi + 2. 3D Kaideye Kilitleme Kontrolleri */}
        <div className="relative z-20 space-y-4 border-t border-white/10 bg-slate-950/90 p-4">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-amber-200/80">
              1. İncelenecek Örneği Seç
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {config.items.map((item) => {
                const done = Boolean(placedMap[item.id]);
                const isSelected = selectedItemId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={done}
                    onClick={() => {
                      playUiClick(soundEnabled);
                      setSelectedItemId(item.id);
                      setWrongFlash(null);
                    }}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      done
                        ? "border-emerald-400/40 bg-emerald-950/40 text-emerald-200 opacity-60"
                        : isSelected
                          ? "border-cyan-400 bg-indigo-950/90 text-white shadow-md shadow-cyan-500/20"
                          : "border-white/15 bg-slate-900/80 text-slate-200 hover:border-cyan-400/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-xs font-extrabold">
                      <span>{item.label}</span>
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {item.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-amber-200/80">
              2. Doğru 3D Hologram Kaidesine Gönder
            </p>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {config.buckets.map((bucket, idx) => {
                const matched = config.items.filter(
                  (it) => placedMap[it.id] === bucket.id
                );
                const hasItem = matched.length > 0;
                const badgeColors = [
                  "bg-cyan-400 text-slate-950",
                  "bg-indigo-400 text-slate-950",
                  "bg-amber-400 text-slate-950",
                ];
                return (
                  <button
                    key={bucket.id}
                    type="button"
                    disabled={isCompleted || !selectedItemId}
                    onClick={() => handleBucketClick(bucket.id)}
                    className={`flex flex-col justify-between rounded-xl border-2 p-3 text-left transition active:scale-[0.98] ${
                      hasItem
                        ? "border-emerald-400 bg-emerald-950/60"
                        : "border-dashed border-cyan-400/45 bg-slate-900/75 hover:border-amber-300"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold text-cyan-200">
                      <span
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-black ${
                          hasItem
                            ? "bg-emerald-400 text-slate-950"
                            : badgeColors[idx % badgeColors.length]
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span>{bucket.label}</span>
                    </span>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {matched.length > 0 ? (
                        matched.map((it) => (
                          <span
                            key={it.id}
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950"
                          >
                            <Sparkles className="h-3 w-3" />
                            {it.label}
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          Kaideye kilitle...
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {wrongFlash ? (
        <motion.p
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
          className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200"
        >
          {wrongFlash}
        </motion.p>
      ) : null}
    </div>
  );
}
