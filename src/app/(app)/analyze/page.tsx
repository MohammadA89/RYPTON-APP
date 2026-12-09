"use client";

import { PageHeader } from "@/components/rypton/page-header";
import { ModuleCard } from "@/components/rypton/module-card";
import { RequireApiKey } from "@/components/guards/require-api-key";
import { useI18n } from "@/lib/i18n";
import { SECURITY_MODULES } from "@/lib/security-modules";

export default function AnalyzeHubPage() {
  const { t } = useI18n();
  const live = SECURITY_MODULES.filter((m) => m.status === "live");
  const planned = SECURITY_MODULES.filter((m) => m.status !== "live");

  return (
    <RequireApiKey>
      <PageHeader title={t("analyze.title")} subtitle={t("analyze.subtitle")} />

      <section className="mb-10">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-accent">
            {t("modules.liveSection")}
          </h2>
          <p className="text-xs prose-muted">{t("modules.liveHint")}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {live.map((module, index) => (
            <ModuleCard key={module.id} module={module} index={index} />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.16em] prose-muted">
            {t("modules.plannedSection")}
          </h2>
          <p className="text-xs prose-muted">{t("modules.plannedHint")}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {planned.map((module, index) => (
            <ModuleCard key={module.id} module={module} index={index + live.length} />
          ))}
        </div>
      </section>
    </RequireApiKey>
  );
}
