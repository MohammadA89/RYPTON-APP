import type { Presentation } from "@/lib/types";

export interface VerdictCopy {
  readonly label: string;
  readonly headline: string;
  readonly guidance: string;
  readonly tone: "danger" | "warning" | "clear" | "neutral";
}

export function verdictCopy(presentation: Presentation, language: "en" | "fa"): VerdictCopy {
  if (language === "fa") {
    switch (presentation) {
      case "dangerous":
        return {
          label: "خطر شناسایی شد",
          headline: "این درخواست نیاز به توجه جدی دارد.",
          guidance:
            "قبل از امضا، یافته‌ها و توصیه‌ها را بخوانید. RYPTON تراکنش را اجرا نمی‌کند.",
          tone: "danger",
        };
      case "review":
        return {
          label: "نیاز به بررسی",
          headline: "برخی بررسی‌ها کامل نیست یا نتیجه قطعی نیست.",
          guidance:
            "این به معنای امن بودن نیست. محدودیت‌ها و پوشش تحلیل را مرور کنید.",
          tone: "warning",
        };
      case "no_known_risk_detected":
        return {
          label: "خطر شناخته‌شده‌ای یافت نشد",
          headline: "در بررسی‌های انجام‌شده، خطر شناخته‌شده‌ای گزارش نشد.",
          guidance:
            "این تضمین امنیت نیست. فقط نشان می‌دهد بررسی‌های کامل‌شده موردی پیدا نکردند.",
          tone: "clear",
        };
      case "unknown":
      default:
        return {
          label: "تحلیل در دسترس نیست",
          headline: "نتیجه قابل اتکایی تولید نشد.",
          guidance:
            "اتصال، کلید API یا پوشش موتور را بررسی کنید و دوباره تلاش کنید.",
          tone: "neutral",
        };
    }
  }

  switch (presentation) {
    case "dangerous":
      return {
        label: "Risk detected",
        headline: "This request needs your attention.",
        guidance:
          "Review the findings before you sign. RYPTON never executes the transaction or signature.",
        tone: "danger",
      };
    case "review":
      return {
        label: "Needs review",
        headline: "Some checks are incomplete or the outcome is inconclusive.",
        guidance:
          "This is not a clean bill of health. Read the coverage and limitations carefully.",
        tone: "warning",
      };
    case "no_known_risk_detected":
      return {
        label: "No known risk detected",
        headline: "Completed checks did not report a known risk.",
        guidance:
          "This is not a safety guarantee. It only means finished checks found nothing reportable.",
        tone: "clear",
      };
    case "unknown":
    default:
      return {
        label: "Analysis unavailable",
        headline: "A reliable result could not be produced.",
        guidance: "Check your connection, API key, or engine coverage, then try again.",
        tone: "neutral",
      };
  }
}

export function severityLabel(severity: string | null | undefined, language: "en" | "fa"): string {
  if (!severity) {
    return language === "fa" ? "نامشخص" : "Not specified";
  }
  const mapEn: Record<string, string> = {
    critical: "Critical",
    high: "High",
    medium: "Medium",
    low: "Low",
    info: "Informational",
  };
  const mapFa: Record<string, string> = {
    critical: "بحرانی",
    high: "بالا",
    medium: "متوسط",
    low: "پایین",
    info: "اطلاعاتی",
  };
  return (language === "fa" ? mapFa : mapEn)[severity] ?? severity;
}

export function coverageStatusLabel(status: string, language: "en" | "fa"): string {
  const en: Record<string, string> = {
    completed: "Completed",
    partial: "Partial",
    unavailable: "Unavailable",
    timed_out: "Timed out",
    failed: "Failed",
    not_applicable: "Not applicable",
    not_run: "Not run",
  };
  const fa: Record<string, string> = {
    completed: "انجام شد",
    partial: "ناقص",
    unavailable: "در دسترس نیست",
    timed_out: "اتمام زمان",
    failed: "ناموفق",
    not_applicable: "قابل اعمال نیست",
    not_run: "اجرا نشد",
  };
  return (language === "fa" ? fa : en)[status] ?? status;
}
