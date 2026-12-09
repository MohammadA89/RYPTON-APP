"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/stores/app-store";

export default function HomePage() {
  const router = useRouter();
  const hydrated = useAppStore((s) => s.hydrated);
  const apiKey = useAppStore((s) => s.settings.apiKey);

  useEffect(() => {
    if (!hydrated) return;
    router.replace(apiKey.trim() ? "/dashboard" : "/connect");
  }, [hydrated, apiKey, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="skeleton h-10 w-40" />
    </div>
  );
}
