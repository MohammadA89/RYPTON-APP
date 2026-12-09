"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CoverageList } from "@/components/rypton/coverage-list";
import { FindingCard } from "@/components/rypton/finding-card";
import { PageHeader } from "@/components/rypton/page-header";
import { VerdictBanner } from "@/components/rypton/verdict-banner";
import { AddressPill } from "@/components/rypton/address-pill";
import { EmptyState } from "@/components/rypton/empty-state";
import { useI18n } from "@/lib/i18n";
import { actionConsequence, actionTitle } from "@/lib/presenter/summary";
import { useAppStore } from "@/stores/app-store";

export default function ResultsPage() {
  const params = useParams<{ id: string }>();
  const id = decodeURIComponent(params.id);
  const { t, language } = useI18n();
  const history = useAppStore((s) => s.history);
  const markFindingReviewed = useAppStore((s) => s.markFindingReviewed);
  const entry = history.find((item) => item.id === id);
  const [severityFilter, setSeverityFilter] = useState<string>("all");

  const actionKind = useMemo(() => {
    if (!entry) return undefined;
    if (entry.kind === "transaction") {
      const kind = entry.envelope.result.action?.kind;
      return typeof kind === "string" ? kind : undefined;
    }
    const kind = entry.envelope.result.signature?.kind;
    return typeof kind === "string" ? kind : undefined;
  }, [entry]);

  const findings = useMemo(() => {
    if (!entry) return [];
    const list = [...entry.envelope.result.findings];
    if (severityFilter === "all") return list;
    return list.filter((f) => f.severity === severityFilter);
  }, [entry, severityFilter]);

  if (!entry) {
    return (
      <EmptyState
        title={t("history.empty")}
        action={
          <Button asChild variant="secondary">
            <Link href="/history">{t("results.backHistory")}</Link>
          </Button>
        }
      />
    );
  }

  const result = entry.envelope.result;
  const relatedAddress =
    (typeof result.action?.spender === "string" && result.action.spender) ||
    (typeof result.action?.token === "string" && result.action.token) ||
    (typeof result.action?.to === "string" && result.action.to) ||
    null;

  const severities = Array.from(
    new Set(result.findings.map((f) => f.severity)),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("results.title")}
        subtitle={entry.summary}
        actions={
          <Button asChild variant="secondary">
            <Link href={`/reports/${encodeURIComponent(entry.id)}`}>
              <FileText className="h-4 w-4" />
              {t("results.saveReport")}
            </Link>
          </Button>
        }
      />

      <VerdictBanner
        presentation={entry.presentation}
        severity={result.severity ? String(result.severity) : null}
      />

      <section className="surface p-6">
        <h2 className="mb-2 text-lg font-semibold">{t("results.what")}</h2>
        <p className="text-base font-medium">{actionTitle(actionKind, language)}</p>
        <p className="mt-2 text-sm leading-relaxed prose-muted">
          {actionConsequence(actionKind, language)}
        </p>
        {relatedAddress ? (
          <div className="mt-4">
            <AddressPill address={relatedAddress} />
          </div>
        ) : null}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{t("results.findings")}</h2>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={severityFilter === "all" ? "default" : "outline"}
              onClick={() => setSeverityFilter("all")}
            >
              {t("results.filterAll")}
            </Button>
            {severities.map((severity) => (
              <Button
                key={severity}
                size="sm"
                variant={severityFilter === severity ? "default" : "outline"}
                onClick={() => setSeverityFilter(severity)}
              >
                {severity}
              </Button>
            ))}
          </div>
        </div>
        {findings.length === 0 ? (
          <p className="text-sm prose-muted">{t("results.noFindings")}</p>
        ) : (
          <div className="space-y-3">
            {findings.map((finding) => (
              <FindingCard
                key={finding.id}
                finding={finding}
                reviewed={entry.reviewedFindingIds.includes(finding.id)}
                onToggleReviewed={(reviewed) =>
                  markFindingReviewed(entry.id, finding.id, reviewed)
                }
              />
            ))}
          </div>
        )}
      </section>

      <section className="surface p-6">
        <h2 className="mb-4 text-lg font-semibold">{t("results.coverage")}</h2>
        <CoverageList coverage={result.coverage} />
      </section>

      {result.limitations.length > 0 ? (
        <section className="surface p-6">
          <h2 className="mb-3 text-lg font-semibold">{t("results.limitations")}</h2>
          <ul className="list-disc space-y-2 ps-5 text-sm leading-relaxed">
            {result.limitations.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="surface p-6">
        <h2 className="mb-2 text-lg font-semibold">{t("results.simulation")}</h2>
        {result.simulation ? (
          <div className="space-y-2 text-sm">
            {"status" in result.simulation ? (
              <p>
                Status: {String(result.simulation.status ?? t("common.unavailable"))}
              </p>
            ) : null}
            {"gasUsed" in result.simulation ? (
              <p>Gas used: {String(result.simulation.gasUsed)}</p>
            ) : null}
            <p className="prose-muted">
              Simulation details are summarized without exposing raw engine payloads.
            </p>
          </div>
        ) : (
          <p className="text-sm prose-muted">{t("results.noSimulation")}</p>
        )}
      </section>

      <section className="surface p-6">
        <h2 className="mb-2 text-lg font-semibold">{t("results.reputation")}</h2>
        {result.reputation ? (
          <p className="text-sm prose-muted">
            Reputation signals were returned by the engine and are available for operator review.
            Absence of a signal is never treated as proof of safety.
          </p>
        ) : (
          <p className="text-sm prose-muted">{t("results.noReputation")}</p>
        )}
      </section>

      <p className="text-xs prose-muted">{t("app.disclaimer")}</p>
    </div>
  );
}
