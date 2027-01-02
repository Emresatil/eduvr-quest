"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { COIN_RULES } from "@/lib/shop-config";
import {
  DAILY_CHEST_REWARDS,
  getDailyChestStatus,
} from "@/lib/visual-assets";

export interface DailyChestActionResult {
  ok: boolean;
  error?: string;
  dayClaimed?: number;
  coinsEarned?: number;
  bonusFreezeEarned?: number;
  newCoins?: number;
  newStreakFreezes?: number;
}

/**
 * 7 günlük döngülü Günlük Ödül Sandığını sunucu tarafında doğrular ve açar.
 * Günde yalnızca 1 kez (Europe/Istanbul takvim gününe göre) açılabilir.
 */
export async function claimDailyChestAction(): Promise<DailyChestActionResult> {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return { ok: false, error: "Ödül sandığını açmak için giriş yapmalısınız." };
  }

  const userId = session.user.id;
  const now = new Date();

  try {
    const outcome = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          coins: true,
          streakFreezes: true,
          chestStreak: true,
          lastChestClaimAt: true,
        },
      });

      if (!user) {
        throw new Error("Kullanıcı hesabı bulunamadı.");
      }

      const status = getDailyChestStatus(
        user.lastChestClaimAt,
        user.chestStreak,
        now
      );

      if (status.claimedToday) {
        throw new Error(
          "Bugünkü Günlük Ödül Sandığını zaten açtın! Yarın tekrar gel."
        );
      }

      const reward =
        DAILY_CHEST_REWARDS[status.nextDay - 1] ?? DAILY_CHEST_REWARDS[0];
      const canAddFreeze =
        reward.bonusFreeze > 0 &&
        user.streakFreezes < COIN_RULES.MAX_STREAK_FREEZES;
      const bonusFreezeEarned = canAddFreeze ? reward.bonusFreeze : 0;

      // Atomik çift-tıklama koruması: lastChestClaimAt değişmemiş olmalı
      const updated = await tx.user.updateMany({
        where: {
          id: userId,
          lastChestClaimAt: user.lastChestClaimAt,
        },
        data: {
          coins: { increment: reward.coins },
          ...(bonusFreezeEarned > 0
            ? { streakFreezes: { increment: bonusFreezeEarned } }
            : {}),
          chestStreak: reward.day,
          lastChestClaimAt: now,
        },
      });

      if (updated.count === 0) {
        throw new Error("Ödül sandığı zaten açıldı.");
      }

      return {
        dayClaimed: reward.day,
        coinsEarned: reward.coins,
        bonusFreezeEarned,
        newCoins: user.coins + reward.coins,
        newStreakFreezes: user.streakFreezes + bonusFreezeEarned,
      };
    });

    updateTag(`user-${userId}`);
    revalidatePath("/", "layout");
    revalidatePath("/profile");
    revalidatePath("/shop");

    return {
      ok: true,
      ...outcome,
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Ödül sandığı açılırken bir hata oluştu.",
    };
  }
}
