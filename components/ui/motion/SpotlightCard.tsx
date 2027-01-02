"use client";

import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  tilt?: boolean;
  spotlightColor?: string;
  borderSpotlightColor?: string;
  activeGlow?: boolean;
}

export function SpotlightCard({
  children,
  className = "",
  tilt = false,
  spotlightColor,
  borderSpotlightColor,
  activeGlow = false,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  const mouseNormX = useMotionValue(0);
  const mouseNormY = useMotionValue(0);

  const smoothX = useSpring(mouseNormX, { stiffness: 220, damping: 24 });
  const smoothY = useSpring(mouseNormY, { stiffness: 220, damping: 24 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5, 5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // CSS custom properties ile React re-render olmadan 60fps spotlight
    el.style.setProperty("--mouse-x", `${x}px`);
    el.style.setProperty("--mouse-y", `${y}px`);

    if (tilt && !shouldReduceMotion) {
      mouseNormX.set(x / rect.width - 0.5);
      mouseNormY.set(y / rect.height - 0.5);
    }
  }

  function handleMouseEnter() {
    setIsHovered(true);
  }

  function handleMouseLeave() {
    setIsHovered(false);
    mouseNormX.set(0);
    mouseNormY.set(0);
  }

  const surfaceGlow =
    spotlightColor ?? "rgba(99, 102, 241, 0.11)";
  const borderGlow =
    borderSpotlightColor ?? "rgba(99, 102, 241, 0.45)";

  return (
    <div
      className={tilt && !shouldReduceMotion ? "[perspective:900px]" : ""}
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={
          tilt && !shouldReduceMotion
            ? {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
            : undefined
        }
        className={`group relative overflow-hidden rounded-2xl border transition-colors ${
          activeGlow
            ? "border-amber-300/80 dark:border-amber-500/50"
            : "border-slate-200 dark:border-slate-800"
        } ${className}`}
      >
        {/* Yüzey Spotlight Parıltısı */}
        {!shouldReduceMotion ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
            style={{
              opacity: isHovered ? 1 : 0,
              background: `radial-gradient(380px circle at var(--mouse-x, -200px) var(--mouse-y, -200px), ${surfaceGlow}, transparent 70%)`,
            }}
          />
        ) : null}

        {/* Kenarlık (Border) Spotlight Maskesi */}
        {!shouldReduceMotion ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl p-[1px] transition-opacity duration-300"
            style={{
              opacity: isHovered ? 1 : 0,
              background: `radial-gradient(240px circle at var(--mouse-x, -200px) var(--mouse-y, -200px), ${borderGlow}, transparent 70%)`,
              WebkitMask:
                "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
              WebkitMaskComposite: "xor",
              maskComposite: "exclude",
            }}
          />
        ) : null}

        {/* Hafif Diyagonal Sheen (Yalnızca 3D tilt aktifken) */}
        {tilt && !shouldReduceMotion ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full dark:via-white/5"
          />
        ) : null}

        <div className="relative z-10 h-full">{children}</div>
      </motion.div>
    </div>
  );
}
