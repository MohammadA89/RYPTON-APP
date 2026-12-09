import type { ScanEnvelope, ScanKind } from "@/lib/types";

const ACTION_LABELS: Record<string, string> = {
  native_transfer: "Native transfer",
  token_transfer: "Token transfer",
  token_approve: "Token approval",
  token_transfer_from: "Token transfer from",
  nft_safe_transfer: "NFT transfer",
  multi_token_transfer: "Multi-token transfer",
  operator_approval: "Operator approval",
  unknown_call: "Unrecognized call",
};

const SIGNATURE_LABELS: Record<string, string> = {
  eip2612_permit: "Token permit",
  permit2_single: "Permit2 approval",
  permit2_batch: "Permit2 batch approval",
  eip7702_authorization: "Account delegation",
  eip712_typed_data: "Typed data signature",
  unknown_signature: "Unrecognized signature",
};

export function summarizeScan(kind: ScanKind, envelope: ScanEnvelope): string {
  if (kind === "transaction") {
    const action = envelope.result.action;
    if (action && typeof action.kind === "string") {
      return ACTION_LABELS[action.kind] ?? action.kind;
    }
    return "Transaction";
  }
  const signature = envelope.result.signature;
  if (signature && typeof signature.kind === "string") {
    return SIGNATURE_LABELS[signature.kind] ?? signature.kind;
  }
  return "Signature";
}

export function actionTitle(kind: string | undefined, language: "en" | "fa"): string {
  if (!kind) {
    return language === "fa" ? "اقدام نامشخص" : "Unknown action";
  }
  if (language === "fa") {
    const fa: Record<string, string> = {
      native_transfer: "انتقال ارز پایه",
      token_transfer: "انتقال توکن",
      token_approve: "مجوز خرج کردن توکن",
      token_transfer_from: "انتقال توکن از طرف شما",
      nft_safe_transfer: "انتقال NFT",
      multi_token_transfer: "انتقال چندتوکنی",
      operator_approval: "مجوز اپراتور NFT",
      unknown_call: "فراخوانی ناشناخته",
      eip2612_permit: "مجوز Permit",
      permit2_single: "مجوز Permit2",
      permit2_batch: "مجوز گروهی Permit2",
      eip7702_authorization: "تفویض حساب",
      eip712_typed_data: "امضای داده ساخت‌یافته",
      unknown_signature: "امضای ناشناخته",
    };
    return fa[kind] ?? kind;
  }
  return (
    ACTION_LABELS[kind] ??
    SIGNATURE_LABELS[kind] ??
    kind.replaceAll("_", " ")
  );
}

export function actionConsequence(kind: string | undefined, language: "en" | "fa"): string {
  const en: Record<string, string> = {
    native_transfer: "This may move native currency from your wallet to another address.",
    token_transfer: "This may send tokens from your wallet to another address.",
    token_approve:
      "This may let another contract spend your tokens later, until you revoke the approval.",
    token_transfer_from: "This may move tokens using an existing allowance.",
    nft_safe_transfer: "This may transfer an NFT you own.",
    multi_token_transfer: "This may transfer one or more token balances.",
    operator_approval:
      "This may let an operator manage all NFTs in a collection for your account.",
    unknown_call:
      "RYPTON could not fully decode this call. Treat unknown requests with extra caution.",
    eip2612_permit: "Signing may grant a spender permission to use your tokens without a separate approval transaction.",
    permit2_single: "Signing may grant a scoped Permit2 allowance to a spender.",
    permit2_batch: "Signing may grant multiple Permit2 allowances at once.",
    eip7702_authorization: "Signing may temporarily delegate control of your account to another contract.",
    eip712_typed_data:
      "This typed-data request was validated but not fully interpreted as a known permission pattern.",
    unknown_signature: "This signature payload could not be interpreted safely.",
  };
  const fa: Record<string, string> = {
    native_transfer: "ممکن است ارز پایه از کیف پول شما به آدرس دیگری منتقل شود.",
    token_transfer: "ممکن است توکن‌های شما به آدرس دیگری ارسال شوند.",
    token_approve:
      "ممکن است به قرارداد دیگری اجازه دهد بعداً توکن‌های شما را خرج کند تا زمانی که مجوز را لغو کنید.",
    token_transfer_from: "ممکن است با استفاده از مجوز موجود، توکن‌ها جابه‌جا شوند.",
    nft_safe_transfer: "ممکن است یک NFT متعلق به شما منتقل شود.",
    multi_token_transfer: "ممکن است یک یا چند موجودی توکن منتقل شود.",
    operator_approval:
      "ممکن است به یک اپراتور اجازه دهد همه NFTهای یک مجموعه را برای حساب شما مدیریت کند.",
    unknown_call:
      "RYPTON نتوانست این فراخوانی را کامل رمزگشایی کند. با درخواست‌های ناشناخته محتاط باشید.",
    eip2612_permit:
      "امضا ممکن است بدون تراکنش approve جداگانه، به spender اجازه استفاده از توکن‌ها را بدهد.",
    permit2_single: "امضا ممکن است یک مجوز محدود Permit2 به spender بدهد.",
    permit2_batch: "امضا ممکن است چند مجوز Permit2 را هم‌زمان بدهد.",
    eip7702_authorization:
      "امضا ممکن است کنترل حساب شما را موقتاً به قرارداد دیگری تفویض کند.",
    eip712_typed_data:
      "این داده ساخت‌یافته اعتبارسنجی شد اما به‌عنوان یک الگوی مجوز شناخته‌شده تفسیر کامل نشد.",
    unknown_signature: "این امضا به‌صورت ایمن قابل تفسیر نبود.",
  };
  if (!kind) {
    return language === "fa"
      ? "جزئیات کافی برای توضیح پیامد در دسترس نیست."
      : "Not enough detail is available to explain the consequence.";
  }
  return (language === "fa" ? fa : en)[kind] ?? (language === "fa" ? fa.unknown_call : en.unknown_call);
}
