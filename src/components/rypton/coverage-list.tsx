"use client";

import { useI18n } from "@/lib/i18n";
import { coverageStatusLabel } from "@/lib/presenter/verdict";
import type { CoverageEntry } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

function statusTone(status: string): "clear" | "warning" | "danger" | "neutral" {
  if (status === "completed") return "clear";
  if (status === "partial" || status === "not_run" || status === "not_applicable") return "warning";
  if (status === "failed" || status === "timed_out" || status === "unavailable") return "danger";
  return "neutral";
}

export function CoverageList({ coverage }: { coverage: readonly CoverageEntry[] }) {
  const { language } = useI18n();

  return (
    <ul className="space-y-2">
      {coverage.map((entry) => (
        <li
          key={`${entry.analyzer}-${entry.status}`}
          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card/70 px-4 py-3"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{entry.analyzer}</p>
            {entry.detail ? (
              <p className="truncate text-xs prose-muted">{entry.detail}</p>
            ) : null}
          </div>
          <Badge tone={statusTone(entry.status)}>
            {coverageStatusLabel(entry.status, language)}
          </Badge>
        </li>
      ))}
    </ul>
  );
}
