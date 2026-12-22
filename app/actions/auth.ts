"use server";

import { randomInt } from "crypto";
import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { loginSchema, registerSchema } from "@/lib/validations";

export interface AuthActionState {
  error?: string;
}

async function generateUniqueVrCode(): Promise<string> {
  for (let attempt = 0; attempt < 15; attempt++) {
    const digits = randomInt(1000, 9999);
    const candidate = `EDU-${digits}`;
    const existing = await prisma.user.findUnique({
      where: { vrCode: candidate },
      select: { id: true },
    });
    if (!existing) {
      return candidate;
    }
  }
  const fallback = randomInt(10000, 99999);
  return `EDU-${fallback}`;
}

function getSafeRedirectPath(
  rawPath: FormDataEntryValue | null,
  fallbackPath: string
): string {
  if (typeof rawPath !== "string" || !rawPath.trim()) return fallbackPath;
  if (!rawPath.startsWith("/") || rawPath.startsWith("//")) {
    return fallbackPath;
  }
  return rawPath;
}

export async function loginUser(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Giriş bilgilerinizi kontrol edin.",
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "E-posta veya parola hatalı." };
    }
    return { error: "Giriş yapılırken beklenmeyen bir hata oluştu." };
  }

  const loggedInUser = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { role: true },
  });

  const roleDefaultPath =
    loggedInUser?.role === "TEACHER"
      ? "/teacher"
      : loggedInUser?.role === "ADMIN"
        ? "/admin"
        : "/profile";

  const redirectTo = getSafeRedirectPath(
    formData.get("callbackUrl"),
    roleDefaultPath
  );

  redirect(redirectTo);
}

export async function registerUser(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    educationLevel: formData.get("educationLevel"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Kayıt bilgilerinizi kontrol edin.",
    };
  }

  const { name, email, password, educationLevel } = parsed.data;

  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (existingUser) {
    return { error: "Bu e-posta adresi zaten kayıtlı." };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const vrCode = await generateUniqueVrCode();

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      educationLevel,
      role: "PLAYER",
      vrCode,
    },
  });

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch {
    redirect("/login");
  }

  redirect("/profile");
}

export async function logoutUser() {
  await signOut({ redirectTo: "/" });
}
