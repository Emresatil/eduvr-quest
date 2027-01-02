import { randomBytes } from "crypto";
import { CertificateType, ModuleCategory } from "@prisma/client";
import { CATEGORIES } from "@/lib/gamification-config";
import { prisma } from "@/lib/prisma";

function generateVerifyCode(): string {
  const hex = randomBytes(4).toString("hex").toUpperCase();
  return `CERT-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

export interface IssuedCertificateSummary {
  verifyCode: string;
  title: string;
  description: string;
  type: CertificateType;
}

/**
 * Öğrencinin mevcut seviye ve kategori tamamlama durumunu denetleyerek
 * hak ettiği ancak henüz basılmamış Başarı Sertifikalarını sunucuda üretir.
 */
export async function evaluateAndIssueCertificates(
  userId: string
): Promise<IssuedCertificateSummary[]> {
  const [user, activeModules, passedSessions, existingCerts] =
    await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, level: true, role: true },
      }),
      prisma.simulationModule.findMany({
        where: { isActive: true },
        select: { id: true, category: true },
      }),
      prisma.sessionAttempt.findMany({
        where: { userId, passed: true },
        select: { moduleId: true },
        distinct: ["moduleId"],
      }),
      prisma.certificate.findMany({
        where: { userId },
        select: { uniqueKey: true },
      }),
    ]);

  if (!user || user.role !== "PLAYER") {
    return [];
  }

  const existingKeys = new Set(existingCerts.map((c) => c.uniqueKey));
  const passedModuleIds = new Set(passedSessions.map((s) => s.moduleId));

  const candidates: Array<{
    uniqueKey: string;
    title: string;
    description: string;
    type: CertificateType;
    category: ModuleCategory | null;
    levelReached: number | null;
  }> = [];

  if (user.level >= 3 && !existingKeys.has("LEVEL_3")) {
    candidates.push({
      uniqueKey: "LEVEL_3",
      title: "Laboratuvar Uzmanı Başarı Sertifikası",
      description:
        "EduVR Quest portalında 600+ XP toplayarak Seviye 3 (Laboratuvar Uzmanı) ünvanına ulaşmıştır.",
      type: CertificateType.LEVEL_MILESTONE,
      category: null,
      levelReached: 3,
    });
  }

  if (user.level >= 5 && !existingKeys.has("LEVEL_5")) {
    candidates.push({
      uniqueKey: "LEVEL_5",
      title: "Baş Bilgin Üstün Başarı Sertifikası",
      description:
        "EduVR Quest portalında 1800+ XP barajını aşarak en yüksek mertebe olan Baş Bilgin seviyesine ulaşmıştır.",
      type: CertificateType.LEVEL_MILESTONE,
      category: null,
      levelReached: 5,
    });
  }

  for (const cat of CATEGORIES) {
    const categoryModules = activeModules.filter((m) => m.category === cat.key);
    if (categoryModules.length === 0) continue;

    const allCompleted = categoryModules.every((m) => passedModuleIds.has(m.id));
    const uniqueKey = `CAT_${cat.key}`;
    if (allCompleted && !existingKeys.has(uniqueKey)) {
      candidates.push({
        uniqueKey,
        title: `${cat.label} Uzmanlık Sertifikası`,
        description: `${cat.label} alanındaki tüm (${categoryModules.length}) aktif VR ve web simülasyon modülünü başarıyla tamamlamıştır.`,
        type: CertificateType.CATEGORY_MASTERY,
        category: cat.key as ModuleCategory,
        levelReached: null,
      });
    }
  }

  if (candidates.length === 0) {
    return [];
  }

  const rowsToCreate = candidates.map((c) => ({
    verifyCode: generateVerifyCode(),
    uniqueKey: c.uniqueKey,
    userId,
    title: c.title,
    description: c.description,
    type: c.type,
    category: c.category,
    levelReached: c.levelReached,
  }));

  await prisma.certificate.createMany({
    data: rowsToCreate,
    skipDuplicates: true,
  });

  return rowsToCreate.map((r) => ({
    verifyCode: r.verifyCode,
    title: r.title,
    description: r.description,
    type: r.type,
  }));
}
