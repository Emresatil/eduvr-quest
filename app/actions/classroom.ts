"use server";

import { randomInt } from "crypto";
import { revalidatePath, updateTag } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createClassroomSchema,
  joinClassroomSchema,
} from "@/lib/validations";

export interface ClassroomActionState {
  ok?: boolean;
  error?: string;
  message?: string;
}

async function generateUniqueJoinCode(): Promise<string> {
  for (let i = 0; i < 15; i++) {
    const candidate = `SINIF-${randomInt(1000, 9999)}`;
    const existing = await prisma.classroom.findUnique({
      where: { joinCode: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
  }
  return `SINIF-${randomInt(10000, 99999)}`;
}

export async function createClassroomAction(
  _prevState: ClassroomActionState,
  formData: FormData
): Promise<ClassroomActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: "Lütfen giriş yapın." };
  }
  if (session.user.role !== "TEACHER" && session.user.role !== "ADMIN") {
    return {
      ok: false,
      error: "Sınıf oluşturmak için öğretmen veya yönetici yetkisi gerekiyor.",
    };
  }

  const parsed = createClassroomSchema.safeParse({
    name: formData.get("name"),
    educationLevel: formData.get("educationLevel"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Sınıf bilgilerini kontrol edin.",
    };
  }

  const teacher = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { institutionId: true },
  });

  const joinCode = await generateUniqueJoinCode();

  await prisma.classroom.create({
    data: {
      name: parsed.data.name,
      educationLevel: parsed.data.educationLevel,
      joinCode,
      teacherId: session.user.id,
      institutionId: teacher?.institutionId ?? null,
    },
  });

  revalidatePath("/teacher");
  return {
    ok: true,
    message: `Sınıf oluşturuldu! Davet Kodu: ${joinCode}`,
  };
}

export async function joinClassroomAction(
  _prevState: ClassroomActionState,
  formData: FormData
): Promise<ClassroomActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: "Sınıfa katılmak için giriş yapmalısınız." };
  }

  const parsed = joinClassroomSchema.safeParse({
    joinCode: formData.get("joinCode"),
  });

  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Geçersiz sınıf kodu.",
    };
  }

  const classroom = await prisma.classroom.findUnique({
    where: { joinCode: parsed.data.joinCode },
    select: { id: true, name: true, institutionId: true },
  });

  if (!classroom) {
    return {
      ok: false,
      error: "Bu davet koduna sahip aktif bir sınıf bulunamadı.",
    };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      classroomId: classroom.id,
      ...(classroom.institutionId
        ? { institutionId: classroom.institutionId }
        : {}),
    },
  });

  updateTag(`user-${session.user.id}`);
  updateTag("leaderboard");
  revalidatePath("/profile");
  revalidatePath("/leaderboard");
  revalidatePath("/teacher");

  return {
    ok: true,
    message: `${classroom.name} sınıfına başarıyla katıldın!`,
  };
}

export async function leaveClassroomAction(): Promise<ClassroomActionState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { ok: false, error: "Giriş yapmalısınız." };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { classroomId: null },
  });

  updateTag(`user-${session.user.id}`);
  updateTag("leaderboard");
  revalidatePath("/profile");
  revalidatePath("/leaderboard");
  revalidatePath("/teacher");

  return { ok: true, message: "Sınıftan ayrıldın." };
}
