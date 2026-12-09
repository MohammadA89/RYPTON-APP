"use client";

import { motion } from "motion/react";
import { AlertTriangle, HelpCircle, Info, ShieldCheck } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { verdictCopy, severityLabel } from "@/lib/presenter/verdict";
import type { Presentation } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const icons = {
  danger: AlertTriangle,
  warning: Info,
  clear: ShieldCheck,
  neutral: HelpCircle,
} as const;

export function VerdictBanner({
  presentation,
  severity,
}: {
  presentation: Presentation;
  severity?: string | null;
}) {
  const { language, t } = useI18n();
  const copy = verdictCopy(presentation, language);
  const Icon = icons[copy.tone];

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className={cn(
        "relative overflow-hidden rounded-[var(--radius)] border p-6 shadow-[var(--shadow)]",
        copy.tone === "danger" && "border-danger/35 bg-danger-soft",
        copy.tone === "warning" && "border-warning/35 bg-warning-soft",
        copy.tone === "clear" && "border-success/35 bg-success-soft",
        copy.tone === "neutral" && "border-border bg-neutral-soft",
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute -end-6 -top-10 h-36 w-36 rounded-full blur-3xl",
          copy.tone === "danger" && "bg-danger/20",
          copy.tone === "warning" && "bg-warning/20",
          copy.tone === "clear" && "bg-success/20",
          copy.tone === "neutral" && "bg-neutral/20",
        )}
      />
      <div className="relative flex flex-wrap items-start gap-4">
        <div className="rounded-2xl border border-border/50 bg-card/80 p-3">
          <Icon className="h-6 w-6" aria-hidden />
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={copy.tone}>{copy.label}</Badge>
            {severity ? (
              <Badge tone="neutral">
                {t("results.severity")}: {severityLabel(severity, language)}
              </Badge>
            ) : null}
          </div>
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {copy.headline}
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed prose-muted">{copy.guidance}</p>
        </div>
      </div>
    </motion.section>
  );
}
