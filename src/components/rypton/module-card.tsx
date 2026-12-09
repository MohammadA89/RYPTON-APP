"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  Coins,
  Fingerprint,
  ScanSearch,
  Signature,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import type { SecurityModule } from "@/lib/security-modules";
import { cn } from "@/lib/utils";

const icons: Record<SecurityModule["icon"], LucideIcon> = {
  transaction: ScanSearch,
  signature: Signature,
  token: Coins,
  address: Fingerprint,
  wallet: Wallet,
};

export function ModuleCard({
  module,
  index = 0,
}: {
  module: SecurityModule;
  index?: number;
}) {
  const { t } = useI18n();
  const Icon = icons[module.icon];
  const live = module.status === "live" && Boolean(module.href);
  const statusLabel =
    module.status === "live"
      ? t("modules.statusLive")
      : module.status === "planned"
        ? t("modules.statusPlanned")
        : t("modules.statusExperimental");

  const body = (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 + index * 0.06, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "group relative h-full overflow-hidden rounded-[var(--radius)] border p-6 transition duration-300",
        live
          ? "surface border-border hover:-translate-y-1 hover:border-accent/45"
          : "surface-quiet opacity-90",
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute -end-8 -top-10 h-32 w-32 rounded-full blur-2xl transition duration-500",
          live
            ? "bg-accent/15 group-hover:bg-accent/25"
            : "bg-muted-foreground/10",
        )}
      />
      <div className="relative flex items-start justify-between gap-3">
        <span
          className={cn(
            "inline-flex h-12 w-12 items-center justify-center rounded-2xl",
            live ? "bg-accent-soft text-accent" : "bg-muted text-muted-foreground",
          )}
        >
          <Icon className="h-5 w-5" />
        </span>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em]",
            live ? "bg-accent-soft text-accent" : "bg-muted text-muted-foreground",
          )}
        >
          {statusLabel}
        </span>
      </div>
      <h2 className="relative mt-5 font-display text-xl font-semibold tracking-tight">
        {t(module.titleKey)}
      </h2>
      <p className="relative mt-2 text-sm leading-relaxed prose-muted">{t(module.bodyKey)}</p>
      {module.noteKey ? (
        <p className="relative mt-4 border-t border-border/70 pt-3 text-xs leading-relaxed prose-muted">
          {t(module.noteKey)}
        </p>
      ) : null}
    </motion.div>
  );

  if (!live || !module.href) {
    return (
      <div aria-disabled className="cursor-not-allowed">
        {body}
      </div>
    );
  }

  return (
    <Link href={module.href} className="block h-full focus-visible:outline-none">
      {body}
    </Link>
  );
}
