"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useToast } from "./ToastProvider";

export function CopyVrCodeButton({ vrCode }: { vrCode: string }) {
  const [copied, setCopied] = useState(false);
  const { pushToast } = useToast();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(vrCode);
      setCopied(true);
      pushToast({
        variant: "info",
        title: "VR Kodu Kopyalandı",
        description: `${vrCode} panoya kopyalandı. Unity VR ekranına yapıştırabilirsin.`,
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      pushToast({
        variant: "info",
        title: "Kopyalama Başarısız",
        description: `Lütfen kodu elle kopyalayın: ${vrCode}`,
      });
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-200 dark:hover:bg-indigo-500/25"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          Kopyalandı
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          VR Kodunu Kopyala
        </>
      )}
    </button>
  );
}
