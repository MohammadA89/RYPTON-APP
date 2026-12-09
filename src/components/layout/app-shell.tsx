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
  Shield,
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
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside
        className={cn(
          "no-print fixed inset-y-0 z-40 w-[240px] border-e border-border bg-card/90 p-4 backdrop-blur-xl transition lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full rtl:translate-x-full lg:translate-x-0",
        )}
      >
        <div className="mb-8 flex items-center justify-between gap-2">
          <Link href={hasKey ? "/dashboard" : "/connect"} className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Shield className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">{t("app.name")}</span>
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
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                  active
                    ? "bg-accent-soft text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {t(`nav.${link.key}`)}
              </Link>
            );
          })}
        </nav>
        <p className="mt-8 text-xs leading-relaxed prose-muted">{t("app.disclaimer")}</p>
      </aside>

      {open ? (
        <button
          type="button"
          className="no-print fixed inset-0 z-30 bg-black/30 lg:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}

      <div className="flex min-h-screen flex-col">
        <header className="no-print sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-border bg-background/80 px-4 py-3 backdrop-blur-xl lg:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Menu"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <p className="text-sm prose-muted">{t("app.tagline")}</p>
          {!hasKey ? (
            <Button asChild size="sm" variant="secondary">
              <Link href="/connect">{t("nav.connect")}</Link>
            </Button>
          ) : (
            <span className="h-9 w-9" />
          )}
        </header>
        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="flex-1 px-4 py-6 sm:px-6 lg:px-8"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
