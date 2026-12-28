"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  Link2,
  Sparkles,
  XCircle,
  Zap,
} from "lucide-react";
import type { MatchPair, TrueFalseChallenge } from "@/lib/module-challenges";
import {
  playCorrectSound,
  playLabSuccessSound,
  playUiClick,
  playWrongSound,
} from "@/lib/sound-effects";

interface MixedChallengeStageProps {
  trueFalse: TrueFalseChallenge;
  matchPairs: [MatchPair, MatchPair, MatchPair];
  soundEnabled: boolean;
  onComplete: (summary: { trueFalseCorrect: boolean; matchMistakes: number }) => void;
}

export function MixedChallengeStage({
  trueFalse,
  matchPairs,
  soundEnabled,
  onComplete,
}: MixedChallengeStageProps) {
  const [subStep, setSubStep] = useState<"TF" | "MATCH">("TF");

  // 1. Hızlı Doğru / Yanlış Durumu
  const [tfPick, setTfPick] = useState<boolean | null>(null);
  const tfAnswered = tfPick !== null;
  const tfCorrect = tfPick === trueFalse.isTrue;

  // 2. 3'lü Kavram Eşleştirme Durumu (deterministik sağ sütun sırası: [1, 2, 0])
  const rightOptions = [matchPairs[1], matchPairs[2], matchPairs[0]];
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(
    matchPairs[0].id
  );
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchMistakes, setMatchMistakes] = useState(0);
  const [wrongRightId, setWrongRightId] = useState<string | null>(null);

  function handleTfPick(choice: boolean) {
    if (tfAnswered) return;
    setTfPick(choice);
    if (choice === trueFalse.isTrue) {
      playCorrectSound(soundEnabled, 2);
    } else {
      playWrongSound(soundEnabled);
    }
  }

  function handleRightClick(rightPairId: string) {
    if (!selectedLeftId || matchedIds.includes(rightPairId)) return;

    if (selectedLeftId === rightPairId) {
      const nextMatched = [...matchedIds, rightPairId];
      setMatchedIds(nextMatched);
      setWrongRightId(null);

      const nextOpen = matchPairs.find((p) => !nextMatched.includes(p.id));
      setSelectedLeftId(nextOpen?.id ?? null);

      if (!nextOpen) {
        playLabSuccessSound(soundEnabled);
        onComplete({
          trueFalseCorrect: tfCorrect,
          matchMistakes,
        });
      } else {
        playCorrectSound(soundEnabled, nextMatched.length + 1);
      }
    } else {
      playWrongSound(soundEnabled);
      setMatchMistakes((m) => m + 1);
      setWrongRightId(rightPairId);
    }
  }

  if (subStep === "TF") {
    return (
      <div className="space-y-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            Tur 2A · Hızlı Refleks (Doğru / Yanlış)
          </span>
          <h3 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
            Bu Bilimsel İfade Doğru mu, Yanlış mı?
          </h3>
        </div>

        <motion.div
          animate={
            tfAnswered && !tfCorrect
              ? { x: [0, -8, 8, -5, 5, 0] }
              : { x: 0 }
          }
          transition={{ duration: 0.35 }}
          className="rounded-2xl border border-slate-200 bg-slate-50/90 p-5 text-base font-semibold leading-relaxed text-slate-900 dark:border-slate-800 dark:bg-slate-950/75 dark:text-white"
        >
          &ldquo;{trueFalse.statement}&rdquo;
        </motion.div>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={tfAnswered}
            onClick={() => handleTfPick(true)}
            className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-5 py-4 text-sm font-extrabold transition ${
              !tfAnswered
                ? "border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:border-emerald-500 hover:bg-emerald-100/80 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200 dark:hover:bg-emerald-500/20"
                : trueFalse.isTrue
                  ? "border-emerald-500 bg-emerald-500 text-white shadow-md shadow-emerald-500/25"
                  : tfPick === true
                    ? "border-rose-500 bg-rose-500 text-white"
                    : "border-slate-200 bg-slate-100 text-slate-400 opacity-50 dark:border-slate-800 dark:bg-slate-900"
            }`}
          >
            <CheckCircle2 className="h-5 w-5" />
            DOĞRU
          </button>

          <button
            type="button"
            disabled={tfAnswered}
            onClick={() => handleTfPick(false)}
            className={`flex items-center justify-center gap-2 rounded-2xl border-2 px-5 py-4 text-sm font-extrabold transition ${
              !tfAnswered
                ? "border-rose-200 bg-rose-50/70 text-rose-800 hover:border-rose-500 hover:bg-rose-100/80 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200 dark:hover:bg-rose-500/20"
                : !trueFalse.isTrue
                  ? "border-emerald-500 bg-emerald-500 text-white shadow-md shadow-emerald-500/25"
                  : tfPick === false
                    ? "border-rose-500 bg-rose-500 text-white"
                    : "border-slate-200 bg-slate-100 text-slate-400 opacity-50 dark:border-slate-800 dark:bg-slate-900"
            }`}
          >
            <XCircle className="h-5 w-5" />
            YANLIŞ
          </button>
        </div>

        {tfAnswered ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
              tfCorrect
                ? "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200"
                : "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200"
            }`}
          >
            <p className="text-xs leading-relaxed sm:text-sm">
              <strong>{tfCorrect ? "Harika refleks! " : "Not ettik! "}</strong>
              {trueFalse.explanation}
            </p>
            <button
              type="button"
              onClick={() => {
                playUiClick(soundEnabled);
                setSubStep("MATCH");
              }}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-500"
            >
              Kavram Eşleştirmeye Geç
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1 text-[11px] font-bold text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            Tur 2B · 3&apos;lü Kavram Eşleştirme ({matchedIds.length} / 3)
          </span>
          <h3 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
            Sol Taraftan Kavramı Seç, Sağdan Eşini Yakala
          </h3>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Sol Sütun */}
        <div className="space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Kavram / Olay
          </p>
          {matchPairs.map((pair, idx) => {
            const isMatched = matchedIds.includes(pair.id);
            const isSelected = selectedLeftId === pair.id;
            return (
              <button
                key={pair.id}
                type="button"
                disabled={isMatched}
                onClick={() => {
                  playUiClick(soundEnabled);
                  setSelectedLeftId(pair.id);
                  setWrongRightId(null);
                }}
                className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left text-xs font-bold transition sm:text-sm ${
                  isMatched
                    ? "border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200"
                    : isSelected
                      ? "border-indigo-500 bg-indigo-600 text-white shadow-md shadow-indigo-500/25"
                      : "border-slate-200 bg-white text-slate-800 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                }`}
              >
                <span>
                  <span className="mr-2 font-mono opacity-75">{idx + 1}.</span>
                  {pair.left}
                </span>
                {isMatched ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Sağ Sütun */}
        <div className="space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Bilimsel Karşılık
          </p>
          {rightOptions.map((pair) => {
            const isMatched = matchedIds.includes(pair.id);
            const isWrong = wrongRightId === pair.id;
            return (
              <motion.button
                key={`r-${pair.id}`}
                type="button"
                disabled={isMatched || !selectedLeftId}
                onClick={() => handleRightClick(pair.id)}
                animate={isWrong ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                transition={{ duration: 0.3 }}
                className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-left text-xs font-semibold transition sm:text-sm ${
                  isMatched
                    ? "border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200"
                    : isWrong
                      ? "border-rose-500 bg-rose-50 text-rose-800 dark:border-rose-500/50 dark:bg-rose-500/15 dark:text-rose-200"
                      : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-violet-400 hover:bg-violet-50/60 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-200 dark:hover:border-violet-400"
                }`}
              >
                <span>{pair.right}</span>
                {isMatched ? (
                  <Sparkles className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : null}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
