import { scanEnvelopeSchema } from "@/lib/engine/schemas";
import type { HistoryEntry, Presentation, ScanEnvelope, ScanKind } from "@/lib/types";
import { PRESENTATIONS } from "@/lib/types";
import { summarizeScan } from "@/lib/presenter/summary";

export const HISTORY_STORAGE_KEY = "rypton.app.history";
export const HISTORY_SCHEMA_VERSION = 1 as const;
const MAX_ENTRIES = 100;

export interface VersionedHistoryRecord extends HistoryEntry {
  readonly schemaVersion: typeof HISTORY_SCHEMA_VERSION;
}

export interface HistoryLoadResult {
  readonly entries: HistoryEntry[];
  readonly quarantined: number;
}

function isPresentation(value: unknown): value is Presentation {
  return typeof value === "string" && (PRESENTATIONS as readonly string[]).includes(value);
}

function coerceEntry(value: unknown): HistoryEntry | null {
  if (typeof value !== "object" || value === null) return null;
  const entry = value as Record<string, unknown>;
  if (
    typeof entry.id !== "string" ||
    (entry.kind !== "transaction" && entry.kind !== "signature") ||
    typeof entry.savedAt !== "string" ||
    !isPresentation(entry.presentation) ||
    typeof entry.requestId !== "string" ||
    typeof entry.summary !== "string" ||
    (entry.workspaceId !== null && typeof entry.workspaceId !== "string") ||
    !Array.isArray(entry.reviewedFindingIds)
  ) {
    return null;
  }

  const envelopeParsed = scanEnvelopeSchema.safeParse(entry.envelope);
  if (!envelopeParsed.success) return null;

  return {
    id: entry.id,
    kind: entry.kind,
    savedAt: entry.savedAt,
    presentation: entry.presentation,
    requestId: entry.requestId,
    summary: entry.summary,
    workspaceId: entry.workspaceId,
    reviewedFindingIds: entry.reviewedFindingIds.filter(
      (id): id is string => typeof id === "string",
    ),
    envelope: envelopeParsed.data as ScanEnvelope,
  };
}

function canUseLocalStorage(): boolean {
  try {
    return typeof localStorage !== "undefined";
  } catch {
    return false;
  }
}

export function persistHistory(entries: HistoryEntry[]): void {
  if (!canUseLocalStorage()) return;
  const records: VersionedHistoryRecord[] = entries.slice(0, MAX_ENTRIES).map((entry) => ({
    ...entry,
    schemaVersion: HISTORY_SCHEMA_VERSION,
  }));
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(records));
}

export function loadHistoryDetailed(): HistoryLoadResult {
  if (!canUseLocalStorage()) return { entries: [], quarantined: 0 };
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return { entries: [], quarantined: 0 };
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { entries: [], quarantined: 0 };

    const entries: HistoryEntry[] = [];
    let quarantined = 0;
    for (const item of parsed) {
      const coerced = coerceEntry(item);
      if (coerced) entries.push(coerced);
      else quarantined += 1;
    }

    if (quarantined > 0 || entries.some((entry, index) => {
      const rawItem = parsed[index] as Record<string, unknown> | undefined;
      return rawItem?.schemaVersion !== HISTORY_SCHEMA_VERSION;
    })) {
      persistHistory(entries);
    }

    return { entries, quarantined };
  } catch {
    return { entries: [], quarantined: 0 };
  }
}

export function loadHistory(): HistoryEntry[] {
  return loadHistoryDetailed().entries;
}

export function addHistoryEntry(
  kind: ScanKind,
  envelope: ScanEnvelope,
  workspaceId: string | null = null,
  existing: HistoryEntry[] = loadHistory(),
): HistoryEntry[] {
  const entry: HistoryEntry = {
    id: `${envelope.result.requestId}:${Date.now()}`,
    kind,
    savedAt: new Date().toISOString(),
    presentation: envelope.presentation,
    requestId: envelope.result.requestId,
    summary: summarizeScan(kind, envelope),
    workspaceId,
    reviewedFindingIds: [],
    envelope,
  };
  const next = [entry, ...existing.filter((item) => item.requestId !== entry.requestId)].slice(
    0,
    MAX_ENTRIES,
  );
  persistHistory(next);
  return next;
}

export function updateHistoryEntry(
  id: string,
  updater: (entry: HistoryEntry) => HistoryEntry,
  existing: HistoryEntry[] = loadHistory(),
): HistoryEntry[] {
  const next = existing.map((entry) => (entry.id === id ? updater(entry) : entry));
  persistHistory(next);
  return next;
}

export function deleteHistoryEntry(
  id: string,
  existing: HistoryEntry[] = loadHistory(),
): HistoryEntry[] {
  const next = existing.filter((entry) => entry.id !== id);
  persistHistory(next);
  return next;
}

export function clearHistory(): HistoryEntry[] {
  persistHistory([]);
  return [];
}

export function getHistoryEntry(
  id: string,
  existing: HistoryEntry[] = loadHistory(),
): HistoryEntry | undefined {
  return existing.find((entry) => entry.id === id);
}

export function exportHistory(entries: HistoryEntry[] = loadHistory()): string {
  return JSON.stringify(
    {
      schemaVersion: HISTORY_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      warning:
        "Contains addresses and analysis findings. Treat as sensitive. Do not share publicly.",
      entries: entries.map((entry) => ({
        ...entry,
        schemaVersion: HISTORY_SCHEMA_VERSION,
      })),
    },
    null,
    2,
  );
}

export function importHistory(raw: string, existing: HistoryEntry[] = loadHistory()): HistoryEntry[] {
  const parsed: unknown = JSON.parse(raw);
  const list = Array.isArray(parsed)
    ? parsed
    : typeof parsed === "object" &&
        parsed !== null &&
        Array.isArray((parsed as { entries?: unknown }).entries)
      ? (parsed as { entries: unknown[] }).entries
      : null;
  if (!list) {
    throw new Error("invalid history export");
  }

  const imported: HistoryEntry[] = [];
  for (const item of list) {
    const coerced = coerceEntry(item);
    if (coerced) imported.push(coerced);
  }

  const byRequest = new Map<string, HistoryEntry>();
  for (const entry of [...imported, ...existing]) {
    if (!byRequest.has(entry.requestId)) byRequest.set(entry.requestId, entry);
  }
  const next = [...byRequest.values()]
    .sort((a, b) => b.savedAt.localeCompare(a.savedAt))
    .slice(0, MAX_ENTRIES);
  persistHistory(next);
  return next;
}
