"use client";

import { useState, useTransition } from "react";
import {
  Award,
  BarChart3,
  Glasses,
  Layers,
  Pencil,
  Plus,
  Send,
  Target,
  Trash2,
} from "lucide-react";
import {
  deleteBadgeAction,
  deleteModuleAction,
  deleteQuestAction,
  simulateVrSessionAction,
  upsertBadgeAction,
  upsertModuleAction,
  upsertQuestAction,
  type SimulateVrActionResult,
} from "@/app/actions/admin";
import { useToast } from "@/components/gamification/ToastProvider";
import type { PracticeQuestion } from "@/lib/gamification";
import type { PerformanceAnalyticsData } from "@/lib/analytics";
import { PerformanceAnalyticsPanel } from "@/components/analytics/PerformanceAnalyticsPanel";
import {
  VrDeviceManager,
  type VrDeviceClassroomOption,
  type VrDeviceRow,
} from "@/components/vr/VrDeviceManager";

export interface AdminBadgeRow {
  id: string;
  code: string;
  name: string;
  description: string;
  conditionText: string;
  icon: "rocket" | "target" | "flask" | "compass" | "languages" | "sparkles" | "flame";
  ruleType: "TOTAL_SESSIONS" | "PERFECT_SCORE" | "CATEGORY_COUNT" | "ALL_CATEGORIES" | "STREAK_DAYS";
  ruleThreshold: number;
  ruleCategory: "SCIENCE" | "MATH" | "LANGUAGE" | "ENGINEERING" | null;
  earnedCount: number;
}

export interface AdminQuestRow {
  id: string;
  title: string;
  description: string;
  targetCategory: "SCIENCE" | "MATH" | "LANGUAGE" | "ENGINEERING" | null;
  targetCount: number;
  minScorePercent: number;
  rewardXp: number;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}

export interface AdminModuleRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: "SCIENCE" | "MATH" | "LANGUAGE" | "ENGINEERING";
  levelBand: "K12" | "HIGHER_ED";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  baseXp: number;
  estimatedMinutes: number;
  unitySceneKey: string;
  isActive: boolean;
  practiceQuestions: PracticeQuestion[];
}

export interface AdminStudentOption {
  id: string;
  name: string;
  vrCode: string;
  totalXp: number;
  level: number;
}

function toDateInputValue(iso: string) {
  return iso.slice(0, 10);
}

function defaultQuestDates() {
  const start = new Date();
  const end = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return {
    startsAt: start.toISOString().slice(0, 10),
    endsAt: end.toISOString().slice(0, 10),
  };
}

export function AdminDashboardClient({
  badges,
  quests,
  modules,
  students,
  devices,
  classrooms,
  allReport,
  classroomReports,
}: {
  badges: AdminBadgeRow[];
  quests: AdminQuestRow[];
  modules: AdminModuleRow[];
  students: AdminStudentOption[];
  devices: VrDeviceRow[];
  classrooms: VrDeviceClassroomOption[];
  allReport: PerformanceAnalyticsData;
  classroomReports: PerformanceAnalyticsData[];
}) {
  const { pushToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<
    "badges" | "quests" | "modules" | "vrDevices" | "analytics" | "vrTest"
  >("badges");

  const [vrForm, setVrForm] = useState({
    vrCode: students[0]?.vrCode ?? "EDU-4921",
    deviceCode: devices[0]?.deviceCode ?? "",
    moduleKey: modules[0]?.unitySceneKey ?? "CelestialSandbox",
    scorePercent: 100,
    durationSeconds: 180,
  });
  const [vrResponse, setVrResponse] = useState<SimulateVrActionResult | null>(
    null
  );

  // Badge Form State
  const [badgeForm, setBadgeForm] = useState<{
    id?: string;
    code: string;
    name: string;
    description: string;
    conditionText: string;
    icon: AdminBadgeRow["icon"];
    ruleType: AdminBadgeRow["ruleType"];
    ruleThreshold: number;
    ruleCategory: AdminBadgeRow["ruleCategory"];
  }>({
    code: "",
    name: "",
    description: "",
    conditionText: "",
    icon: "sparkles",
    ruleType: "TOTAL_SESSIONS",
    ruleThreshold: 1,
    ruleCategory: null,
  });

  // Quest Form State
  const initialDates = defaultQuestDates();
  const [questForm, setQuestForm] = useState<{
    id?: string;
    title: string;
    description: string;
    targetCategory: AdminQuestRow["targetCategory"];
    targetCount: number;
    minScorePercent: number;
    rewardXp: number;
    startsAt: string;
    endsAt: string;
    isActive: boolean;
  }>({
    title: "",
    description: "",
    targetCategory: null,
    targetCount: 2,
    minScorePercent: 60,
    rewardXp: 150,
    startsAt: initialDates.startsAt,
    endsAt: initialDates.endsAt,
    isActive: true,
  });

  // Module Form State
  const [moduleForm, setModuleForm] = useState<{
    id?: string;
    slug: string;
    title: string;
    description: string;
    category: AdminModuleRow["category"];
    levelBand: AdminModuleRow["levelBand"];
    difficulty: AdminModuleRow["difficulty"];
    estimatedMinutes: number;
    unitySceneKey: string;
    isActive: boolean;
    practiceQuestions: PracticeQuestion[];
  }>({
    slug: "",
    title: "",
    description: "",
    category: "SCIENCE",
    levelBand: "K12",
    difficulty: "EASY",
    estimatedMinutes: 5,
    unitySceneKey: "",
    isActive: true,
    practiceQuestions: [
      {
        id: "q1",
        prompt: "",
        options: ["", "", "", ""],
        correctIndex: 0,
        explanation: "",
      },
    ],
  });

  function resetBadgeForm() {
    setBadgeForm({
      code: "",
      name: "",
      description: "",
      conditionText: "",
      icon: "sparkles",
      ruleType: "TOTAL_SESSIONS",
      ruleThreshold: 1,
      ruleCategory: null,
    });
  }

  function resetQuestForm() {
    const dates = defaultQuestDates();
    setQuestForm({
      title: "",
      description: "",
      targetCategory: null,
      targetCount: 2,
      minScorePercent: 60,
      rewardXp: 150,
      startsAt: dates.startsAt,
      endsAt: dates.endsAt,
      isActive: true,
    });
  }

  function resetModuleForm() {
    setModuleForm({
      slug: "",
      title: "",
      description: "",
      category: "SCIENCE",
      levelBand: "K12",
      difficulty: "EASY",
      estimatedMinutes: 5,
      unitySceneKey: "",
      isActive: true,
      practiceQuestions: [
        {
          id: "q1",
          prompt: "",
          options: ["", "", "", ""],
          correctIndex: 0,
          explanation: "",
        },
      ],
    });
  }

  function handleSaveBadge(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await upsertBadgeAction(badgeForm);
      if (res.ok) {
        pushToast({
          variant: "badge",
          title: badgeForm.id ? "Rozet Güncellendi" : "Yeni Rozet Eklendi",
          description: badgeForm.name,
        });
        resetBadgeForm();
      } else {
        pushToast({
          variant: "info",
          title: "İşlem Başarısız",
          description: res.error,
        });
      }
    });
  }

  function handleDeleteBadge(id: string, name: string) {
    startTransition(async () => {
      const res = await deleteBadgeAction(id);
      if (res.ok) {
        pushToast({
          variant: "info",
          title: "Rozet Silindi",
          description: name,
        });
        if (badgeForm.id === id) resetBadgeForm();
      } else {
        pushToast({
          variant: "info",
          title: "Silinemedi",
          description: res.error,
        });
      }
    });
  }

  function handleSaveQuest(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await upsertQuestAction(questForm);
      if (res.ok) {
        pushToast({
          variant: "xp",
          title: questForm.id ? "Görev Güncellendi" : "Yeni Görev Oluşturuldu",
          description: questForm.title,
        });
        resetQuestForm();
      } else {
        pushToast({
          variant: "info",
          title: "İşlem Başarısız",
          description: res.error,
        });
      }
    });
  }

  function handleDeleteQuest(id: string, title: string) {
    startTransition(async () => {
      const res = await deleteQuestAction(id);
      if (res.ok) {
        pushToast({
          variant: "info",
          title: "Görev Silindi",
          description: title,
        });
        if (questForm.id === id) resetQuestForm();
      } else {
        pushToast({
          variant: "info",
          title: "Silinemedi",
          description: res.error,
        });
      }
    });
  }

  function handleSaveModule(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await upsertModuleAction(moduleForm);
      if (res.ok) {
        pushToast({
          variant: "level",
          title: moduleForm.id ? "Modül Güncellendi" : "Yeni Modül Eklendi",
          description: moduleForm.title,
        });
        resetModuleForm();
      } else {
        pushToast({
          variant: "info",
          title: "İşlem Başarısız",
          description: res.error,
        });
      }
    });
  }

  function handleDeleteModule(id: string, title: string) {
    startTransition(async () => {
      const res = await deleteModuleAction(id);
      if (res.ok) {
        pushToast({
          variant: "info",
          title: "Modül Silindi",
          description: title,
        });
        if (moduleForm.id === id) resetModuleForm();
      } else {
        pushToast({
          variant: "info",
          title: "Silinemedi",
          description: res.error,
        });
      }
    });
  }

  function handleSimulateVr(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await simulateVrSessionAction({
        vrCode: vrForm.vrCode,
        deviceCode: vrForm.deviceCode || undefined,
        moduleKey: vrForm.moduleKey,
        scorePercent: vrForm.scorePercent,
        durationSeconds: vrForm.durationSeconds,
      });
      setVrResponse(res);
      if (res.ok && res.result) {
        pushToast({
          variant: "xp",
          title: `Unity VR Oturumu İşlendi (+${res.result.earnedXp} XP)`,
          description: `${res.studentName} (${res.vrCode}) · ${res.moduleTitle}`,
        });
        for (const badge of res.result.unlockedBadges) {
          pushToast({
            variant: "badge",
            title: `Yeni Rozet Açıldı: ${badge.name}!`,
            description: `${res.studentName} rozeti kazandı.`,
          });
        }
      } else {
        pushToast({
          variant: "info",
          title: "VR Test İsteği Reddedildi",
          description: res.error ?? "Bir hata oluştu.",
        });
      }
    });
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white";

  return (
    <div className="space-y-6">
      {/* Sekmeler */}
      <div className="no-print flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setActiveTab("badges")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "badges"
              ? "bg-indigo-600 text-white"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <Award className="h-4 w-4" aria-hidden="true" />
          Rozet Yönetimi ({badges.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("quests")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "quests"
              ? "bg-indigo-600 text-white"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <Target className="h-4 w-4" aria-hidden="true" />
          Görev Yönetimi ({quests.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("modules")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "modules"
              ? "bg-indigo-600 text-white"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
          Modül Yönetimi ({modules.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("vrDevices")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "vrDevices"
              ? "bg-indigo-600 text-white"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <Glasses className="h-4 w-4" aria-hidden="true" />
          VR Cihaz Yönetimi ({devices.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("analytics")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "analytics"
              ? "bg-indigo-600 text-white"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <BarChart3 className="h-4 w-4" aria-hidden="true" />
          Performans Analizi &amp; Rapor
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("vrTest")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "vrTest"
              ? "bg-indigo-600 text-white"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <Glasses className="h-4 w-4" aria-hidden="true" />
          Unity VR Test Konsolu
        </button>
      </div>

      {/* 1. ROZET YÖNETİMİ */}
      {activeTab === "badges" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveBadge}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {badgeForm.id ? "Rozeti Düzenle" : "Yeni Rozet Ekle"}
              </h2>
              {badgeForm.id ? (
                <button
                  type="button"
                  onClick={resetBadgeForm}
                  className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Yeni Kayda Geç
                </button>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Rozet Kodu
                </label>
                <input
                  required
                  value={badgeForm.code}
                  onChange={(e) =>
                    setBadgeForm({
                      ...badgeForm,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="VR_MASTER"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Rozet Adı
                </label>
                <input
                  required
                  value={badgeForm.name}
                  onChange={(e) =>
                    setBadgeForm({ ...badgeForm, name: e.target.value })
                  }
                  placeholder="VR Ustası"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Açıklama
              </label>
              <input
                required
                value={badgeForm.description}
                onChange={(e) =>
                  setBadgeForm({ ...badgeForm, description: e.target.value })
                }
                placeholder="Rozet hakkında kısa açıklama"
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Görünen Kazanma Koşulu
              </label>
              <input
                required
                value={badgeForm.conditionText}
                onChange={(e) =>
                  setBadgeForm({
                    ...badgeForm,
                    conditionText: e.target.value,
                  })
                }
                placeholder="En az 5 başarılı oturum tamamla"
                className={inputClass}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Kural Tipi
                </label>
                <select
                  value={badgeForm.ruleType}
                  onChange={(e) =>
                    setBadgeForm({
                      ...badgeForm,
                      ruleType: e.target.value as AdminBadgeRow["ruleType"],
                    })
                  }
                  className={inputClass}
                >
                  <option value="TOTAL_SESSIONS">Toplam Oturum Sayısı</option>
                  <option value="PERFECT_SCORE">%100 Tam Puan</option>
                  <option value="CATEGORY_COUNT">Kategori Oturum Sayısı</option>
                  <option value="ALL_CATEGORIES">Tüm Alanlardan Pratik</option>
                  <option value="STREAK_DAYS">Günlük Seri (Gün)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Eşik Değer
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={badgeForm.ruleThreshold}
                  onChange={(e) =>
                    setBadgeForm({
                      ...badgeForm,
                      ruleThreshold: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  İkon
                </label>
                <select
                  value={badgeForm.icon}
                  onChange={(e) =>
                    setBadgeForm({
                      ...badgeForm,
                      icon: e.target.value as AdminBadgeRow["icon"],
                    })
                  }
                  className={inputClass}
                >
                  <option value="rocket">Roket</option>
                  <option value="target">Hedef</option>
                  <option value="flask">Deney Tüpü</option>
                  <option value="compass">Pusula</option>
                  <option value="languages">Dil</option>
                  <option value="sparkles">Yıldız</option>
                  <option value="flame">Alev</option>
                </select>
              </div>
              {badgeForm.ruleType === "CATEGORY_COUNT" ? (
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Hedef Alan
                  </label>
                  <select
                    value={badgeForm.ruleCategory ?? "SCIENCE"}
                    onChange={(e) =>
                      setBadgeForm({
                        ...badgeForm,
                        ruleCategory: e.target
                          .value as AdminBadgeRow["ruleCategory"],
                      })
                    }
                    className={inputClass}
                  >
                    <option value="SCIENCE">Fen &amp; Lab</option>
                    <option value="MATH">Matematik</option>
                    <option value="LANGUAGE">Dil</option>
                    <option value="ENGINEERING">Mühendislik</option>
                  </select>
                </div>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {badgeForm.id ? "Rozeti Güncelle" : "Rozet Oluştur"}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {badges.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {b.code}
                    </span>
                    <span className="text-xs text-slate-400">·</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {b.earnedCount} öğrenci kazandı
                    </span>
                  </div>
                  <h3 className="mt-0.5 font-bold text-slate-900 dark:text-white">
                    {b.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {b.conditionText}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setBadgeForm({
                        id: b.id,
                        code: b.code,
                        name: b.name,
                        description: b.description,
                        conditionText: b.conditionText,
                        icon: b.icon,
                        ruleType: b.ruleType,
                        ruleThreshold: b.ruleThreshold,
                        ruleCategory: b.ruleCategory,
                      })
                    }
                    aria-label={`${b.name} düzenle`}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDeleteBadge(b.id, b.name)}
                    aria-label={`${b.name} sil`}
                    className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* 2. GÖREV YÖNETİMİ */}
      {activeTab === "quests" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveQuest}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {questForm.id ? "Görevi Düzenle" : "Yeni Süreli Görev"}
              </h2>
              {questForm.id ? (
                <button
                  type="button"
                  onClick={resetQuestForm}
                  className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Yeni Kayda Geç
                </button>
              ) : null}
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Görev Başlığı
              </label>
              <input
                required
                value={questForm.title}
                onChange={(e) =>
                  setQuestForm({ ...questForm, title: e.target.value })
                }
                placeholder="Haftalık Mühendislik Meydan Okuması"
                className={inputClass}
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Açıklama
              </label>
              <textarea
                rows={2}
                required
                value={questForm.description}
                onChange={(e) =>
                  setQuestForm({ ...questForm, description: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Hedef Alan
                </label>
                <select
                  value={questForm.targetCategory ?? ""}
                  onChange={(e) =>
                    setQuestForm({
                      ...questForm,
                      targetCategory: e.target.value
                        ? (e.target.value as AdminQuestRow["targetCategory"])
                        : null,
                    })
                  }
                  className={inputClass}
                >
                  <option value="">Tüm Alanlar</option>
                  <option value="SCIENCE">Fen &amp; Lab</option>
                  <option value="MATH">Matematik</option>
                  <option value="LANGUAGE">Dil</option>
                  <option value="ENGINEERING">Mühendislik</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Ödül XP
                </label>
                <input
                  type="number"
                  min={10}
                  max={2000}
                  required
                  value={questForm.rewardXp}
                  onChange={(e) =>
                    setQuestForm({
                      ...questForm,
                      rewardXp: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Hedef Oturum Adedi
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  required
                  value={questForm.targetCount}
                  onChange={(e) =>
                    setQuestForm({
                      ...questForm,
                      targetCount: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Min. Başarı (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  required
                  value={questForm.minScorePercent}
                  onChange={(e) =>
                    setQuestForm({
                      ...questForm,
                      minScorePercent: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Başlangıç Tarihi
                </label>
                <input
                  type="date"
                  required
                  value={questForm.startsAt}
                  onChange={(e) =>
                    setQuestForm({ ...questForm, startsAt: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Bitiş Tarihi
                </label>
                <input
                  type="date"
                  required
                  value={questForm.endsAt}
                  onChange={(e) =>
                    setQuestForm({ ...questForm, endsAt: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={questForm.isActive}
                onChange={(e) =>
                  setQuestForm({ ...questForm, isActive: e.target.checked })
                }
                className="rounded border-slate-300"
              />
              Görev aktif
            </label>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {questForm.id ? "Görevi Güncelle" : "Görev Oluştur"}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {quests.map((q) => (
              <div
                key={q.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded bg-amber-50 px-2 py-0.5 font-mono font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                      +{q.rewardXp} XP
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      {q.targetCount} oturum · Min %{q.minScorePercent}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-semibold ${
                        q.isActive
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-800"
                      }`}
                    >
                      {q.isActive ? "Aktif" : "Pasif"}
                    </span>
                  </div>
                  <h3 className="mt-1 font-bold text-slate-900 dark:text-white">
                    {q.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {q.description}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setQuestForm({
                        id: q.id,
                        title: q.title,
                        description: q.description,
                        targetCategory: q.targetCategory,
                        targetCount: q.targetCount,
                        minScorePercent: q.minScorePercent,
                        rewardXp: q.rewardXp,
                        startsAt: toDateInputValue(q.startsAt),
                        endsAt: toDateInputValue(q.endsAt),
                        isActive: q.isActive,
                      })
                    }
                    aria-label={`${q.title} düzenle`}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDeleteQuest(q.id, q.title)}
                    aria-label={`${q.title} sil`}
                    className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* 3. MODÜL YÖNETİMİ */}
      {activeTab === "modules" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveModule}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {moduleForm.id ? "Modülü Düzenle" : "Yeni Eğitim Modülü"}
              </h2>
              {moduleForm.id ? (
                <button
                  type="button"
                  onClick={resetModuleForm}
                  className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Yeni Kayda Geç
                </button>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Modül Başlığı
                </label>
                <input
                  required
                  value={moduleForm.title}
                  onChange={(e) =>
                    setModuleForm({ ...moduleForm, title: e.target.value })
                  }
                  placeholder="VR Kimya Laboratuvarı"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  URL Slug
                </label>
                <input
                  required
                  value={moduleForm.slug}
                  onChange={(e) =>
                    setModuleForm({
                      ...moduleForm,
                      slug: e.target.value.toLowerCase(),
                    })
                  }
                  placeholder="vr-kimya-laboratuvari"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Açıklama
              </label>
              <textarea
                rows={2}
                required
                value={moduleForm.description}
                onChange={(e) =>
                  setModuleForm({ ...moduleForm, description: e.target.value })
                }
                className={inputClass}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Alan
                </label>
                <select
                  value={moduleForm.category}
                  onChange={(e) =>
                    setModuleForm({
                      ...moduleForm,
                      category: e.target.value as AdminModuleRow["category"],
                    })
                  }
                  className={inputClass}
                >
                  <option value="SCIENCE">Fen &amp; Lab</option>
                  <option value="MATH">Matematik</option>
                  <option value="LANGUAGE">Dil</option>
                  <option value="ENGINEERING">Mühendislik</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Kademe
                </label>
                <select
                  value={moduleForm.levelBand}
                  onChange={(e) =>
                    setModuleForm({
                      ...moduleForm,
                      levelBand: e.target.value as AdminModuleRow["levelBand"],
                    })
                  }
                  className={inputClass}
                >
                  <option value="K12">K12</option>
                  <option value="HIGHER_ED">Yükseköğretim</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Zorluk (XP)
                </label>
                <select
                  value={moduleForm.difficulty}
                  onChange={(e) =>
                    setModuleForm({
                      ...moduleForm,
                      difficulty: e.target.value as AdminModuleRow["difficulty"],
                    })
                  }
                  className={inputClass}
                >
                  <option value="EASY">Kolay (+60 XP)</option>
                  <option value="MEDIUM">Orta (+100 XP)</option>
                  <option value="HARD">Zor (+140 XP)</option>
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Unity Sahne Anahtarı
                </label>
                <input
                  required
                  value={moduleForm.unitySceneKey}
                  onChange={(e) =>
                    setModuleForm({
                      ...moduleForm,
                      unitySceneKey: e.target.value.trim(),
                    })
                  }
                  placeholder="CelestialSandbox"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Tahmini Süre (dk)
                </label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  required
                  value={moduleForm.estimatedMinutes}
                  onChange={(e) =>
                    setModuleForm({
                      ...moduleForm,
                      estimatedMinutes: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            {/* Yapısal Pratik Sorusu Editörü */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Web Pratik Soruları ({moduleForm.practiceQuestions.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setModuleForm({
                      ...moduleForm,
                      practiceQuestions: [
                        ...moduleForm.practiceQuestions,
                        {
                          id: `q${moduleForm.practiceQuestions.length + 1}`,
                          prompt: "",
                          options: ["", "", "", ""],
                          correctIndex: 0,
                          explanation: "",
                        },
                      ],
                    })
                  }
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  + Soru Ekle
                </button>
              </div>

              {moduleForm.practiceQuestions.map((q, qIdx) => (
                <div
                  key={q.id + qIdx}
                  className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500">
                      Soru {qIdx + 1}
                    </span>
                    {moduleForm.practiceQuestions.length > 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setModuleForm({
                            ...moduleForm,
                            practiceQuestions:
                              moduleForm.practiceQuestions.filter(
                                (_, idx) => idx !== qIdx
                              ),
                          })
                        }
                        className="text-xs text-rose-600 hover:underline"
                      >
                        Kaldır
                      </button>
                    ) : null}
                  </div>
                  <input
                    required
                    placeholder="Soru metni"
                    value={q.prompt}
                    onChange={(e) => {
                      const next = [...moduleForm.practiceQuestions];
                      next[qIdx] = { ...q, prompt: e.target.value };
                      setModuleForm({ ...moduleForm, practiceQuestions: next });
                    }}
                    className={inputClass}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => (
                      <input
                        key={optIdx}
                        required
                        placeholder={`Seçenek ${optIdx + 1}`}
                        value={opt}
                        onChange={(e) => {
                          const next = [...moduleForm.practiceQuestions];
                          const nextOpts = [...q.options];
                          nextOpts[optIdx] = e.target.value;
                          next[qIdx] = { ...q, options: nextOpts };
                          setModuleForm({
                            ...moduleForm,
                            practiceQuestions: next,
                          });
                        }}
                        className={inputClass}
                      />
                    ))}
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    <select
                      value={q.correctIndex}
                      onChange={(e) => {
                        const next = [...moduleForm.practiceQuestions];
                        next[qIdx] = {
                          ...q,
                          correctIndex: Number(e.target.value),
                        };
                        setModuleForm({
                          ...moduleForm,
                          practiceQuestions: next,
                        });
                      }}
                      className={inputClass}
                    >
                      {q.options.map((_, optIdx) => (
                        <option key={optIdx} value={optIdx}>
                          Doğru: Seçenek {optIdx + 1}
                        </option>
                      ))}
                    </select>
                    <input
                      required
                      placeholder="Açıklama"
                      value={q.explanation}
                      onChange={(e) => {
                        const next = [...moduleForm.practiceQuestions];
                        next[qIdx] = { ...q, explanation: e.target.value };
                        setModuleForm({
                          ...moduleForm,
                          practiceQuestions: next,
                        });
                      }}
                      className={inputClass}
                    />
                  </div>
                </div>
              ))}
            </div>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={moduleForm.isActive}
                onChange={(e) =>
                  setModuleForm({ ...moduleForm, isActive: e.target.checked })
                }
                className="rounded border-slate-300"
              />
              Modül yayında (aktif)
            </label>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {moduleForm.id ? "Modülü Güncelle" : "Modül Oluştur"}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-6">
            {modules.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {m.unitySceneKey}
                    </span>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {m.levelBand === "K12" ? "K12" : "Yükseköğretim"}
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400">
                      +{m.baseXp} XP
                    </span>
                  </div>
                  <h3 className="mt-1 font-bold text-slate-900 dark:text-white">
                    {m.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    /{m.slug} · {m.practiceQuestions.length} soru
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setModuleForm({
                        id: m.id,
                        slug: m.slug,
                        title: m.title,
                        description: m.description,
                        category: m.category,
                        levelBand: m.levelBand,
                        difficulty: m.difficulty,
                        estimatedMinutes: m.estimatedMinutes,
                        unitySceneKey: m.unitySceneKey,
                        isActive: m.isActive,
                        practiceQuestions:
                          m.practiceQuestions.length > 0
                            ? m.practiceQuestions
                            : [
                                {
                                  id: "q1",
                                  prompt: "",
                                  options: ["", "", "", ""],
                                  correctIndex: 0,
                                  explanation: "",
                                },
                              ],
                      })
                    }
                    aria-label={`${m.title} düzenle`}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDeleteModule(m.id, m.title)}
                    aria-label={`${m.title} sil`}
                    className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* 4. VR CİHAZ YÖNETİMİ */}
      {activeTab === "vrDevices" ? (
        <VrDeviceManager devices={devices} classrooms={classrooms} />
      ) : null}

      {/* 5. PERFORMANS ANALİZİ & RAPORLAMA */}
      {activeTab === "analytics" ? (
        <PerformanceAnalyticsPanel
          allReport={allReport}
          classroomReports={classroomReports}
        />
      ) : null}

      {/* 6. UNITY VR API TEST KONSOLU */}
      {activeTab === "vrTest" ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSimulateVr}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Canlı Unity VR Oturumu Simüle Et
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Sunum sırasında VR gözlüğü bağlı değilken Unity C# istemcisinin
                gönderdiği <code className="font-mono">UNITY_VR</code>{" "}
                isteğini (+25 VR Bonusu dahil) sunucu üzerinden güvenle test
                edin.
              </p>
            </div>

            {students.length > 0 ? (
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Kayıtlı Öğrenciden Seç
                </label>
                <select
                  value={vrForm.vrCode}
                  onChange={(e) =>
                    setVrForm({ ...vrForm, vrCode: e.target.value })
                  }
                  className={inputClass}
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.vrCode}>
                      {s.name} ({s.vrCode}) · Sv.{s.level} · {s.totalXp} XP
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  VR Eşleştirme Kodu (vrCode)
                </label>
                <input
                  required
                  value={vrForm.vrCode}
                  onChange={(e) =>
                    setVrForm({
                      ...vrForm,
                      vrCode: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="EDU-4921"
                  className={inputClass}
                />
              </div>

              {devices.length > 0 ? (
                <div>
                  <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Hedef VR Gözlük (deviceCode — İsteğe Bağlı)
                  </label>
                  <select
                    value={vrForm.deviceCode}
                    onChange={(e) =>
                      setVrForm({ ...vrForm, deviceCode: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="">Cihaz Seçilmedi</option>
                    {devices.map((d) => (
                      <option key={d.id} value={d.deviceCode}>
                        {d.label} ({d.deviceCode})
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Unity Sahne Anahtarı (moduleKey)
              </label>
              <select
                value={vrForm.moduleKey}
                onChange={(e) =>
                  setVrForm({ ...vrForm, moduleKey: e.target.value })
                }
                className={inputClass}
              >
                {modules
                  .filter((m) => m.isActive)
                  .map((m) => (
                    <option key={m.id} value={m.unitySceneKey}>
                      {m.title} ({m.unitySceneKey})
                    </option>
                  ))}
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Başarı Yüzdesi (0–100)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  required
                  value={vrForm.scorePercent}
                  onChange={(e) =>
                    setVrForm({
                      ...vrForm,
                      scorePercent: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Süre (saniye)
                </label>
                <input
                  type="number"
                  min={5}
                  max={7200}
                  required
                  value={vrForm.durationSeconds}
                  onChange={(e) =>
                    setVrForm({
                      ...vrForm,
                      durationSeconds: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              {isPending
                ? "Sunucuda İşleniyor..."
                : "Unity VR Oturumu Gönder (+25 VR Bonusu)"}
            </button>
          </form>

          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Unity C# İstek Önizlemesi (POST /api/vr/sessions)
              </p>
              <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs text-emerald-300">
                {JSON.stringify(
                  {
                    headers: {
                      "Content-Type": "application/json",
                      "x-vr-api-key": "******** (sunucuda gizli)",
                    },
                    body: vrForm,
                  },
                  null,
                  2
                )}
              </pre>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Sunucu Cevabı (Canlı Sonuç)
              </p>
              {vrResponse ? (
                <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs text-sky-300">
                  {JSON.stringify(vrResponse, null, 2)}
                </pre>
              ) : (
                <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                  Henüz test atışı yapılmadı. Soldaki formdan bir öğrenci ve
                  sahne seçip gönderin; sunucudan dönen XP, seviye ve rozet
                  JSON cevabı burada canlı görünecektir.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
