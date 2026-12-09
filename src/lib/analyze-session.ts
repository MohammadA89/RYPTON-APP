import type { ScanKind } from "@/lib/types";

const KEY = "rypton.app.pending-scan";

export interface PendingScan {
  kind: ScanKind;
  body: unknown;
}

export function savePendingScan(scan: PendingScan): void {
  sessionStorage.setItem(KEY, JSON.stringify(scan));
}

export function loadPendingScan(): PendingScan | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingScan;
    if (parsed.kind !== "transaction" && parsed.kind !== "signature") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearPendingScan(): void {
  sessionStorage.removeItem(KEY);
}
