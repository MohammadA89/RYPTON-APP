"use client";

import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n";
import { severityLabel } from "@/lib/presenter/verdict";
import type { Finding } from "@/lib/types";
import { cn } from "@/lib/utils";

function severityTone(severity: string): "danger" | "warning" | "neutral" | "accent" {
  if (severity === "critical" || severity === "high") return "danger";
  if (severity === "medium") return "warning";
  if (severity === "low") return "accent";
  return "neutral";
}

export function FindingCard({
  finding,
  reviewed,
  onToggleReviewed,
}: {
  finding: Finding;
  reviewed?: boolean;
  onToggleReviewed?: (reviewed: boolean) => void;
}) {
  const { t, language } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <div className="surface overflow-hidden">
      <button
        type="button"
        className="flex w-full cursor-pointer items-start gap-3 p-4 text-start"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={severityTone(finding.severity)}>
              {severityLabel(finding.severity, language)}
            </Badge>
            <Badge tone="neutral">{finding.category}</Badge>
            {reviewed ? <Badge tone="clear">{t("results.reviewed")}</Badge> : null}
          </div>
          <h3 className="text-base font-semibold tracking-tight">{finding.title}</h3>
          <p className="line-clamp-2 text-sm prose-muted">{finding.description}</p>
        </div>
        <ChevronDown
          className={cn("mt-1 h-5 w-5 shrink-0 transition", open && "rotate-180")}
        />
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-border"
          >
            <div className="space-y-4 p-4 pt-3">
              <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {t("results.why")}
                </p>
                <p className="text-sm leading-relaxed">{finding.description}</p>
              </div>
              {finding.evidence?.[0]?.summary ? (
                <div>
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t("results.impact")}
                  </p>
                  <p className="text-sm leading-relaxed">{finding.evidence[0].summary}</p>
                </div>
              ) : null}
              {finding.remediation ? (
                <div>
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t("results.recommendation")}
                  </p>
                  <p className="text-sm leading-relaxed">{finding.remediation}</p>
                </div>
              ) : null}
              {onToggleReviewed ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onToggleReviewed(!reviewed)}
                >
                  {reviewed ? t("results.reviewed") : t("results.markReviewed")}
                </Button>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
