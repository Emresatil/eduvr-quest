import Link from "next/link";
import { GraduationCap, LogOut, Shield } from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { getNavbarUserSnapshot } from "@/lib/navbar-user";
import { logoutUser } from "@/app/actions/auth";
import { LevelAvatar } from "@/components/gamification/LevelAvatar";
import { PlayerHudCapsule } from "@/components/layout/PlayerHudCapsule";

export async function NavbarAuthActions() {
  const session = await getServerSession();

  if (!session?.user) {
    return (
      <div className="hidden items-center gap-2 sm:flex">
        <Link
          href="/login"
          className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
        >
          Giriş Yap
        </Link>
        <Link
          href="/register"
          className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400"
        >
          Kayıt Ol
        </Link>
      </div>
    );
  }

  const snapshot = await getNavbarUserSnapshot(session.user.id);
  const hud = snapshot?.hud ?? null;
  const displayName = snapshot?.name ?? session.user.name ?? "Öğrenci";
  const shortName = displayName.split(/\s+/)[0] ?? displayName;

  return (
    <div className="hidden items-center gap-2 sm:flex">
      {hud ? <PlayerHudCapsule hud={hud} variant="desktop" /> : null}

      {session.user.role === "TEACHER" || session.user.role === "ADMIN" ? (
        <Link
          href="/teacher"
          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
        >
          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden lg:inline">Öğretmen</span>
        </Link>
      ) : null}

      {session.user.role === "ADMIN" ? (
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20"
        >
          <Shield className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden lg:inline">Yönetici</span>
        </Link>
      ) : null}

      <Link
        href="/profile"
        title={displayName}
        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-1 pr-3 pl-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500"
      >
        <LevelAvatar
          name={displayName}
          level={hud?.level ?? 1}
          customFrame={snapshot?.equippedFrame}
          size="sm"
          showLevelBadge={false}
        />
        <span className="max-w-[96px] truncate">{shortName}</span>
      </Link>

      <form action={logoutUser}>
        <button
          type="submit"
          aria-label="Çıkış Yap"
          title="Çıkış Yap"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
