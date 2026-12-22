"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";

export interface NavLinkItem {
  href: string;
  label: string;
}

export function NavbarLinks({ items }: { items: readonly NavLinkItem[] }) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  return (
    <nav className="hidden items-center gap-1 md:flex" aria-label="Ana gezinme">
      {items.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
              isActive
                ? "font-semibold text-indigo-700 dark:text-indigo-300"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            {isActive ? (
              <motion.span
                layoutId="navbar-active-pill"
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 380, damping: 30 }
                }
                className="absolute inset-0 -z-10 rounded-lg bg-indigo-50 ring-1 ring-indigo-200/70 dark:bg-indigo-500/15 dark:ring-indigo-500/30"
                aria-hidden="true"
              />
            ) : null}
            <span className="relative z-10">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
