export type Presentation =
  | "dangerous"
  | "review"
  | "no_known_risk_detected"
  | "unknown";

export type ScanKind = "transaction" | "signature";
export type ThemeMode = "light" | "dark" | "system";
export type Language = "en" | "fa";
export type Severity = "critical" | "high" | "medium" | "low" | "info" | null;

export interface Finding {
  readonly id: string;
  readonly ruleVersion?: string;
  readonly severity: string;
  readonly category: string;
  readonly title: string;
  readonly description: string;
  readonly remediation?: string;
  readonly evidence?: readonly {
    readonly id?: string;
    readonly summary?: string;
    readonly confidence?: string;
  }[];
}

export interface CoverageEntry {
  readonly analyzer: string;
  readonly analyzerVersion?: string;
  readonly status: string;
  readonly reasonCode?: string | null;
  readonly detail?: string | null;
}

export interface ScanResult {
  readonly requestId: string;
  readonly analyzedAt: string;
  readonly assessment: string;
  readonly severity: Severity | string | null;
  readonly findings: readonly Finding[];
  readonly coverage: readonly CoverageEntry[];
  readonly limitations: readonly string[];
  readonly action?: Record<string, unknown> | null;
  readonly signature?: Record<string, unknown> | null;
  readonly simulation?: Record<string, unknown> | null;
  readonly reputation?: Record<string, unknown> | null;
  readonly request?: Record<string, unknown> | null;
  readonly state?: Record<string, unknown> | null;
  readonly versions?: Record<string, unknown> | null;
}

export interface ValidationWarning {
  readonly path?: string;
  readonly code?: string;
  readonly message?: string;
}

export interface ScanEnvelope {
  readonly result: ScanResult;
  readonly presentation: Presentation;
  readonly warnings: readonly ValidationWarning[];
}

export interface HealthResponse {
  readonly status: "ok";
  readonly apiVersion: string;
  readonly contractVersion: string;
  readonly uptimeSeconds: number;
}

export interface VersionsResponse {
  readonly apiVersion: string;
  readonly contractVersion: string;
  readonly core: string;
  readonly schema: string;
  readonly ruleset: string;
  readonly decoder: string;
  readonly signature: string;
  readonly productVersion: string;
}

export interface AppSettings {
  readonly apiBaseUrl: string;
  readonly apiKey: string;
  readonly defaultChainId: number;
  readonly theme: ThemeMode;
  readonly language: Language;
}

export interface HistoryEntry {
  readonly id: string;
  readonly kind: ScanKind;
  readonly savedAt: string;
  readonly presentation: Presentation;
  readonly requestId: string;
  readonly summary: string;
  readonly workspaceId: string | null;
  readonly reviewedFindingIds: readonly string[];
  readonly envelope: ScanEnvelope;
}

export interface Workspace {
  readonly id: string;
  readonly name: string;
  readonly label: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export const ALLOWED_CHAIN_IDS = [1, 11155111] as const;

export const CHAIN_LABELS: Record<number, string> = {
  1: "Ethereum Mainnet",
  11155111: "Sepolia",
};

export const DEFAULT_SETTINGS: AppSettings = {
  apiBaseUrl: "",
  apiKey: "",
  defaultChainId: 1,
  theme: "light",
  language: "en",
};

export const PRESENTATIONS: readonly Presentation[] = [
  "dangerous",
  "review",
  "no_known_risk_detected",
  "unknown",
] as const;
