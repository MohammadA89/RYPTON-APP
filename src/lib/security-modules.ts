export type ModuleStatus = "live" | "planned" | "experimental";

export interface SecurityModule {
  readonly id: string;
  readonly href: string | null;
  readonly status: ModuleStatus;
  readonly icon: "transaction" | "signature" | "token" | "address" | "wallet";
  readonly titleKey: string;
  readonly bodyKey: string;
  readonly noteKey?: string;
}

/**
 * Product module registry. Only `live` modules may navigate to real engine-backed flows.
 * Planned modules must never invent findings.
 */
export const SECURITY_MODULES: readonly SecurityModule[] = [
  {
    id: "transaction",
    href: "/analyze/transaction",
    status: "live",
    icon: "transaction",
    titleKey: "analyze.txTitle",
    bodyKey: "analyze.txBody",
  },
  {
    id: "signature",
    href: "/analyze/signature",
    status: "live",
    icon: "signature",
    titleKey: "analyze.sigTitle",
    bodyKey: "analyze.sigBody",
  },
  {
    id: "token",
    href: "/analyze/token",
    status: "live",
    icon: "token",
    titleKey: "analyze.tokenTitle",
    bodyKey: "analyze.tokenBody",
    noteKey: "modules.tokenNote",
  },
  {
    id: "address",
    href: null,
    status: "planned",
    icon: "address",
    titleKey: "modules.addressTitle",
    bodyKey: "modules.addressBody",
    noteKey: "modules.plannedNote",
  },
  {
    id: "wallet",
    href: null,
    status: "planned",
    icon: "wallet",
    titleKey: "modules.walletTitle",
    bodyKey: "modules.walletBody",
    noteKey: "modules.plannedNote",
  },
] as const;

export function liveModules(): SecurityModule[] {
  return SECURITY_MODULES.filter((module) => module.status === "live" && module.href);
}
