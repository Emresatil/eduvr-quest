import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { DeviceStatus, SessionSource } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { processSessionAttempt } from "@/lib/gamification";
import { vrSessionApiSchema } from "@/lib/validations";
import { isValidVrApiKey } from "@/lib/vr-api";

/**
 * Unity VR istemcisinden gelen simülasyon oturum sonucunu doğrular,
 * isteğe bağlı PIN veya cihaz kodu (deviceCode) ile öğrenci & gözlüğü eşleştirir,
 * XP/Seviye/Seri/Rozet hesaplamalarını sunucuda işler.
 */
export async function POST(request: Request) {
  const apiKey = request.headers.get("x-vr-api-key");
  if (!isValidVrApiKey(apiKey)) {
    return NextResponse.json(
      { ok: false, error: "Geçersiz veya eksik VR API anahtarı." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz JSON gövdesi." },
      { status: 400 }
    );
  }

  const parsed = vrSessionApiSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Doğrulama hatası.",
      },
      { status: 400 }
    );
  }

  const { vrCode, pin, deviceCode, moduleKey, scorePercent, durationSeconds } =
    parsed.data;
  const now = new Date();

  let user: { id: string; name: string; vrCode: string } | null = null;
  let activePinRecord: { id: string; deviceId: string | null } | null = null;

  if (vrCode) {
    user = await prisma.user.findUnique({
      where: { vrCode },
      select: { id: true, name: true, vrCode: true },
    });
  } else if (pin) {
    const pairing = await prisma.vrPairingPin.findFirst({
      where: {
        pin,
        usedAt: null,
        expiresAt: { gt: now },
      },
      include: {
        user: { select: { id: true, name: true, vrCode: true } },
      },
    });
    if (pairing) {
      user = pairing.user;
      activePinRecord = { id: pairing.id, deviceId: pairing.deviceId };
    }
  }

  const simModule = await prisma.simulationModule.findFirst({
    where: {
      isActive: true,
      OR: [{ slug: moduleKey }, { unitySceneKey: moduleKey }],
    },
    select: { id: true, slug: true, title: true },
  });

  if (!user) {
    return NextResponse.json(
      {
        ok: false,
        error: pin
          ? "Geçersiz veya süresi dolmuş eşleştirme PIN kodu."
          : "Belirtilen VR koduna sahip kullanıcı bulunamadı.",
      },
      { status: 404 }
    );
  }

  if (!simModule) {
    return NextResponse.json(
      { ok: false, error: "Aktif eğitim modülü bulunamadı." },
      { status: 404 }
    );
  }

  try {
    const result = await processSessionAttempt({
      userId: user.id,
      moduleId: simModule.id,
      source: SessionSource.UNITY_VR,
      scorePercent,
      durationSeconds,
    });

    const targetDevice = deviceCode
      ? await prisma.vrDevice.findUnique({
          where: { deviceCode },
          select: { id: true, deviceCode: true },
        })
      : activePinRecord?.deviceId
        ? await prisma.vrDevice.findUnique({
            where: { id: activePinRecord.deviceId },
            select: { id: true, deviceCode: true },
          })
        : null;

    if (activePinRecord) {
      await prisma.vrPairingPin.update({
        where: { id: activePinRecord.id },
        data: {
          usedAt: now,
          deviceId: targetDevice?.id ?? activePinRecord.deviceId,
        },
      });
    }

    if (targetDevice) {
      await prisma.vrDevice.update({
        where: { id: targetDevice.id },
        data: {
          status: DeviceStatus.ACTIVE,
          lastStudentName: user.name,
          lastModuleTitle: simModule.title,
          lastSeenAt: now,
        },
      });
    }

    revalidateTag(`user-${user.id}`, { expire: 0 });
    revalidateTag("leaderboard", "max");

    return NextResponse.json(
      {
        ok: true,
        studentName: user.name,
        vrCode: user.vrCode,
        deviceCode: targetDevice?.deviceCode ?? deviceCode ?? null,
        moduleTitle: simModule.title,
        result,
      },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Oturum kaydedilemedi.";
    const status = message.includes("bekleyin") ? 429 : 400;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
