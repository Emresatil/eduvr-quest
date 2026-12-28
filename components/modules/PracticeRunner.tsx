"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Coins,
  Flame,
  FlaskConical,
  Gamepad2,
  Heart,
  Lightbulb,
  Play,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Split,
  Star,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from "lucide-react";
import {
  submitWebPracticeSession,
  type WebPracticeActionResponse,
} from "@/app/actions/session";
import { useToast } from "@/components/gamification/ToastProvider";
import { InteractiveMiniLab } from "@/components/modules/labs/InteractiveMiniLab";
import { MixedChallengeStage } from "@/components/modules/MixedChallengeStage";
import { AnimatedCounter } from "@/components/ui/motion/AnimatedCounter";
import { LevelProgressBar } from "@/components/ui/motion/LevelProgressBar";
import { MagneticButton } from "@/components/ui/motion/MagneticButton";
import {
  computeOptionDigest,
  resolveCorrectIndexFromDigest,
} from "@/lib/answer-digest";
import { getModuleStars, getStarLabel, type StarCount } from "@/lib/game-utils";
import {
  getModuleChallengePack,
  type ModuleCategoryKey,
} from "@/lib/module-challenges";
import { COIN_RULES } from "@/lib/shop-config";
import {
  playCorrectSound,
  playLevelUpSound,
  playLifelineSound,
  playSoftRetrySound,
  playUiClick,
  playVictorySound,
  playWrongSound,
} from "@/lib/sound-effects";

export interface SanitizedPracticeQuestion {
  id: string;
  prompt: string;
  options: string[];
  checkToken: string;
  hintText: string;
  explanation: string;
}

interface CheckedQuestionState {
  selectedIndex: number;
  isCorrect: boolean;
  correctIndex: number;
  explanation: string;
}

type ActiveStage = "LAB" | "MIXED" | "QUIZ";

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];
const SFX_STORAGE_KEY = "eduvr-sfx";
const MAX_HEARTS = 3;

function formatClock(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function fireCelebrationConfetti(isBigCelebration: boolean) {
  try {
    confetti({
      particleCount: isBigCelebration ? 110 : 60,
      spread: isBigCelebration ? 88 : 64,
      origin: { y: 0.65 },
    });
    if (isBigCelebration) {
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0, y: 0.7 },
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1, y: 0.7 },
        });
      }, 220);
    }
  } catch {
    // Headless veya kısıtlı ortamlarda sessiz geçilir
  }
}

export function PracticeRunner({
  moduleId,
  slug,
  category,
  questions,
  digestSalt,
  baseXp = 100,
  difficulty = "MEDIUM",
  bestScore = null,
}: {
  moduleId: string;
  slug: string;
  category: ModuleCategoryKey;
  questions: SanitizedPracticeQuestion[];
  digestSalt: string;
  baseXp?: number;
  difficulty?: "EASY" | "MEDIUM" | "HARD";
  bestScore?: number | null;
}) {
  const { pushToast } = useToast();
  const shouldReduceMotion = useReducedMotion();
  const startedAtRef = useRef<number | null>(null);

  const challengePack = useMemo(
    () => getModuleChallengePack(slug, category),
    [slug, category]
  );

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      return window.localStorage.getItem(SFX_STORAGE_KEY) !== "off";
    } catch {
      return true;
    }
  });

  // Başlangıç sekmesi: Tam Oyun Görevi vs Serbest 3D Laboratuvar
  const [viewMode, setViewMode] = useState<"MISSION" | "FREE_LAB">("MISSION");
  const [freeLabDone, setFreeLabDone] = useState(false);

  // Tam Oyun Görevi Durumları
  const [started, setStarted] = useState(false);
  const [stage, setStage] = useState<ActiveStage>("LAB");
  const [labCompleted, setLabCompleted] = useState(false);
  const [mixedSummary, setMixedSummary] = useState<{
    trueFalseCorrect: boolean;
    matchMistakes: number;
  } | null>(null);

  // Tur 3: Canlı Soru Mekaniği (3 Kalp, Kombo, 50/50, İpucu, Anlık 0ms Kontrol, Uçan +XP)
  const [currentStep, setCurrentStep] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [checkedMap, setCheckedMap] = useState<Record<number, CheckedQuestionState>>({});
  const [floatingXpKey, setFloatingXpKey] = useState(0);
  const [showFloatingXp, setShowFloatingXp] = useState(false);
  const [shakeCardKey, setShakeCardKey] = useState(0);

  // Jokerler (Oturum başına 1'er hak — 0ms anlık)
  const [fiftyUsed, setFiftyUsed] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [eliminatedByStep, setEliminatedByStep] = useState<Record<number, number[]>>({});
  const [hintByStep, setHintByStep] = useState<Record<number, string>>({});

  // Süre & Gönderim
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [response, setResponse] = useState<WebPracticeActionResponse | null>(null);
  const [showReview, setShowReview] = useState(false);

  const isCompleted = Boolean(response?.ok && response.result);
  const baseCoins = COIN_RULES.BASE_COINS_BY_DIFFICULTY[difficulty] ?? 35;
  const previousStars = getModuleStars(bestScore);

  const currentQuestion = questions[currentStep];
  const currentCheck = checkedMap[currentStep];
  const isLastQuestion = currentStep === questions.length - 1;
  const answeredCount = Object.keys(checkedMap).length;
  const allQuizAnswered =
    questions.length > 0 && answeredCount === questions.length;

  // Canlı kronometre
  useEffect(() => {
    if (!started || isCompleted) return;
    const interval = setInterval(() => {
      if (startedAtRef.current) {
        setElapsedSeconds(
          Math.max(0, Math.floor((Date.now() - startedAtRef.current) / 1000))
        );
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [started, isCompleted]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SFX_STORAGE_KEY, next ? "on" : "off");
      } catch {
        // Storage kapalıysa sessiz geçilir
      }
      if (next) playUiClick(true);
      return next;
    });
  }, []);

  function startMission(initialStage: ActiveStage = "LAB") {
    playUiClick(soundEnabled);
    startedAtRef.current = Date.now();
    setElapsedSeconds(0);
    setViewMode("MISSION");
    setStage(initialStage);
    setLabCompleted(false);
    setMixedSummary(null);
    setCurrentStep(0);
    setHearts(MAX_HEARTS);
    setCombo(0);
    setMaxCombo(0);
    setCheckedMap({});
    setShowFloatingXp(false);
    setFiftyUsed(false);
    setHintUsed(false);
    setEliminatedByStep({});
    setHintByStep({});
    setResponse(null);
    setShowReview(false);
    setStarted(true);
  }

  // Tek soruyu 0ms anlık olarak kilitle & kontrol et (kesin puanlama tur bitiminde sunucuda yapılır)
  const handleLockOption = useCallback(
    (optionIdx: number) => {
      if (
        !currentQuestion ||
        currentCheck ||
        isSubmitting ||
        isCompleted
      ) {
        return;
      }

      const eliminated = eliminatedByStep[currentStep] ?? [];
      if (eliminated.includes(optionIdx)) return;

      const qKey = `${moduleId}:${currentQuestion.id}`;
      const isCorrect =
        computeOptionDigest(digestSalt, qKey, optionIdx) ===
        currentQuestion.checkToken;
      const correctIndex = isCorrect
        ? optionIdx
        : resolveCorrectIndexFromDigest(
            digestSalt,
            qKey,
            currentQuestion.options.length,
            currentQuestion.checkToken
          );

      setCheckedMap((prev) => ({
        ...prev,
        [currentStep]: {
          selectedIndex: optionIdx,
          isCorrect,
          correctIndex: correctIndex >= 0 ? correctIndex : optionIdx,
          explanation: currentQuestion.explanation,
        },
      }));

      if (isCorrect) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setMaxCombo((prev) => Math.max(prev, nextCombo));
        setFloatingXpKey((k) => k + 1);
        setShowFloatingXp(true);
        playCorrectSound(soundEnabled, nextCombo);
      } else {
        setCombo(0);
        setHearts((h) => Math.max(0, h - 1));
        setShakeCardKey((k) => k + 1);
        playWrongSound(soundEnabled);
      }
    },
    [
      combo,
      currentCheck,
      currentQuestion,
      currentStep,
      digestSalt,
      eliminatedByStep,
      isCompleted,
      isSubmitting,
      moduleId,
      soundEnabled,
    ]
  );

  // Joker Kullan (50/50 veya Bilimsel İpucu — 0ms anlık)
  function handleUseLifeline(type: "FIFTY_FIFTY" | "HINT") {
    if (!currentQuestion || currentCheck) return;
    if (type === "FIFTY_FIFTY" && fiftyUsed) return;
    if (type === "HINT" && hintUsed) return;

    playLifelineSound(soundEnabled);

    if (type === "FIFTY_FIFTY") {
      const qKey = `${moduleId}:${currentQuestion.id}`;
      const correctIdx = resolveCorrectIndexFromDigest(
        digestSalt,
        qKey,
        currentQuestion.options.length,
        currentQuestion.checkToken
      );
      const wrongIndices = currentQuestion.options
        .map((_, idx) => idx)
        .filter((idx) => idx !== correctIdx);
      const shuffled = [...wrongIndices].sort(() => Math.random() - 0.5);
      const removeCount = Math.min(2, Math.max(1, wrongIndices.length - 1));

      setFiftyUsed(true);
      setEliminatedByStep((prev) => ({
        ...prev,
        [currentStep]: shuffled.slice(0, removeCount),
      }));
    } else {
      setHintUsed(true);
      setHintByStep((prev) => ({
        ...prev,
        [currentStep]: currentQuestion.hintText,
      }));
    }
  }

  // Tüm görev bitiminde resmi sunucu puanlamasını kaydet
  const handleFinalSubmit = useCallback(async () => {
    if (!allQuizAnswered || isSubmitting) return;
    setIsSubmitting(true);

    const answersArray = questions.map(
      (_, idx) => checkedMap[idx]?.selectedIndex ?? 0
    );
    const finalDuration = startedAtRef.current
      ? Math.max(5, Math.round((Date.now() - startedAtRef.current) / 1000))
      : Math.max(5, elapsedSeconds);
    setElapsedSeconds(finalDuration);

    try {
      const actionRes = await submitWebPracticeSession({
        moduleId,
        answers: answersArray,
        durationSeconds: finalDuration,
      });

      setResponse(actionRes);

      if (!actionRes.ok || !actionRes.result) {
        playSoftRetrySound(soundEnabled);
        pushToast({
          variant: "info",
          title: "Oturum Kaydedilemedi",
          description: actionRes.error ?? "Bir hata oluştu.",
        });
        return;
      }

      const res = actionRes.result;
      if (res.passed) {
        const isBig =
          res.scorePercent === 100 ||
          res.leveledUp ||
          res.unlockedBadges.length > 0 ||
          (res.issuedCertificates?.length ?? 0) > 0;

        fireCelebrationConfetti(isBig);
        if (isBig) {
          playLevelUpSound(soundEnabled);
        } else {
          playVictorySound(soundEnabled);
        }

        pushToast({
          variant: "xp",
          title: `+${res.earnedXp} XP & +${res.earnedCoins} Altın Kazanıldı!`,
          description: `Başarı oranı: %${res.scorePercent} · ${actionRes.earnedStars ?? 0} Yıldız · Yeni Bakiye: ${res.newCoins} Altın`,
        });

        if (res.streakFreezeUsed) {
          pushToast({
            variant: "info",
            title: "Seri Koruma Kalkanı Devreye Girdi!",
            description: `${res.currentStreak} günlük serin kurtarıldı (Kalan kalkan: ${res.remainingStreakFreezes}).`,
          });
        }

        if (res.leveledUp) {
          pushToast({
            variant: "level",
            title: `Seviye Atladın: Seviye ${res.newLevel}!`,
            description: `Yeni ünvanın: ${res.newLevelTitle}`,
          });
        }

        for (const badge of res.unlockedBadges) {
          pushToast({
            variant: "badge",
            title: `Yeni Rozet Açıldı: ${badge.name}!`,
            description: "Profilindeki rozet vitrinine eklendi.",
          });
        }

        for (const quest of res.completedQuests) {
          pushToast({
            variant: "xp",
            title: `Görev Tamamlandı: ${quest.title}`,
            description: `+${quest.rewardXp} bonus XP & +40 Altın hesabına eklendi.`,
          });
        }
      } else {
        playSoftRetrySound(soundEnabled);
        setShowReview(true);
        pushToast({
          variant: "info",
          title: `Başarı Oranı: %${res.scorePercent}`,
          description: "XP ve yıldız kazanmak için en az %60 başarı gerekiyor. Tekrar dene!",
        });
      }
    } catch {
      playSoftRetrySound(soundEnabled);
      pushToast({
        variant: "info",
        title: "Sunucu Bağlantı Hatası",
        description: "Lütfen sayfayı yenileyip tekrar deneyin.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [
    allQuizAnswered,
    checkedMap,
    elapsedSeconds,
    isSubmitting,
    moduleId,
    pushToast,
    questions,
    soundEnabled,
  ]);

  // Klavye kısayolları (Tur 3 canlı soru aşamasında 1-4 / A-D / Enter)
  useEffect(() => {
    if (
      !started ||
      stage !== "QUIZ" ||
      isCompleted ||
      isSubmitting ||
      !currentQuestion
    ) {
      return;
    }

    function onKeyDown(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (!currentCheck) {
        const key = e.key.toUpperCase();
        const numIdx = ["1", "2", "3", "4"].indexOf(key);
        const letterIdx = ["A", "B", "C", "D"].indexOf(key);
        const picked = numIdx >= 0 ? numIdx : letterIdx;

        if (picked >= 0 && picked < currentQuestion.options.length) {
          e.preventDefault();
          handleLockOption(picked);
        }
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();
        if (!isLastQuestion) {
          playUiClick(soundEnabled);
          setShowFloatingXp(false);
          setCurrentStep((s) => s + 1);
        } else if (allQuizAnswered) {
          void handleFinalSubmit();
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    allQuizAnswered,
    currentCheck,
    currentQuestion,
    handleFinalSubmit,
    handleLockOption,
    isCompleted,
    isLastQuestion,
    isSubmitting,
    soundEnabled,
    stage,
    started,
  ]);

  if (questions.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        Bu modül için henüz web pratik sorusu tanımlanmamış.
      </div>
    );
  }

  /* ==========================================================================
   * 1. BAŞLANGIÇ EKRANI — OYUN GÖREV BRİFİNGİ & SERBEST 3D LABORATUVAR SEKMESİ
   * ======================================================================== */
  if (!started) {
    return (
      <div className="space-y-4">
        {/* Sekme Anahtarı */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => {
                playUiClick(soundEnabled);
                setViewMode("MISSION");
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                viewMode === "MISSION"
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <Gamepad2 className="h-3.5 w-3.5" />
              Tam Oyun Görevi (XP + Yıldız)
            </button>
            <button
              type="button"
              onClick={() => {
                playUiClick(soundEnabled);
                setViewMode("FREE_LAB");
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                viewMode === "FREE_LAB"
                  ? "bg-cyan-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Serbest 3D Laboratuvar
            </button>
          </div>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? "Ses efektlerini kapat" : "Ses efektlerini aç"}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5 text-emerald-500" />
                Ses Açık
              </>
            ) : (
              <>
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
                Sessiz
              </>
            )}
          </button>
        </div>

        {viewMode === "FREE_LAB" ? (
          <div className="rounded-3xl border border-cyan-200/80 bg-white p-6 shadow-sm sm:p-7 dark:border-cyan-500/30 dark:bg-slate-900">
            <InteractiveMiniLab
              config={challengePack.lab}
              soundEnabled={soundEnabled}
              isCompleted={freeLabDone}
              onComplete={() => setFreeLabDone(true)}
            />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Deneyi tamamladıysan şimdi XP, Altın ve 3 Yıldız için Tam Oyun Görevine geç!
              </span>
              <button
                type="button"
                onClick={() => startMission("MIXED")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:from-indigo-500 hover:to-violet-500"
              >
                XP Görevine Devam Et
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative overflow-hidden rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-violet-50/70 p-6 shadow-sm sm:p-8 dark:border-indigo-500/30 dark:from-indigo-950/45 dark:via-slate-900 dark:to-violet-950/30"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200">
                <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                3 Aşamalı İnteraktif Oyun Modu
              </div>

              {/* Mevcut Yıldız Rekoru */}
              <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50/90 px-3 py-1 text-xs font-bold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200">
                {[1, 2, 3].map((n) => (
                  <Star
                    key={n}
                    className={`h-3.5 w-3.5 ${
                      n <= previousStars
                        ? "fill-amber-400 text-amber-500"
                        : "text-slate-300 dark:text-slate-600"
                    }`}
                  />
                ))}
                <span className="ml-1">
                  {bestScore !== null
                    ? `En İyi: %${bestScore}`
                    : "3 Yıldız Hedefi"}
                </span>
              </div>
            </div>

            <h2 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              3D WebGL Laboratuvar + Canlı Aksiyon Görevine Hazır mısın?
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Önce fareyle 360° döndürülebilen gerçek 3D simülasyon deneyini çöz, ardından Hızlı Refleks &amp; Kavram
              Eşleştirme turunu geç ve 3 can · kombo çarpanı · 50/50 &amp; ipucu jokerleriyle
              canlı bilgi turunu tamamlayıp 3 yıldızı kap!
            </p>

            {/* 3 Aşamalı Görev Yol Haritası */}
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-cyan-200/80 bg-white/90 p-3.5 dark:border-cyan-500/25 dark:bg-slate-950/65">
                <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  Aşama 1 · 3D WebGL Lab
                </p>
                <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                  {challengePack.lab.badge}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  360° döndürülebilir gerçek 3D deney
                </p>
              </div>
              <div className="rounded-2xl border border-violet-200/80 bg-white/90 p-3.5 dark:border-violet-500/25 dark:bg-slate-950/65">
                <p className="text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  Aşama 2 · Refleks &amp; Eşle
                </p>
                <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                  Doğru/Yanlış + 3&apos;lü Eşleştirme
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Hızlı karar &amp; bilimsel kavram bağlantısı
                </p>
              </div>
              <div className="rounded-2xl border border-amber-200/80 bg-white/90 p-3.5 dark:border-amber-500/25 dark:bg-slate-950/65">
                <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Aşama 3 · Canlı Tur ({questions.length} Soru)
                </p>
                <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                  +{baseXp} XP · +{baseCoins} Altın
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  3 Can · Kombo · 50/50 &amp; İpucu Jokeri
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <MagneticButton>
                <button
                  type="button"
                  onClick={() => startMission("LAB")}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  Tam Oyun Görevini Başlat
                </button>
              </MagneticButton>

              <button
                type="button"
                onClick={() => startMission("QUIZ")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white/90 px-4 py-3 text-xs font-bold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                Doğrudan Canlı Soru Turu
              </button>
            </div>
          </motion.div>
        )}
      </div>
    );
  }

  /* ==========================================================================
   * 2. SONUÇ & 3 YILDIZLI ÖDÜL ÖZETİ KARTI ("GÖREV TAMAMLANDI!")
   * ======================================================================== */
  if (isCompleted && response?.result) {
    const res = response.result;
    const earnedStars: StarCount =
      response.earnedStars ?? getModuleStars(res.scorePercent);

    return (
      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          className={`relative overflow-hidden rounded-3xl border p-6 shadow-lg sm:p-8 ${
            res.passed
              ? "border-emerald-300/80 bg-gradient-to-br from-emerald-50 via-white to-indigo-50/70 dark:border-emerald-500/35 dark:from-emerald-950/40 dark:via-slate-900 dark:to-indigo-950/35"
              : "border-amber-300/80 bg-gradient-to-br from-amber-50 via-white to-rose-50/50 dark:border-amber-500/35 dark:from-amber-950/35 dark:via-slate-900 dark:to-rose-950/20"
          }`}
        >
          {/* Animasyonlu 3 Yıldız Sahnesi */}
          <div className="mb-5 flex flex-col items-center justify-center rounded-2xl border border-amber-200/70 bg-white/80 py-5 dark:border-amber-500/25 dark:bg-slate-950/60">
            <div className="flex items-center gap-3">
              {[1, 2, 3].map((starIdx) => {
                const earned = starIdx <= earnedStars;
                return (
                  <motion.div
                    key={starIdx}
                    initial={
                      shouldReduceMotion ? false : { scale: 0, rotate: -35 }
                    }
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{
                      type: "spring",
                      stiffness: 320,
                      damping: 16,
                      delay: starIdx * 0.16,
                    }}
                    className={starIdx === 2 ? "-mt-3" : ""}
                  >
                    <Star
                      className={`h-11 w-11 sm:h-12 sm:w-12 ${
                        earned
                          ? "fill-amber-400 text-amber-500 drop-shadow-[0_0_14px_rgba(251,191,36,0.65)]"
                          : "text-slate-300 dark:text-slate-700"
                      }`}
                    />
                  </motion.div>
                );
              })}
            </div>
            <p className="mt-2 text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              {getStarLabel(earnedStars)}
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-2 text-[11px] font-semibold">
              {labCompleted ? (
                <span className="rounded-full bg-cyan-100 px-2.5 py-0.5 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-200">
                  ✓ 3D WebGL Lab
                </span>
              ) : null}
              {mixedSummary ? (
                <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200">
                  ✓ Refleks &amp; Eşleştirme
                </span>
              ) : null}
              {maxCombo >= 2 ? (
                <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-orange-800 dark:bg-orange-500/20 dark:text-orange-200">
                  🔥 En Yüksek Kombo: {maxCombo}x
                </span>
              ) : null}
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                ⏱ {formatClock(elapsedSeconds)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl shadow-md ${
                  res.passed
                    ? "bg-gradient-to-br from-emerald-500 to-teal-600 text-white"
                    : "bg-gradient-to-br from-amber-500 to-orange-600 text-white"
                }`}
              >
                {res.passed ? (
                  <Trophy className="h-6 w-6" aria-hidden="true" />
                ) : (
                  <RotateCcw className="h-6 w-6" aria-hidden="true" />
                )}
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl dark:text-white">
                  {res.passed
                    ? res.scorePercent === 100
                      ? "Tam İsabet! Ödüllerin Hesabına Eklendi"
                      : "Görev Tamamlandı! Harika İlerleme"
                    : "Geçme Sınırının Altında Kaldın (%60 Gerekli)"}
                </h2>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                  Canlı Soru Doğrusu: <strong>{response.correctCount}</strong> /{" "}
                  {response.totalQuestions} · Başarı Oranı:{" "}
                  <strong className="font-mono">%{res.scorePercent}</strong> · Kalan Can:{" "}
                  <strong className="text-rose-500">{"❤️".repeat(hearts) || "0"}</strong>
                </p>
              </div>
            </div>
          </div>

          {res.passed ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-indigo-200/80 bg-white/90 p-4 shadow-xs dark:border-indigo-500/30 dark:bg-slate-950/75">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Kazanılan XP
                </div>
                <p className="mt-1 font-mono text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">
                  +<AnimatedCounter value={res.earnedXp} suffix=" XP" />
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Toplam: {res.newTotalXp} XP
                </p>
              </div>

              <div className="rounded-2xl border border-amber-200/80 bg-white/90 p-4 shadow-xs dark:border-amber-500/30 dark:bg-slate-950/75">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-300">
                  <Coins className="h-4 w-4" aria-hidden="true" />
                  Quest Altını
                </div>
                <p className="mt-1 font-mono text-2xl font-extrabold text-amber-600 dark:text-amber-300">
                  +<AnimatedCounter value={res.earnedCoins} suffix=" Altın" />
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Yeni Bakiye: {res.newCoins} Altın
                </p>
              </div>

              <div className="rounded-2xl border border-orange-200/80 bg-white/90 p-4 shadow-xs dark:border-orange-500/30 dark:bg-slate-950/75">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-600 dark:text-orange-300">
                  <Flame className="h-4 w-4" aria-hidden="true" />
                  Günlük Seri
                </div>
                <p className="mt-1 font-mono text-2xl font-extrabold text-orange-600 dark:text-orange-300">
                  <AnimatedCounter value={res.currentStreak} suffix=" Gün" />
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Seviye {res.newLevel} · {res.newLevelTitle}
                </p>
              </div>
            </div>
          ) : null}

          <div className="mt-4 space-y-2.5">
            {res.leveledUp ? (
              <div className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-bold text-indigo-800 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                <Trophy className="h-4 w-4 shrink-0 text-amber-500" />
                Seviye Atladın! Yeni Seviye: Seviye {res.newLevel} ·{" "}
                {res.newLevelTitle}
              </div>
            ) : null}

            {res.streakFreezeUsed ? (
              <div className="flex items-center gap-2 rounded-xl border border-cyan-200 bg-cyan-50 px-4 py-2.5 text-xs font-bold text-cyan-800 dark:border-cyan-500/30 dark:bg-cyan-500/15 dark:text-cyan-200">
                <ShieldCheck className="h-4 w-4 shrink-0 text-cyan-500" />
                Seri Koruma Kalkanı devreye girdi ve {res.currentStreak} günlük
                serini kurtardı!
              </div>
            ) : null}

            {res.unlockedBadges.length > 0 ||
            res.completedQuests.length > 0 ||
            (res.issuedCertificates?.length ?? 0) > 0 ? (
              <div className="flex flex-wrap gap-2">
                {res.unlockedBadges.map((badge) => (
                  <span
                    key={badge.code}
                    className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100/90 px-3 py-1 text-xs font-bold text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/20 dark:text-amber-200"
                  >
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    Yeni Rozet: {badge.name}
                  </span>
                ))}
                {res.completedQuests.map((quest) => (
                  <span
                    key={quest.title}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-100/90 px-3 py-1 text-xs font-bold text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-500/20 dark:text-emerald-200"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Görev: {quest.title} (+{quest.rewardXp} XP)
                  </span>
                ))}
                {(res.issuedCertificates ?? []).map((cert) => (
                  <Link
                    key={cert.verifyCode}
                    href={`/certificates/${cert.verifyCode}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-violet-300 bg-violet-100/90 px-3 py-1 text-xs font-bold text-violet-900 hover:underline dark:border-violet-500/40 dark:bg-violet-500/20 dark:text-violet-200"
                  >
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    Yeni Sertifika: {cert.title} →
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-200/70 pt-5 dark:border-slate-800">
            <Link
              href="/arena"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:brightness-110"
            >
              <Zap className="h-3.5 w-3.5" aria-hidden="true" />
              60 sn Yıldırım Arenası
            </Link>
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-700"
            >
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              Profilim
            </Link>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              Mağaza
            </Link>
            <button
              type="button"
              onClick={() => startMission("LAB")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Tekrar Oyna
            </button>
            <button
              type="button"
              onClick={() => {
                playUiClick(soundEnabled);
                setShowReview((prev) => !prev);
              }}
              className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              {showReview ? (
                <>
                  Cevap Anahtarını Gizle
                  <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  Cevap Anahtarını İncele ({questions.length} Soru)
                  <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </motion.div>

        <AnimatePresence>
          {showReview && response.review ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Cevap Anahtarı ve Açıklamalar
              </h3>
              {questions.map((q, qIdx) => {
                const reviewItem = response.review?.[qIdx];
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {qIdx + 1}. {q.prompt}
                    </p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = reviewItem?.selectedIndex === optIdx;
                        const isCorrectOpt = reviewItem?.correctIndex === optIdx;
                        const isWrongSelected =
                          reviewItem && isSelected && !reviewItem.isCorrect;

                        let style =
                          "border-slate-200 bg-slate-50/70 text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400";
                        if (isCorrectOpt) {
                          style =
                            "border-emerald-500 bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200";
                        } else if (isWrongSelected) {
                          style =
                            "border-rose-500 bg-rose-50 font-semibold text-rose-800 dark:bg-rose-500/15 dark:text-rose-200";
                        }

                        return (
                          <div
                            key={`${q.id}-rev-${optIdx}`}
                            className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-xs sm:text-sm ${style}`}
                          >
                            <span>
                              <strong className="mr-1.5 font-mono">
                                {OPTION_LETTERS[optIdx] ?? optIdx + 1}.
                              </strong>
                              {opt}
                            </span>
                            {isCorrectOpt ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                            ) : isWrongSelected ? (
                              <XCircle className="h-4 w-4 shrink-0 text-rose-600" />
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                    {reviewItem ? (
                      <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                        <strong>Açıklama:</strong> {reviewItem.explanation}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    );
  }

  /* ==========================================================================
   * 3. AKTİF 3 AŞAMALI OYUN AKIŞI (3D LAB -> REFLEKS/EŞLEŞTİRME -> CANLI TUR)
   * ======================================================================== */
  const stageIndex = stage === "LAB" ? 1 : stage === "MIXED" ? 2 : 3;
  const quizProgress =
    questions.length > 0
      ? Math.round((answeredCount / questions.length) * 100)
      : 0;
  const overallProgress =
    stage === "LAB"
      ? labCompleted
        ? 30
        : 12
      : stage === "MIXED"
        ? 55
        : Math.round(60 + quizProgress * 0.4);

  const eliminatedForStep = eliminatedByStep[currentStep] ?? [];
  const hintForStep = hintByStep[currentStep];

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900">
      {/* Üst Canlı Oyun HUD Barı */}
      <div className="space-y-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* 3 Aşama Göstergesi */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "LAB", num: 1, label: "3D Lab" },
                { id: "MIXED", num: 2, label: "Refleks & Eşle" },
                { id: "QUIZ", num: 3, label: `Canlı Tur (${answeredCount}/${questions.length})` },
              ] as const
            ).map((s) => {
              const isCurrent = stage === s.id;
              const isDone = stageIndex > s.num;
              return (
                <span
                  key={s.id}
                  className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                    isCurrent
                      ? "bg-indigo-600 text-white shadow-xs"
                      : isDone
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {isDone ? <CheckCircle2 className="h-3 w-3" /> : <span>{s.num}.</span>}
                  {s.label}
                </span>
              );
            })}
          </div>

          {/* Sağ HUD: 3 Can, Kombo Alevi, Kronometre, Ses */}
          <div className="flex flex-wrap items-center gap-2">
            {stage === "QUIZ" ? (
              <>
                {/* 3 Kalp Can Göstergesi */}
                <div
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200/80 bg-rose-50/70 px-2.5 py-1 dark:border-rose-500/30 dark:bg-rose-500/10"
                  aria-label={`Kalan can: ${hearts} / ${MAX_HEARTS}`}
                >
                  {Array.from({ length: MAX_HEARTS }, (_, i) => {
                    const alive = i < hearts;
                    return (
                      <motion.span
                        key={i}
                        animate={alive ? { scale: 1 } : { scale: 0.75, opacity: 0.35 }}
                      >
                        <Heart
                          className={`h-3.5 w-3.5 ${
                            alive
                              ? "fill-rose-500 text-rose-500"
                              : "text-slate-400 dark:text-slate-600"
                          }`}
                        />
                      </motion.span>
                    );
                  })}
                </div>

                {/* Kombo Çarpanı */}
                <AnimatePresence mode="popLayout">
                  {combo >= 2 ? (
                    <motion.span
                      key={combo}
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.7, opacity: 0 }}
                      className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-2.5 py-1 font-mono text-xs font-extrabold text-white shadow-sm shadow-orange-500/30"
                    >
                      <Flame className="h-3.5 w-3.5 fill-current" />
                      {combo}x KOMBO
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </>
            ) : null}

            <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
              <Clock className="h-3.5 w-3.5 text-indigo-500" aria-hidden="true" />
              {formatClock(elapsedSeconds)}
            </span>

            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? "Ses efektlerini kapat" : "Ses efektlerini aç"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
            >
              {soundEnabled ? (
                <Volume2 className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <VolumeX className="h-3.5 w-3.5 text-slate-400" />
              )}
            </button>
          </div>
        </div>

        <LevelProgressBar
          percent={overallProgress}
          barClassName="bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500"
          trackClassName="h-2"
        />
      </div>

      {/* AŞAMA 1: İNTERAKTİF 3D WEBGL LABORATUVAR */}
      {stage === "LAB" ? (
        <div className="pt-5">
          <InteractiveMiniLab
            config={challengePack.lab}
            soundEnabled={soundEnabled}
            isCompleted={labCompleted}
            onComplete={() => setLabCompleted(true)}
          />
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                playUiClick(soundEnabled);
                setStage("MIXED");
              }}
              className="text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
            >
              {labCompleted ? "" : "Deneyi şimdilik atla →"}
            </button>

            {labCompleted ? (
              <MagneticButton strength={0.18}>
                <button
                  type="button"
                  onClick={() => {
                    playUiClick(soundEnabled);
                    setStage("MIXED");
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/25 hover:from-indigo-500 hover:to-violet-500"
                >
                  Aşama 2: Refleks &amp; Eşleştirmeye Geç
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </MagneticButton>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* AŞAMA 2: HIZLI REFLEKS (DOĞRU/YANLIŞ) + 3'LÜ KAVRAM EŞLEŞTİRME */}
      {stage === "MIXED" ? (
        <div className="pt-5">
          <MixedChallengeStage
            trueFalse={challengePack.trueFalse}
            matchPairs={challengePack.matchPairs}
            soundEnabled={soundEnabled}
            onComplete={(summary) => {
              setMixedSummary(summary);
            }}
          />

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                playUiClick(soundEnabled);
                setStage("QUIZ");
              }}
              className="text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400"
            >
              {mixedSummary ? "" : "Canlı Soru Turuna geç →"}
            </button>

            {mixedSummary ? (
              <MagneticButton strength={0.18}>
                <button
                  type="button"
                  onClick={() => {
                    playUiClick(soundEnabled);
                    setStage("QUIZ");
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-500/25 hover:from-emerald-400 hover:to-teal-500"
                >
                  Aşama 3: Canlı Soru Turunu Başlat!
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </MagneticButton>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* AŞAMA 3: CANLI AKSİYON SORU TURU */}
      {stage === "QUIZ" && currentQuestion ? (
        <div className="relative pt-5">
          {/* Uçan +XP Animasyonu */}
          <AnimatePresence>
            {showFloatingXp && currentCheck?.isCorrect ? (
              <motion.div
                key={`fxp-${floatingXpKey}`}
                initial={{ opacity: 0, y: 12, scale: 0.75 }}
                animate={{ opacity: [0, 1, 1, 0], y: -38, scale: 1.08 }}
                transition={{ duration: 1.15, ease: "easeOut" }}
                className="pointer-events-none absolute top-2 right-6 z-20 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 px-3 py-1 font-mono text-xs font-extrabold text-white shadow-lg shadow-emerald-500/40"
              >
                <Sparkles className="h-3.5 w-3.5" />
                +{Math.round(baseXp / Math.max(1, questions.length))} XP
                {combo >= 2 ? ` · ${combo}x!` : ""}
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Joker Çubuğu (50/50 ve Bilimsel İpucu) */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Soru {currentStep + 1} / {questions.length} · Sunucu Doğrulamalı Anlık Kontrol
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={fiftyUsed || Boolean(currentCheck)}
                onClick={() => handleUseLifeline("FIFTY_FIFTY")}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  fiftyUsed
                    ? "border-slate-200 bg-slate-100 text-slate-400 line-through dark:border-slate-800 dark:bg-slate-900"
                    : "border-cyan-300 bg-cyan-50 text-cyan-800 hover:bg-cyan-100 disabled:opacity-50 dark:border-cyan-500/35 dark:bg-cyan-500/15 dark:text-cyan-200"
                }`}
              >
                <Split className="h-3.5 w-3.5" />
                50 / 50 Joker
              </button>

              <button
                type="button"
                disabled={hintUsed || Boolean(currentCheck)}
                onClick={() => handleUseLifeline("HINT")}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  hintUsed
                    ? "border-slate-200 bg-slate-100 text-slate-400 line-through dark:border-slate-800 dark:bg-slate-900"
                    : "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200"
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" />
                Bilimsel İpucu
              </button>
            </div>
          </div>

          {/* İpucu Kutusu */}
          {hintForStep ? (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 flex items-start gap-2 rounded-2xl border border-amber-300/80 bg-amber-50/90 px-4 py-3 text-xs text-amber-900 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-200"
            >
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <span>
                <strong>Bilimsel İpucu:</strong> {hintForStep}
              </span>
            </motion.div>
          ) : null}

          {/* Soru Kartı */}
          <motion.div
            key={`${currentQuestion.id}-${shakeCardKey}`}
            initial={shouldReduceMotion ? false : { opacity: 0, x: 24 }}
            animate={
              shakeCardKey > 0 && currentCheck && !currentCheck.isCorrect
                ? { opacity: 1, x: [0, -9, 9, -6, 6, 0] }
                : { opacity: 1, x: 0 }
            }
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-950/70">
              <p className="text-base font-bold leading-relaxed text-slate-900 sm:text-lg dark:text-white">
                {currentQuestion.prompt}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {currentQuestion.options.map((option, optIdx) => {
                const isEliminated = eliminatedForStep.includes(optIdx);
                const isSelected = currentCheck?.selectedIndex === optIdx;
                const isCorrectOpt = currentCheck?.correctIndex === optIdx;
                const isWrongSelected =
                  Boolean(currentCheck) && isSelected && !currentCheck?.isCorrect;

                let cardStyle =
                  "border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-100 dark:hover:border-indigo-500/60";
                if (isEliminated && !currentCheck) {
                  cardStyle =
                    "pointer-events-none border-dashed border-slate-200 bg-slate-100/50 text-slate-400 line-through opacity-35 dark:border-slate-800 dark:bg-slate-900/40";
                } else if (isCorrectOpt) {
                  cardStyle =
                    "border-emerald-500 bg-emerald-50 text-emerald-900 shadow-md shadow-emerald-500/15 dark:border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-100";
                } else if (isWrongSelected) {
                  cardStyle =
                    "border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-400 dark:bg-rose-500/20 dark:text-rose-100";
                } else if (currentCheck) {
                  cardStyle =
                    "border-slate-200 bg-slate-50/60 text-slate-500 opacity-60 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-400";
                }

                return (
                  <motion.button
                    key={`${currentQuestion.id}-opt-${optIdx}`}
                    type="button"
                    disabled={Boolean(currentCheck) || isEliminated}
                    whileTap={
                      shouldReduceMotion || Boolean(currentCheck)
                        ? undefined
                        : { scale: 0.985 }
                    }
                    onClick={() => handleLockOption(optIdx)}
                    className={`group flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-sm transition ${cardStyle}`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-extrabold ${
                        isCorrectOpt
                          ? "bg-emerald-500 text-white"
                          : isWrongSelected
                            ? "bg-rose-500 text-white"
                            : "bg-slate-100 text-slate-600 group-hover:bg-indigo-100 group-hover:text-indigo-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {OPTION_LETTERS[optIdx] ?? optIdx + 1}
                    </span>
                    <span className="flex-1 font-medium">{option}</span>
                    {isCorrectOpt ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                    ) : isWrongSelected ? (
                      <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                    ) : null}
                  </motion.button>
                );
              })}
            </div>

            {/* Anlık Bilimsel Açıklama Bannerı */}
            {currentCheck ? (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-2xl border p-4 text-xs leading-relaxed sm:text-sm ${
                  currentCheck.isCorrect
                    ? "border-emerald-300 bg-emerald-50/90 text-emerald-900 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200"
                    : "border-rose-300 bg-rose-50/90 text-rose-900 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200"
                }`}
              >
                <strong className="font-extrabold">
                  {currentCheck.isCorrect
                    ? "✓ Doğru Cevap! "
                    : "✗ Yanlış Cevap (-1 Can) · "}
                </strong>
                {currentCheck.explanation}
              </motion.div>
            ) : null}
          </motion.div>

          {/* Hata Mesajı (Cooldown vb.) */}
          {response && !response.ok ? (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{response.error}</span>
            </div>
          ) : null}

          {/* Alt Navigasyon */}
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <span className="text-[11px] text-slate-400">
              Klavye: <kbd className="rounded bg-slate-100 px-1 py-0.5 font-mono dark:bg-slate-800">A–D</kbd> seç ·{" "}
              <kbd className="rounded bg-slate-100 px-1 py-0.5 font-mono dark:bg-slate-800">Enter</kbd> devam
            </span>

            {!isLastQuestion ? (
              <button
                type="button"
                disabled={!currentCheck}
                onClick={() => {
                  playUiClick(soundEnabled);
                  setShowFloatingXp(false);
                  setCurrentStep((s) => s + 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Sonraki Soru
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <MagneticButton strength={0.18}>
                <button
                  type="button"
                  disabled={!allQuizAnswered || isSubmitting}
                  onClick={() => void handleFinalSubmit()}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-500/25 transition hover:from-emerald-400 hover:to-teal-500 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  {isSubmitting
                    ? "Ödüller Hesaplanıyor..."
                    : "Görevi Tamamla & Yıldızları Al"}
                </button>
              </MagneticButton>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
