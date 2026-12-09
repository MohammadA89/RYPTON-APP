"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/rypton/page-header";
import { RequireApiKey } from "@/components/guards/require-api-key";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { savePendingScan } from "@/lib/analyze-session";
import {
  EXAMPLE_RECIPIENT,
  EXAMPLE_SPENDER,
  UNLIMITED_UINT256,
  encodeApprove,
  encodeTransfer,
  isAddress,
} from "@/lib/encode-calldata";
import { useI18n } from "@/lib/i18n";
import { ALLOWED_CHAIN_IDS, CHAIN_LABELS } from "@/lib/types";
import { useAppStore } from "@/stores/app-store";
import { cn } from "@/lib/utils";

type TokenCheck = "unlimited_approve" | "limited_approve" | "transfer";

export default function AnalyzeTokenPage() {
  const { t, language } = useI18n();
  const router = useRouter();
  const defaultChainId = useAppStore((s) => s.settings.defaultChainId);

  const [chainId, setChainId] = useState(defaultChainId);
  const [token, setToken] = useState("");
  const [check, setCheck] = useState<TokenCheck>("unlimited_approve");
  const [counterparty, setCounterparty] = useState("");
  const [amount, setAmount] = useState("1000000");
  const [origin, setOrigin] = useState("");
  const [simulate, setSimulate] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const body = useMemo(() => {
    const tokenAddress = token.trim();
    if (!isAddress(tokenAddress)) return null;
    const other = counterparty.trim();
    try {
      let data: string;
      if (check === "unlimited_approve") {
        if (!isAddress(other)) return null;
        data = encodeApprove(other, UNLIMITED_UINT256);
      } else if (check === "limited_approve") {
        if (!isAddress(other)) return null;
        data = encodeApprove(other, amount.trim() || "0");
      } else {
        if (!isAddress(other)) return null;
        data = encodeTransfer(other, amount.trim() || "0");
      }
      return {
        chainId,
        transaction: {
          to: tokenAddress.toLowerCase(),
          value: "0",
          data,
        },
        ...(origin.trim() ? { context: { origin: origin.trim() } } : {}),
        options: { simulate },
      };
    } catch {
      return null;
    }
  }, [token, check, counterparty, amount, chainId, origin, simulate]);

  function validateEssentials(): boolean {
    if (!isAddress(token)) {
      setError(
        language === "fa"
          ? "آدرس توکن معتبر نیست."
          : "Enter a valid token contract address.",
      );
      return false;
    }
    setError(null);
    return true;
  }

  function validateDetails(): boolean {
    if (!isAddress(counterparty)) {
      setError(
        language === "fa"
          ? check === "transfer"
            ? "آدرس گیرنده معتبر نیست."
            : "آدرس spender معتبر نیست."
          : check === "transfer"
            ? "Enter a valid recipient address."
            : "Enter a valid spender address.",
      );
      return false;
    }
    if (check !== "unlimited_approve" && !/^(0|[1-9]\d*)$/.test(amount.trim())) {
      setError(
        language === "fa"
          ? "مقدار باید یک عدد صحیح پایه ۱۰ باشد."
          : "Amount must be a base-10 integer (token base units).",
      );
      return false;
    }
    setError(null);
    return true;
  }

  function start() {
    if (!body) return;
    savePendingScan({ kind: "transaction", body });
    router.push("/analyze/running");
  }

  const checks: { id: TokenCheck; title: string; body: string }[] = [
    {
      id: "unlimited_approve",
      title: t("tokenCheck.checkUnlimited"),
      body: t("tokenCheck.checkUnlimitedHint"),
    },
    {
      id: "limited_approve",
      title: t("tokenCheck.checkLimited"),
      body: t("tokenCheck.checkLimitedHint"),
    },
    {
      id: "transfer",
      title: t("tokenCheck.checkTransfer"),
      body: t("tokenCheck.checkTransferHint"),
    },
  ];

  return (
    <RequireApiKey>
      <PageHeader title={t("tokenCheck.title")} subtitle={t("tokenCheck.subtitle")} />

      <p className="mb-6 max-w-2xl text-sm prose-muted">{t("tokenCheck.honesty")}</p>

      <div className="surface mx-auto max-w-2xl p-6">
        <div className="mb-6 flex flex-wrap gap-2 text-xs font-medium">
          {[t("analyze.essentials"), t("tokenCheck.details"), t("analyze.confirm")].map(
            (label, index) => (
              <span
                key={label}
                className={cn(
                  "rounded-full px-3 py-1",
                  step === index ? "bg-accent-soft text-foreground" : "bg-muted prose-muted",
                )}
              >
                {label}
              </span>
            ),
          )}
        </div>

        {step === 0 ? (
          <div className="space-y-5">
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
              <Label htmlFor="token">{t("tokenCheck.tokenAddress")}</Label>
              <Input
                id="token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="0x…"
                autoComplete="off"
                spellCheck={false}
              />
              <p className="text-xs prose-muted">{t("tokenCheck.tokenHint")}</p>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">{t("tokenCheck.whatToCheck")}</p>
              <div className="grid gap-2">
                {checks.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCheck(item.id)}
                    className={cn(
                      "cursor-pointer rounded-xl border px-4 py-3 text-start transition",
                      check === item.id
                        ? "border-accent bg-accent-soft"
                        : "border-border hover:bg-muted/60",
                    )}
                  >
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="mt-1 text-xs prose-muted">{item.body}</p>
                  </button>
                ))}
              </div>
            </div>

            {error ? <p className="text-sm text-danger">{error}</p> : null}
            <Button
              className="w-full"
              onClick={() => {
                if (validateEssentials()) setStep(1);
              }}
            >
              {t("analyze.next")}
            </Button>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="counterparty">
                {check === "transfer"
                  ? t("tokenCheck.recipient")
                  : t("tokenCheck.spender")}
              </Label>
              <Input
                id="counterparty"
                value={counterparty}
                onChange={(e) => setCounterparty(e.target.value)}
                placeholder="0x…"
                autoComplete="off"
                spellCheck={false}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setCounterparty(
                    check === "transfer" ? EXAMPLE_RECIPIENT : EXAMPLE_SPENDER,
                  )
                }
              >
                {t("tokenCheck.useExample")}
              </Button>
            </div>

            {check !== "unlimited_approve" ? (
              <div className="space-y-2">
                <Label htmlFor="amount">{t("tokenCheck.amount")}</Label>
                <Input
                  id="amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                <p className="text-xs prose-muted">{t("tokenCheck.amountHint")}</p>
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="origin">{t("analyze.origin")}</Label>
              <Input
                id="origin"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="https://…"
              />
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-3">
              <div>
                <Label htmlFor="simulate">{t("analyze.simulate")}</Label>
                <p className="text-xs prose-muted">{t("analyze.simulateHint")}</p>
              </div>
              <Switch id="simulate" checked={simulate} onCheckedChange={setSimulate} />
            </div>

            {error ? <p className="text-sm text-danger">{error}</p> : null}
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setStep(0)}>
                {t("analyze.back")}
              </Button>
              <Button
                className="flex-1"
                onClick={() => {
                  if (validateDetails()) setStep(2);
                }}
              >
                {t("analyze.next")}
              </Button>
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">{t("analyze.confirmTitle")}</h2>
            <p className="text-sm prose-muted">{t("tokenCheck.confirmBody")}</p>
            <ul className="space-y-2 rounded-xl bg-muted/60 p-4 text-sm">
              <li>
                {t("analyze.chain")}: {CHAIN_LABELS[chainId] ?? chainId}
              </li>
              <li>
                {t("tokenCheck.tokenAddress")}: {token.trim()}
              </li>
              <li>
                {t("tokenCheck.whatToCheck")}:{" "}
                {checks.find((item) => item.id === check)?.title}
              </li>
              <li>
                {check === "transfer"
                  ? t("tokenCheck.recipient")
                  : t("tokenCheck.spender")}
                : {counterparty.trim()}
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
