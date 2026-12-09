"use client";

import Link from "next/link";
import { format } from "date-fns";
import { EmptyState } from "@/components/rypton/empty-state";
import { PageHeader } from "@/components/rypton/page-header";
import { PresentationBadge } from "@/components/rypton/presentation-badge";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { useAppStore } from "@/stores/app-store";

export default function ReportsPage() {
  const { t } = useI18n();
  const history = useAppStore((s) => s.history);

  return (
    <div>
      <PageHeader title={t("reports.title")} subtitle={t("reports.subtitle")} />
      {history.length === 0 ? (
        <EmptyState
          title={t("reports.empty")}
          description={t("reports.emptyHint")}
          action={
            <Button asChild>
              <Link href="/analyze">{t("analyze.title")}</Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {history.map((entry) => (
            <li key={entry.id}>
              <Link
                href={`/reports/${encodeURIComponent(entry.id)}`}
                className="surface flex items-center justify-between gap-3 p-4 transition hover:border-accent/30"
              >
                <div>
                  <p className="font-medium">{entry.summary}</p>
                  <p className="text-xs prose-muted">
                    {format(new Date(entry.savedAt), "yyyy-MM-dd HH:mm")} · {t("reports.generated")}
                  </p>
                </div>
                <PresentationBadge presentation={entry.presentation} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
