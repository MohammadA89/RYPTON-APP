"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/rypton/page-header";
import { RequireApiKey } from "@/components/guards/require-api-key";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { SAMPLE_EIP2612_PERMIT } from "@/lib/engine/samples";
import { savePendingScan } from "@/lib/analyze-session";
import { useI18n } from "@/lib/i18n";
import { ALLOWED_CHAIN_IDS, CHAIN_LABELS } from "@/lib/types";
import { useAppStore } from "@/stores/app-store";

export default function AnalyzeSignaturePage() {
  const { t } = useI18n();
  const router = useRouter();
  const defaultChainId = useAppStore((s) => s.settings.defaultChainId);
  const [step, setStep] = useState(0);
  const [chainId, setChainId] = useState(defaultChainId);
  const [signer, setSigner] = useState("");
  const [origin, setOrigin] = useState("");
  const [typedDataJson, setTypedDataJson] = useState(
    JSON.stringify(SAMPLE_EIP2612_PERMIT.payload.typedData, null, 2),
  );
  const [sampleUsed, setSampleUsed] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const body = useMemo(() => {
    try {
      const typedData = JSON.parse(typedDataJson) as unknown;
      return {
        chainId,
        ...(signer.trim() ? { signer: signer.trim() } : {}),
        payload: { kind: "eip712" as const, typedData },
        ...(origin.trim() ? { context: { origin: origin.trim() } } : {}),
      };
    } catch {
      return null;
    }
  }, [chainId, signer, origin, typedDataJson]);

  function onTypedDataChange(value: string) {
    setTypedDataJson(value);
    try {
      JSON.parse(value);
      setParseError(null);
    } catch {
      setParseError("Invalid JSON");
    }
  }

  function loadSample() {
    setChainId(SAMPLE_EIP2612_PERMIT.chainId);
    setSigner(SAMPLE_EIP2612_PERMIT.signer);
    setOrigin(SAMPLE_EIP2612_PERMIT.context.origin);
    setTypedDataJson(JSON.stringify(SAMPLE_EIP2612_PERMIT.payload.typedData, null, 2));
    setParseError(null);
    setSampleUsed(true);
    setStep(0);
  }

  function start() {
    if (!body) return;
    savePendingScan({ kind: "signature", body });
    router.push("/analyze/running");
  }

  return (
    <RequireApiKey>
      <PageHeader
        title={t("analyze.sigTitle")}
        subtitle={t("analyze.sigBody")}
        actions={
          sampleUsed ? <Badge tone="accent">{t("analyze.sampleBadge")}</Badge> : undefined
        }
      />

      <div className="mb-6">
        <Button variant="outline" size="sm" onClick={loadSample}>
          {t("analyze.loadSamplePermit")}
        </Button>
      </div>

      <div className="surface mx-auto max-w-2xl p-6">
        <div className="mb-6 flex gap-2 text-xs font-medium">
          {[t("analyze.essentials"), t("analyze.options"), t("analyze.confirm")].map(
            (label, index) => (
              <span
                key={label}
                className={`rounded-full px-3 py-1 ${
                  step === index ? "bg-accent-soft text-foreground" : "bg-muted prose-muted"
                }`}
              >
                {label}
              </span>
            ),
          )}
        </div>

        {step === 0 ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="chain">{t("analyze.chain")}</Label>
              <select
                id="chain"
                className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
                value={chainId}
                onChange={(e) => setChainId(Number(e.target.value))}
              >
                {ALLOWED_CHAIN_IDS.map((id) => (
                  <option key={id} value={id}>
                    {CHAIN_LABELS[id]} ({id})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="signer">{t("analyze.signer")}</Label>
              <Input id="signer" value={signer} onChange={(e) => setSigner(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="typed">{t("analyze.typedData")}</Label>
              <Textarea
                id="typed"
                className="min-h-48 font-mono text-xs"
                value={typedDataJson}
                onChange={(e) => onTypedDataChange(e.target.value)}
              />
              {parseError ? <p className="text-xs text-danger">{parseError}</p> : null}
            </div>
            <Button className="w-full" disabled={!body} onClick={() => setStep(1)}>
              {t("analyze.next")}
            </Button>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="origin">{t("analyze.origin")}</Label>
              <Input id="origin" value={origin} onChange={(e) => setOrigin(e.target.value)} />
              <p className="text-xs prose-muted">{t("analyze.originHint")}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setStep(0)}>
                {t("analyze.back")}
              </Button>
              <Button className="flex-1" onClick={() => setStep(2)}>
                {t("analyze.next")}
              </Button>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">{t("analyze.confirmTitle")}</h2>
            <p className="text-sm prose-muted">{t("analyze.confirmBody")}</p>
            <ul className="space-y-2 rounded-xl bg-muted/60 p-4 text-sm">
              <li>
                {t("analyze.chain")}: {CHAIN_LABELS[chainId] ?? chainId}
              </li>
              <li>
                {t("analyze.signer")}: {signer || "—"}
              </li>
            </ul>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setStep(1)}>
                {t("analyze.back")}
              </Button>
              <Button className="flex-1" disabled={!body} onClick={start}>
                {t("analyze.start")}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </RequireApiKey>
  );
}
