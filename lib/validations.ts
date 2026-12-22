import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Geçerli bir e-posta adresi girin."),
  password: z
    .string()
    .min(6, "Parola en az 6 karakter olmalıdır.")
    .max(100, "Parola en fazla 100 karakter olabilir."),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ad Soyad en az 2 karakter olmalıdır.")
    .max(60, "Ad Soyad en fazla 60 karakter olabilir."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Geçerli bir e-posta adresi girin."),
  password: z
    .string()
    .min(6, "Parola en az 6 karakter olmalıdır.")
    .max(100, "Parola en fazla 100 karakter olabilir."),
  educationLevel: z.enum(["K12", "HIGHER_ED"], {
    message: "Lütfen eğitim kademesini seçin.",
  }),
});

export const webPracticeSubmitSchema = z.object({
  moduleId: z.string().min(1, "Modül kimliği zorunludur."),
  answers: z
    .array(z.number().int().min(0).max(10))
    .min(1, "En az bir soru yanıtlanmalıdır.")
    .max(20),
  durationSeconds: z.number().int().min(1).max(7200),
});

export const checkPracticeAnswerSchema = z.object({
  moduleId: z.string().min(1, "Modül kimliği zorunludur."),
  questionId: z.string().min(1, "Soru kimliği zorunludur."),
  selectedIndex: z.number().int().min(0).max(10),
});

export const practiceLifelineSchema = z.object({
  moduleId: z.string().min(1, "Modül kimliği zorunludur."),
  questionId: z.string().min(1, "Soru kimliği zorunludur."),
  type: z.enum(["FIFTY_FIFTY", "HINT"]),
});

export const arenaSubmitRunSchema = z.object({
  answers: z
    .array(
      z.object({
        moduleId: z.string().min(1),
        questionId: z.string().min(1),
        selectedIndex: z.number().int().min(0).max(10),
      })
    )
    .max(50),
  durationSeconds: z.number().int().min(1).max(180),
  categoryFilter: z
    .enum(["ALL", "SCIENCE", "MATH", "LANGUAGE", "ENGINEERING"])
    .default("ALL"),
});

const optionalEmptyToUndefined = z.preprocess(
  (val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
  z.string().optional()
);

export const vrSessionApiSchema = z
  .object({
    vrCode: z.preprocess(
      (val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
      z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^EDU-\d{4,6}$/, "Geçerli bir VR kodu girin (örn. EDU-4921).")
        .optional()
    ),
    pin: z.preprocess(
      (val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
      z
        .string()
        .trim()
        .regex(/^\d{6}$/, "PIN 6 haneli sayı olmalıdır.")
        .optional()
    ),
    deviceCode: z.preprocess(
      (val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
      z
        .string()
        .trim()
        .toUpperCase()
        .regex(
          /^[A-Z0-9-]{3,24}$/,
          "Cihaz kodu yalnızca büyük harf, rakam ve tire içerebilir."
        )
        .optional()
    ),
    moduleKey: z
      .string()
      .trim()
      .min(2, "Modül slug veya Unity sahne anahtarı zorunludur."),
    scorePercent: z
      .number()
      .int()
      .min(0, "Başarı yüzdesi 0 ile 100 arasında olmalıdır.")
      .max(100, "Başarı yüzdesi 0 ile 100 arasında olmalıdır."),
    durationSeconds: z
      .number()
      .int()
      .min(5, "Oturum süresi en az 5 saniye olmalıdır.")
      .max(7200, "Oturum süresi 7200 saniyeyi aşamaz."),
  })
  .refine((data) => Boolean(data.vrCode || data.pin), {
    message: "Öğrenci VR kodu (vrCode) veya 6 haneli PIN zorunludur.",
    path: ["vrCode"],
  });

export const vrPairApiSchema = z.object({
  pin: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Lütfen 6 haneli geçerli bir PIN girin."),
  deviceCode: optionalEmptyToUndefined.pipe(
    z
      .string()
      .trim()
      .toUpperCase()
      .regex(
        /^[A-Z0-9-]{3,24}$/,
        "Cihaz kodu yalnızca büyük harf, rakam ve tire içerebilir (örn. GOZLUK-01)."
      )
      .optional()
  ),
});

export const vrDeviceSchema = z.object({
  id: z.string().optional(),
  deviceCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[A-Z0-9-]{3,24}$/,
      "Cihaz kodu yalnızca büyük harf, rakam ve tire içerebilir (örn. GOZLUK-05)."
    ),
  label: z
    .string()
    .trim()
    .min(3, "Cihaz etiketi en az 3 karakter olmalıdır.")
    .max(80, "Cihaz etiketi en fazla 80 karakter olabilir."),
  status: z.enum(["IDLE", "ACTIVE", "MAINTENANCE"]).default("IDLE"),
  classroomId: z.string().nullable().optional(),
});

export const adminBadgeSchema = z.object({
  id: z.string().optional(),
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[A-Z0-9_]{3,40}$/,
      "Rozet kodu yalnızca büyük harf, rakam ve alt çizgi içerebilir (örn. VR_MASTER)."
    ),
  name: z
    .string()
    .trim()
    .min(2, "Rozet adı en az 2 karakter olmalıdır.")
    .max(60),
  description: z
    .string()
    .trim()
    .min(5, "Açıklama en az 5 karakter olmalıdır.")
    .max(200),
  conditionText: z
    .string()
    .trim()
    .min(5, "Koşul metni en az 5 karakter olmalıdır.")
    .max(180),
  icon: z.enum([
    "rocket",
    "target",
    "flask",
    "compass",
    "languages",
    "sparkles",
    "flame",
  ]),
  ruleType: z.enum([
    "TOTAL_SESSIONS",
    "PERFECT_SCORE",
    "CATEGORY_COUNT",
    "ALL_CATEGORIES",
    "STREAK_DAYS",
  ]),
  ruleThreshold: z.coerce.number().int().min(1).max(100),
  ruleCategory: z
    .enum(["SCIENCE", "MATH", "LANGUAGE", "ENGINEERING"])
    .nullable()
    .optional(),
});

export const adminQuestSchema = z
  .object({
    id: z.string().optional(),
    title: z
      .string()
      .trim()
      .min(3, "Görev başlığı en az 3 karakter olmalıdır.")
      .max(80),
    description: z
      .string()
      .trim()
      .min(5, "Açıklama en az 5 karakter olmalıdır.")
      .max(250),
    targetCategory: z
      .enum(["SCIENCE", "MATH", "LANGUAGE", "ENGINEERING"])
      .nullable()
      .optional(),
    targetCount: z.coerce.number().int().min(1).max(50),
    minScorePercent: z.coerce.number().int().min(0).max(100),
    rewardXp: z.coerce.number().int().min(10).max(2000),
    startsAt: z.string().min(1, "Başlangıç tarihi zorunludur."),
    endsAt: z.string().min(1, "Bitiş tarihi zorunludur."),
    isActive: z.boolean().default(true),
  })
  .refine((data) => new Date(data.endsAt) > new Date(data.startsAt), {
    message: "Bitiş tarihi başlangıç tarihinden sonra olmalıdır.",
    path: ["endsAt"],
  });

export const practiceQuestionSchema = z.object({
  id: z.string().min(1),
  prompt: z.string().trim().min(3, "Soru metni en az 3 karakter olmalıdır."),
  options: z
    .array(z.string().trim().min(1, "Seçenek boş olamaz."))
    .min(2)
    .max(4),
  correctIndex: z.coerce.number().int().min(0).max(3),
  explanation: z
    .string()
    .trim()
    .min(3, "Açıklama en az 3 karakter olmalıdır."),
});

export const adminModuleSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9-]{3,80}$/,
      "Slug yalnızca küçük harf, rakam ve tire (-) içerebilir."
    ),
  title: z
    .string()
    .trim()
    .min(3, "Modül başlığı en az 3 karakter olmalıdır.")
    .max(100),
  description: z
    .string()
    .trim()
    .min(10, "Açıklama en az 10 karakter olmalıdır.")
    .max(400),
  category: z.enum(["SCIENCE", "MATH", "LANGUAGE", "ENGINEERING"]),
  levelBand: z.enum(["K12", "HIGHER_ED"]),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
  estimatedMinutes: z.coerce.number().int().min(1).max(120),
  unitySceneKey: z
    .string()
    .trim()
    .regex(
      /^[A-Za-z0-9_-]{3,60}$/,
      "Unity sahne/uygulama anahtarı yalnızca harf, rakam, tire ve alt çizgi içerebilir."
    ),
  isActive: z.boolean().default(true),
  practiceQuestions: z
    .array(practiceQuestionSchema)
    .min(1, "En az 1 pratik sorusu eklemelisiniz.")
    .max(15),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type WebPracticeSubmitInput = z.infer<typeof webPracticeSubmitSchema>;
export type VrSessionApiInput = z.infer<typeof vrSessionApiSchema>;
export type AdminBadgeInput = z.infer<typeof adminBadgeSchema>;
export type AdminQuestInput = z.infer<typeof adminQuestSchema>;
export type AdminModuleInput = z.infer<typeof adminModuleSchema>;

export const createClassroomSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Sınıf/takım adı en az 3 karakter olmalıdır.")
    .max(60, "Sınıf/takım adı en fazla 60 karakter olabilir."),
  educationLevel: z.enum(["K12", "HIGHER_ED"], {
    message: "Lütfen eğitim kademesini seçin.",
  }),
});

export const joinClassroomSchema = z.object({
  joinCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^SINIF-\d{4,6}$/, "Geçerli bir sınıf kodu girin (örn. SINIF-1042)."),
});

export type CreateClassroomInput = z.infer<typeof createClassroomSchema>;
export type JoinClassroomInput = z.infer<typeof joinClassroomSchema>;
export type VrPairApiInput = z.infer<typeof vrPairApiSchema>;
export type VrDeviceInput = z.infer<typeof vrDeviceSchema>;
