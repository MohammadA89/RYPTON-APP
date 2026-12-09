"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/rypton/page-header";
import { humanizeApiError } from "@/lib/engine/errors";
import { useI18n } from "@/lib/i18n";
import { maskSecret } from "@/lib/utils";
import {
  ALLOWED_CHAIN_IDS,
  CHAIN_LABELS,
  type Language,
  type ThemeMode,
  type VersionsResponse,
} from "@/lib/types";
import { useAppStore } from "@/stores/app-store";

export default function SettingsPage() {
  const { t, language } = useI18n();
  const { setTheme } = useTheme();
  const settings = useAppStore((s) => s.settings);
  const setSettings = useAppStore((s) => s.setSettings);
  const clearApiKey = useAppStore((s) => s.clearApiKey);
  const clearAllLocalData = useAppStore((s) => s.clearAllLocalData);
  const createDraftClient = useAppStore((s) => s.createDraftClient);
  const exportLocalHistory = useAppStore((s) => s.exportLocalHistory);
  const importLocalHistory = useAppStore((s) => s.importLocalHistory);
  const client = useAppStore((s) => s.client);

  const [baseUrl, setBaseUrl] = useState(settings.apiBaseUrl);
  const [apiKey, setApiKey] = useState("");
  const [versions, setVersions] = useState<VersionsResponse | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [baseUrlTouched, setBaseUrlTouched] = useState(false);
  const displayedBaseUrl = baseUrlTouched ? baseUrl : settings.apiBaseUrl;
  const displayedVersions = client ? versions : null;

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    void client
      .versions()
      .then((response) => {
        if (!cancelled) setVersions(response);
      })
      .catch(() => {
        if (!cancelled) setVersions(null);
      });
    return () => {
      cancelled = true;
    };
  }, [client]);

  function saveConnection() {
    setSettings({
      apiBaseUrl: displayedBaseUrl.trim(),
      ...(apiKey.trim() ? { apiKey: apiKey.trim() } : {}),
    });
    setApiKey("");
    setBaseUrlTouched(false);
    toast.success(t("settings.saved"));
  }

  async function verify() {
    setVerifying(true);
    try {
      const draftClient = createDraftClient({
        apiBaseUrl: displayedBaseUrl,
        apiKey: apiKey.trim() || settings.apiKey,
      });
      if (!draftClient) {
        toast.error(t("analyze.needsKey"));
        return;
      }
      await draftClient.health();
      toast.success(t("connect.connected"));
    } catch (error) {
      toast.error(humanizeApiError(error, language));
    } finally {
      setVerifying(false);
    }
  }

  function downloadHistory() {
    const blob = new Blob([exportLocalHistory()], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `rypton-history-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success(t("settings.exportDone"));
  }

  async function onImportFile(file: File | null) {
    if (!file) return;
    try {
      const text = await file.text();
      importLocalHistory(text);
      toast.success(t("settings.importDone"));
    } catch {
      toast.error(t("settings.importFailed"));
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <PageHeader title={t("settings.title")} subtitle={t("settings.subtitle")} />

      <section className="surface space-y-4 p-6">
        <h2 className="font-semibold">{t("settings.connection")}</h2>
        <div className="space-y-2">
          <Label htmlFor="baseUrl">{t("connect.baseUrl")}</Label>
          <Input
            id="baseUrl"
            value={displayedBaseUrl}
            onChange={(e) => {
              setBaseUrlTouched(true);
              setBaseUrl(e.target.value);
            }}
            placeholder="http://127.0.0.1:8787"
          />
          <p className="text-xs prose-muted">{t("connect.baseUrlHint")}</p>
        </div>
        <div className="space-y-2">
          <Label>{t("settings.apiKeyMasked")}</Label>
          <p className="rounded-xl bg-muted px-3 py-2 font-mono text-sm">
            {settings.apiKey ? maskSecret(settings.apiKey) : t("settings.notConnected")}
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="apiKey">{t("connect.apiKey")}</Label>
          <Input
            id="apiKey"
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="••••••••"
            autoComplete="off"
          />
          <p className="text-xs prose-muted">{t("connect.apiKeyHint")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={saveConnection}>{t("settings.save")}</Button>
          <Button variant="secondary" disabled={verifying} onClick={verify}>
            {verifying ? t("connect.verifying") : t("connect.verify")}
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              clearApiKey();
              toast.success(t("settings.removeKey"));
            }}
          >
            {t("settings.removeKey")}
          </Button>
        </div>
        <p className="text-xs prose-muted">{t("settings.verifyDraftHint")}</p>
      </section>

      <section className="surface space-y-4 p-6">
        <h2 className="font-semibold">{t("settings.theme")}</h2>
        <div className="flex flex-wrap gap-2">
          {(["light", "dark", "system"] as ThemeMode[]).map((mode) => (
            <Button
              key={mode}
              variant={settings.theme === mode ? "default" : "outline"}
              onClick={() => {
                setSettings({ theme: mode });
                setTheme(mode);
              }}
            >
              {t(
                mode === "light"
                  ? "settings.themeLight"
                  : mode === "dark"
                    ? "settings.themeDark"
                    : "settings.themeSystem",
              )}
            </Button>
          ))}
        </div>
      </section>

      <section className="surface space-y-4 p-6">
        <h2 className="font-semibold">{t("settings.language")}</h2>
        <div className="flex flex-wrap gap-2">
          {(["en", "fa"] as Language[]).map((lang) => (
            <Button
              key={lang}
              variant={settings.language === lang ? "default" : "outline"}
              onClick={() => setSettings({ language: lang })}
            >
              {lang === "en" ? "English" : "فارسی"}
            </Button>
          ))}
        </div>
      </section>

      <section className="surface space-y-4 p-6">
        <h2 className="font-semibold">{t("settings.defaultChain")}</h2>
        <select
          className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
          value={settings.defaultChainId}
          onChange={(e) => setSettings({ defaultChainId: Number(e.target.value) })}
        >
          {ALLOWED_CHAIN_IDS.map((id) => (
            <option key={id} value={id}>
              {CHAIN_LABELS[id]} ({id})
            </option>
          ))}
        </select>
      </section>

      <section className="surface space-y-4 p-6">
        <h2 className="font-semibold">{t("settings.versions")}</h2>
        {displayedVersions ? (
          <dl className="grid gap-2 text-sm sm:grid-cols-2">
            {Object.entries(displayedVersions).map(([key, value]) => (
              <div key={key} className="rounded-xl bg-muted/60 px-3 py-2">
                <dt className="text-xs prose-muted">{key}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm prose-muted">{t("settings.notConnected")}</p>
        )}
      </section>

      <section className="surface space-y-4 p-6">
        <h2 className="font-semibold">{t("settings.privacy")}</h2>
        <p className="text-sm prose-muted">{t("connect.privacyNote")}</p>
        <p className="text-xs prose-muted">{t("settings.exportWarning")}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={downloadHistory}>
            {t("settings.exportHistory")}
          </Button>
          <label className="inline-flex h-11 cursor-pointer items-center rounded-xl border border-border bg-card/60 px-4 text-sm transition hover:bg-muted">
            {t("settings.importHistory")}
            <input
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(event) => {
                void onImportFile(event.target.files?.[0] ?? null);
                event.currentTarget.value = "";
              }}
            />
          </label>
          <Button
            variant="outline"
            onClick={() => {
              if (window.confirm(t("settings.clearDataConfirm"))) {
                clearAllLocalData();
                toast.success(t("settings.clearData"));
              }
            }}
          >
            {t("settings.clearData")}
          </Button>
        </div>
      </section>
    </div>
  );
}
