"use server";

import { revalidatePath, updateTag } from "next/cache";
import { SessionSource } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  processSessionAttempt,
  type GamificationResult,
  type PracticeQuestion,
} from "@/lib/gamification";
import { getModuleStars, type StarCount } from "@/lib/game-utils";
import { webPracticeSubmitSchema } from "@/lib/validations";

export interface QuestionReviewItem {
  questionId: string;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export interface WebPracticeActionResponse {
  ok: boolean;
  error?: string;
  result?: GamificationResult;
  earnedStars?: StarCount;
  correctCount?: number;
  totalQuestions?: number;
  review?: QuestionReviewItem[];
}

export async function submitWebPracticeSession(input: {
  moduleId: string;
  answers: number[];
  durationSeconds: number;
}): Promise<WebPracticeActionResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      ok: false,
      error: "Oturum tamamlamak için lütfen giriş yapın.",
    };
  }

  const parsed = webPracticeSubmitSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ?? "Gönderilen pratik verisi geçersiz.",
    };
  }

  const { moduleId, answers, durationSeconds } = parsed.data;

  const simModule = await prisma.simulationModule.findUnique({
    where: { id: moduleId },
    select: {
      id: true,
      slug: true,
      isActive: true,
      practiceQuestions: true,
    },
  });

  if (!simModule || !simModule.isActive) {
    return { ok: false, error: "Eğitim modülü bulunamadı." };
  }

  const questions = Array.isArray(simModule.practiceQuestions)
    ? (simModule.practiceQuestions as unknown as PracticeQuestion[])
    : [];

  if (questions.length === 0) {
    return { ok: false, error: "Bu modülde henüz pratik sorusu bulunmuyor." };
  }

  if (answers.length !== questions.length) {
    return { ok: false, error: "Lütfen tüm soruları yanıtlayın." };
  }

  // Başarı yüzdesi yalnızca sunucuda hesaplanır (istemci skor gönderemez)
  let correctCount = 0;
  const review: QuestionReviewItem[] = questions.map((question, idx) => {
    const selectedIndex = answers[idx] ?? -1;
    const isCorrect = selectedIndex === question.correctIndex;
    if (isCorrect) {
      correctCount += 1;
    }
    return {
      questionId: question.id,
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect,
      explanation: question.explanation,
    };
  });

  const scorePercent = Math.round((correctCount / questions.length) * 100);

  try {
    const result = await processSessionAttempt({
      userId: session.user.id,
      moduleId: simModule.id,
      source: SessionSource.WEB,
      scorePercent,
      durationSeconds,
    });

    updateTag(`user-${session.user.id}`);
    updateTag("leaderboard");
    revalidatePath("/", "layout");
    revalidatePath("/modules");
    revalidatePath("/profile");
    revalidatePath("/shop");
    revalidatePath("/leaderboard");
    revalidatePath(`/modules/${simModule.slug}`);

    return {
      ok: true,
      result,
      earnedStars: getModuleStars(result.scorePercent),
      correctCount,
      totalQuestions: questions.length,
      review,
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Oturum kaydedilirken bir hata oluştu.",
    };
  }
}
