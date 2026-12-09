"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  FileText,
  FolderKanban,
  History,
  LayoutDashboard,
  Menu,
  ScanSearch,
  Settings,
  X,
} from "lucide-react";
import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/stores/app-store";

const links = [
  { href: "/dashboard", key: "dashboard", icon: LayoutDashboard },
  { href: "/analyze", key: "analyze", icon: ScanSearch },
  { href: "/workspaces", key: "workspaces", icon: FolderKanban },
  { href: "/history", key: "history", icon: History },
  { href: "/reports", key: "reports", icon: FileText },
  { href: "/settings", key: "settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useI18n();
  const hasKey = useAppStore((s) => Boolean(s.settings.apiKey.trim()));
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside
        className={cn(
          "no-print fixed inset-y-0 z-40 flex w-[260px] flex-col border-e border-border/80 bg-card/85 p-4 backdrop-blur-xl transition lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full rtl:translate-x-full lg:translate-x-0",
        )}
      >
        <div className="mb-10 flex items-center justify-between gap-2">
          <Link
            href={hasKey ? "/dashboard" : "/connect"}
            className="group flex min-w-0 items-center gap-3"
          >
            <span className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-ink text-accent-foreground">
              <span className="absolute inset-1 rounded-xl border border-white/10" />
              <span className="font-display text-sm font-bold tracking-tight text-signal">
                R
              </span>
            </span>
            <span className="min-w-0">
              <span className="block font-display text-lg font-bold tracking-tight">
                {t("app.name")}
              </span>
              <span className="block truncate text-[11px] prose-muted">
                {t("app.tagline")}
              </span>
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="space-y-1">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                  active
                    ? "bg-accent-soft text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-y-1 start-1 w-1 rounded-full bg-accent"
                  />
                ) : null}
                <Icon className="h-4 w-4" />
                {t(`nav.${link.key}`)}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3 pt-8">
          <div className="rounded-xl border border-border/70 bg-muted/40 p-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
              {t("shell.engineLabel")}
            </p>
            <p className="mt-1 text-xs leading-relaxed prose-muted">{t("app.disclaimer")}</p>
          </div>
        </div>
      </aside>

      {open ? (
        <button
          type="button"
          className="no-print fixed inset-0 z-30 bg-ink/35 lg:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <div className="flex min-h-screen flex-col">
        <header className="no-print sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border/70 bg-background/75 px-4 py-3 backdrop-blur-xl lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <p className="hidden text-sm prose-muted sm:block">{t("shell.headerNote")}</p>
          {!hasKey ? (
            <Button asChild size="sm">
              <Link href="/connect">{t("nav.connect")}</Link>
            </Button>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/70 px-3 py-1 text-xs">
              <span className="signal-dot" />
              {t("shell.connected")}
            </span>
          )}
        </header>
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
