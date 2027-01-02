"use client";

import { useActionState, useEffect, useState } from "react";
import { BarChart3, Check, Copy, Flame, Glasses, Plus, Users } from "lucide-react";
import {
  createClassroomAction,
  type ClassroomActionState,
} from "@/app/actions/classroom";
import type { PerformanceAnalyticsData } from "@/lib/analytics";
import { PerformanceAnalyticsPanel } from "@/components/analytics/PerformanceAnalyticsPanel";
import { LevelAvatar } from "@/components/gamification/LevelAvatar";
import { useToast } from "@/components/gamification/ToastProvider";
import { SpotlightCard } from "@/components/ui/motion/SpotlightCard";
import {
  VrDeviceManager,
  type VrDeviceRow,
} from "@/components/vr/VrDeviceManager";

export interface TeacherStudentRow {
  id: string;
  name: string;
  email: string;
  vrCode: string;
  totalXp: number;
  level: number;
  levelTitle: string;
  currentStreak: number;
  passedSessionsCount: number;
}

export interface TeacherClassroomRow {
  id: string;
  name: string;
  joinCode: string;
  educationLevel: "K12" | "HIGHER_ED";
  students: TeacherStudentRow[];
}

const INITIAL_STATE: ClassroomActionState = {};

export function TeacherDashboardClient({
  classrooms,
  devices,
  allReport,
  classroomReports,
  institutionName,
}: {
  classrooms: TeacherClassroomRow[];
  devices: VrDeviceRow[];
  allReport: PerformanceAnalyticsData;
  classroomReports: PerformanceAnalyticsData[];
  institutionName?: string | null;
}) {
  const { pushToast } = useToast();
  const [activeTab, setActiveTab] = useState<
    "classrooms" | "devices" | "analytics"
  >("classrooms");
  const [state, formAction, isPending] = useActionState(
    createClassroomAction,
    INITIAL_STATE
  );
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [selectedClassroomId, setSelectedClassroomId] = useState<string>(
    classrooms[0]?.id ?? ""
  );

  useEffect(() => {
    if (state.ok && state.message) {
      pushToast({
        variant: "xp",
        title: "Sınıf Oluşturuldu",
        description: state.message,
      });
    } else if (state.error) {
      pushToast({
        variant: "info",
        title: "Hata",
        description: state.error,
      });
    }
  }, [state, pushToast]);

  const activeClassroom =
    classrooms.find((c) => c.id === selectedClassroomId) ?? classrooms[0];

  async function copyJoinCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      pushToast({
        variant: "info",
        title: "Davet Kodu Kopyalandı",
        description: `${code} öğrencilerinle paylaşmaya hazır.`,
      });
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      // Clipboard izni yoksa sessiz geçilir
    }
  }

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setActiveTab("classrooms")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "classrooms"
              ? "bg-indigo-600 text-white"
              : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          Sınıflarım &amp; Öğrenciler ({classrooms.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("devices")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "devices"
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
      </div>

      {activeTab === "analytics" ? (
        <PerformanceAnalyticsPanel
          allReport={allReport}
          classroomReports={classroomReports}
          institutionName={institutionName}
        />
      ) : activeTab === "devices" ? (
        <VrDeviceManager
          devices={devices}
          classrooms={classrooms.map((c) => ({
            id: c.id,
            name: c.name,
            joinCode: c.joinCode,
          }))}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
      {/* Sol Kolon: Yeni Sınıf Oluştur & Sınıf Listesi */}
      <div className="space-y-6 lg:col-span-4">
        <SpotlightCard className="bg-white p-5 shadow-xs dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Yeni Sınıf / Takım Oluştur
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Oluşturulan sınıfın davet kodunu öğrencilerinle paylaş.
          </p>

          <form action={formAction} className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Sınıf / Takım Adı
              </label>
              <input
                name="name"
                required
                minLength={3}
                maxLength={60}
                placeholder="Örn. Fen Laboratuvarı B Grubu"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Eğitim Kademesi
              </label>
              <select
                name="educationLevel"
                defaultValue="K12"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              >
                <option value="K12">K12</option>
                <option value="HIGHER_ED">Yükseköğretim</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {isPending ? "Oluşturuluyor..." : "Sınıf Oluştur"}
            </button>
          </form>
        </SpotlightCard>

        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Sınıflarım ({classrooms.length})
          </h3>
          {classrooms.map((cls) => {
            const isSelected = activeClassroom?.id === cls.id;
            return (
              <div
                key={cls.id}
                onClick={() => setSelectedClassroomId(cls.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setSelectedClassroomId(cls.id);
                  }
                }}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-950/35"
                    : "border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {cls.name}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {cls.educationLevel === "K12" ? "K12" : "Üni"}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    {cls.students.length} öğrenci
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      copyJoinCode(cls.joinCode);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-mono font-bold text-indigo-700 shadow-xs ring-1 ring-indigo-200 hover:bg-indigo-50 dark:bg-slate-950 dark:text-indigo-300 dark:ring-indigo-500/30"
                  >
                    {copiedCode === cls.joinCode ? (
                      <Check className="h-3 w-3 text-emerald-500" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {cls.joinCode}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sağ Kolon: Seçili Sınıf Öğrenci Listesi */}
      <div className="lg:col-span-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
          {!activeClassroom ? (
            <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Henüz sınıf bulunmuyor. Soldaki formdan ilk sınıfını oluştur.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {activeClassroom.name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Sınıf Kodu:{" "}
                    <code className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
                      {activeClassroom.joinCode}
                    </code>{" "}
                    · {activeClassroom.students.length} kayıtlı öğrenci
                  </p>
                </div>
              </div>

              {activeClassroom.students.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                  Bu sınıfa henüz öğrenci katılmadı.{" "}
                  <code className="font-mono font-bold">
                    {activeClassroom.joinCode}
                  </code>{" "}
                  kodunu öğrencilerle paylaşarak profil sayfalarından
                  katılmalarını isteyebilirsin.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Öğrenci</th>
                        <th className="px-4 py-3 font-semibold">VR Kodu</th>
                        <th className="px-4 py-3 font-semibold">Seviye</th>
                        <th className="px-4 py-3 font-semibold">Oturum</th>
                        <th className="px-4 py-3 font-semibold">Seri</th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Toplam XP
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {activeClassroom.students.map((st) => (
                        <tr
                          key={st.id}
                          className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        >
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <LevelAvatar
                                name={st.name}
                                level={st.level}
                                size="sm"
                                showLevelBadge={false}
                              />
                              <div>
                                <p className="font-semibold text-slate-900 dark:text-white">
                                  {st.name}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {st.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                            {st.vrCode}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                            Sv. {st.level} · {st.levelTitle}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                            {st.passedSessionsCount}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-amber-700 dark:text-amber-300">
                            <span className="inline-flex items-center gap-1">
                              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                              {st.currentStreak} gün
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">
                            {st.totalXp} XP
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
        </div>
      )}
    </div>
  );
}
