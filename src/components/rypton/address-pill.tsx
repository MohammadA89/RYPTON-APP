"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";
import { cn, truncateAddress } from "@/lib/utils";

export function AddressPill({
  address,
  className,
}: {
  address: string;
  className?: string;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      toast.success(t("common.copied"));
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* ignore */
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-muted/60 px-3 py-1 font-mono text-xs text-foreground transition hover:bg-muted",
        className,
      )}
      aria-label={t("common.copy")}
    >
      <span>{truncateAddress(address)}</span>
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}
