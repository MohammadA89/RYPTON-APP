"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/rypton/page-header";
import { RequireApiKey } from "@/components/guards/require-api-key";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  SAMPLE_NATIVE_TRANSFER,
  SAMPLE_UNLIMITED_APPROVE,
} from "@/lib/engine/samples";
import { savePendingScan } from "@/lib/analyze-session";
import { useI18n } from "@/lib/i18n";
import { ALLOWED_CHAIN_IDS, CHAIN_LABELS } from "@/lib/types";
import { useAppStore } from "@/stores/app-store";

export default function AnalyzeTransactionPage() {
  const { t } = useI18n();
  const router = useRouter();
  const defaultChainId = useAppStore((s) => s.settings.defaultChainId);
  const [step, setStep] = useState(0);
  const [chainId, setChainId] = useState(defaultChainId);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [value, setValue] = useState("0");
  const [data, setData] = useState("0x");
  const [origin, setOrigin] = useState("");
  const [simulate, setSimulate] = useState(false);
  const [contractCreation, setContractCreation] = useState(false);
  const [sampleUsed, setSampleUsed] = useState(false);

  const body = useMemo(() => {
    return {
      chainId,
      transaction: {
        ...(from.trim() ? { from: from.trim() } : {}),
        to: contractCreation ? null : to.trim() || null,
        value: value.trim() || "0",
        data: data.trim() || "0x",
      },
      ...(origin.trim() ? { context: { origin: origin.trim() } } : {}),
      options: { simulate },
    };
  }, [chainId, from, to, value, data, origin, simulate, contractCreation]);

  function loadSample(kind: "approve" | "transfer") {
    const sample = kind === "approve" ? SAMPLE_UNLIMITED_APPROVE : SAMPLE_NATIVE_TRANSFER;
    setChainId(sample.chainId);
    setTo(sample.transaction.to);
    setValue(sample.transaction.value);
    setData(sample.transaction.data);
    setOrigin(sample.context.origin);
    setContractCreation(false);
    setSimulate(false);
    setSampleUsed(true);
    setStep(0);
  }

  function start() {
    savePendingScan({ kind: "transaction", body });
    router.push("/analyze/running");
  }

  return (
    <RequireApiKey>
      <PageHeader
        title={t("analyze.txTitle")}
        subtitle={t("analyze.txBody")}
        actions={
          sampleUsed ? <Badge tone="accent">{t("analyze.sampleBadge")}</Badge> : undefined
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => loadSample("approve")}>
          {t("analyze.loadSampleApprove")}
        </Button>
        <Button variant="outline" size="sm" onClick={() => loadSample("transfer")}>
          {t("analyze.loadSampleTransfer")}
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
              <Label htmlFor="from">{t("analyze.from")}</Label>
              <Input id="from" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-3">
              <Label htmlFor="creation">{t("analyze.contractCreation")}</Label>
              <Switch
                id="creation"
                checked={contractCreation}
                onCheckedChange={setContractCreation}
              />
            </div>
            {!contractCreation ? (
              <div className="space-y-2">
                <Label htmlFor="to">{t("analyze.to")}</Label>
                <Input id="to" value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
            ) : null}
            <div className="space-y-2">
              <Label htmlFor="value">{t("analyze.value")}</Label>
              <Input id="value" value={value} onChange={(e) => setValue(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="data">{t("analyze.data")}</Label>
              <Textarea id="data" value={data} onChange={(e) => setData(e.target.value)} />
            </div>
            <Button className="w-full" onClick={() => setStep(1)}>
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
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-3">
              <div>
                <Label htmlFor="simulate">{t("analyze.simulate")}</Label>
                <p className="text-xs prose-muted">{t("analyze.simulateHint")}</p>
              </div>
              <Switch id="simulate" checked={simulate} onCheckedChange={setSimulate} />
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
                {t("analyze.to")}:{" "}
                {contractCreation ? t("analyze.contractCreation") : to || "—"}
              </li>
              <li>
                {t("analyze.simulate")}: {simulate ? "Yes" : "No"}
              </li>
            </ul>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setStep(1)}>
                {t("analyze.back")}
              </Button>
              <Button className="flex-1" onClick={start}>
                {t("analyze.start")}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </RequireApiKey>
  );
}
