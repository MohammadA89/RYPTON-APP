import type { Workspace } from "@/lib/types";

const STORAGE_KEY = "rypton.app.workspaces";

function isWorkspace(value: unknown): value is Workspace {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    typeof record.name === "string" &&
    typeof record.label === "string" &&
    typeof record.createdAt === "string" &&
    typeof record.updatedAt === "string"
  );
}

export function loadWorkspaces(): Workspace[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isWorkspace);
  } catch {
    return [];
  }
}

function persist(workspaces: Workspace[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workspaces));
}

export function createWorkspace(
  name: string,
  label = "",
  existing: Workspace[] = loadWorkspaces(),
): Workspace[] {
  const now = new Date().toISOString();
  const workspace: Workspace = {
    id: `ws_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: name.trim() || "Untitled",
    label: label.trim(),
    createdAt: now,
    updatedAt: now,
  };
  const next = [workspace, ...existing];
  persist(next);
  return next;
}

export function updateWorkspace(
  id: string,
  patch: Partial<Pick<Workspace, "name" | "label">>,
  existing: Workspace[] = loadWorkspaces(),
): Workspace[] {
  const next = existing.map((workspace) =>
    workspace.id === id
      ? {
          ...workspace,
          ...patch,
          updatedAt: new Date().toISOString(),
        }
      : workspace,
  );
  persist(next);
  return next;
}

export function deleteWorkspace(
  id: string,
  existing: Workspace[] = loadWorkspaces(),
): Workspace[] {
  const next = existing.filter((workspace) => workspace.id !== id);
  persist(next);
  return next;
}

export function clearWorkspaces(): Workspace[] {
  persist([]);
  return [];
}
