"use client";

import { useEffect, useState, useTransition } from "react";
import { Check, Clock, Copy, KeyRound, RefreshCw } from "lucide-react";
import { generateVrPairingPinAction } from "@/app/actions/vr-pairing";
import { useToast } from "@/components/gamification/ToastProvider";

function formatRemaining(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function VrPairingPinCard({
  initialPin,
  initialExpiresAt,
}: {
  initialPin: string | null;
  initialExpiresAt: string | null;
}) {
  const { pushToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [pin, setPin] = useState<string | null>(initialPin);
  const [expiresAtIso, setExpiresAtIso] = useState<string | null>(
    initialExpiresAt
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    if (!initialExpiresAt) return 0;
    return Math.max(
      0,
      Math.floor((new Date(initialExpiresAt).getTime() - Date.now()) / 1000)
    );
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!expiresAtIso) {
      return;
    }

    const interval = setInterval(() => {
      const diff = Math.floor(
        (new Date(expiresAtIso).getTime() - Date.now()) / 1000
      );
      if (diff <= 0) {
        setRemainingSeconds(0);
        setPin(null);
        setExpiresAtIso(null);
      } else {
        setRemainingSeconds(diff);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAtIso]);

  function handleGeneratePin() {
    startTransition(async () => {
      const res = await generateVrPairingPinAction();
      if (res.ok && res.pin && res.expiresAt) {
        setPin(res.pin);
        setExpiresAtIso(res.expiresAt);
        setRemainingSeconds(
          Math.max(
            0,
            Math.floor((new Date(res.expiresAt).getTime() - Date.now()) / 1000)
          )
        );
        pushToast({
          variant: "info",
          title: "Hızlı PIN Üretildi",
          description: `${res.pin} kodu 10 dakika boyunca VR gözlükte geçerlidir.`,
        });
      } else {
        pushToast({
          variant: "info",
          title: "İşlem Başarısız",
          description: res.error ?? "PIN üretilemedi.",
        });
      }
    });
  }

  async function handleCopy() {
    if (!pin) return;
    try {
      await navigator.clipboard.writeText(pin);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard izni yoksa sessiz geçilir
    }
  }

  const formattedPin = pin ? `${pin.slice(0, 3)} ${pin.slice(3)}` : null;

  return (
    <div className="mt-4 rounded-xl border border-indigo-200/80 bg-white/85 p-3.5 dark:border-indigo-500/30 dark:bg-slate-950/75">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-800 dark:text-indigo-200">
          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Şifresiz VR Gözlük PIN</span>
        </div>
        {pin && remainingSeconds > 0 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
            <Clock className="h-3 w-3" aria-hidden="true" />
            {formatRemaining(remainingSeconds)}
          </span>
        ) : null}
      </div>

      {formattedPin && remainingSeconds > 0 ? (
        <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 dark:border-indigo-500/30 dark:bg-indigo-950/40">
          <span className="font-mono text-lg font-extrabold tracking-widest text-indigo-700 dark:text-indigo-300">
            {formattedPin}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopy}
              title="PIN Kopyala"
              className="rounded-lg border border-indigo-200 bg-white p-1.5 text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-500/30 dark:bg-slate-900 dark:text-indigo-300"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={handleGeneratePin}
              disabled={isPending}
              title="Yeni PIN Üret"
              className="rounded-lg border border-indigo-200 bg-white p-1.5 text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-50 dark:border-indigo-500/30 dark:bg-slate-900 dark:text-indigo-300"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isPending ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-2.5 space-y-2">
          <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
            Gözlükte e-posta/şifre yazmadan tek kullanımlık 6 haneli PIN ile
            oturum açın.
          </p>
          <button
            type="button"
            onClick={handleGeneratePin}
            disabled={isPending}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
            {isPending ? "PIN Üretiliyor..." : "Hızlı Eşleştirme PIN Üret"}
          </button>
        </div>
      )}
    </div>
  );
}
