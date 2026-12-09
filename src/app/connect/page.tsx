"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Shield } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createRyptonClient } from "@/lib/engine/client";
import { humanizeApiError } from "@/lib/engine/errors";
import { useI18n } from "@/lib/i18n";
import { useAppStore } from "@/stores/app-store";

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
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="surface p-8"
      >
        <div className="mb-8 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Shield className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-medium text-accent">{t("app.name")}</p>
            <h1 className="text-2xl font-semibold tracking-tight">{t("connect.title")}</h1>
          </div>
        </div>
        <p className="mb-8 text-sm prose-muted">{t("connect.subtitle")}</p>

        {step === 0 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">{t("connect.step1Title")}</h2>
            <p className="text-sm leading-relaxed prose-muted">{t("connect.step1Body")}</p>
            <p className="rounded-xl bg-muted/70 p-4 text-sm">{t("app.disclaimer")}</p>
            <Button className="w-full" onClick={() => setStep(1)}>
              {t("connect.continue")}
            </Button>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold">{t("connect.step2Title")}</h2>
            <p className="text-sm prose-muted">{t("connect.step2Body")}</p>
            <div className="space-y-2">
              <Label htmlFor="baseUrl">{t("connect.baseUrl")}</Label>
              <Input
                id="baseUrl"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="http://127.0.0.1:8787"
                autoComplete="off"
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
              />
              <p className="text-xs prose-muted">{t("connect.apiKeyHint")}</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setBaseUrl("");
                setApiKey("dev-key-000000000000000000000000");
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
        ) : null}
      </motion.div>
    </div>
  );
}
