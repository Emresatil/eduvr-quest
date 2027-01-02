"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

const DARK_COLORS = ["#38bdf8", "#818cf8", "#e879f9", "#fbbf24", "#34d399"];
const LIGHT_COLORS = ["#4f46e5", "#0284c7", "#9333ea", "#d97706", "#059669"];

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, select, textarea, summary, label';

export function GlobalCursorFX() {
  const shouldReduceMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Sayfa kaydırma enerji çubuğu
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  // 0 re-render ile hafif GPU transform tabanlı yaylı imleç değerleri
  const rawX = useMotionValue(-200);
  const rawY = useMotionValue(-200);
  const ringX = useSpring(rawX, { stiffness: 380, damping: 28, mass: 0.45 });
  const ringY = useSpring(rawY, { stiffness: 380, damping: 28, mass: 0.45 });
  const auraX = useSpring(rawX, { stiffness: 130, damping: 26, mass: 0.75 });
  const auraY = useSpring(rawY, { stiffness: 130, damping: 26, mass: 0.75 });
  const cursorOpacity = useMotionValue(0);
  const ringScale = useSpring(1, { stiffness: 340, damping: 24 });
  const isHoveringInteractiveRef = useRef(false);

  useEffect(() => {
    if (shouldReduceMotion) return;
    if (typeof window === "undefined") return;

    const finePointerQuery = window.matchMedia("(pointer: fine)");
    if (!finePointerQuery.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const particles: Particle[] = [];
    const ripples: Ripple[] = [];
    let rafId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    let hasPrev = false;

    function resizeCanvas() {
      if (!canvas || !ctx) return;
      // 1.5x tavan: retina keskinliğini korurken piksel dolum maliyetini %44 azaltır
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function getPalette() {
      const isDark = document.documentElement.classList.contains("dark");
      return isDark ? DARK_COLORS : LIGHT_COLORS;
    }

    function ensureAnimating() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(renderFrame);
    }

    function spawnTrailParticles(x: number, y: number, speed: number) {
      const palette = getPalette();
      const count = speed > 30 ? 2 : 1;

      for (let i = 0; i < count; i += 1) {
        if (particles.length >= 52) {
          particles.shift();
        }
        const angle = Math.random() * Math.PI * 2;
        const spread = Math.random() * 1.0 + 0.35;
        particles.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * spread,
          vy: Math.sin(angle) * spread - 0.3,
          size: Math.random() * 2.2 + 1.3,
          alpha: 0.85,
          decay: 0.03 + Math.random() * 0.018,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      }
      ensureAnimating();
    }

    function spawnClickBurst(x: number, y: number) {
      const palette = getPalette();
      const burstColor = palette[Math.floor(Math.random() * palette.length)];

      ripples.push({
        x,
        y,
        radius: 6,
        maxRadius: 52,
        alpha: 0.72,
        color: burstColor,
      });

      for (let i = 0; i < 10; i += 1) {
        if (particles.length >= 64) {
          particles.shift();
        }
        const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.25;
        const speed = 1.6 + Math.random() * 2.4;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 2.5 + 1.5,
          alpha: 0.95,
          decay: 0.032 + Math.random() * 0.016,
          color: palette[i % palette.length],
        });
      }
      ensureAnimating();
    }

    function renderFrame() {
      if (!canvas || !ctx) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Tıklama şok dalgaları (shadowBlur olmadan saf GPU çizimi)
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * 0.16 + 1.2;
        r.alpha -= 0.038;

        if (r.alpha <= 0.01 || r.radius >= r.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = r.alpha;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // 2 katmanlı hızlı neon parçacık izi (sıfır shadowBlur -> 15x daha hızlı!)
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.alpha -= p.decay;
        p.size *= 0.985;

        if (p.alpha <= 0.01 || p.size <= 0.3) {
          particles.splice(i, 1);
          continue;
        }

        ctx.fillStyle = p.color;

        // Yumuşak dış hale
        ctx.globalAlpha = p.alpha * 0.24;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.35, 0, Math.PI * 2);
        ctx.fill();

        // Parlak çekirdek
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      if (particles.length > 0 || ripples.length > 0) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    }

    function handlePointerMove(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      const x = e.clientX;
      const y = e.clientY;

      rawX.set(x);
      rawY.set(y);
      cursorOpacity.set(1);

      const dx = hasPrev ? x - lastX : 0;
      const dy = hasPrev ? y - lastY : 0;
      const dist = Math.hypot(dx, dy);

      if (!hasPrev || dist >= 10) {
        spawnTrailParticles(x, y, dist);
        lastX = x;
        lastY = y;
        hasPrev = true;
      }

      const target = e.target as Element | null;
      const isInteractive = Boolean(target?.closest(INTERACTIVE_SELECTOR));
      if (isInteractive !== isHoveringInteractiveRef.current) {
        isHoveringInteractiveRef.current = isInteractive;
        ringScale.set(isInteractive ? 1.6 : 1);
      }
    }

    function handlePointerDown(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      ringScale.set(0.78);
      spawnClickBurst(e.clientX, e.clientY);
    }

    function handlePointerUp(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      ringScale.set(isHoveringInteractiveRef.current ? 1.6 : 1);
    }

    function handleMouseLeave() {
      cursorOpacity.set(0);
      hasPrev = false;
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.documentElement.removeEventListener(
        "mouseleave",
        handleMouseLeave
      );
    };
  }, [cursorOpacity, rawX, rawY, ringScale, shouldReduceMotion]);

  if (shouldReduceMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-50 overflow-hidden select-none"
    >
      {/* Sayfa Üstü Parlayan İlerleme Enerji Çizgisi */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 right-0 left-0 h-[3px] origin-left bg-gradient-to-r from-indigo-500 via-cyan-400 to-fuchsia-500 will-change-transform"
      />

      {/* 60fps Sıfır-Blur Parçacık İzi ve Tıklama Şok Dalgası Canvas'ı */}
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" />

      {/* Doğal Gradyanlı Ortam Aurası (CSS filter:blur olmadan %100 GPU hızlı) */}
      <motion.div
        style={{
          x: auraX,
          y: auraY,
          opacity: cursorOpacity,
          translateX: "-50%",
          translateY: "-50%",
        }}
        className="fixed top-0 left-0 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.14)_0%,rgba(56,189,248,0.06)_38%,transparent_70%)] will-change-transform dark:bg-[radial-gradient(circle,rgba(99,102,241,0.22)_0%,rgba(232,121,249,0.09)_38%,transparent_70%)]"
      />

      {/* Fütüristik Yaylı Hedef Halkası (backdrop-blur kaldırıldı -> sıfır lag) */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          scale: ringScale,
          opacity: cursorOpacity,
          translateX: "-50%",
          translateY: "-50%",
        }}
        className="fixed top-0 left-0 h-8 w-8 rounded-full border border-indigo-500/65 bg-indigo-500/5 shadow-[0_0_14px_rgba(99,102,241,0.35)] will-change-transform dark:border-cyan-400/75 dark:bg-cyan-400/10 dark:shadow-[0_0_16px_rgba(34,211,238,0.45)]"
      />
    </div>
  );
}
