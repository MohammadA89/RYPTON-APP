"use client";

import Link from "next/link";
import { useState } from "react";
import { FolderPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { EmptyState } from "@/components/rypton/empty-state";
import { PageHeader } from "@/components/rypton/page-header";
import { useI18n } from "@/lib/i18n";
import { formatNumber } from "@/lib/utils";
import { useAppStore } from "@/stores/app-store";

export default function WorkspacesPage() {
  const { t, language } = useI18n();
  const workspaces = useAppStore((s) => s.workspaces);
  const history = useAppStore((s) => s.history);
  const addWorkspace = useAppStore((s) => s.addWorkspace);
  const removeWorkspace = useAppStore((s) => s.removeWorkspace);
  const [name, setName] = useState("");
  const [label, setLabel] = useState("");
  const [creating, setCreating] = useState(false);

  return (
    <div>
      <PageHeader
        title={t("workspaces.title")}
        subtitle={t("workspaces.subtitle")}
        actions={
          <Button onClick={() => setCreating((v) => !v)}>
            <FolderPlus className="h-4 w-4" />
            {t("workspaces.create")}
          </Button>
        }
      />

      {creating ? (
        <div className="surface mb-6 grid gap-3 p-4 md:grid-cols-[1fr_1fr_auto]">
          <div className="space-y-2">
            <Label htmlFor="name">{t("workspaces.name")}</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="label">{t("workspaces.label")}</Label>
            <Input id="label" value={label} onChange={(e) => setLabel(e.target.value)} />
          </div>
          <div className="flex items-end">
            <Button
              className="w-full"
              onClick={() => {
                if (!name.trim()) return;
                addWorkspace(name, label);
                setName("");
                setLabel("");
                setCreating(false);
              }}
            >
              {t("common.save")}
            </Button>
          </div>
        </div>
      ) : null}

      {workspaces.length === 0 ? (
        <EmptyState title={t("workspaces.empty")} description={t("workspaces.emptyHint")} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {workspaces.map((workspace) => {
            const count = history.filter((h) => h.workspaceId === workspace.id).length;
            return (
              <div key={workspace.id} className="surface p-5">
                <Link href={`/workspaces/${workspace.id}`} className="block">
                  <h2 className="text-lg font-semibold tracking-tight">{workspace.name}</h2>
                  {workspace.label ? (
                    <p className="mt-1 text-sm prose-muted">{workspace.label}</p>
                  ) : null}
                  <p className="mt-4 text-sm">
                    {t("workspaces.scans")}: {formatNumber(count, language)}
                  </p>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-3"
                  onClick={() => removeWorkspace(workspace.id)}
                >
                  {t("workspaces.delete")}
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
