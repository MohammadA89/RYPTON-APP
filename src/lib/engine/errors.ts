export interface ApiErrorDetail {
  readonly path: string;
  readonly reason: string;
}

export class RyptonApiError extends Error {
  readonly status: number | null;
  readonly code: string;
  readonly requestId: string | null;
  readonly details: ApiErrorDetail[];

  constructor(
    message: string,
    options: {
      status: number | null;
      code: string;
      requestId: string | null;
      details?: ApiErrorDetail[];
    },
  ) {
    super(message);
    this.name = "RyptonApiError";
    this.status = options.status;
    this.code = options.code;
    this.requestId = options.requestId;
    this.details = options.details ?? [];
  }
}

export function humanizeApiError(error: unknown, language: "en" | "fa" = "en"): string {
  const isFa = language === "fa";
  if (!(error instanceof RyptonApiError)) {
    return isFa
      ? "اتصال برقرار نشد. لطفاً دوباره تلاش کنید."
      : "Something went wrong. Please try again.";
  }

  switch (error.code) {
    case "INVALID_REQUEST":
      return isFa
        ? "درخواست نامعتبر است. فیلدها را بررسی کنید."
        : "The request is invalid. Check the fields and try again.";
    case "MISSING_API_KEY":
    case "INVALID_API_KEY":
      return isFa
        ? "کلید API معتبر نیست. آن را در تنظیمات بررسی کنید."
        : "Your API key is invalid. Check it in Settings.";
    case "RATE_LIMITED":
      return isFa
        ? "تعداد درخواست‌ها بیش از حد مجاز است. کمی صبر کنید."
        : "Too many requests. Please wait a moment.";
    case "QUOTA_EXCEEDED":
      return isFa
        ? "سهمیه روزانه این کلید به پایان رسیده است."
        : "This API key has reached its daily quota.";
    case "TIMEOUT":
      return isFa
        ? "زمان پاسخ‌گویی موتور به پایان رسید."
        : "The analysis timed out.";
    case "NETWORK_ERROR":
      return isFa
        ? "موتور RYPTON در دسترس نیست. آدرس و اتصال را بررسی کنید."
        : "Cannot reach the RYPTON engine. Check the URL and connection.";
    case "ANALYSIS_TIMEOUT":
      return isFa
        ? "تحلیل بیش از حد طول کشید و متوقف شد."
        : "Analysis took too long and was stopped.";
    case "ORIGIN_NOT_ALLOWED":
      return isFa
        ? "این مبدأ برای API مجاز نیست."
        : "This origin is not allowed by the API.";
    default:
      return error.message || (isFa ? "خطای ناشناخته از موتور." : "Unexpected engine error.");
  }
}
