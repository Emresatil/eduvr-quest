import { NextResponse } from "next/server";
import { DeviceStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { vrPairApiSchema } from "@/lib/validations";
import { isValidVrApiKey } from "@/lib/vr-api";

/**
 * Unity VR gözlüğünden gelen 6 haneli tek kullanımlık PIN kodunu doğrular
 * ve şifresiz hızlı eşleştirme için öğrencinin vrCode bilgisini döner.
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

  const parsed = vrPairApiSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Doğrulama hatası.",
      },
      { status: 400 }
    );
  }

  const { pin, deviceCode } = parsed.data;
  const now = new Date();

  const pairing = await prisma.vrPairingPin.findFirst({
    where: {
      pin,
      usedAt: null,
      expiresAt: { gt: now },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          vrCode: true,
          educationLevel: true,
        },
      },
    },
  });

  if (!pairing) {
    return NextResponse.json(
      {
        ok: false,
        error: "Geçersiz veya süresi dolmuş eşleştirme PIN kodu.",
      },
      { status: 404 }
    );
  }

  let matchedDevice: { id: string; deviceCode: string; label: string } | null =
    null;

  if (deviceCode) {
    matchedDevice = await prisma.vrDevice.findUnique({
      where: { deviceCode },
      select: { id: true, deviceCode: true, label: true },
    });
  }

  await prisma.$transaction(async (tx) => {
    await tx.vrPairingPin.update({
      where: { id: pairing.id },
      data: {
        usedAt: now,
        deviceId: matchedDevice?.id ?? null,
      },
    });

    if (matchedDevice) {
      await tx.vrDevice.update({
        where: { id: matchedDevice.id },
        data: {
          status: DeviceStatus.ACTIVE,
          lastStudentName: pairing.user.name,
          lastSeenAt: now,
        },
      });
    }
  });

  return NextResponse.json({
    ok: true,
    vrCode: pairing.user.vrCode,
    studentName: pairing.user.name,
    educationLevel: pairing.user.educationLevel,
    deviceCode: matchedDevice?.deviceCode ?? deviceCode ?? null,
    deviceLabel: matchedDevice?.label ?? null,
  });
}
