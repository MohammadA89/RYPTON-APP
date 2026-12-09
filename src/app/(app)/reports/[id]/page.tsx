"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/rypton/empty-state";
import { PageHeader } from "@/components/rypton/page-header";
import { VerdictBanner } from "@/components/rypton/verdict-banner";
import { downloadReportPdf } from "@/lib/pdf";
import { useI18n } from "@/lib/i18n";
import { actionConsequence, actionTitle } from "@/lib/presenter/summary";
import { useAppStore } from "@/stores/app-store";

export default function ReportDetailPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const { t, language } = useI18n();
  const entry = useAppStore((s) => s.history.find((item) => item.id === id));

  if (!entry) {
    return <EmptyState title={t("reports.empty")} />;
  }

  const actionKind =
    entry.kind === "transaction"
      ? typeof entry.envelope.result.action?.kind === "string"
        ? entry.envelope.result.action.kind
        : undefined
      : typeof entry.envelope.result.signature?.kind === "string"
        ? entry.envelope.result.signature.kind
        : undefined;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title={t("reports.title")}
        subtitle={entry.summary}
        actions={
          <>
            <Button variant="outline" className="no-print" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              {t("reports.print")}
            </Button>
            <Button
              className="no-print"
              onClick={() => downloadReportPdf(entry, language)}
            >
              <Download className="h-4 w-4" />
              {t("reports.download")}
            </Button>
          </>
        }
      />

      <VerdictBanner
        presentation={entry.presentation}
        severity={
          entry.envelope.result.severity
            ? String(entry.envelope.result.severity)
            : null
        }
      />

      <section className="surface p-6">
        <h2 className="text-lg font-semibold">{actionTitle(actionKind, language)}</h2>
        <p className="mt-2 text-sm leading-relaxed prose-muted">
          {actionConsequence(actionKind, language)}
        </p>
      </section>

      <section className="surface p-6">
        <h2 className="mb-3 text-lg font-semibold">{t("results.findings")}</h2>
        {entry.envelope.result.findings.length === 0 ? (
          <p className="text-sm prose-muted">{t("results.noFindings")}</p>
        ) : (
          <ul className="space-y-4">
            {entry.envelope.result.findings.map((finding) => (
              <li key={finding.id} className="border-b border-border pb-4 last:border-0">
                <p className="font-medium">
                  {finding.severity} · {finding.title}
                </p>
                <p className="mt-1 text-sm prose-muted">{finding.description}</p>
                {finding.remediation ? (
                  <p className="mt-2 text-sm">{finding.remediation}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-sm prose-muted">{t("reports.disclaimer")}</p>
      <Button asChild variant="ghost" className="no-print">
        <Link href={`/results/${encodeURIComponent(entry.id)}`}>{t("results.title")}</Link>
      </Button>
    </div>
  );
}
