"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  Glasses,
  Printer,
  TrendingUp,
} from "lucide-react";
import type { PerformanceAnalyticsData } from "@/lib/analytics";
import { SpotlightCard } from "@/components/ui/motion/SpotlightCard";

function formatDuration(seconds: number): string {
  if (seconds <= 0) return "0 sn";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs} sn`;
  return secs > 0 ? `${mins} dk ${secs} sn` : `${mins} dk`;
}

function getScoreBarColor(score: number): string {
  if (score >= 85) return "bg-emerald-500";
  if (score >= 70) return "bg-indigo-500";
  if (score >= 55) return "bg-amber-500";
  return "bg-rose-500";
}

export function PerformanceAnalyticsPanel({
  allReport,
  classroomReports,
  institutionName,
}: {
  allReport: PerformanceAnalyticsData;
  classroomReports: PerformanceAnalyticsData[];
  institutionName?: string | null;
}) {
  const [selectedClassroomId, setSelectedClassroomId] = useState<string>("");

  const activeReport =
    classroomReports.find((r) => r.classroomId === selectedClassroomId) ??
    allReport;

  const querySuffix = activeReport.classroomId
    ? `&classroomId=${encodeURIComponent(activeReport.classroomId)}`
    : "";

  const modulesCsvHref = `/api/reports/export?type=modules${querySuffix}`;
  const studentsCsvHref = `/api/reports/export?type=students${querySuffix}`;

  const { summary, moduleStats, strugglingModules, topModules, studentRows } =
    activeReport;

  const vrRatio =
    summary.totalSessions > 0
      ? Math.round((summary.vrSessions / summary.totalSessions) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Yalnızca PDF/Yazdırma Çıktısında Görünür Kurumsal Başlık */}
      <div className="hidden border-b border-slate-300 pb-4 print:block">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
              EduVR Quest · Kurumsal Performans Raporu
            </p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              {activeReport.scopeLabel}
            </h2>
            {institutionName ? (
              <p className="text-xs text-slate-600">{institutionName}</p>
            ) : null}
          </div>
          <div className="text-right text-xs text-slate-600">
            <p>Rapor Tarihi</p>
            <p className="font-semibold text-slate-900">
              {new Date().toLocaleDateString("tr-TR", {
                day: "2-digit",
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Üst Araç Çubuğu */}
      <div className="no-print flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <BarChart3 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <span>Rapor Kapsamı:</span>
          </div>
          <select
            value={selectedClassroomId}
            onChange={(e) => setSelectedClassroomId(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="">{allReport.scopeLabel}</option>
            {classroomReports.map((rep) => (
              <option key={rep.classroomId ?? rep.scopeLabel} value={rep.classroomId ?? ""}>
                {rep.scopeLabel}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={modulesCsvHref}
            download
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            Modül Analizi CSV
          </a>
          <a
            href={studentsCsvHref}
            download
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300 dark:hover:bg-indigo-500/25"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Öğrenci Karnesi CSV
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            PDF Rapor Yazdır
          </button>
        </div>
      </div>

      {/* Özet Analitik Kartları */}
      <div className="print-avoid-break grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SpotlightCard className="bg-white p-5 shadow-xs dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Ortalama Başarı</span>
            <TrendingUp className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
            %{summary.avgScore}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {summary.totalSessions} toplam oturum üzerinden
          </p>
        </SpotlightCard>

        <SpotlightCard className="bg-white p-5 shadow-xs dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Geçme Oranı</span>
            <CheckCircle2 className="h-4 w-4 text-indigo-500" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
            %{summary.passRate}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {summary.passedSessions} başarılı tamamlama
          </p>
        </SpotlightCard>

        <SpotlightCard className="bg-white p-5 shadow-xs dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Ortalama Süre</span>
            <Clock className="h-4 w-4 text-amber-500" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-slate-900 dark:text-white">
            {formatDuration(summary.avgDurationSeconds)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {summary.activeStudentsCount} aktif öğrenci katılımı
          </p>
        </SpotlightCard>

        <SpotlightCard className="bg-white p-5 shadow-xs dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>VR vs Web Kullanımı</span>
            <Glasses className="h-4 w-4 text-violet-500" aria-hidden="true" />
          </div>
          <p className="mt-2 font-mono text-2xl font-extrabold text-violet-600 dark:text-violet-400">
            %{vrRatio} VR
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            {summary.vrSessions} VR · {summary.webSessions} Web pratik
          </p>
        </SpotlightCard>
      </div>

      {/* Zorlanılan vs Öne Çıkan Modüller + Yatay Bar Grafiği */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <SpotlightCard className="print-avoid-break bg-white p-5 shadow-xs dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <AlertTriangle
                className="h-4 w-4 text-amber-500"
                aria-hidden="true"
              />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                En Çok Zorlanılan Modüller
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Ortalama başarı puanına göre ek tekrar önerilen konular
            </p>

            {strugglingModules.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                Bu kapsamda henüz tamamlanmış oturum verisi bulunmuyor.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {strugglingModules.map((mod) => (
                  <div
                    key={mod.moduleId}
                    className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-3 dark:border-amber-500/20 dark:bg-amber-950/20"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {mod.title}
                      </span>
                      <span className="font-mono text-xs font-extrabold text-amber-700 dark:text-amber-300">
                        %{mod.avgScore}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>
                        {mod.categoryLabel} · {mod.attempts} deneme
                      </span>
                      <span>Ort. {formatDuration(mod.avgDurationSeconds)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SpotlightCard>

          <SpotlightCard className="print-avoid-break bg-white p-5 shadow-xs dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <TrendingUp
                className="h-4 w-4 text-emerald-500"
                aria-hidden="true"
              />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                En Yüksek Başarı Sağlanan Modüller
              </h3>
            </div>
            {topModules.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                Henüz veri yok.
              </p>
            ) : (
              <div className="mt-4 space-y-2.5">
                {topModules.map((mod) => (
                  <div
                    key={mod.moduleId}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-950"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900 dark:text-white">
                        {mod.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Geçme: %{mod.passRate} · {mod.uniqueStudents} öğrenci
                      </p>
                    </div>
                    <span className="font-mono text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                      %{mod.avgScore}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </SpotlightCard>
        </div>

        {/* Modül Bazlı Görsel Yatay Bar Grafiği */}
        <div className="lg:col-span-7">
          <SpotlightCard className="print-avoid-break bg-white p-5 shadow-xs dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Modül Bazlı Ortalama Başarı &amp; Süre Dağılımı
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Her simülasyon için ortalama başarı puanı, geçme oranı ve süre
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {moduleStats.length} modül
            </span>
          </div>

          {moduleStats.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
              Seçili kapsamda henüz oturum kaydı bulunmuyor.
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {moduleStats.map((mod) => (
                <div key={mod.moduleId} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {mod.title}
                      </span>
                      <span className="ml-2 text-[11px] text-slate-500 dark:text-slate-400">
                        ({mod.categoryLabel})
                      </span>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">
                        {mod.attempts} deneme · Ort.{" "}
                        {formatDuration(mod.avgDurationSeconds)}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        %{mod.avgScore}
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${getScoreBarColor(
                        mod.avgScore
                      )}`}
                      style={{ width: `${Math.min(100, Math.max(4, mod.avgScore))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
          </SpotlightCard>
        </div>
      </div>

      {/* Öğrenci Performans Karnesi Tablosu */}
      <div className="print-avoid-break overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Öğrenci VR Laboratuvar Karnesi
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Toplam oturum, VR kullanım sayısı, ortalama başarı ve harcanan süre
            </p>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">
            {studentRows.length} öğrenci
          </span>
        </div>

        {studentRows.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Bu kapsamda kayıtlı öğrenci bulunmuyor.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Öğrenci</th>
                  <th className="px-4 py-3 font-semibold">Sınıf / Takım</th>
                  <th className="px-4 py-3 font-semibold">Oturum (VR)</th>
                  <th className="px-4 py-3 font-semibold">Ort. Başarı</th>
                  <th className="px-4 py-3 font-semibold">Toplam Süre</th>
                  <th className="px-4 py-3 text-right font-semibold">XP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {studentRows.map((st) => (
                  <tr
                    key={st.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {st.name}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {st.vrCode} · Sv.{st.level}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {st.classroomName ?? "Kurum Geneli"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-slate-200">
                      {st.passedCount} / {st.attempts}{" "}
                      <span className="text-indigo-600 dark:text-indigo-400">
                        ({st.vrAttempts} VR)
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold text-slate-900 dark:text-white">
                      %{st.avgScore}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {formatDuration(st.totalDurationSeconds)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {st.totalXp} XP
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
