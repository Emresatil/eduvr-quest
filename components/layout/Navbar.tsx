import Link from "next/link";
import { Glasses } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { MobileNavMenu } from "./MobileNavMenu";

const NAV_ITEMS = [
  { href: "/#nasil-calisir", label: "Nasıl Çalışır?" },
  { href: "/#alanlar", label: "Eğitim Alanları" },
  { href: "/#oyunlastirma", label: "XP & Rozetler" },
  { href: "/#yol-haritasi", label: "Mimari" },
] as const;

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-semibold tracking-tight text-slate-900 dark:text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
            <Glasses className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-bold">EduVR Quest</span>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              K12 &amp; Yükseköğretim VR Portalı
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Ana gezinme"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900 dark:hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 sm:inline-flex dark:border-indigo-500/30 dark:bg-indigo-500/10 dark:text-indigo-300">
            Faz 0 · Prototip
          </span>
          <ThemeToggle />
          <MobileNavMenu items={NAV_ITEMS} />
        </div>
      </div>
    </header>
  );
}
