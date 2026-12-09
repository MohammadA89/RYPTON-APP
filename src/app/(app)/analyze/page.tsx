"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Coins, ScanSearch, Signature } from "lucide-react";
import { PageHeader } from "@/components/rypton/page-header";
import { RequireApiKey } from "@/components/guards/require-api-key";
import { useI18n } from "@/lib/i18n";

export default function AnalyzeHubPage() {
  const { t } = useI18n();

  return (
    <RequireApiKey>
      <PageHeader title={t("analyze.title")} subtitle={t("analyze.subtitle")} />
      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            href: "/analyze/token",
            title: t("analyze.tokenTitle"),
            body: t("analyze.tokenBody"),
            icon: Coins,
          },
          {
            href: "/analyze/transaction",
            title: t("analyze.txTitle"),
            body: t("analyze.txBody"),
            icon: ScanSearch,
          },
          {
            href: "/analyze/signature",
            title: t("analyze.sigTitle"),
            body: t("analyze.sigBody"),
            icon: Signature,
          },
        ].map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.href}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link
                href={card.href}
                className="surface block h-full p-6 transition hover:-translate-y-0.5 hover:border-accent/40"
              >
                <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                  <Icon className="h-5 w-5" />
                </span>
                <h2 className="text-xl font-semibold tracking-tight">{card.title}</h2>
                <p className="mt-2 text-sm leading-relaxed prose-muted">{card.body}</p>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </RequireApiKey>
  );
}
