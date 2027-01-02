"use client";

import { useActionState, useEffect, useTransition } from "react";
import Link from "next/link";
import { Building2, LogOut, Trophy, Users } from "lucide-react";
import {
  joinClassroomAction,
  leaveClassroomAction,
  type ClassroomActionState,
} from "@/app/actions/classroom";
import { useToast } from "@/components/gamification/ToastProvider";
import { SpotlightCard } from "@/components/ui/motion/SpotlightCard";

const INITIAL_STATE: ClassroomActionState = {};

export function ClassroomJoinCard({
  institutionName,
  classroom,
}: {
  institutionName: string | null;
  classroom: {
    name: string;
    joinCode: string;
    teacherName: string;
  } | null;
}) {
  const { pushToast } = useToast();
  const [state, formAction, isPending] = useActionState(
    joinClassroomAction,
    INITIAL_STATE
  );
  const [isLeaving, startLeave] = useTransition();

  useEffect(() => {
    if (state.ok && state.message) {
      pushToast({
        variant: "level",
        title: "Sınıfa Katıldın!",
        description: state.message,
      });
    } else if (state.error) {
      pushToast({
        variant: "info",
        title: "Katılım Başarısız",
        description: state.error,
      });
    }
  }, [state, pushToast]);

  function handleLeave() {
    startLeave(async () => {
      const res = await leaveClassroomAction();
      if (res.ok) {
        pushToast({
          variant: "info",
          title: "Sınıftan Ayrıldın",
          description: "İstediğin zaman yeni bir sınıf koduyla katılabilirsin.",
        });
      }
    });
  }

  return (
    <SpotlightCard className="bg-white p-6 shadow-xs dark:bg-slate-900">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <Users className="h-4 w-4" aria-hidden="true" />
              Sınıf &amp; Takım Üyeliği
            </span>
            {institutionName ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Building2 className="h-3 w-3" aria-hidden="true" />
                {institutionName}
              </span>
            ) : null}
          </div>

          {classroom ? (
            <>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {classroom.name}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Öğretmen: <strong>{classroom.teacherName}</strong> · Davet Kodu:{" "}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                  {classroom.joinCode}
                </code>
              </p>
            </>
          ) : (
            <>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Henüz Bir Sınıfa / Takıma Katılmadın
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Öğretmeninden aldığın davet kodunu (ör.{" "}
                <code className="font-mono">SINIF-1042</code>) girerek sınıf
                liderlik tablosuna katılabilirsin.
              </p>
            </>
          )}
        </div>

        {classroom ? (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/leaderboard?scope=classroom"
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              Sınıf Sıralaması
            </Link>
            <button
              type="button"
              disabled={isLeaving}
              onClick={handleLeave}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-rose-500/10"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sınıftan Ayrıl
            </button>
          </div>
        ) : (
          <form action={formAction} className="flex flex-wrap items-center gap-2">
            <input
              name="joinCode"
              type="text"
              required
              placeholder="SINIF-1042"
              aria-label="Sınıf davet kodu"
              className="w-36 rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs font-bold uppercase text-slate-900 placeholder:font-normal placeholder:normal-case focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {isPending ? "Katılınıyor..." : "Sınıfa Katıl"}
            </button>
          </form>
        )}
      </div>
    </SpotlightCard>
  );
}
