"use client";

import { create } from "zustand";
import type { RyptonClient } from "@/lib/engine/client";
import {
  browserSettingsCredentialProvider,
  createClientFromCredentials,
  type CredentialProvider,
} from "@/lib/engine/credentials";
import {
  addHistoryEntry,
  clearHistory,
  deleteHistoryEntry,
  exportHistory,
  importHistory,
  loadHistoryDetailed,
  persistHistory,
  updateHistoryEntry,
} from "@/lib/storage/history";
import { loadSettings, saveSettings } from "@/lib/storage/settings";
import {
  clearWorkspaces,
  createWorkspace,
  deleteWorkspace,
  loadWorkspaces,
  updateWorkspace,
} from "@/lib/storage/workspaces";
import type {
  AppSettings,
  HistoryEntry,
  ScanEnvelope,
  ScanKind,
  Workspace,
} from "@/lib/types";
import { DEFAULT_SETTINGS } from "@/lib/types";

interface AppState {
  hydrated: boolean;
  settings: AppSettings;
  history: HistoryEntry[];
  workspaces: Workspace[];
  client: RyptonClient | null;
  credentials: CredentialProvider;
  hydrate: () => void;
  setSettings: (patch: Partial<AppSettings>) => void;
  clearApiKey: () => void;
  getClient: () => RyptonClient | null;
  createDraftClient: (draft: {
    apiBaseUrl: string;
    apiKey: string;
  }) => RyptonClient | null;
  addScan: (
    kind: ScanKind,
    envelope: ScanEnvelope,
    workspaceId?: string | null,
  ) => HistoryEntry;
  removeScan: (id: string) => void;
  clearAllHistory: () => void;
  exportLocalHistory: () => string;
  importLocalHistory: (raw: string) => void;
  markFindingReviewed: (entryId: string, findingId: string, reviewed: boolean) => void;
  assignWorkspace: (entryId: string, workspaceId: string | null) => void;
  addWorkspace: (name: string, label?: string) => Workspace;
  renameWorkspace: (id: string, name: string, label?: string) => void;
  removeWorkspace: (id: string) => void;
  clearAllLocalData: () => void;
}

function buildClient(settings: AppSettings): RyptonClient | null {
  return createClientFromCredentials({
    baseUrl: settings.apiBaseUrl,
    apiKey: settings.apiKey,
  });
}

export const useAppStore = create<AppState>((set, get) => ({
  hydrated: false,
  settings: DEFAULT_SETTINGS,
  history: [],
  workspaces: [],
  client: null,
  credentials: browserSettingsCredentialProvider(() => get().settings),

  hydrate: () => {
    const settings = loadSettings();
    const { entries } = loadHistoryDetailed();
    set({
      hydrated: true,
      settings,
      history: entries,
      workspaces: loadWorkspaces(),
      client: buildClient(settings),
    });
  },

  setSettings: (patch) => {
    const settings = { ...get().settings, ...patch };
    saveSettings(settings);
    set({ settings, client: buildClient(settings) });
  },

  clearApiKey: () => {
    const settings = { ...get().settings, apiKey: "" };
    saveSettings(settings);
    set({ settings, client: null });
  },

  getClient: () => {
    const fromProvider = createClientFromCredentials(
      get().credentials.getCredentials(),
    );
    return fromProvider ?? get().client;
  },

  createDraftClient: (draft) =>
    createClientFromCredentials({
      baseUrl: draft.apiBaseUrl,
      apiKey: draft.apiKey.trim() ? draft.apiKey : get().settings.apiKey,
    }),

  addScan: (kind, envelope, workspaceId = null) => {
    const history = addHistoryEntry(kind, envelope, workspaceId, get().history);
    set({ history });
    return history[0];
  },

  removeScan: (id) => {
    set({ history: deleteHistoryEntry(id, get().history) });
  },

  clearAllHistory: () => {
    set({ history: clearHistory() });
  },

  exportLocalHistory: () => exportHistory(get().history),

  importLocalHistory: (raw) => {
    const history = importHistory(raw, get().history);
    set({ history });
  },

  markFindingReviewed: (entryId, findingId, reviewed) => {
    const history = updateHistoryEntry(
      entryId,
      (entry) => {
        const setIds = new Set(entry.reviewedFindingIds);
        if (reviewed) setIds.add(findingId);
        else setIds.delete(findingId);
        return { ...entry, reviewedFindingIds: [...setIds] };
      },
      get().history,
    );
    set({ history });
  },

  assignWorkspace: (entryId, workspaceId) => {
    const history = updateHistoryEntry(
      entryId,
      (entry) => ({ ...entry, workspaceId }),
      get().history,
    );
    set({ history });
  },

  addWorkspace: (name, label = "") => {
    const workspaces = createWorkspace(name, label, get().workspaces);
    set({ workspaces });
    return workspaces[0];
  },

  renameWorkspace: (id, name, label) => {
    set({
      workspaces: updateWorkspace(
        id,
        { name, ...(label !== undefined ? { label } : {}) },
        get().workspaces,
      ),
    });
  },

  removeWorkspace: (id) => {
    const history = get().history.map((entry) =>
      entry.workspaceId === id ? { ...entry, workspaceId: null } : entry,
    );
    persistHistory(history);
    set({
      workspaces: deleteWorkspace(id, get().workspaces),
      history,
    });
  },

  clearAllLocalData: () => {
    clearHistory();
    clearWorkspaces();
    set({ history: [], workspaces: [] });
  },
}));
