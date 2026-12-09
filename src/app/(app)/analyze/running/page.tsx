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
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface p-8 text-center"
        >
          <div className="mx-auto mb-6 h-14 w-14 animate-pulse rounded-full bg-accent-soft" />
          <h1 className="text-2xl font-semibold tracking-tight">{t("progress.title")}</h1>
          <p className="mt-2 text-sm prose-muted">{t("progress.subtitle")}</p>
          <ol className="mt-8 space-y-3 text-start">
            {stages.map((stage, index) => (
              <li
                key={stage}
                className={`rounded-xl px-4 py-3 text-sm ${
                  index <= stageIndex
                    ? "bg-accent-soft text-foreground"
                    : "bg-muted prose-muted"
                }`}
              >
                {t(`progress.${stage}`)}
              </li>
            ))}
          </ol>
        </motion.div>
      </div>
    </RequireApiKey>
  );
}
