"use client";

import { useEffect } from "react";
import { ThemeProvider, useTheme } from "next-themes";
import { Toaster } from "sonner";
import { I18nProvider } from "@/lib/i18n";
import { useAppStore } from "@/stores/app-store";

function ThemeSync() {
  const theme = useAppStore((s) => s.settings.theme);
  const hydrated = useAppStore((s) => s.hydrated);
  const { setTheme } = useTheme();

  useEffect(() => {
    if (!hydrated) return;
    setTheme(theme);
  }, [hydrated, setTheme, theme]);

  return null;
}

function HydrateStore({ children }: { children: React.ReactNode }) {
  const hydrate = useAppStore((s) => s.hydrate);
  const hydrated = useAppStore((s) => s.hydrated);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="skeleton h-10 w-40" aria-hidden />
      </div>
    );
  }

  return (
    <>
      <ThemeSync />
      {children}
    </>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
      <HydrateStore>
        <I18nProvider>
          {children}
          <Toaster richColors position="top-center" closeButton />
        </I18nProvider>
      </HydrateStore>
    </ThemeProvider>
  );
}
