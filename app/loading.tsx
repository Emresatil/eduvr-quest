import { Glasses } from "lucide-react";

export default function Loading() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-6xl flex-col items-center justify-center px-4 py-16">
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-indigo-600/15 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
          <Glasses className="h-7 w-7" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            EduVR Quest Yükleniyor...
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Simülasyon verileri sunucudan alınıyor.
          </p>
        </div>
      </div>
    </section>
  );
}
