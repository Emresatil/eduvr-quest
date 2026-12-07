import { Glasses } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-600 sm:flex-row sm:px-6 lg:px-8 dark:text-slate-400">
        <div className="flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100">
          <Glasses className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <span>EduVR Quest</span>
          <span className="text-slate-400 dark:text-slate-600">·</span>
          <span className="font-normal text-slate-500 dark:text-slate-400">
            K12 ve Yükseköğretim VR Eğitim Portalı
          </span>
        </div>

        <p className="text-center text-xs sm:text-right">
          Web Programlama Final Projesi · Emre Satıl &amp; Hakan Üzer
        </p>
      </div>
    </footer>
  );
}
