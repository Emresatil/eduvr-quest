import type { Metadata } from "next";
import { Glasses } from "lucide-react";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Kayıt Ol",
};

export default function RegisterPage() {
  return (
    <section className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
            <Glasses className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Yeni Öğrenci Hesabı Oluştur
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Kayıt olduğunda sana özel 6 haneli VR Eşleştirme Kodu otomatik
            üretilir.
          </p>
        </div>

        <RegisterForm />
      </div>
    </section>
  );
}
