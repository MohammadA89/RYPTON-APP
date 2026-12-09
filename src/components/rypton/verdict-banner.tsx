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
        "rounded-[var(--radius)] border p-6 shadow-[var(--shadow)]",
        copy.tone === "danger" && "border-danger/30 bg-danger-soft",
        copy.tone === "warning" && "border-warning/30 bg-warning-soft",
        copy.tone === "clear" && "border-success/30 bg-success-soft",
        copy.tone === "neutral" && "border-border bg-neutral-soft",
      )}
    >
      <div className="flex flex-wrap items-start gap-4">
        <div className="rounded-2xl bg-card/70 p-3">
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
          <h2 className="text-2xl font-semibold tracking-tight">{copy.headline}</h2>
          <p className="max-w-2xl text-sm prose-muted">{copy.guidance}</p>
        </div>
      </div>
    </motion.section>
  );
}
