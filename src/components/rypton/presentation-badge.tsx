"use client";

import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n";
import { verdictCopy } from "@/lib/presenter/verdict";
import type { Presentation } from "@/lib/types";

export function PresentationBadge({ presentation }: { presentation: Presentation }) {
  const { language } = useI18n();
  const copy = verdictCopy(presentation, language);
  return <Badge tone={copy.tone}>{copy.label}</Badge>;
}
