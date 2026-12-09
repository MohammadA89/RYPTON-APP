import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import {
  addHistoryEntry,
  exportHistory,
  HISTORY_SCHEMA_VERSION,
  importHistory,
  loadHistoryDetailed,
  persistHistory,
} from "@/lib/storage/history";
import type { ScanEnvelope } from "@/lib/types";

class MemoryStorage implements Storage {
  private readonly data = new Map<string, string>();
  get length() {
    return this.data.size;
  }
  clear() {
    this.data.clear();
  }
  getItem(key: string) {
    return this.data.has(key) ? (this.data.get(key) as string) : null;
  }
  key(index: number) {
    return [...this.data.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
  setItem(key: string, value: string) {
    this.data.set(key, String(value));
  }
}

beforeAll(() => {
  Object.defineProperty(globalThis, "localStorage", {
    value: new MemoryStorage(),
    configurable: true,
  });
});

const envelope: ScanEnvelope = {
  result: {
    requestId: "scan_test_1",
    analyzedAt: "2026-01-01T00:00:00.000Z",
    assessment: "review",
    severity: "medium",
    findings: [],
    coverage: [],
    limitations: [],
  },
  presentation: "review",
  warnings: [],
};

describe("versioned history", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("persists schemaVersion and reloads valid envelopes", () => {
    const entries = addHistoryEntry("transaction", envelope, null, []);
    expect(entries).toHaveLength(1);

    const raw = JSON.parse(localStorage.getItem("rypton.app.history") ?? "[]") as unknown[];
    expect((raw[0] as { schemaVersion: number }).schemaVersion).toBe(HISTORY_SCHEMA_VERSION);

    const loaded = loadHistoryDetailed();
    expect(loaded.entries).toHaveLength(1);
    expect(loaded.quarantined).toBe(0);
  });

  it("quarantines corrupt records", () => {
    persistHistory([]);
    localStorage.setItem(
      "rypton.app.history",
      JSON.stringify([
        { id: "bad", kind: "transaction", envelope: { broken: true } },
        {
          id: "scan_test_1:1",
          kind: "transaction",
          savedAt: "2026-01-01T00:00:00.000Z",
          presentation: "review",
          requestId: "scan_test_1",
          summary: "ok",
          workspaceId: null,
          reviewedFindingIds: [],
          envelope,
          schemaVersion: HISTORY_SCHEMA_VERSION,
        },
      ]),
    );

    const loaded = loadHistoryDetailed();
    expect(loaded.entries).toHaveLength(1);
    expect(loaded.quarantined).toBe(1);
  });

  it("round-trips export/import", () => {
    const entries = addHistoryEntry("signature", envelope, null, []);
    const exported = exportHistory(entries);
    localStorage.clear();
    const imported = importHistory(exported, []);
    expect(imported).toHaveLength(1);
    expect(imported[0]?.requestId).toBe("scan_test_1");
  });
});
