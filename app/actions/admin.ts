"use server";

import { revalidatePath, updateTag } from "next/cache";
import { DeviceStatus, SessionSource } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { XP_RULES } from "@/lib/gamification-config";
import {
  processSessionAttempt,
  type GamificationResult,
} from "@/lib/gamification";
import {
  adminBadgeSchema,
  adminModuleSchema,
  adminQuestSchema,
  vrSessionApiSchema,
  type AdminBadgeInput,
  type AdminModuleInput,
  type AdminQuestInput,
  type VrSessionApiInput,
} from "@/lib/validations";

export interface AdminActionResult {
  ok: boolean;
  error?: string;
}

async function ensureAdmin(): Promise<boolean> {
  const session = await auth();
  return Boolean(session?.user && session.user.role === "ADMIN");
}

function revalidateAllPortalPaths() {
  updateTag("modules");
  updateTag("quests");
  updateTag("leaderboard");
  revalidatePath("/admin");
  revalidatePath("/modules");
  revalidatePath("/quests");
  revalidatePath("/profile");
  revalidatePath("/leaderboard");
  revalidatePath("/");
}

export async function upsertBadgeAction(
  input: AdminBadgeInput
): Promise<AdminActionResult> {
  if (!(await ensureAdmin())) {
    return { ok: false, error: "Bu işlem için yönetici yetkisi gerekiyor." };
  }

  const parsed = adminBadgeSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Rozet bilgileri geçersiz.",
    };
  }

  const data = parsed.data;
  const ruleCategory =
    data.ruleType === "CATEGORY_COUNT" ? (data.ruleCategory ?? null) : null;

  if (data.ruleType === "CATEGORY_COUNT" && !ruleCategory) {
    return {
      ok: false,
      error: "Kategori bazlı rozet için hedef alan seçilmelidir.",
    };
  }

  try {
    if (data.id) {
      await prisma.badge.update({
        where: { id: data.id },
        data: {
          code: data.code,
          name: data.name,
          description: data.description,
          conditionText: data.conditionText,
          icon: data.icon,
          ruleType: data.ruleType,
          ruleThreshold: data.ruleThreshold,
          ruleCategory,
        },
      });
    } else {
      await prisma.badge.create({
        data: {
          code: data.code,
          name: data.name,
          description: data.description,
          conditionText: data.conditionText,
          icon: data.icon,
          ruleType: data.ruleType,
          ruleThreshold: data.ruleThreshold,
          ruleCategory,
        },
      });
    }

    revalidateAllPortalPaths();
    return { ok: true };
  } catch (error) {
    const message =
      error instanceof Error && error.message.includes("Unique")
        ? "Bu rozet kodu zaten kullanılıyor."
        : "Rozet kaydedilirken bir hata oluştu.";
    return { ok: false, error: message };
  }
}

export async function deleteBadgeAction(id: string): Promise<AdminActionResult> {
  if (!(await ensureAdmin())) {
    return { ok: false, error: "Bu işlem için yönetici yetkisi gerekiyor." };
  }
  if (!id) {
    return { ok: false, error: "Geçersiz rozet kimliği." };
  }

  try {
    await prisma.badge.delete({ where: { id } });
    revalidateAllPortalPaths();
    return { ok: true };
  } catch {
    return { ok: false, error: "Rozet silinirken bir hata oluştu." };
  }
}

export async function upsertQuestAction(
  input: AdminQuestInput
): Promise<AdminActionResult> {
  if (!(await ensureAdmin())) {
    return { ok: false, error: "Bu işlem için yönetici yetkisi gerekiyor." };
  }

  const parsed = adminQuestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Görev bilgileri geçersiz.",
    };
  }

  const data = parsed.data;
  const startsAt = new Date(data.startsAt);
  const endsAt = new Date(data.endsAt);

  try {
    if (data.id) {
      await prisma.quest.update({
        where: { id: data.id },
        data: {
          title: data.title,
          description: data.description,
          targetCategory: data.targetCategory ?? null,
          targetCount: data.targetCount,
          minScorePercent: data.minScorePercent,
          rewardXp: data.rewardXp,
          startsAt,
          endsAt,
          isActive: data.isActive,
        },
      });
    } else {
      await prisma.quest.create({
        data: {
          title: data.title,
          description: data.description,
          targetCategory: data.targetCategory ?? null,
          targetCount: data.targetCount,
          minScorePercent: data.minScorePercent,
          rewardXp: data.rewardXp,
          startsAt,
          endsAt,
          isActive: data.isActive,
        },
      });
    }

    revalidateAllPortalPaths();
    return { ok: true };
  } catch {
    return { ok: false, error: "Görev kaydedilirken bir hata oluştu." };
  }
}

export async function deleteQuestAction(id: string): Promise<AdminActionResult> {
  if (!(await ensureAdmin())) {
    return { ok: false, error: "Bu işlem için yönetici yetkisi gerekiyor." };
  }
  if (!id) {
    return { ok: false, error: "Geçersiz görev kimliği." };
  }

  try {
    await prisma.quest.delete({ where: { id } });
    revalidateAllPortalPaths();
    return { ok: true };
  } catch {
    return { ok: false, error: "Görev silinirken bir hata oluştu." };
  }
}

export async function upsertModuleAction(
  input: AdminModuleInput
): Promise<AdminActionResult> {
  if (!(await ensureAdmin())) {
    return { ok: false, error: "Bu işlem için yönetici yetkisi gerekiyor." };
  }

  const parsed = adminModuleSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Modül bilgileri geçersiz.",
    };
  }

  const data = parsed.data;
  const baseXp = XP_RULES.BASE_XP_BY_DIFFICULTY[data.difficulty];

  try {
    if (data.id) {
      await prisma.simulationModule.update({
        where: { id: data.id },
        data: {
          slug: data.slug,
          title: data.title,
          description: data.description,
          category: data.category,
          levelBand: data.levelBand,
          difficulty: data.difficulty,
          baseXp,
          estimatedMinutes: data.estimatedMinutes,
          unitySceneKey: data.unitySceneKey,
          isActive: data.isActive,
          practiceQuestions: data.practiceQuestions as unknown as object,
        },
      });
    } else {
      await prisma.simulationModule.create({
        data: {
          slug: data.slug,
          title: data.title,
          description: data.description,
          category: data.category,
          levelBand: data.levelBand,
          difficulty: data.difficulty,
          baseXp,
          estimatedMinutes: data.estimatedMinutes,
          unitySceneKey: data.unitySceneKey,
          isActive: data.isActive,
          practiceQuestions: data.practiceQuestions as unknown as object,
        },
      });
    }

    revalidateAllPortalPaths();
    return { ok: true };
  } catch (error) {
    const message =
      error instanceof Error && error.message.includes("Unique")
        ? "Bu modül slug değeri zaten kullanılıyor."
        : "Modül kaydedilirken bir hata oluştu.";
    return { ok: false, error: message };
  }
}

export async function deleteModuleAction(
  id: string
): Promise<AdminActionResult> {
  if (!(await ensureAdmin())) {
    return { ok: false, error: "Bu işlem için yönetici yetkisi gerekiyor." };
  }
  if (!id) {
    return { ok: false, error: "Geçersiz modül kimliği." };
  }

  try {
    await prisma.simulationModule.delete({ where: { id } });
    revalidateAllPortalPaths();
    return { ok: true };
  } catch {
    return { ok: false, error: "Modül silinirken bir hata oluştu." };
  }
}

export interface SimulateVrActionResult {
  ok: boolean;
  error?: string;
  studentName?: string;
  vrCode?: string;
  moduleTitle?: string;
  result?: GamificationResult;
}

export async function simulateVrSessionAction(
  input: VrSessionApiInput
): Promise<SimulateVrActionResult> {
  if (!(await ensureAdmin())) {
    return { ok: false, error: "Bu işlem için yönetici yetkisi gerekiyor." };
  }

  const parsed = vrSessionApiSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "VR oturum verileri geçersiz.",
    };
  }

  const { vrCode, pin, deviceCode, moduleKey, scorePercent, durationSeconds } =
    parsed.data;
  const now = new Date();

  let user: { id: string; name: string; vrCode: string } | null = null;
  if (vrCode) {
    user = await prisma.user.findUnique({
      where: { vrCode },
      select: { id: true, name: true, vrCode: true },
    });
  } else if (pin) {
    const pairing = await prisma.vrPairingPin.findFirst({
      where: { pin, usedAt: null, expiresAt: { gt: now } },
      include: { user: { select: { id: true, name: true, vrCode: true } } },
    });
    if (pairing) {
      user = pairing.user;
    }
  }

  const simModule = await prisma.simulationModule.findFirst({
    where: {
      isActive: true,
      OR: [{ slug: moduleKey }, { unitySceneKey: moduleKey }],
    },
    select: { id: true, title: true },
  });

  if (!user) {
    return {
      ok: false,
      error: pin
        ? "Geçersiz veya süresi dolmuş PIN kodu."
        : "Belirtilen VR koduna sahip kullanıcı bulunamadı.",
    };
  }

  if (!simModule) {
    return { ok: false, error: "Aktif eğitim modülü bulunamadı." };
  }

  try {
    const result = await processSessionAttempt({
      userId: user.id,
      moduleId: simModule.id,
      source: SessionSource.UNITY_VR,
      scorePercent,
      durationSeconds,
    });

    if (deviceCode) {
      await prisma.vrDevice.updateMany({
        where: { deviceCode },
        data: {
          status: DeviceStatus.ACTIVE,
          lastStudentName: user.name,
          lastModuleTitle: simModule.title,
          lastSeenAt: now,
        },
      });
    }

    updateTag(`user-${user.id}`);
    updateTag("leaderboard");
    revalidatePath("/admin");
    revalidatePath("/teacher");
    revalidatePath("/profile");
    revalidatePath("/leaderboard");

    return {
      ok: true,
      studentName: user.name,
      vrCode: user.vrCode,
      moduleTitle: simModule.title,
      result,
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "VR oturumu simüle edilirken hata oluştu.",
    };
  }
}
