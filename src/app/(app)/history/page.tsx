"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/rypton/empty-state";
import { PageHeader } from "@/components/rypton/page-header";
import { PresentationBadge } from "@/components/rypton/presentation-badge";
import { useI18n } from "@/lib/i18n";
import type { Presentation, ScanKind } from "@/lib/types";
import { useAppStore } from "@/stores/app-store";

export default function HistoryPage() {
  const { t } = useI18n();
  const history = useAppStore((s) => s.history);
  const removeScan = useAppStore((s) => s.removeScan);
  const clearAllHistory = useAppStore((s) => s.clearAllHistory);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"all" | ScanKind>("all");
  const [presentation, setPresentation] = useState<"all" | Presentation>("all");

  const filtered = useMemo(() => {
    return history.filter((entry) => {
      if (kind !== "all" && entry.kind !== kind) return false;
      if (presentation !== "all" && entry.presentation !== presentation) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        entry.summary.toLowerCase().includes(q) ||
        entry.requestId.toLowerCase().includes(q)
      );
    });
  }, [history, kind, presentation, query]);

  return (
    <div>
      <PageHeader
        title={t("history.title")}
        subtitle={t("history.subtitle")}
        actions={
          <Button
            variant="outline"
            onClick={() => {
              if (window.confirm(t("history.clearConfirm"))) {
                clearAllHistory();
                toast.success(t("history.clear"));
              }
            }}
          >
            {t("history.clear")}
          </Button>
        }
      />

      <div className="mb-6 grid gap-3 md:grid-cols-3">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("history.search")}
        />
        <select
          className="h-11 rounded-xl border border-border bg-card px-3 text-sm"
          value={kind}
          onChange={(e) => setKind(e.target.value as "all" | ScanKind)}
        >
          <option value="all">{t("history.all")}</option>
          <option value="transaction">{t("history.transaction")}</option>
          <option value="signature">{t("history.signature")}</option>
        </select>
        <select
          className="h-11 rounded-xl border border-border bg-card px-3 text-sm"
          value={presentation}
          onChange={(e) => setPresentation(e.target.value as "all" | Presentation)}
        >
          <option value="all">{t("history.all")}</option>
          <option value="dangerous">dangerous</option>
          <option value="review">review</option>
          <option value="no_known_risk_detected">no_known_risk_detected</option>
          <option value="unknown">unknown</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={t("history.empty")} description={t("dashboard.noHistoryHint")} />
      ) : (
        <ul className="space-y-3">
          {filtered.map((entry) => (
            <li key={entry.id} className="surface flex items-center gap-3 p-4">
              <Link
                href={`/results/${encodeURIComponent(entry.id)}`}
                className="min-w-0 flex-1"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{entry.summary}</p>
                  <PresentationBadge presentation={entry.presentation} />
                </div>
                <p className="mt-1 text-xs prose-muted">
                  {entry.kind} · {format(new Date(entry.savedAt), "yyyy-MM-dd HH:mm")}
                </p>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("history.delete")}
                onClick={() => removeScan(entry.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
