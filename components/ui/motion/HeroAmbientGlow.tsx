"use client";

import { useRef, type MouseEvent, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

export function HeroAmbientGlow({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const containerRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const smoothX = useSpring(rawX, { stiffness: 65, damping: 24 });
  const smoothY = useSpring(rawY, { stiffness: 65, damping: 24 });

  function handleMouseMove(e: MouseEvent<HTMLElement>) {
    if (shouldReduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const offsetX = (e.clientX - rect.left - rect.width / 2) * 0.25;
    const offsetY = (e.clientY - rect.top - rect.height / 2) * 0.25;
    rawX.set(offsetX);
    rawY.set(offsetY);
  }

  function handleMouseLeave() {
    rawX.set(0);
    rawY.set(0);
  }

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
    >
      {/* Statik üst aurora */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-0 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-500/15 via-violet-500/15 to-sky-400/15 blur-3xl dark:from-indigo-500/20 dark:via-violet-500/20 dark:to-cyan-400/15"
      />

      {/* Fareye yavaşça tepki veren çok katmanlı ambient cursor glow */}
      {!shouldReduceMotion ? (
        <motion.div
          aria-hidden="true"
          style={{ x: smoothX, y: smoothY }}
          className="pointer-events-none absolute top-1/2 left-1/2 -z-0 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-indigo-500/12 via-fuchsia-500/10 to-sky-400/12 blur-3xl dark:from-indigo-400/18 dark:via-violet-500/15 dark:to-cyan-400/15"
        />
      ) : null}

      {children}
    </section>
  );
}
