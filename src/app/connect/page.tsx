"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Shield } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createRyptonClient } from "@/lib/engine/client";
import { humanizeApiError } from "@/lib/engine/errors";
import { useI18n } from "@/lib/i18n";
import { useAppStore } from "@/stores/app-store";

const DEV_API_KEY = "dev-key-000000000000000000000000";

export default function ConnectPage() {
  const { t, language } = useI18n();
  const router = useRouter();
  const setSettings = useAppStore((s) => s.setSettings);
  const settings = useAppStore((s) => s.settings);
  const [step, setStep] = useState(0);
  const [baseUrl, setBaseUrl] = useState(settings.apiBaseUrl);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [busy, setBusy] = useState(false);

  async function verifyAndEnter() {
    if (!apiKey.trim()) {
      toast.error(t("analyze.needsKey"));
      return;
    }
    setBusy(true);
    try {
      const client = createRyptonClient({
        baseUrl: baseUrl.trim(),
        apiKey: apiKey.trim(),
      });
      await client.health();
      setSettings({ apiBaseUrl: baseUrl.trim(), apiKey: apiKey.trim() });
      toast.success(t("connect.connected"));
      router.push("/dashboard");
    } catch (error) {
      toast.error(humanizeApiError(error, language));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-4 py-12 sm:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[55vh] overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-ink/10 blur-3xl" />
      </div>

      <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-8"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/70 px-3 py-1.5 text-xs prose-muted backdrop-blur">
            <span className="signal-dot" />
            {t("connect.eyebrow")}
          </div>

          <div className="space-y-4">
            <p className="brand-mark text-[clamp(3.5rem,12vw,7.5rem)] text-ink">
              {t("app.name")}
            </p>
            <h1 className="max-w-xl font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {t("connect.hero")}
            </h1>
            <p className="max-w-lg text-base leading-relaxed prose-muted sm:text-lg">
              {t("connect.subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm prose-muted">
            <span className="inline-flex items-center gap-2">
              <Shield className="h-4 w-4 text-accent" />
              {t("connect.pillNoncustodial")}
            </span>
            <span className="h-1 w-1 rounded-full bg-border" />
            <span>{t("connect.pillPresign")}</span>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.28 }}
            className="surface relative overflow-hidden p-7 sm:p-8"
          >
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                  {step === 0 ? "01" : "02"}
                </p>
                <h2 className="mt-1 font-display text-xl font-semibold tracking-tight">
                  {step === 0 ? t("connect.step1Title") : t("connect.step2Title")}
                </h2>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Shield className="h-4 w-4" />
              </span>
            </div>

            {step === 0 ? (
              <div className="space-y-5">
                <p className="text-sm leading-relaxed prose-muted">{t("connect.step1Body")}</p>
                <p className="rounded-xl border border-border/80 bg-muted/50 p-4 text-sm leading-relaxed">
                  {t("app.disclaimer")}
                </p>
                <Button className="w-full" size="lg" onClick={() => setStep(1)}>
                  {t("connect.continue")}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </Button>
              </div>
            ) : (
              <div className="space-y-5">
                <p className="text-sm prose-muted">{t("connect.step2Body")}</p>
                <div className="space-y-2">
                  <Label htmlFor="baseUrl">{t("connect.baseUrl")}</Label>
                  <Input
                    id="baseUrl"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    placeholder="http://127.0.0.1:8787"
                    autoComplete="off"
                    className="font-mono text-sm"
                  />
                  <p className="text-xs prose-muted">{t("connect.baseUrlHint")}</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apiKey">{t("connect.apiKey")}</Label>
                  <Input
                    id="apiKey"
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    autoComplete="off"
                    className="font-mono text-sm"
                  />
                  <p className="text-xs prose-muted">{t("connect.apiKeyHint")}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setBaseUrl("");
                    setApiKey(DEV_API_KEY);
                  }}
                >
                  {language === "fa" ? "پر کردن مقادیر محلی" : "Use local engine defaults"}
                </Button>
                <p className="text-xs prose-muted">{t("connect.privacyNote")}</p>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => setStep(0)}>
                    {t("analyze.back")}
                  </Button>
                  <Button className="flex-1" disabled={busy} onClick={verifyAndEnter}>
                    {busy ? t("connect.verifying") : t("connect.verify")}
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
