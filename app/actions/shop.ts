"use server";

import { revalidatePath, updateTag } from "next/cache";
import { ShopItemCategory } from "@prisma/client";
import { z } from "zod";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { COIN_RULES } from "@/lib/shop-config";

const shopItemCodeSchema = z
  .string()
  .trim()
  .min(3, "Geçersiz ürün kodu.")
  .max(60);

const unequipCategorySchema = z.enum(["AVATAR_FRAME", "PROFILE_TITLE"]);

export interface ShopActionResult {
  ok: boolean;
  error?: string;
  message?: string;
  coins?: number;
  streakFreezes?: number;
  equippedFrame?: string | null;
  equippedTitle?: string | null;
}

function revalidateShopPaths(userId: string) {
  updateTag(`user-${userId}`);
  updateTag("leaderboard");
  revalidatePath("/", "layout");
  revalidatePath("/shop");
  revalidatePath("/profile");
  revalidatePath("/leaderboard");
}

/**
 * Sanal Mağaza'dan Quest Altını ile ürün satın alır.
 * Tüm bakiye ve sahiplik kontrolleri sunucu tarafında atomik transaction içinde yapılır.
 */
export async function buyShopItemAction(
  rawCode: string
): Promise<ShopActionResult> {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return { ok: false, error: "Satın alma işlemi için giriş yapmalısınız." };
  }

  const parsed = shopItemCodeSchema.safeParse(rawCode);
  if (!parsed.success) {
    return { ok: false, error: "Geçersiz mağaza ürünü." };
  }

  const item = await prisma.shopItem.findUnique({
    where: { code: parsed.data },
  });

  if (!item || !item.isActive) {
    return { ok: false, error: "Bu mağaza ürünü bulunamadı veya satışta değil." };
  }

  const userId = session.user.id;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          coins: true,
          streakFreezes: true,
          equippedFrame: true,
          equippedTitle: true,
        },
      });

      if (!user) {
        throw new Error("Kullanıcı hesabı bulunamadı.");
      }

      if (item.category === ShopItemCategory.POWERUP) {
        if (user.streakFreezes >= COIN_RULES.MAX_STREAK_FREEZES) {
          throw new Error(
            `En fazla ${COIN_RULES.MAX_STREAK_FREEZES} adet Seri Koruma Kalkanı stoklayabilirsin.`
          );
        }

        const updated = await tx.user.updateMany({
          where: {
            id: userId,
            coins: { gte: item.priceCoins },
            streakFreezes: { lt: COIN_RULES.MAX_STREAK_FREEZES },
          },
          data: {
            coins: { decrement: item.priceCoins },
            streakFreezes: { increment: 1 },
          },
        });

        if (updated.count === 0) {
          throw new Error(
            `Yetersiz Quest Altını! Bu ürün için ${item.priceCoins} Altın gerekiyor.`
          );
        }

        const fresh = await tx.user.findUnique({
          where: { id: userId },
          select: {
            coins: true,
            streakFreezes: true,
            equippedFrame: true,
            equippedTitle: true,
          },
        });

        return {
          message: `${item.name} hesabına eklendi! Artık 1 günlük seri koruman aktif.`,
          coins: fresh?.coins ?? user.coins - item.priceCoins,
          streakFreezes: fresh?.streakFreezes ?? user.streakFreezes + 1,
          equippedFrame: fresh?.equippedFrame ?? user.equippedFrame,
          equippedTitle: fresh?.equippedTitle ?? user.equippedTitle,
        };
      }

      // Kalıcı kozmetik ürün (AVATAR_FRAME veya PROFILE_TITLE)
      const alreadyOwned = await tx.userShopItem.findUnique({
        where: {
          userId_itemId: {
            userId,
            itemId: item.id,
          },
        },
        select: { id: true },
      });

      if (alreadyOwned) {
        throw new Error("Bu ürüne zaten sahipsin! Doğrudan kuşanabilirsin.");
      }

      const deducted = await tx.user.updateMany({
        where: {
          id: userId,
          coins: { gte: item.priceCoins },
        },
        data: {
          coins: { decrement: item.priceCoins },
          ...(item.category === ShopItemCategory.AVATAR_FRAME
            ? { equippedFrame: item.code }
            : { equippedTitle: item.code }),
        },
      });

      if (deducted.count === 0) {
        throw new Error(
          `Yetersiz Quest Altını! Bu ürün için ${item.priceCoins} Altın gerekiyor.`
        );
      }

      await tx.userShopItem.create({
        data: {
          userId,
          itemId: item.id,
        },
      });

      const fresh = await tx.user.findUnique({
        where: { id: userId },
        select: {
          coins: true,
          streakFreezes: true,
          equippedFrame: true,
          equippedTitle: true,
        },
      });

      return {
        message: `${item.name} satın alındı ve profiline otomatik kuşandırıldı!`,
        coins: fresh?.coins ?? user.coins - item.priceCoins,
        streakFreezes: fresh?.streakFreezes ?? user.streakFreezes,
        equippedFrame: fresh?.equippedFrame ?? user.equippedFrame,
        equippedTitle: fresh?.equippedTitle ?? user.equippedTitle,
      };
    });

    revalidateShopPaths(userId);
    return {
      ok: true,
      ...result,
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Satın alma işlemi tamamlanamadı.",
    };
  }
}

/**
 * Kullanıcının sahip olduğu avatar çerçevesini veya ünvanını kuşanmasını sağlar.
 */
export async function equipShopItemAction(
  rawCode: string
): Promise<ShopActionResult> {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return { ok: false, error: "Bu işlem için giriş yapmalısınız." };
  }

  const parsed = shopItemCodeSchema.safeParse(rawCode);
  if (!parsed.success) {
    return { ok: false, error: "Geçersiz ürün kodu." };
  }

  const item = await prisma.shopItem.findUnique({
    where: { code: parsed.data },
  });

  if (
    !item ||
    (item.category !== ShopItemCategory.AVATAR_FRAME &&
      item.category !== ShopItemCategory.PROFILE_TITLE)
  ) {
    return { ok: false, error: "Kuşanılabilir bir ürün bulunamadı." };
  }

  const owned = await prisma.userShopItem.findUnique({
    where: {
      userId_itemId: {
        userId: session.user.id,
        itemId: item.id,
      },
    },
    select: { id: true },
  });

  if (!owned) {
    return { ok: false, error: "Önce bu ürünü mağazadan satın almalısın." };
  }

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data:
      item.category === ShopItemCategory.AVATAR_FRAME
        ? { equippedFrame: item.code }
        : { equippedTitle: item.code },
    select: {
      coins: true,
      streakFreezes: true,
      equippedFrame: true,
      equippedTitle: true,
    },
  });

  revalidateShopPaths(session.user.id);
  return {
    ok: true,
    message: `${item.name} başarıyla kuşandırıldı!`,
    ...updated,
  };
}

/**
 * Kullanıcının kuşandığı özel çerçeveyi veya ünvanı çıkarıp varsayılana dönmesini sağlar.
 */
export async function unequipShopItemAction(
  category: "AVATAR_FRAME" | "PROFILE_TITLE"
): Promise<ShopActionResult> {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return { ok: false, error: "Bu işlem için giriş yapmalısınız." };
  }

  const parsedCategory = unequipCategorySchema.safeParse(category);
  if (!parsedCategory.success) {
    return { ok: false, error: "Geçersiz kozmetik kategorisi." };
  }

  const validCategory = parsedCategory.data;

  const updated = await prisma.user.update({
    where: { id: session.user.id },
    data:
      validCategory === "AVATAR_FRAME"
        ? { equippedFrame: null }
        : { equippedTitle: null },
    select: {
      coins: true,
      streakFreezes: true,
      equippedFrame: true,
      equippedTitle: true,
    },
  });

  revalidateShopPaths(session.user.id);
  return {
    ok: true,
    message:
      validCategory === "AVATAR_FRAME"
        ? "Varsayılan seviye çerçevesine dönüldü."
        : "Özel profil ünvanı kaldırıldı.",
    ...updated,
  };
}
