"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { toast } from "sonner";
import { clearPendingScan, loadPendingScan } from "@/lib/analyze-session";
import { humanizeApiError } from "@/lib/engine/errors";
import { useI18n } from "@/lib/i18n";
import { useAppStore } from "@/stores/app-store";
import { RequireApiKey } from "@/components/guards/require-api-key";

const stages = ["validate", "analyze", "summarize"] as const;

export default function AnalyzeRunningPage() {
  const { t, language } = useI18n();
  const router = useRouter();
  const client = useAppStore((s) => s.client);
  const addScan = useAppStore((s) => s.addScan);
  const [stageIndex, setStageIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const pending = loadPendingScan();
    if (!pending || !client) {
      router.replace("/analyze");
      return;
    }

    let cancelled = false;
    const timers = [
      window.setTimeout(() => !cancelled && setStageIndex(1), 400),
      window.setTimeout(() => !cancelled && setStageIndex(2), 900),
    ];

    async function run() {
      try {
        const envelope =
          pending!.kind === "transaction"
            ? await client!.scanTransaction(pending!.body)
            : await client!.scanSignature(pending!.body);
        if (cancelled) return;
        const entry = addScan(pending!.kind, envelope);
        clearPendingScan();
        router.replace(`/results/${encodeURIComponent(entry.id)}`);
      } catch (error) {
        if (cancelled) return;
        setFailed(true);
        clearPendingScan();
        toast.error(humanizeApiError(error, language));
        router.replace(
          pending!.kind === "transaction" ? "/analyze/transaction" : "/analyze/signature",
        );
      }
    }

    void run();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [addScan, client, language, router]);

  return (
    <RequireApiKey>
      <div className="mx-auto flex min-h-[62vh] max-w-lg flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface scan-stage p-8 text-center"
        >
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-accent/30 bg-accent-soft">
            <span className="signal-dot h-3 w-3" />
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
            {t("progress.kicker")}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
            {failed ? t("progress.failed") : t("progress.title")}
          </h1>
          <p className="mt-2 text-sm prose-muted">{t("progress.subtitle")}</p>
          <p className="mt-3 text-xs prose-muted">{t("progress.honestNote")}</p>
          <ol className="mt-8 space-y-3 text-start">
            {stages.map((stage, index) => {
              const active = index === stageIndex;
              const done = index < stageIndex;
              return (
                <li
                  key={stage}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                    active
                      ? "bg-accent-soft text-foreground"
                      : done
                        ? "bg-muted/80 text-foreground"
                        : "bg-muted/40 prose-muted"
                  }`}
                >
                  <span
                    className={`font-mono text-[11px] ${
                      active || done ? "text-accent" : ""
                    }`}
                  >
                    0{index + 1}
                  </span>
                  <span>{t(`progress.${stage}`)}</span>
                </li>
              );
            })}
          </ol>
        </motion.div>
      </div>
    </RequireApiKey>
  );
}
