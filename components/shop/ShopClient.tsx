"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Coins,
  Crown,
  Eye,
  Flame,
  Lock,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { playLevelUpSound, playUiClick } from "@/lib/sound-effects";
import {
  buyShopItemAction,
  equipShopItemAction,
  unequipShopItemAction,
} from "@/app/actions/shop";
import { LevelAvatar } from "@/components/gamification/LevelAvatar";
import { useToast } from "@/components/gamification/ToastProvider";
import { AnimatedCounter } from "@/components/ui/motion/AnimatedCounter";
import { MotionReveal } from "@/components/ui/motion/MotionReveal";
import { SpotlightCard } from "@/components/ui/motion/SpotlightCard";
import {
  COIN_RULES,
  getTitleMeta,
  type ShopItemCategoryKey,
  type ShopRarity,
} from "@/lib/shop-config";

export interface ShopItemView {
  id: string;
  code: string;
  name: string;
  description: string;
  category: ShopItemCategoryKey;
  priceCoins: number;
  rarity: ShopRarity;
  previewValue: string;
}

export interface ShopPlayerProfile {
  name: string;
  level: number;
  levelTitle: string;
  coins: number;
  currentStreak: number;
  streakFreezes: number;
  equippedFrame: string | null;
  equippedTitle: string | null;
  ownedCodes: string[];
}

const RARITY_META: Record<
  ShopRarity,
  { label: string; badgeClass: string; spotlight: string; border: string }
> = {
  COMMON: {
    label: "Standart",
    badgeClass:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    spotlight: "rgba(148, 163, 184, 0.12)",
    border: "rgba(148, 163, 184, 0.35)",
  },
  RARE: {
    label: "Nadir",
    badgeClass:
      "bg-sky-50 text-sky-700 ring-1 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30",
    spotlight: "rgba(56, 189, 248, 0.14)",
    border: "rgba(56, 189, 248, 0.5)",
  },
  EPIC: {
    label: "Epik",
    badgeClass:
      "bg-fuchsia-50 text-fuchsia-700 ring-1 ring-fuchsia-200 dark:bg-fuchsia-500/15 dark:text-fuchsia-300 dark:ring-fuchsia-500/30",
    spotlight: "rgba(217, 70, 239, 0.15)",
    border: "rgba(217, 70, 239, 0.55)",
  },
  LEGENDARY: {
    label: "Efsanevi",
    badgeClass:
      "bg-amber-50 text-amber-800 ring-1 ring-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:ring-amber-500/40",
    spotlight: "rgba(245, 158, 11, 0.18)",
    border: "rgba(245, 158, 11, 0.65)",
  },
};

function fireShopConfetti() {
  try {
    confetti({
      particleCount: 70,
      spread: 75,
      origin: { y: 0.65 },
    });
  } catch {
    // Kısıtlı ortamlarda sessiz geçilir
  }
}

export function ShopClient({
  items,
  player,
}: {
  items: ShopItemView[];
  player: ShopPlayerProfile | null;
}) {
  const { pushToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [activeCategory, setActiveCategory] = useState<
    "ALL" | ShopItemCategoryKey
  >("ALL");

  const [coins, setCoins] = useState(player?.coins ?? 0);
  const [streakFreezes, setStreakFreezes] = useState(
    player?.streakFreezes ?? 0
  );
  const [equippedFrame, setEquippedFrame] = useState<string | null>(
    player?.equippedFrame ?? null
  );
  const [equippedTitle, setEquippedTitle] = useState<string | null>(
    player?.equippedTitle ?? null
  );
  const [ownedCodes, setOwnedCodes] = useState<Set<string>>(
    () => new Set(player?.ownedCodes ?? [])
  );

  // Satın almadan önce canlı avatar/ünvan önizlemesi & satın alma kutlama penceresi
  const [previewFrame, setPreviewFrame] = useState<string | null>(null);
  const [previewTitle, setPreviewTitle] = useState<string | null>(null);
  const [unlockedModalItem, setUnlockedModalItem] =
    useState<ShopItemView | null>(null);

  const displayedFrame = previewFrame ?? equippedFrame;
  const displayedTitleCode = previewTitle ?? equippedTitle;
  const displayedTitleMeta = getTitleMeta(displayedTitleCode);
  const isPreviewing = Boolean(previewFrame || previewTitle);

  const filteredItems = items.filter(
    (item) => activeCategory === "ALL" || item.category === activeCategory
  );

  function handleBuy(item: ShopItemView) {
    startTransition(async () => {
      const res = await buyShopItemAction(item.code);
      if (res.ok) {
        if (typeof res.coins === "number") setCoins(res.coins);
        if (typeof res.streakFreezes === "number") {
          setStreakFreezes(res.streakFreezes);
        }
        if (res.equippedFrame !== undefined) {
          setEquippedFrame(res.equippedFrame);
        }
        if (res.equippedTitle !== undefined) {
          setEquippedTitle(res.equippedTitle);
        }
        if (item.category !== "POWERUP") {
          setOwnedCodes((prev) => new Set(prev).add(item.code));
        }
        setPreviewFrame(null);
        setPreviewTitle(null);
        setUnlockedModalItem(item);
        fireShopConfetti();
        const sfxOn =
          typeof window === "undefined"
            ? true
            : window.localStorage.getItem("eduvr-sfx") !== "off";
        playLevelUpSound(sfxOn);
        pushToast({
          variant: "badge",
          title: `Satın Alındı: ${item.name}!`,
          description: res.message,
        });
      } else {
        pushToast({
          variant: "info",
          title: "Satın Alma Başarısız",
          description: res.error ?? "İşlem tamamlanamadı.",
        });
      }
    });
  }

  function handleEquip(item: ShopItemView) {
    startTransition(async () => {
      const res = await equipShopItemAction(item.code);
      if (res.ok) {
        if (res.equippedFrame !== undefined) {
          setEquippedFrame(res.equippedFrame);
        }
        if (res.equippedTitle !== undefined) {
          setEquippedTitle(res.equippedTitle);
        }
        setPreviewFrame(null);
        setPreviewTitle(null);
        pushToast({
          variant: "xp",
          title: "Kuşanıldı!",
          description: res.message,
        });
      } else {
        pushToast({
          variant: "info",
          title: "İşlem Başarısız",
          description: res.error,
        });
      }
    });
  }

  function handleUnequip(category: "AVATAR_FRAME" | "PROFILE_TITLE") {
    startTransition(async () => {
      const res = await unequipShopItemAction(category);
      if (res.ok) {
        if (category === "AVATAR_FRAME") setEquippedFrame(null);
        if (category === "PROFILE_TITLE") setEquippedTitle(null);
        pushToast({
          variant: "info",
          title: "Güncellendi",
          description: res.message,
        });
      }
    });
  }

  return (
    <div className="space-y-8">
      {/* Canlı Oyuncu Önizleme & Ekonomi Cüzdanı */}
      <SpotlightCard
        activeGlow
        spotlightColor="rgba(245, 158, 11, 0.14)"
        borderSpotlightColor="rgba(245, 158, 11, 0.5)"
        className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg dark:from-slate-900 dark:via-indigo-950/90 dark:to-slate-950"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <LevelAvatar
              name={player?.name ?? "Örnek Öğrenci"}
              level={player?.level ?? 3}
              customFrame={displayedFrame}
              size="lg"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-white">
                  {player?.name ?? "Canlı Önizleme"}
                </h2>
                {displayedTitleMeta ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${displayedTitleMeta.pillClass}`}
                  >
                    <Crown className="h-3 w-3" aria-hidden="true" />
                    {displayedTitleMeta.label}
                  </span>
                ) : null}
                {isPreviewing ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500/20 px-2 py-0.5 text-[11px] font-semibold text-cyan-200 ring-1 ring-cyan-400/40">
                    <Eye className="h-3 w-3" aria-hidden="true" />
                    Önizleme Modu
                  </span>
                ) : null}
              </div>

              <p className="mt-1 text-xs text-slate-300">
                {player
                  ? `Seviye ${player.level} · ${player.levelTitle} · 🔥 ${player.currentStreak} günlük seri`
                  : "Giriş yaparak VR ve Web simülasyonlarından kazandığın Quest Altınlarını burada harcayabilirsin."}
              </p>

              {isPreviewing ? (
                <button
                  type="button"
                  onClick={() => {
                    setPreviewFrame(null);
                    setPreviewTitle(null);
                  }}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:underline"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Önizlemeyi sıfırla
                </button>
              ) : null}
            </div>
          </div>

          {player ? (
            <div className="grid grid-cols-2 gap-3 sm:min-w-[300px]">
              <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                  <Coins className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  Quest Altını
                </div>
                <p className="mt-1 font-mono text-2xl font-extrabold text-amber-300">
                  <AnimatedCounter value={coins} />
                </p>
                <p className="mt-0.5 text-[11px] text-amber-200/75">
                  Her simülasyondan kazanılır
                </p>
              </div>

              <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-200">
                  <ShieldCheck
                    className="h-4 w-4 text-cyan-400"
                    aria-hidden="true"
                  />
                  Seri Kalkanı
                </div>
                <p className="mt-1 font-mono text-2xl font-extrabold text-cyan-300">
                  {streakFreezes}{" "}
                  <span className="text-sm font-semibold text-cyan-200/70">
                    / {COIN_RULES.MAX_STREAK_FREEZES}
                  </span>
                </p>
                <p className="mt-0.5 text-[11px] text-cyan-200/75">
                  Otomatik 1 gün koruma
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login?callbackUrl=/shop"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-amber-300"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Giriş Yap &amp; Alışverişe Başla
              </Link>
            </div>
          )}
        </div>
      </SpotlightCard>

      {/* Kategori Filtreleri + Altın Kazanma Bilgi Şeridi */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "ALL", label: "Tüm Ödüller" },
              { key: "AVATAR_FRAME", label: "Avatar Çerçeveleri" },
              { key: "PROFILE_TITLE", label: "Profil Ünvanları" },
              { key: "POWERUP", label: "Güçlendirmeler" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveCategory(tab.key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                activeCategory === tab.key
                  ? "bg-indigo-600 text-white shadow-xs dark:bg-indigo-500"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
          <span>
            Kolay +20 · Orta +35 · Zor +50 · %100 +20 · VR +15 Altın
          </span>
        </p>
      </div>

      {/* Mağaza Ürün Kartları */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((item, idx) => {
          const rarity = RARITY_META[item.rarity] ?? RARITY_META.RARE;
          const isPowerup = item.category === "POWERUP";
          const isOwned = !isPowerup && ownedCodes.has(item.code);
          const isEquipped =
            (item.category === "AVATAR_FRAME" && equippedFrame === item.code) ||
            (item.category === "PROFILE_TITLE" && equippedTitle === item.code);
          const isMaxFreeze =
            isPowerup && streakFreezes >= COIN_RULES.MAX_STREAK_FREEZES;
          const canAfford = coins >= item.priceCoins;
          const titleMeta =
            item.category === "PROFILE_TITLE" ? getTitleMeta(item.code) : null;

          return (
            <MotionReveal key={item.id} delay={idx * 0.05}>
              <SpotlightCard
                tilt
                activeGlow={isEquipped || item.rarity === "LEGENDARY"}
                spotlightColor={rarity.spotlight}
                borderSpotlightColor={rarity.border}
                className="flex h-full flex-col justify-between bg-white p-5 shadow-xs dark:bg-slate-900"
              >
                <div>
                  {/* Üst Rozetler */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${rarity.badgeClass}`}
                    >
                      {rarity.label}
                    </span>

                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 font-mono text-xs font-extrabold text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30">
                      <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.priceCoins} Altın
                    </span>
                  </div>

                  {/* Ürün Görsel Önizleme Kutusu */}
                  <div className="mt-4 flex h-28 items-center justify-center rounded-2xl border border-slate-100 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-slate-950/75">
                    {item.category === "AVATAR_FRAME" ? (
                      <LevelAvatar
                        name={player?.name ?? "EQ"}
                        level={player?.level ?? 4}
                        customFrame={item.code}
                        size="lg"
                      />
                    ) : item.category === "PROFILE_TITLE" && titleMeta ? (
                      <div className="flex flex-col items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-extrabold shadow-xs ${titleMeta.pillClass}`}
                        >
                          <Crown className="h-4 w-4" aria-hidden="true" />
                          {titleMeta.label}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                          <Tag className="h-3 w-3" aria-hidden="true" />
                          Profil &amp; Liderlik Etiketi
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-600 text-white shadow-lg shadow-cyan-500/30">
                          <ShieldCheck className="h-7 w-7" aria-hidden="true" />
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 dark:text-cyan-300">
                          <Flame className="h-3.5 w-3.5 text-amber-500" />
                          Stok: {streakFreezes} / {COIN_RULES.MAX_STREAK_FREEZES}
                        </span>
                      </div>
                    )}
                  </div>

                  <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>

                {/* Alt Aksiyon Butonları */}
                <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  {!isPowerup ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (item.category === "AVATAR_FRAME") {
                          setPreviewFrame(item.code);
                        } else if (item.category === "PROFILE_TITLE") {
                          setPreviewTitle(item.code);
                        }
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-indigo-500"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Önizle
                    </button>
                  ) : null}

                  {!player ? (
                    <Link
                      href="/login?callbackUrl=/shop"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
                    >
                      Giriş Yap
                    </Link>
                  ) : isEquipped ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        handleUnequip(
                          item.category as "AVATAR_FRAME" | "PROFILE_TITLE"
                        )
                      }
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Kuşanıldı (Çıkar)
                    </button>
                  ) : isOwned ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleEquip(item)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Profilde Kuşan
                    </button>
                  ) : isMaxFreeze ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Maksimum Stokta
                    </button>
                  ) : canAfford ? (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleBuy(item)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-2 text-xs font-bold text-slate-950 shadow-xs transition hover:from-amber-400 hover:to-orange-400 disabled:opacity-50"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      {isPending
                        ? "İşleniyor..."
                        : `Satın Al (${item.priceCoins} Altın)`}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.priceCoins - coins} Altın Eksik
                    </button>
                  )}
                </div>
              </SpotlightCard>
            </MotionReveal>
          );
        })}
      </div>

      {/* Satın Alma Kutlama Modalı ("Yeni Ödül Açıldı!") */}
      <AnimatePresence>
        {unlockedModalItem ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setUnlockedModalItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={{ type: "spring", stiffness: 320, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md overflow-hidden rounded-3xl border border-amber-400/50 bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-950 p-7 text-center text-white shadow-2xl shadow-amber-500/20"
            >
              {/* Dönen arka plan ışık huzmesi */}
              <div
                aria-hidden="true"
                className="animate-orbit-slow pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[conic-gradient(from_0deg,rgba(251,191,36,0.28),transparent_35%,rgba(56,189,248,0.25),transparent_70%,rgba(232,121,249,0.28))] blur-xl"
              />

              <button
                type="button"
                aria-label="Kapat"
                onClick={() => {
                  playUiClick(true);
                  setUnlockedModalItem(null);
                }}
                className="absolute top-4 right-4 rounded-xl bg-white/10 p-1.5 text-slate-300 transition hover:bg-white/20 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="relative inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-300 ring-1 ring-amber-400/40">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Yeni Ödül Açıldı!
              </span>

              <div className="relative my-6 flex justify-center">
                {unlockedModalItem.category === "AVATAR_FRAME" ? (
                  <LevelAvatar
                    name={player?.name ?? "EQ"}
                    level={player?.level ?? 3}
                    customFrame={unlockedModalItem.code}
                    size="lg"
                  />
                ) : unlockedModalItem.category === "PROFILE_TITLE" ? (
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-5 py-2 text-base font-extrabold shadow-lg ${
                      getTitleMeta(unlockedModalItem.code)?.pillClass ?? ""
                    }`}
                  >
                    <Crown className="h-5 w-5" aria-hidden="true" />
                    {unlockedModalItem.name}
                  </span>
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-600 text-white shadow-xl shadow-cyan-500/40">
                    <ShieldCheck className="h-10 w-10" aria-hidden="true" />
                  </div>
                )}
              </div>

              <h3 className="relative text-2xl font-extrabold text-white">
                {unlockedModalItem.name}
              </h3>
              <p className="relative mt-2 text-xs leading-relaxed text-slate-300">
                {unlockedModalItem.category === "POWERUP"
                  ? "Seri Koruma Kalkanın envanterine eklendi. Bir gün giriş yapamasan bile serin güvende!"
                  : "Profiline ve liderlik tablosuna otomatik olarak kuşandırıldı!"}
              </p>

              <div className="relative mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300"
                >
                  Profilde Gör
                </Link>
                <button
                  type="button"
                  onClick={() => setUnlockedModalItem(null)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20"
                >
                  Alışverişe Devam Et
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
