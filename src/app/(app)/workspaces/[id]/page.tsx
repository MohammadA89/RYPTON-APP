"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/rypton/empty-state";
import { PageHeader } from "@/components/rypton/page-header";
import { PresentationBadge } from "@/components/rypton/presentation-badge";
import { useI18n } from "@/lib/i18n";
import { useAppStore } from "@/stores/app-store";

export default function WorkspaceDetailPage() {
  const params = useParams<{ id: string }>();
  const { t } = useI18n();
  const workspaces = useAppStore((s) => s.workspaces);
  const history = useAppStore((s) => s.history);
  const assignWorkspace = useAppStore((s) => s.assignWorkspace);
  const workspace = workspaces.find((item) => item.id === params.id);
  const scans = history.filter((item) => item.workspaceId === params.id);
  const unassigned = history.filter((item) => !item.workspaceId);

  if (!workspace) {
    return <EmptyState title={t("workspaces.empty")} />;
  }

  return (
    <div>
      <PageHeader title={workspace.name} subtitle={workspace.label || t("workspaces.subtitle")} />

      <section className="mb-8 space-y-3">
        <h2 className="font-semibold">{t("workspaces.scans")}</h2>
        {scans.length === 0 ? (
          <EmptyState title={t("history.empty")} />
        ) : (
          scans.map((entry) => (
            <Link
              key={entry.id}
              href={`/results/${encodeURIComponent(entry.id)}`}
              className="surface flex items-center justify-between gap-3 p-4"
            >
              <span className="font-medium">{entry.summary}</span>
              <PresentationBadge presentation={entry.presentation} />
            </Link>
          ))
        )}
      </section>

      {unassigned.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-semibold">{t("workspaces.unassigned")}</h2>
          {unassigned.slice(0, 8).map((entry) => (
            <div key={entry.id} className="surface flex items-center justify-between gap-3 p-4">
              <div>
                <p className="font-medium">{entry.summary}</p>
                <PresentationBadge presentation={entry.presentation} />
              </div>
              <Button size="sm" variant="secondary" onClick={() => assignWorkspace(entry.id, workspace.id)}>
                {t("common.save")}
              </Button>
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}
