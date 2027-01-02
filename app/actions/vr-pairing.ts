"use server";

import { randomInt } from "crypto";
import { revalidatePath } from "next/cache";
import { DeviceStatus } from "@prisma/client";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { vrDeviceSchema, type VrDeviceInput } from "@/lib/validations";

const PIN_TTL_MINUTES = 10;

export interface GeneratePinActionResult {
  ok: boolean;
  error?: string;
  pin?: string;
  expiresAt?: string;
}

/**
 * Oturum açmış kullanıcı için VR gözlükte şifresiz hızlı eşleştirme
 * amacıyla 10 dakika geçerli 6 haneli tek kullanımlık PIN üretir.
 */
export async function generateVrPairingPinAction(): Promise<GeneratePinActionResult> {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return { ok: false, error: "PIN üretmek için giriş yapmalısınız." };
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + PIN_TTL_MINUTES * 60 * 1000);

  let createdPin: string | null = null;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidate = String(randomInt(100000, 1000000));
    const exists = await prisma.vrPairingPin.findUnique({
      where: { pin: candidate },
      select: { id: true },
    });
    if (!exists) {
      createdPin = candidate;
      break;
    }
  }

  if (!createdPin) {
    return { ok: false, error: "Benzersiz PIN üretilemedi, lütfen tekrar deneyin." };
  }

  await prisma.$transaction([
    prisma.vrPairingPin.deleteMany({
      where: {
        userId: session.user.id,
        usedAt: null,
      },
    }),
    prisma.vrPairingPin.create({
      data: {
        pin: createdPin,
        userId: session.user.id,
        expiresAt,
      },
    }),
  ]);

  revalidatePath("/profile");

  return {
    ok: true,
    pin: createdPin,
    expiresAt: expiresAt.toISOString(),
  };
}

export interface DeviceActionResult {
  ok: boolean;
  error?: string;
  message?: string;
}

async function getTeacherOrAdminContext() {
  const session = await getServerSession();
  if (
    !session?.user?.id ||
    (session.user.role !== "TEACHER" && session.user.role !== "ADMIN")
  ) {
    return null;
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, role: true, institutionId: true },
  });

  return dbUser;
}

/**
 * Öğretmen veya yönetici için VR cihazı ekler ya da günceller.
 */
export async function upsertVrDeviceAction(
  input: VrDeviceInput
): Promise<DeviceActionResult> {
  const actor = await getTeacherOrAdminContext();
  if (!actor) {
    return {
      ok: false,
      error: "VR cihazlarını yönetmek için öğretmen veya yönetici yetkisi gerekir.",
    };
  }

  const parsed = vrDeviceSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Cihaz bilgileri geçersiz.",
    };
  }

  const { id, deviceCode, label, status, classroomId } = parsed.data;
  const cleanClassroomId = classroomId || null;
  let institutionId = actor.institutionId;

  if (cleanClassroomId) {
    const classroom = await prisma.classroom.findUnique({
      where: { id: cleanClassroomId },
      select: { id: true, teacherId: true, institutionId: true },
    });
    if (!classroom) {
      return { ok: false, error: "Seçilen sınıf bulunamadı." };
    }
    if (actor.role === "TEACHER" && classroom.teacherId !== actor.id) {
      return {
        ok: false,
        error: "Yalnızca kendi sınıfınıza VR cihazı bağlayabilirsiniz.",
      };
    }
    institutionId = classroom.institutionId ?? institutionId;
  }

  try {
    if (id) {
      await prisma.vrDevice.update({
        where: { id },
        data: {
          deviceCode,
          label,
          status: status as DeviceStatus,
          classroomId: cleanClassroomId,
          institutionId,
        },
      });
    } else {
      await prisma.vrDevice.create({
        data: {
          deviceCode,
          label,
          status: status as DeviceStatus,
          classroomId: cleanClassroomId,
          institutionId,
        },
      });
    }

    revalidatePath("/teacher");
    revalidatePath("/admin");
    return {
      ok: true,
      message: `${deviceCode} (${label}) kaydedildi.`,
    };
  } catch (error) {
    const message =
      error instanceof Error && error.message.includes("Unique")
        ? "Bu cihaz kodu zaten tanımlı."
        : "VR cihazı kaydedilirken bir hata oluştu.";
    return { ok: false, error: message };
  }
}

/**
 * Öğretmen veya yönetici tarafından VR gözlüğünün durumunu hızlıca değiştirir.
 */
export async function updateVrDeviceStatusAction(
  deviceId: string,
  status: "IDLE" | "ACTIVE" | "MAINTENANCE"
): Promise<DeviceActionResult> {
  const actor = await getTeacherOrAdminContext();
  if (!actor) {
    return { ok: false, error: "Yetkisiz işlem." };
  }

  if (!deviceId) {
    return { ok: false, error: "Geçersiz cihaz kimliği." };
  }

  const device = await prisma.vrDevice.findUnique({
    where: { id: deviceId },
    select: {
      id: true,
      deviceCode: true,
      institutionId: true,
      classroom: { select: { teacherId: true } },
    },
  });

  if (!device) {
    return { ok: false, error: "Cihaz bulunamadı." };
  }

  if (
    actor.role === "TEACHER" &&
    device.classroom?.teacherId !== actor.id &&
    device.institutionId !== actor.institutionId
  ) {
    return { ok: false, error: "Bu cihaz üzerinde yetkiniz bulunmuyor." };
  }

  await prisma.vrDevice.update({
    where: { id: deviceId },
    data: { status: status as DeviceStatus },
  });

  revalidatePath("/teacher");
  revalidatePath("/admin");
  return {
    ok: true,
    message: `${device.deviceCode} durumu güncellendi.`,
  };
}
