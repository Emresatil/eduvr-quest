"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, LogOut, Menu, Shield, User, X } from "lucide-react";
import { logoutUser } from "@/app/actions/auth";
import {
  PlayerHudCapsule,
  type PlayerHudData,
} from "@/components/layout/PlayerHudCapsule";

interface NavItem {
  href: string;
  label: string;
}

interface MobileNavMenuProps {
  items: readonly NavItem[];
  user?: {
    name?: string | null;
    role?: string;
  } | null;
  hud?: PlayerHudData | null;
}

export function MobileNavMenu({ items, user, hud }: MobileNavMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Menüyü kapat" : "Menüyü aç"}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      >
        {isOpen ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Menu className="h-4 w-4" aria-hidden="true" />
        )}
      </button>

      {isOpen ? (
        <div className="absolute inset-x-0 top-16 z-50 border-b border-slate-200 bg-white/95 px-4 py-4 shadow-lg backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
          {user && hud ? (
            <PlayerHudCapsule
              hud={hud}
              variant="mobile"
              onNavigate={() => setIsOpen(false)}
            />
          ) : null}
          <nav className="flex flex-col gap-1" aria-label="Mobil gezinme">
            {items.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-indigo-50 font-semibold text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                      : "text-slate-700 hover:bg-slate-100 hover:text-indigo-600 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="my-2 border-t border-slate-200 dark:border-slate-800" />

            {user ? (
              <>
                <Link
                  href="/profile"
                  onClick={() => setIsOpen(false)}
                  className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-indigo-600 hover:bg-slate-100 dark:text-indigo-400 dark:hover:bg-slate-800"
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                  Profilim ({user.name ?? "Öğrenci"})
                </Link>
                {user.role === "TEACHER" || user.role === "ADMIN" ? (
                  <Link
                    href="/teacher"
                    onClick={() => setIsOpen(false)}
                    className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-slate-100 dark:text-emerald-400 dark:hover:bg-slate-800"
                  >
                    <GraduationCap className="h-4 w-4" aria-hidden="true" />
                    Öğretmen Paneli
                  </Link>
                ) : null}
                {user.role === "ADMIN" ? (
                  <Link
                    href="/admin"
                    onClick={() => setIsOpen(false)}
                    className="inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-amber-700 hover:bg-slate-100 dark:text-amber-400 dark:hover:bg-slate-800"
                  >
                    <Shield className="h-4 w-4" aria-hidden="true" />
                    Yönetici Paneli
                  </Link>
                ) : null}
                <form action={logoutUser}>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Çıkış Yap
                  </button>
                </form>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg border border-slate-200 px-3 py-2 text-center text-sm font-medium text-slate-700 dark:border-slate-800 dark:text-slate-200"
                >
                  Giriş Yap
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white"
                >
                  Kayıt Ol
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
