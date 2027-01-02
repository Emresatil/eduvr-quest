"use client";

import { motion, useReducedMotion } from "motion/react";

export function LevelProgressBar({
  percent,
  barClassName = "bg-gradient-to-r from-indigo-600 via-violet-500 to-fuchsia-500",
  trackClassName = "h-3 bg-slate-100 dark:bg-slate-800",
}: {
  percent: number;
  barClassName?: string;
  trackClassName?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div
      className={`relative w-full overflow-hidden rounded-full ${trackClassName}`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        initial={shouldReduceMotion ? { width: `${clamped}%` } : { width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{
          type: "spring",
          stiffness: 90,
          damping: 18,
          mass: 0.8,
        }}
        className={`relative h-full overflow-hidden rounded-full ${barClassName}`}
      >
        {!shouldReduceMotion && clamped > 0 ? (
          <motion.span
            aria-hidden="true"
            animate={{ x: ["-100%", "200%"] }}
            transition={{
              duration: 2.6,
              repeat: Infinity,
              repeatDelay: 2.2,
              ease: "easeInOut",
            }}
            className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent"
          />
        ) : null}
      </motion.div>
    </div>
  );
}
