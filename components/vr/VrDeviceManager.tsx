"use client";

import { useState, useTransition } from "react";
import {
  Activity,
  Clock,
  Glasses,
  Pencil,
  Plus,
  UserCheck,
  Wrench,
} from "lucide-react";
import {
  updateVrDeviceStatusAction,
  upsertVrDeviceAction,
} from "@/app/actions/vr-pairing";
import { useToast } from "@/components/gamification/ToastProvider";
import { SpotlightCard } from "@/components/ui/motion/SpotlightCard";

export interface VrDeviceRow {
  id: string;
  deviceCode: string;
  label: string;
  status: "IDLE" | "ACTIVE" | "MAINTENANCE";
  classroomId: string | null;
  classroomName: string | null;
  lastStudentName: string | null;
  lastModuleTitle: string | null;
  lastSeenAt: string | null;
}

export interface VrDeviceClassroomOption {
  id: string;
  name: string;
  joinCode: string;
}

const STATUS_META: Record<
  VrDeviceRow["status"],
  { label: string; badgeClass: string }
> = {
  ACTIVE: {
    label: "Aktif Oturum",
    badgeClass:
      "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30",
  },
  IDLE: {
    label: "Hazır / Boşta",
    badgeClass:
      "bg-sky-50 text-sky-700 ring-1 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30",
  },
  MAINTENANCE: {
    label: "Bakımda",
    badgeClass:
      "bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
  },
};

function formatLastSeen(iso: string | null): string {
  if (!iso) return "Henüz bağlanmadı";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return "Az önce";
  if (mins < 60) return `${mins} dk önce`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} sa önce`;
  return new Date(iso).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function VrDeviceManager({
  devices,
  classrooms,
}: {
  devices: VrDeviceRow[];
  classrooms: VrDeviceClassroomOption[];
}) {
  const { pushToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState<{
    id?: string;
    deviceCode: string;
    label: string;
    status: VrDeviceRow["status"];
    classroomId: string;
  }>({
    deviceCode: "",
    label: "",
    status: "IDLE",
    classroomId: classrooms[0]?.id ?? "",
  });

  function resetForm() {
    setForm({
      deviceCode: "",
      label: "",
      status: "IDLE",
      classroomId: classrooms[0]?.id ?? "",
    });
  }

  function handleSaveDevice(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await upsertVrDeviceAction({
        id: form.id,
        deviceCode: form.deviceCode,
        label: form.label,
        status: form.status,
        classroomId: form.classroomId || null,
      });

      if (res.ok) {
        pushToast({
          variant: "xp",
          title: form.id ? "Cihaz Güncellendi" : "VR Gözlük Eklendi",
          description: res.message,
        });
        resetForm();
      } else {
        pushToast({
          variant: "info",
          title: "İşlem Başarısız",
          description: res.error ?? "Cihaz kaydedilemedi.",
        });
      }
    });
  }

  function handleQuickStatus(
    deviceId: string,
    status: VrDeviceRow["status"]
  ) {
    startTransition(async () => {
      const res = await updateVrDeviceStatusAction(deviceId, status);
      if (res.ok) {
        pushToast({
          variant: "info",
          title: "Cihaz Durumu Güncellendi",
          description: res.message,
        });
      } else {
        pushToast({
          variant: "info",
          title: "Hata",
          description: res.error ?? "Durum güncellenemedi.",
        });
      }
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Sol Kolon: VR Gözlük Tanımlama / Düzenleme */}
      <div className="lg:col-span-4">
        <SpotlightCard className="bg-white p-5 shadow-xs dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {form.id ? "VR Cihazını Düzenle" : "Yeni VR Gözlük Ekle"}
            </h2>
            {form.id ? (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Yeni Cihaz
              </button>
            ) : null}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Unity istemcisi{" "}
            <code className="font-mono font-semibold text-indigo-600 dark:text-indigo-400">
              deviceCode
            </code>{" "}
            ile bu kaydı otomatik günceller.
          </p>

          <form onSubmit={handleSaveDevice} className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Cihaz Kodu
              </label>
              <input
                required
                value={form.deviceCode}
                onChange={(e) =>
                  setForm({ ...form, deviceCode: e.target.value.toUpperCase() })
                }
                placeholder="Örn. GOZLUK-05"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Cihaz Adı / Modeli
              </label>
              <input
                required
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="Gözlük #05 (Meta Quest 3)"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Bağlı Sınıf / Takım
                </label>
                <select
                  value={form.classroomId}
                  onChange={(e) =>
                    setForm({ ...form, classroomId: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="">Kurum Geneli (Ortak)</option>
                  {classrooms.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name} ({cls.joinCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Durum
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      status: e.target.value as VrDeviceRow["status"],
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                >
                  <option value="IDLE">Hazır / Boşta</option>
                  <option value="ACTIVE">Aktif Oturum</option>
                  <option value="MAINTENANCE">Bakımda</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {isPending
                ? "Kaydediliyor..."
                : form.id
                  ? "Cihazı Güncelle"
                  : "VR Cihazı Ekle"}
            </button>
          </form>
        </SpotlightCard>
      </div>

      {/* Sağ Kolon: Canlı Cihaz Kartları */}
      <div className="space-y-4 lg:col-span-8">
        {devices.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            Henüz tanımlı VR gözlüğü bulunmuyor. Soldaki formdan ekleyebilirsin.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {devices.map((device) => {
              const meta = STATUS_META[device.status];
              return (
                <SpotlightCard
                  key={device.id}
                  className="flex flex-col justify-between bg-white p-5 shadow-xs dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300">
                          <Glasses className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            {device.label}
                          </p>
                          <p className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                            {device.deviceCode}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-950/70">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500 dark:text-slate-400">
                          Sınıf:
                        </span>
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {device.classroomName ?? "Kurum Geneli"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          Son Öğrenci:
                        </span>
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {device.lastStudentName ?? "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                          Son Modül:
                        </span>
                        <span className="max-w-[180px] truncate font-medium text-slate-800 dark:text-slate-200">
                          {device.lastModuleTitle ?? "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          Son Görülme:
                        </span>
                        <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                          {formatLastSeen(device.lastSeenAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { key: "IDLE", label: "Hazır" },
                          { key: "ACTIVE", label: "Aktif" },
                          { key: "MAINTENANCE", label: "Bakım" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          disabled={isPending || device.status === opt.key}
                          onClick={() => handleQuickStatus(device.id, opt.key)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                            device.status === opt.key
                              ? "bg-indigo-600 text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                          }`}
                        >
                          {opt.key === "MAINTENANCE" ? (
                            <Wrench className="h-3 w-3" aria-hidden="true" />
                          ) : null}
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          id: device.id,
                          deviceCode: device.deviceCode,
                          label: device.label,
                          status: device.status,
                          classroomId: device.classroomId ?? "",
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <Pencil className="h-3 w-3" aria-hidden="true" />
                      Düzenle
                    </button>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
