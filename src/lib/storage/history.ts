import type { HistoryEntry, Presentation, ScanEnvelope, ScanKind } from "@/lib/types";
import { PRESENTATIONS } from "@/lib/types";
import { summarizeScan } from "@/lib/presenter/summary";

const STORAGE_KEY = "rypton.app.history";
const MAX_ENTRIES = 100;

function isPresentation(value: unknown): value is Presentation {
  return typeof value === "string" && (PRESENTATIONS as readonly string[]).includes(value);
}

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === "string" &&
    (entry.kind === "transaction" || entry.kind === "signature") &&
    typeof entry.savedAt === "string" &&
    isPresentation(entry.presentation) &&
    typeof entry.requestId === "string" &&
    typeof entry.summary === "string" &&
    typeof entry.envelope === "object" &&
    entry.envelope !== null &&
    (entry.workspaceId === null || typeof entry.workspaceId === "string") &&
    Array.isArray(entry.reviewedFindingIds)
  );
}

export function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isHistoryEntry);
  } catch {
    return [];
  }
}

function persist(entries: HistoryEntry[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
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
  persist(next);
  return next;
}

export function updateHistoryEntry(
  id: string,
  updater: (entry: HistoryEntry) => HistoryEntry,
  existing: HistoryEntry[] = loadHistory(),
): HistoryEntry[] {
  const next = existing.map((entry) => (entry.id === id ? updater(entry) : entry));
  persist(next);
  return next;
}

export function deleteHistoryEntry(
  id: string,
  existing: HistoryEntry[] = loadHistory(),
): HistoryEntry[] {
  const next = existing.filter((entry) => entry.id !== id);
  persist(next);
  return next;
}

export function clearHistory(): HistoryEntry[] {
  persist([]);
  return [];
}

export function getHistoryEntry(
  id: string,
  existing: HistoryEntry[] = loadHistory(),
): HistoryEntry | undefined {
  return existing.find((entry) => entry.id === id);
}
