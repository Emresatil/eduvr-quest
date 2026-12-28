import { getFrameMeta } from "@/lib/shop-config";

interface LevelAvatarProps {
  name: string;
  level: number;
  customFrame?: string | null;
  size?: "sm" | "md" | "lg";
  showLevelBadge?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "EQ";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const FRAME_STYLES: Record<
  number,
  { outer: string; inner: string; badge: string }
> = {
  1: {
    outer: "bg-slate-300 dark:bg-slate-700",
    inner:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
    badge: "bg-slate-600 text-white",
  },
  2: {
    outer:
      "bg-gradient-to-br from-sky-400 to-blue-600 shadow-sm shadow-sky-500/25",
    inner:
      "bg-sky-50 text-sky-800 dark:bg-slate-900 dark:text-sky-200",
    badge: "bg-sky-600 text-white",
  },
  3: {
    outer:
      "bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 shadow-md shadow-indigo-500/30",
    inner:
      "bg-indigo-50 text-indigo-800 dark:bg-slate-900 dark:text-indigo-200",
    badge: "bg-indigo-600 text-white",
  },
  4: {
    outer:
      "bg-gradient-to-br from-amber-300 via-yellow-500 to-orange-500 shadow-md shadow-amber-500/35",
    inner:
      "bg-amber-50 text-amber-900 dark:bg-slate-900 dark:text-amber-200",
    badge: "bg-amber-500 text-slate-950",
  },
  5: {
    outer:
      "bg-gradient-to-tr from-emerald-400 via-indigo-500 to-fuchsia-500 shadow-lg shadow-fuchsia-500/35",
    inner:
      "bg-slate-950 text-white dark:bg-slate-950 dark:text-white",
    badge:
      "bg-gradient-to-r from-emerald-500 to-fuchsia-500 text-white",
  },
};

const ANIMATED_CONIC_HALO: Record<string, string> = {
  FRAME_CYBER_NEON:
    "bg-[conic-gradient(from_0deg,#22d3ee,#6366f1,#e879f9,#22d3ee)]",
  FRAME_FLAME_RING:
    "bg-[conic-gradient(from_0deg,#fbbf24,#f97316,#e11d48,#f97316,#fbbf24)]",
  FRAME_GALAXY_PRISM:
    "bg-[conic-gradient(from_0deg,#34d399,#38bdf8,#818cf8,#e879f9,#fbbf24,#34d399)]",
};

const SIZE_CLASSES = {
  sm: {
    outer: "h-9 w-9 p-[2px]",
    text: "text-xs font-bold",
    badge: "hidden",
  },
  md: {
    outer: "h-12 w-12 p-[2.5px]",
    text: "text-sm font-extrabold",
    badge: "-right-1 -bottom-1 px-1.5 py-0.5 text-[10px]",
  },
  lg: {
    outer: "h-16 w-16 p-[3px]",
    text: "text-lg font-extrabold",
    badge: "-right-1 -bottom-1 px-2 py-0.5 text-[11px]",
  },
} as const;

export function LevelAvatar({
  name,
  level,
  customFrame,
  size = "md",
  showLevelBadge = true,
}: LevelAvatarProps) {
  const safeLevel = Math.max(1, Math.min(5, level));
  const customStyle = getFrameMeta(customFrame);
  const frame = customStyle ?? FRAME_STYLES[safeLevel] ?? FRAME_STYLES[1];
  const animatedConic = customFrame ? ANIMATED_CONIC_HALO[customFrame] : null;
  const sizeMeta = SIZE_CLASSES[size];
  const initials = getInitials(name);

  return (
    <div
      className={`relative inline-flex shrink-0 rounded-full ${sizeMeta.outer} ${
        animatedConic ? "" : frame.outer
      }`}
      title={
        customStyle
          ? `${customStyle.label} Özel Çerçevesi (Seviye ${safeLevel})`
          : `Seviye ${safeLevel} Avatar Çerçevesi`
      }
    >
      {/* Dönen Animasyonlu Neon/Prizma Halka */}
      {animatedConic ? (
        <>
          <span
            aria-hidden="true"
            className={`animate-halo-spin pointer-events-none absolute inset-0 rounded-full ${animatedConic}`}
          />
          <span
            aria-hidden="true"
            className={`animate-halo-spin pointer-events-none absolute -inset-0.5 -z-10 rounded-full opacity-55 blur-[5px] ${animatedConic}`}
          />
        </>
      ) : null}

      <div
        className={`relative z-10 flex h-full w-full items-center justify-center rounded-full ${frame.inner} ${sizeMeta.text}`}
      >
        {initials}
      </div>

      {showLevelBadge && size !== "sm" ? (
        <span
          className={`absolute z-20 rounded-full font-mono font-bold shadow-xs ring-2 ring-white dark:ring-slate-900 ${sizeMeta.badge} ${frame.badge}`}
        >
          {safeLevel}
        </span>
      ) : null}
    </div>
  );
}
