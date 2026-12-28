"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import confetti from "canvas-confetti";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Award, CheckCircle2, Info, Sparkles, X } from "lucide-react";

export type ToastVariant = "xp" | "badge" | "level" | "info";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  pushToast: (toast: Omit<ToastItem, "id">) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}

const VARIANT_STYLES: Record<ToastVariant, string> = {
  xp: "border-emerald-200 bg-emerald-50/95 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950/95 dark:text-emerald-100",
  badge:
    "border-amber-200 bg-amber-50/95 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/95 dark:text-amber-100",
  level:
    "border-indigo-200 bg-indigo-50/95 text-indigo-900 dark:border-indigo-500/40 dark:bg-indigo-950/95 dark:text-indigo-100",
  info: "border-slate-200 bg-white/95 text-slate-900 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-100",
};

function ToastIcon({ variant }: { variant: ToastVariant }) {
  switch (variant) {
    case "xp":
      return (
        <CheckCircle2
          className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
          aria-hidden="true"
        />
      );
    case "badge":
      return (
        <Award
          className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
          aria-hidden="true"
        />
      );
    case "level":
      return (
        <Sparkles
          className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-400"
          aria-hidden="true"
        />
      );
    default:
      return (
        <Info
          className="h-5 w-5 shrink-0 text-slate-500 dark:text-slate-400"
          aria-hidden="true"
        />
      );
  }
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const shouldReduceMotion = useReducedMotion();
  const lastConfettiAtRef = useRef(0);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);

      if (
        !shouldReduceMotion &&
        (toast.variant === "badge" || toast.variant === "level")
      ) {
        const now = Date.now();
        if (now - lastConfettiAtRef.current > 900) {
          lastConfettiAtRef.current = now;
          try {
            confetti({
              particleCount: 50,
              spread: 65,
              origin: { y: 0.8, x: 0.88 },
            });
          } catch {
            // Headless ortamlarda konfeti sessizce atlanır
          }
        }
      }

      setTimeout(() => {
        removeToast(id);
      }, 5500);
    },
    [removeToast, shouldReduceMotion]
  );

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              role="status"
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-xl backdrop-blur-md ${VARIANT_STYLES[toast.variant]}`}
            >
              <ToastIcon variant={toast.variant} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">{toast.title}</p>
                {toast.description ? (
                  <p className="mt-0.5 text-xs opacity-90">
                    {toast.description}
                  </p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Bildirimi kapat"
                className="rounded-md p-1 opacity-70 transition hover:opacity-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
