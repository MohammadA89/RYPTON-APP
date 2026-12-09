"use client";

import { AlertTriangle, LoaderCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { humanizeApiError, RyptonApiError } from "@/lib/engine/errors";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function ApiLoadingBlock({
  title,
  subtitle,
  className,
}: {
  title: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "surface flex flex-col items-center justify-center gap-3 p-8 text-center",
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <LoaderCircle className="h-6 w-6 animate-spin text-accent" />
      <p className="font-display text-lg font-semibold tracking-tight">{title}</p>
      {subtitle ? <p className="max-w-md text-sm prose-muted">{subtitle}</p> : null}
    </div>
  );
}

export function ApiErrorBlock({
  error,
  onRetry,
  className,
}: {
  error: unknown;
  onRetry?: () => void;
  className?: string;
}) {
  const { t, language } = useI18n();
  const code = error instanceof RyptonApiError ? error.code : "UNKNOWN";
  const retryable =
    code === "NETWORK_ERROR" ||
    code === "TIMEOUT" ||
    code === "RATE_LIMITED" ||
    code === "ANALYSIS_TIMEOUT";

  return (
    <div
      className={cn(
        "surface border-danger/25 bg-danger-soft/40 p-6",
        className,
      )}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <span className="rounded-xl border border-danger/20 bg-card/80 p-2 text-danger">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1 space-y-2">
          <p className="font-display text-base font-semibold tracking-tight">
            {t("errors.title")}
          </p>
          <p className="text-sm leading-relaxed">{humanizeApiError(error, language)}</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] prose-muted">
            {code}
          </p>
          <p className="text-xs prose-muted">{t("errors.noSynthetic")}</p>
          {onRetry && retryable ? (
            <Button type="button" variant="secondary" size="sm" onClick={onRetry}>
              <RefreshCw className="h-3.5 w-3.5" />
              {t("errors.retry")}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
