import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import QRCode from "qrcode";
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ExternalLink,
  Glasses,
  ShieldCheck,
} from "lucide-react";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PrintCertificateButton } from "@/components/certificates/PrintCertificateButton";

export const metadata: Metadata = {
  title: "Başarı Sertifikası",
};

async function CertificateContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ code: string }>;
}) {
  const [session, { code }, headerStore] = await Promise.all([
    getServerSession(),
    paramsPromise,
    headers(),
  ]);

  if (!session?.user?.id) {
    redirect(`/login?callbackUrl=/certificates/${encodeURIComponent(code)}`);
  }

  const normalizedCode = decodeURIComponent(code).trim().toUpperCase();
  const certificate = await prisma.certificate.findUnique({
    where: { verifyCode: normalizedCode },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          vrCode: true,
          level: true,
          totalXp: true,
          institution: { select: { name: true, city: true } },
          classroom: {
            select: {
              name: true,
              teacher: { select: { name: true } },
            },
          },
        },
      },
    },
  });

  if (!certificate) {
    notFound();
  }

  const isOwner = certificate.userId === session.user.id;
  const isStaff =
    session.user.role === "ADMIN" || session.user.role === "TEACHER";
  if (!isOwner && !isStaff) {
    redirect("/profile");
  }

  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const proto = headerStore.get("x-forwarded-proto") ?? "https";
  const origin = host
    ? `${host.includes("localhost") ? "http" : proto}://${host}`
    : "https://eduvr-quest.vercel.app";

  const verifyPath = `/verify/${certificate.verifyCode}`;
  const verifyUrl = `${origin}${verifyPath}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 180,
    margin: 1,
    color: { dark: "#0f172a", light: "#ffffff" },
  });

  const issuedDate = certificate.issuedAt.toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/profile"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Profile Dön
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={verifyPath}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Doğrulama Sayfası
          </Link>
          <PrintCertificateButton />
        </div>
      </div>

      {/* Yazdırılabilir Kurumsal Sertifika Kartı */}
      <div className="relative overflow-hidden rounded-3xl border-4 border-amber-400/70 bg-white p-8 shadow-xl sm:p-12 dark:border-amber-500/50 dark:bg-slate-950 print:border-amber-600 print:shadow-none">
        <div className="pointer-events-none absolute inset-3 rounded-2xl border border-indigo-200 dark:border-indigo-500/30 print:border-slate-300" />

        <div className="relative z-10 flex flex-col justify-between gap-8">
          {/* Üst Başlık */}
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
                <Glasses className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                  EduVR Quest
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {certificate.user.institution
                    ? `${certificate.user.institution.name}${certificate.user.institution.city ? ` · ${certificate.user.institution.city}` : ""}`
                    : "K12 & Yükseköğretim VR Eğitim Portalı"}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Doğrulanabilir Dijital Belge
            </div>
          </div>

          {/* Orta Gövde */}
          <div className="py-4 text-center">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-1 text-xs font-bold uppercase tracking-widest text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              <Award className="h-4 w-4" aria-hidden="true" />
              Başarı Sertifikası
            </div>

            <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
              Bu belge, aşağıda kimliği belirtilen öğrencinin
            </p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              {certificate.user.name}
            </h1>
            <p className="mt-1 font-mono text-xs text-indigo-600 dark:text-indigo-400">
              VR Kimliği: {certificate.user.vrCode}
              {certificate.user.classroom
                ? ` · ${certificate.user.classroom.name}`
                : ""}
            </p>

            <h2 className="mt-6 text-xl font-bold text-indigo-700 sm:text-2xl dark:text-indigo-300">
              {certificate.title}
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {certificate.description}
            </p>
          </div>

          {/* Alt İmza & QR Doğrulama Alanı */}
          <div className="flex flex-col items-center justify-between gap-6 border-t border-slate-200 pt-6 sm:flex-row dark:border-slate-800">
            <div className="space-y-2 text-center sm:text-left">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Veriliş Tarihi
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {issuedDate}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Sorumlu Eğitmen / Portal Onayı
                </p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {certificate.user.classroom?.teacher.name ??
                    "EduVR Quest Akademik Kurulu"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrDataUrl}
                alt={`Doğrulama QR Kodu (${certificate.verifyCode})`}
                width={96}
                height={96}
                className="h-24 w-24 rounded-lg border border-slate-200 bg-white p-1"
              />
              <div className="text-left">
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  QR ile Doğrula
                </p>
                <p className="mt-1 font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                  {certificate.verifyCode}
                </p>
                <p className="mt-0.5 max-w-[170px] truncate text-[10px] text-slate-500 dark:text-slate-400">
                  {verifyUrl}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CertificateDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="h-[520px] animate-pulse rounded-3xl bg-slate-100 dark:bg-slate-800" />
        }
      >
        <CertificateContent paramsPromise={params} />
      </Suspense>
    </section>
  );
}
