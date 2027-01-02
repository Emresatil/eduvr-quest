"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import confetti from "canvas-confetti";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Coins,
  Flame,
  Loader2,
  Play,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from "lucide-react";
import {
  submitArenaRunAction,
  type ArenaSubmitResponse,
} from "@/app/actions/arena";
import { useToast } from "@/components/gamification/ToastProvider";
import { AnimatedCounter } from "@/components/ui/motion/AnimatedCounter";
import { MagneticButton } from "@/components/ui/motion/MagneticButton";
import {
  computeOptionDigest,
  resolveCorrectIndexFromDigest,
} from "@/lib/answer-digest";
import { getArenaRank } from "@/lib/game-utils";
import { VISUAL_ASSETS } from "@/lib/visual-assets";
import {
  playCorrectSound,
  playLevelUpSound,
  playSoftRetrySound,
  playTickSound,
  playUiClick,
  playVictorySound,
  playWrongSound,
} from "@/lib/sound-effects";

export interface ArenaQuestionItem {
  moduleId: string;
  moduleTitle: string;
  category: "SCIENCE" | "MATH" | "LANGUAGE" | "ENGINEERING";
  questionId: string;
  prompt: string;
  options: string[];
  checkToken: string;
}

export interface ArenaRecentRun {
  id: string;
  amount: number;
  reason: string;
  createdAtIso: string;
}

type CategoryFilter = "ALL" | "SCIENCE" | "MATH" | "LANGUAGE" | "ENGINEERING";

const ARENA_DURATION_SECONDS = 60;
const OPTION_LETTERS = ["A", "B", "C", "D"];
const SFX_STORAGE_KEY = "eduvr-sfx";

const CATEGORY_TABS: Array<{ key: CategoryFilter; label: string }> = [
  { key: "ALL", label: "Tüm Alanlar (Karışık)" },
  { key: "SCIENCE", label: "Fen Bilimleri" },
  { key: "MATH", label: "Matematik" },
  { key: "ENGINEERING", label: "Mühendislik" },
  { key: "LANGUAGE", label: "Dil & İletişim" },
];

export function ArenaClient({
  pool,
  digestSalt,
  isAuthenticated,
  recentRuns,
  bestArenaXp,
}: {
  pool: ArenaQuestionItem[];
  digestSalt: string;
  isAuthenticated: boolean;
  recentRuns: ArenaRecentRun[];
  bestArenaXp: number;
}) {
  const { pushToast } = useToast();
  const shouldReduceMotion = useReducedMotion();

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      return window.localStorage.getItem(SFX_STORAGE_KEY) !== "off";
    } catch {
      return true;
    }
  });

  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const [phase, setPhase] = useState<"LOBBY" | "PLAYING" | "FINISHED">("LOBBY");
  const [deck, setDeck] = useState<ArenaQuestionItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeftMs, setTimeLeftMs] = useState(ARENA_DURATION_SECONDS * 1000);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [timeBonusBannerKey, setTimeBonusBannerKey] = useState(0);
  const [showTimeBonus, setShowTimeBonus] = useState(false);

  const [flashState, setFlashState] = useState<{
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
  } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<ArenaSubmitResponse | null>(null);

  // Refs for accurate timer & submission
  const deadlineRef = useRef<number>(0);
  const startedAtRef = useRef<number>(0);
  const lastTickSecRef = useRef<number>(ARENA_DURATION_SECONDS);
  const answersRef = useRef<
    Array<{ moduleId: string; questionId: string; selectedIndex: number }>
  >([]);
  const finishedRef = useRef<boolean>(false);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const filteredPool = useMemo(() => {
    if (categoryFilter === "ALL") return pool;
    return pool.filter((q) => q.category === categoryFilter);
  }, [categoryFilter, pool]);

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

  const finalizeRun = useCallback(async () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }

    setPhase("FINISHED");
    setIsSubmitting(true);

    const durationSeconds = Math.max(
      1,
      Math.round((Date.now() - startedAtRef.current) / 1000)
    );

    try {
      const res = await submitArenaRunAction({
        answers: answersRef.current,
        durationSeconds,
        categoryFilter,
      });

      setResult(res);

      if (!res.ok) {
        playSoftRetrySound(soundEnabled);
        pushToast({
          variant: "info",
          title: "Arena Sonucu Kaydedilemedi",
          description: res.error ?? "Lütfen tekrar deneyin.",
        });
        return;
      }

      const isTopRank = res.rank === "S" || res.rank === "A" || res.leveledUp;
      if ((res.correctCount ?? 0) > 0) {
        if (isTopRank) {
          playLevelUpSound(soundEnabled);
          try {
            confetti({
              particleCount: 95,
              spread: 85,
              origin: { y: 0.6 },
            });
          } catch {
            // Sessiz geç
          }
        } else {
          playVictorySound(soundEnabled);
        }
      } else {
        playSoftRetrySound(soundEnabled);
      }

      if (res.savedToAccount && (res.earnedXp ?? 0) > 0) {
        pushToast({
          variant: "xp",
          title: `Arena Tamamlandı: +${res.earnedXp} XP & +${res.earnedCoins} Altın!`,
          description: `Rütbe ${res.rank} (${res.rankTitle}) · ${res.correctCount}/${res.answeredCount} doğru`,
        });

        if (res.leveledUp) {
          pushToast({
            variant: "level",
            title: `Seviye Atladın: Seviye ${res.newLevel}!`,
            description: `Yeni ünvanın: ${res.newLevelTitle}`,
          });
        }
      }
    } catch {
      playSoftRetrySound(soundEnabled);
      pushToast({
        variant: "info",
        title: "Sunucu Hatası",
        description: "Arena sonucu gönderilirken bir hata oluştu.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [categoryFilter, pushToast, soundEnabled]);

  function startRun() {
    if (filteredPool.length === 0) return;
    playUiClick(soundEnabled);

    // Fisher-Yates karıştırma (yalnızca olay anında çalışır)
    const shuffled = [...filteredPool];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const now = Date.now();
    startedAtRef.current = now;
    deadlineRef.current = now + ARENA_DURATION_SECONDS * 1000;
    lastTickSecRef.current = ARENA_DURATION_SECONDS;
    answersRef.current = [];
    finishedRef.current = false;

    setDeck(shuffled);
    setCurrentIndex(0);
    setTimeLeftMs(ARENA_DURATION_SECONDS * 1000);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setAnsweredCount(0);
    setShowTimeBonus(false);
    setFlashState(null);
    setResult(null);
    setPhase("PLAYING");
  }

  // 60 Saniye Canlı Geri Sayım
  useEffect(() => {
    if (phase !== "PLAYING") return;

    const timer = setInterval(() => {
      const remaining = Math.max(0, deadlineRef.current - Date.now());
      setTimeLeftMs(remaining);

      const sec = Math.ceil(remaining / 1000);
      if (sec !== lastTickSecRef.current) {
        lastTickSecRef.current = sec;
        if (sec > 0 && sec <= 10) {
          playTickSound(soundEnabled, sec <= 5);
        }
      }

      if (remaining <= 0) {
        clearInterval(timer);
        void finalizeRun();
      }
    }, 150);

    return () => clearInterval(timer);
  }, [finalizeRun, phase, soundEnabled]);

  // Temizlik
  useEffect(() => {
    return () => {
      if (advanceTimerRef.current) {
        clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const currentQuestion = deck[currentIndex];

  const handleAnswer = useCallback(
    (optionIdx: number) => {
      if (
        phase !== "PLAYING" ||
        !currentQuestion ||
        flashState !== null ||
        finishedRef.current
      ) {
        return;
      }

      // 0ms anlık tuzlu özet kontrolü (sıfır ağ gecikmesi!)
      const qKey = `${currentQuestion.moduleId}:${currentQuestion.questionId}`;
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

      answersRef.current.push({
        moduleId: currentQuestion.moduleId,
        questionId: currentQuestion.questionId,
        selectedIndex: optionIdx,
      });

      setAnsweredCount((c) => c + 1);
      setFlashState({
        selectedIndex: optionIdx,
        correctIndex,
        isCorrect,
      });

      if (isCorrect) {
        const nextCombo = combo + 1;
        setCorrectCount((c) => c + 1);
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        playCorrectSound(soundEnabled, nextCombo);

        // Her 3'lü kombo serisinde +3 saniye bonus süre!
        if (nextCombo % 3 === 0) {
          deadlineRef.current += 3000;
          setTimeLeftMs((prev) => prev + 3000);
          setTimeBonusBannerKey((k) => k + 1);
          setShowTimeBonus(true);
        }
      } else {
        setCombo(0);
        playWrongSound(soundEnabled);
      }

      advanceTimerRef.current = setTimeout(() => {
        if (finishedRef.current) return;
        setFlashState(null);
        if (currentIndex + 1 >= deck.length) {
          void finalizeRun();
        } else {
          setCurrentIndex((idx) => idx + 1);
        }
      }, 480);
    },
    [
      combo,
      currentIndex,
      currentQuestion,
      deck.length,
      digestSalt,
      finalizeRun,
      flashState,
      phase,
      soundEnabled,
    ]
  );

  // Klavye kısayolları (A-D / 1-4)
  useEffect(() => {
    if (phase !== "PLAYING" || !currentQuestion) return;

    function onKeyDown(e: KeyboardEvent) {
      const key = e.key.toUpperCase();
      const numIdx = ["1", "2", "3", "4"].indexOf(key);
      const letterIdx = ["A", "B", "C", "D"].indexOf(key);
      const picked = numIdx >= 0 ? numIdx : letterIdx;
      if (picked >= 0 && picked < currentQuestion.options.length) {
        e.preventDefault();
        handleAnswer(picked);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentQuestion, handleAnswer, phase]);

  /* ==========================================================================
   * 1. LOBİ EKRANI
   * ======================================================================== */
  if (phase === "LOBBY") {
    return (
      <div className="space-y-8">
        <div className="relative overflow-hidden rounded-3xl border border-amber-300/60 bg-slate-950 p-6 text-white shadow-xl sm:p-10">
          <Image
            src={VISUAL_ASSETS.ARENA_BANNER}
            alt="60 Saniye Yıldırım Arenası 3B Colosseum"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 960px"
            className="pointer-events-none object-cover opacity-50"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-950/90 via-indigo-950/75 to-slate-950/85" />

          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-3.5 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-400/35">
              <Zap className="h-3.5 w-3.5 fill-current" />
              60 SANİYE YILDIRIM ARENASI · ARCADE MODU
            </div>

            <button
              type="button"
              onClick={toggleSound}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                  Ses Açık
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-slate-300" />
                  Sessiz
                </>
              )}
            </button>
          </div>

          <h1 className="relative mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Zamana Karşı Bilim &amp; VR Hız Düellosu
          </h1>
          <p className="relative mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Tüm 27 modülden karışık gelen soruları 60 saniyede seri şekilde çöz!
            Her doğru cevap kombonu büyütür, her 3&apos;lü seride{" "}
            <strong className="text-amber-300">+3 saniye bonus süre</strong>{" "}
            eklenir ve süre bittiğinde sunucu onaylı XP + Quest Altını kazanırsın.
          </p>

          {/* Kural Kartları */}
          <div className="relative mt-6 grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur">
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                Süre &amp; Kombo
              </p>
              <p className="mt-1 text-sm font-extrabold">60 sn (+3 sn / 3x Seri)</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur">
              <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                Ödül Havuzu
              </p>
              <p className="mt-1 text-sm font-extrabold">250 XP &amp; 100 Altın&apos;a kadar</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur">
              <p className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
                Soru Havuzu
              </p>
              <p className="mt-1 text-sm font-extrabold">{filteredPool.length} Aktif Soru</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                En İyi Arena Rekorun
              </p>
              <p className="mt-1 font-mono text-sm font-extrabold">
                {bestArenaXp > 0 ? `+${bestArenaXp} XP` : "Henüz Yok"}
              </p>
            </div>
          </div>

          {/* Alan Filtresi */}
          <div className="relative mt-6">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              Arena Kategorisi Seç
            </p>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    playUiClick(soundEnabled);
                    setCategoryFilter(tab.key);
                  }}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    categoryFilter === tab.key
                      ? "bg-amber-400 text-slate-950 shadow-md shadow-amber-400/25"
                      : "border border-white/15 bg-white/5 text-slate-200 hover:bg-white/15"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Başlat Butonu */}
          <div className="relative mt-7 flex flex-wrap items-center gap-4">
            <MagneticButton strength={0.2}>
              <button
                type="button"
                disabled={filteredPool.length === 0}
                onClick={startRun}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 px-7 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl shadow-orange-500/30 transition hover:brightness-110 disabled:opacity-50"
              >
                <Play className="h-4 w-4 fill-current" />
                60 Saniyeyi Başlat!
              </button>
            </MagneticButton>

            {!isAuthenticated ? (
              <span className="text-xs text-amber-200/90">
                Misafir modunda deneyebilirsin; XP &amp; Altın kazanmak için{" "}
                <Link href="/login?callbackUrl=/arena" className="font-bold underline">
                  giriş yap
                </Link>
                .
              </span>
            ) : (
              <span className="text-xs text-slate-300">
                Klavye ipucu: <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono">1–4</kbd> veya{" "}
                <kbd className="rounded bg-white/15 px-1.5 py-0.5 font-mono">A–D</kbd> ile ışık hızında yanıtla!
              </span>
            )}
          </div>
        </div>

        {/* Son Arena Koşuları */}
        {recentRuns.length > 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <Trophy className="h-4 w-4 text-amber-500" />
              Son Yıldırım Arenası Skorların
            </h2>
            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
              {recentRuns.map((run) => (
                <div
                  key={run.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {run.reason}
                  </span>
                  <span className="rounded-full bg-indigo-50 px-3 py-1 font-mono text-xs font-extrabold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
                    +{run.amount} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  /* ==========================================================================
   * 2. BİTİŞ & RÜTBE ÖZET EKRANI
   * ======================================================================== */
  if (phase === "FINISHED") {
    const accuracy =
      result?.accuracyPercent ??
      (answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0);
    const displayCorrect = result?.correctCount ?? correctCount;
    const displayAnswered = result?.answeredCount ?? answeredCount;
    const displayCombo = result?.maxCombo ?? maxCombo;
    const rankMeta = getArenaRank(displayCorrect, accuracy);

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="overflow-hidden rounded-3xl border border-indigo-200 bg-white p-6 shadow-lg sm:p-9 dark:border-indigo-500/30 dark:bg-slate-900"
      >
        {isSubmitting ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
            <p className="mt-4 text-base font-bold text-slate-900 dark:text-white">
              Cevapların Sunucuda Doğrulanıyor...
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              XP, Quest Altını ve Arena Rütben hesaplanıyor.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col items-center text-center">
              <motion.div
                initial={shouldReduceMotion ? false : { scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 16 }}
                className={`flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br ${rankMeta.accentClass} text-5xl font-black text-white shadow-xl`}
              >
                {result?.rank ?? rankMeta.rank}
              </motion.div>
              <span className="mt-3 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:bg-amber-500/20 dark:text-amber-200">
                Rütbe {result?.rank ?? rankMeta.rank} · {result?.rankTitle ?? rankMeta.title}
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
                Süre Doldu! Yıldırım Turu Özeti
              </h2>
            </div>

            {result && !result.ok ? (
              <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{result.error}</span>
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center dark:border-slate-800 dark:bg-slate-950/70">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Doğru / Cevaplanan
                </p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
                  {displayCorrect} / {displayAnswered}
                </p>
                <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  %{accuracy} İsabet
                </p>
              </div>

              <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4 text-center dark:border-orange-500/30 dark:bg-orange-500/10">
                <p className="text-xs font-semibold text-orange-700 dark:text-orange-300">
                  En Yüksek Kombo
                </p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-orange-600 dark:text-orange-300">
                  {displayCombo}x
                </p>
                <p className="text-[11px] text-orange-700/80 dark:text-orange-200/70">
                  Seri Çarpanı
                </p>
              </div>

              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-center dark:border-indigo-500/30 dark:bg-indigo-500/10">
                <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  Kazanılan XP
                </p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">
                  +<AnimatedCounter value={result?.earnedXp ?? 0} suffix=" XP" />
                </p>
                <p className="text-[11px] text-indigo-600/80 dark:text-indigo-300/70">
                  {result?.savedToAccount ? "Hesaba işlendi" : "Giriş gerekli"}
                </p>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-center dark:border-amber-500/30 dark:bg-amber-500/10">
                <p className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                  <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                  Quest Altını
                </p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-amber-600 dark:text-amber-300">
                  +<AnimatedCounter value={result?.earnedCoins ?? 0} suffix=" Altın" />
                </p>
                <p className="text-[11px] text-amber-700/80 dark:text-amber-200/70">
                  Mağazada harcanabilir
                </p>
              </div>
            </div>

            {!isAuthenticated ? (
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 text-center text-sm text-indigo-900 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-200">
                Bu tur misafir modunda oynandı. XP ve Altın ödüllerini toplamak için{" "}
                <Link href="/login?callbackUrl=/arena" className="font-bold underline">
                  hemen giriş yap!
                </Link>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <MagneticButton strength={0.18}>
                <button
                  type="button"
                  onClick={startRun}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-3 text-xs font-extrabold text-white shadow-md shadow-orange-500/25 hover:brightness-110"
                >
                  <RotateCcw className="h-4 w-4" />
                  Tekrar Oyna (60 sn)
                </button>
              </MagneticButton>
              <Link
                href="/shop"
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-5 py-3 text-xs font-bold text-amber-900 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-200"
              >
                <ShoppingBag className="h-4 w-4" />
                Mağazada Harca
              </Link>
              <Link
                href="/leaderboard"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-5 py-3 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              >
                <Trophy className="h-4 w-4 text-indigo-500" />
                Liderlik Tablosu
              </Link>
            </div>
          </div>
        )}
      </motion.div>
    );
  }

  /* ==========================================================================
   * 3. AKTİF 60 SANİYE YILDIRIM TURU
   * ======================================================================== */
  const secondsLeft = Math.ceil(timeLeftMs / 1000);
  const timerRatio = Math.min(
    100,
    Math.max(0, (timeLeftMs / (ARENA_DURATION_SECONDS * 1000)) * 100)
  );
  const isUrgent = secondsLeft <= 10;
  const isWarning = secondsLeft <= 20 && secondsLeft > 10;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-lg sm:p-7 dark:border-slate-800 dark:bg-slate-900">
      {/* +3 sn Kombo Bonus Uçuşu */}
      <AnimatePresence>
        {showTimeBonus ? (
          <motion.div
            key={`tb-${timeBonusBannerKey}`}
            initial={{ opacity: 0, y: 12, scale: 0.7 }}
            animate={{ opacity: [0, 1, 1, 0], y: -26, scale: 1.08 }}
            transition={{ duration: 1.2 }}
            onAnimationComplete={() => setShowTimeBonus(false)}
            className="pointer-events-none absolute top-4 right-8 z-20 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 px-3.5 py-1 font-mono text-xs font-extrabold text-white shadow-lg"
          >
            <Sparkles className="h-3.5 w-3.5" />
            +3 SANİYE KOMBO BONUSU!
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Üst Arcade HUD */}
      <div className="space-y-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <motion.span
              animate={isUrgent ? { scale: [1, 1.08, 1] } : { scale: 1 }}
              transition={{ duration: 0.5, repeat: isUrgent ? Infinity : 0 }}
              className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 font-mono text-lg font-black shadow-xs ${
                isUrgent
                  ? "bg-rose-600 text-white shadow-rose-500/35"
                  : isWarning
                    ? "bg-amber-500 text-slate-950"
                    : "bg-indigo-600 text-white"
              }`}
            >
              <Clock className="h-4 w-4" />
              {secondsLeft}s
            </motion.span>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-xl bg-emerald-50 px-3 py-1.5 font-mono text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                ✓ {correctCount} Doğru
              </span>

              {combo >= 2 ? (
                <span className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-3 py-1.5 font-mono text-xs font-extrabold text-white shadow-xs">
                  <Flame className="h-3.5 w-3.5 fill-current" />
                  {combo}x KOMBO
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundEnabled ? "Sesi kapat" : "Sesi aç"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-emerald-500" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" />
              )}
            </button>
            <button
              type="button"
              onClick={() => void finalizeRun()}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
            >
              Turu Bitir
            </button>
          </div>
        </div>

        {/* Geri Sayım Enerji Çubuğu */}
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            style={{ width: `${timerRatio}%` }}
            className={`h-full rounded-full transition-[width] duration-150 ${
              isUrgent
                ? "bg-gradient-to-r from-rose-500 to-red-600"
                : isWarning
                  ? "bg-gradient-to-r from-amber-400 to-orange-500"
                  : "bg-gradient-to-r from-cyan-400 via-indigo-500 to-fuchsia-500"
            }`}
          />
        </div>
      </div>

      {/* Aktif Soru */}
      {currentQuestion ? (
        <motion.div
          key={`${currentQuestion.moduleId}-${currentQuestion.questionId}`}
          initial={shouldReduceMotion ? false : { opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
          className="mt-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="rounded-full bg-indigo-50 px-3 py-1 font-bold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
              {currentQuestion.moduleTitle}
            </span>
            <span className="font-mono text-slate-400">
              Soru #{currentIndex + 1} · Kalan Havuz: {deck.length - currentIndex}
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/85 p-5 dark:border-slate-800 dark:bg-slate-950/75">
            <p className="text-base font-bold leading-relaxed text-slate-900 sm:text-lg dark:text-white">
              {currentQuestion.prompt}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {currentQuestion.options.map((opt, optIdx) => {
              const isCorrectOpt = flashState?.correctIndex === optIdx;
              const isWrongSelected =
                Boolean(flashState) &&
                flashState?.selectedIndex === optIdx &&
                !flashState?.isCorrect;

              let btnClass =
                "border-slate-200 bg-white text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-100 dark:hover:border-indigo-500";
              if (isCorrectOpt) {
                btnClass =
                  "border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-100";
              } else if (isWrongSelected) {
                btnClass =
                  "border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-400 dark:bg-rose-500/20 dark:text-rose-100";
              }

              return (
                <button
                  key={`${currentQuestion.questionId}-${optIdx}`}
                  type="button"
                  disabled={flashState !== null}
                  onClick={() => handleAnswer(optIdx)}
                  className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-medium transition active:scale-[0.985] ${btnClass}`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 font-mono text-xs font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {OPTION_LETTERS[optIdx] ?? optIdx + 1}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {isCorrectOpt ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  ) : isWrongSelected ? (
                    <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                  ) : null}
                </button>
              );
            })}
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
