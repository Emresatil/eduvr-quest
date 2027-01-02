import Link from "next/link";
import { Compass, Home, Layers } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
        <Compass className="h-8 w-8" aria-hidden="true" />
      </span>

      <p className="mt-5 font-mono text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
        Hata 404
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Aradığın Simülasyon Sayfası Bulunamadı
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
        Bu bağlantı kaldırılmış veya yanlış yazılmış olabilir. Ana sayfaya
        dönebilir ya da eğitim modüllerini keşfedebilirsin.
      </p>

      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          Ana Sayfaya Dön
        </Link>
        <Link
          href="/modules"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
          Modüllere Göz At
        </Link>
      </div>
    </section>
  );
}
