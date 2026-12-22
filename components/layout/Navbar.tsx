import { Suspense } from "react";
import Link from "next/link";
import { Glasses } from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { getNavbarUserSnapshot } from "@/lib/navbar-user";
import { ThemeToggle } from "./ThemeToggle";
import { MobileNavMenu } from "./MobileNavMenu";
import { NavbarAuthActions } from "./NavbarAuthActions";
import { NavbarLinks } from "./NavbarLinks";

const NAV_ITEMS = [
  { href: "/modules", label: "Modüller" },
  { href: "/arena", label: "Arena" },
  { href: "/quests", label: "Görevler" },
  { href: "/leaderboard", label: "Liderlik" },
  { href: "/shop", label: "Mağaza" },
] as const;

async function MobileNavWrapper() {
  const session = await getServerSession();
  const snapshot = session?.user?.id
    ? await getNavbarUserSnapshot(session.user.id)
    : null;

  return (
    <MobileNavMenu
      items={NAV_ITEMS}
      user={session?.user ?? null}
      hud={snapshot?.hud ?? null}
    />
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 font-semibold tracking-tight text-slate-900 dark:text-white"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
            <Glasses className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="whitespace-nowrap text-base font-bold">
              EduVR Quest
            </span>
            <span className="hidden whitespace-nowrap text-[11px] font-medium text-slate-500 sm:block md:hidden lg:block dark:text-slate-400">
              K12 &amp; Yükseköğretim VR Portalı
            </span>
          </span>
        </Link>

        <Suspense
          fallback={
            <nav
              className="hidden items-center gap-1 md:flex"
              aria-label="Ana gezinme"
            >
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          }
        >
          <NavbarLinks items={NAV_ITEMS} />
        </Suspense>

        <div className="flex shrink-0 items-center gap-2">
          <Suspense
            fallback={
              <div className="hidden h-9 w-36 animate-pulse rounded-lg bg-slate-100 sm:block dark:bg-slate-800" />
            }
          >
            <NavbarAuthActions />
          </Suspense>
          <ThemeToggle />
          <Suspense
            fallback={
              <div className="h-9 w-9 rounded-lg border border-slate-200 md:hidden dark:border-slate-800" />
            }
          >
            <MobileNavWrapper />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
