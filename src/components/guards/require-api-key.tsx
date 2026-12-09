"use client";

import Link from "next/link";
import { useAppStore } from "@/stores/app-store";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/rypton/empty-state";
import { KeyRound } from "lucide-react";

export function RequireApiKey({ children }: { children: React.ReactNode }) {
  const apiKey = useAppStore((s) => s.settings.apiKey);
  const { t } = useI18n();

  if (!apiKey.trim()) {
    return (
      <EmptyState
        icon={<KeyRound className="h-8 w-8" />}
        title={t("analyze.needsKey")}
        description={t("connect.privacyNote")}
        action={
          <Button asChild>
            <Link href="/connect">{t("nav.connect")}</Link>
          </Button>
        }
      />
    );
  }

  return <>{children}</>;
}
