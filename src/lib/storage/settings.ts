import { DEFAULT_SETTINGS, type AppSettings, type Language, type ThemeMode } from "@/lib/types";

const STORAGE_KEY = "rypton.app.settings";

function isTheme(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark" || value === "system";
}

function isLanguage(value: unknown): value is Language {
  return value === "en" || value === "fa";
}

export function loadSettings(): AppSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return DEFAULT_SETTINGS;
    const record = parsed as Record<string, unknown>;
    return {
      apiBaseUrl:
        typeof record.apiBaseUrl === "string" ? record.apiBaseUrl : DEFAULT_SETTINGS.apiBaseUrl,
      apiKey: typeof record.apiKey === "string" ? record.apiKey : DEFAULT_SETTINGS.apiKey,
      defaultChainId:
        typeof record.defaultChainId === "number" && Number.isSafeInteger(record.defaultChainId)
          ? record.defaultChainId
          : DEFAULT_SETTINGS.defaultChainId,
      theme: isTheme(record.theme) ? record.theme : DEFAULT_SETTINGS.theme,
      language: isLanguage(record.language) ? record.language : DEFAULT_SETTINGS.language,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}
