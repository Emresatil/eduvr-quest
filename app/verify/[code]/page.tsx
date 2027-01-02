import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  User,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Sertifika Doğrulama",
};

async function VerifyContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ code: string }>;
}) {
  const { code } = await paramsPromise;
  const normalizedCode = decodeURIComponent(code).trim().toUpperCase();

  const certificate = await prisma.certificate.findUnique({
    where: { verifyCode: normalizedCode },
    include: {
      user: {
        select: {
          name: true,
          vrCode: true,
          institution: { select: { name: true, city: true } },
          classroom: { select: { name: true } },
        },
      },
    },
  });

  if (!certificate) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm dark:border-rose-500/30 dark:bg-slate-900">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
          Sertifika Doğrulanamadı
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Girilen{" "}
          <code className="font-mono font-bold text-rose-600 dark:text-rose-400">
            {normalizedCode}
          </code>{" "}
          doğrulama koduna ait geçerli bir EduVR Quest sertifikası bulunamadı.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Ana Sayfaya Dön
        </Link>
      </div>
    );
  }

  const issuedDate = certificate.issuedAt.toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm dark:border-emerald-500/30 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5 dark:border-slate-800">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Geçerli ve Doğrulanmış Sertifika
        </div>
        <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
          {certificate.verifyCode}
        </span>
      </div>

      <div className="mt-6 flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
          <Award className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {certificate.title}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {certificate.description}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 rounded-2xl bg-slate-50 p-5 sm:grid-cols-2 dark:bg-slate-950">
        <div className="flex items-start gap-2.5">
          <User className="mt-0.5 h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Sertifika Sahibi
            </p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {certificate.user.name}
            </p>
            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {certificate.user.vrCode}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <Calendar className="mt-0.5 h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Veriliş Tarihi
            </p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {issuedDate}
            </p>
          </div>
        </div>

        {certificate.user.institution ? (
          <div className="flex items-start gap-2.5 sm:col-span-2">
            <Building2 className="mt-0.5 h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Kurum &amp; Sınıf
              </p>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {certificate.user.institution.name}
                {certificate.user.institution.city
                  ? ` (${certificate.user.institution.city})`
                  : ""}
                {certificate.user.classroom
                  ? ` · ${certificate.user.classroom.name}`
                  : ""}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          EduVR Quest sunucu kayıtlarıyla eşleşti.
        </span>
        <Link
          href="/"
          className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
        >
          EduVR Quest Portalını Keşfet →
        </Link>
      </div>
    </div>
  );
}

export default function VerifyCertificatePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <section className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <Suspense
        fallback={
          <div className="h-80 animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-800" />
        }
      >
        <VerifyContent paramsPromise={params} />
      </Suspense>
    </section>
  );
}
