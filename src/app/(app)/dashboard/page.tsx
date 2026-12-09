"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { Activity, Coins, ScanSearch, Signature } from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { ApiErrorBlock } from "@/components/rypton/api-state";
import { EmptyState } from "@/components/rypton/empty-state";
import { PageHeader } from "@/components/rypton/page-header";
import { PresentationBadge } from "@/components/rypton/presentation-badge";
import { RyptonApiError } from "@/lib/engine/errors";
import { useI18n } from "@/lib/i18n";
import { formatNumber } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

export default function DashboardPage() {
  const { t, language } = useI18n();
  const history = useAppStore((s) => s.history);
  const getClient = useAppStore((s) => s.getClient);
  const apiKey = useAppStore((s) => s.settings.apiKey);
  const [online, setOnline] = useState<boolean | null>(null);
  const [healthError, setHealthError] = useState<unknown>(null);
  const [healthTick, setHealthTick] = useState(0);
  const client = getClient();
  const engineStatus = client ? online : null;

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    void client
      .health()
      .then(() => {
        if (cancelled) return;
        setOnline(true);
        setHealthError(null);
      })
      .catch((error) => {
        if (cancelled) return;
        setOnline(false);
        setHealthError(
          error instanceof RyptonApiError
            ? error
            : new RyptonApiError("network request failed", {
                status: null,
                code: "NETWORK_ERROR",
                requestId: null,
              }),
        );
      });
    return () => {
      cancelled = true;
    };
  }, [client, healthTick]);

  const counts = useMemo(() => {
    return {
      dangerous: history.filter((h) => h.presentation === "dangerous").length,
      review: history.filter((h) => h.presentation === "review").length,
      clear: history.filter((h) => h.presentation === "no_known_risk_detected").length,
      unknown: history.filter((h) => h.presentation === "unknown").length,
    };
  }, [history]);

  const chartData = [
    { name: t("dashboard.countDangerous"), value: counts.dangerous },
    { name: t("dashboard.countReview"), value: counts.review },
    { name: t("dashboard.countClear"), value: counts.clear },
    { name: t("dashboard.countUnknown"), value: counts.unknown },
  ];

  return (
    <div>
      <PageHeader
        title={t("dashboard.welcome")}
        subtitle={t("dashboard.subtitle")}
        actions={
          <>
            <Button asChild variant="secondary">
              <Link href="/analyze/signature">
                <Signature className="h-4 w-4" />
                {t("dashboard.newSignature")}
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/analyze/transaction">
                <ScanSearch className="h-4 w-4" />
                {t("dashboard.newTransaction")}
              </Link>
            </Button>
            <Button asChild>
              <Link href="/analyze/token">
                <Coins className="h-4 w-4" />
                {t("analyze.tokenTitle")}
              </Link>
            </Button>
          </>
        }
      />

      <div className="mb-6 flex flex-wrap items-center gap-3 text-sm">
        {!apiKey.trim() ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-warning/30 bg-warning-soft px-3 py-1 text-warning">
            {t("dashboard.needsKey")}
          </span>
        ) : engineStatus === true ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-success/30 bg-success-soft px-3 py-1 text-success">
            <span className="signal-dot" />
            {t("dashboard.engineOnline")}
          </span>
        ) : engineStatus === false ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-danger/30 bg-danger-soft px-3 py-1 text-danger">
            {t("dashboard.engineOffline")}
          </span>
        ) : (
          <span className="rounded-full bg-muted px-3 py-1 prose-muted">
            {t("common.loading")}
          </span>
        )}
        <span className="prose-muted">{t("dashboard.presignNote")}</span>
      </div>

      {engineStatus === false && healthError ? (
        <div className="mb-6">
          <ApiErrorBlock
            error={healthError}
            onRetry={() => setHealthTick((value) => value + 1)}
          />
        </div>
      ) : null}

      <div className="mb-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["dangerous", counts.dangerous, t("dashboard.countDangerous"), "var(--danger)"],
          ["review", counts.review, t("dashboard.countReview"), "var(--warning)"],
          ["clear", counts.clear, t("dashboard.countClear"), "var(--success)"],
          ["unknown", counts.unknown, t("dashboard.countUnknown"), "var(--neutral)"],
        ].map(([key, value, label, color]) => (
          <div key={String(key)} className="surface-quiet relative overflow-hidden p-5">
            <span
              className="absolute inset-y-3 start-0 w-1 rounded-full"
              style={{ background: String(color) }}
            />
            <p className="ps-3 text-sm prose-muted">{label}</p>
            <p className="ps-3 mt-2 font-display text-3xl font-semibold tracking-tight">
              {formatNumber(Number(value), language)}
            </p>
            <p className="ps-3 mt-1 text-xs prose-muted">{t("dashboard.localOnly")}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="surface p-5">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-accent" />
            <h2 className="font-semibold">{t("dashboard.activity")}</h2>
          </div>
          {history.length === 0 ? (
            <p className="text-sm prose-muted">{t("dashboard.noHistoryHint")}</p>
          ) : (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} />
                  <YAxis allowDecimals={false} width={28} />
                  <Tooltip />
                  <Bar dataKey="value" fill="var(--accent)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="surface p-5">
          <h2 className="mb-4 font-semibold">{t("dashboard.recent")}</h2>
          {history.length === 0 ? (
            <EmptyState
              title={t("dashboard.noHistory")}
              description={t("dashboard.noHistoryHint")}
              action={
                <Button asChild>
                  <Link href="/analyze">{t("analyze.title")}</Link>
                </Button>
              }
            />
          ) : (
            <ul className="space-y-3">
              {history.slice(0, 6).map((entry) => (
                <li key={entry.id}>
                  <Link
                    href={`/results/${encodeURIComponent(entry.id)}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-3 transition hover:bg-muted/60"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{entry.summary}</p>
                      <p className="text-xs prose-muted">
                        {formatDistanceToNow(new Date(entry.savedAt), { addSuffix: true })}
                      </p>
                    </div>
                    <PresentationBadge presentation={entry.presentation} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
