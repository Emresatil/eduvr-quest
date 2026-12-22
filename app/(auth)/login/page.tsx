import { Suspense } from "react";
import type { Metadata } from "next";
import { Glasses } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Giriş Yap",
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;
  return <LoginForm callbackUrl={params.callbackUrl} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  return (
    <section className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
            <Glasses className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            EduVR Quest&apos;e Giriş Yap
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            VR kodunu gör, simülasyonları tamamla ve XP biriktir.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-56 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
          }
        >
          <LoginContent searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
