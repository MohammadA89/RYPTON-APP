import { describe, expect, it } from "vitest";
import {
  presentationSchema,
  scanEnvelopeSchema,
  signatureScanRequestSchema,
  transactionScanRequestSchema,
} from "@/lib/engine/schemas";
import { humanizeApiError, RyptonApiError } from "@/lib/engine/errors";
import { SECURITY_MODULES } from "@/lib/security-modules";

describe("transactionScanRequestSchema", () => {
  it("accepts a minimal valid transaction request", () => {
    const parsed = transactionScanRequestSchema.safeParse({
      chainId: 1,
      transaction: {
        to: "0x1111111111111111111111111111111111111111",
        value: "0",
        data: "0x",
      },
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects non-string value and extra fields", () => {
    const parsed = transactionScanRequestSchema.safeParse({
      chainId: 1,
      transaction: {
        to: "0x1111111111111111111111111111111111111111",
        value: 0,
        data: "0x",
      },
      unexpected: true,
    });
    expect(parsed.success).toBe(false);
  });
});

describe("signatureScanRequestSchema", () => {
  it("accepts an eip712-shaped payload object", () => {
    const parsed = signatureScanRequestSchema.safeParse({
      chainId: 1,
      payload: {
        kind: "eip712",
        typedData: { primaryType: "Permit", types: {}, domain: {}, message: {} },
      },
    });
    expect(parsed.success).toBe(true);
  });
});

describe("scanEnvelopeSchema", () => {
  it("accepts a documented presentation", () => {
    expect(presentationSchema.parse("review")).toBe("review");
    const parsed = scanEnvelopeSchema.safeParse({
      result: {
        requestId: "req_1",
        analyzedAt: "2026-01-01T00:00:00.000Z",
        assessment: "review",
        findings: [],
        coverage: [],
        limitations: [],
      },
      presentation: "review",
      warnings: [],
    });
    expect(parsed.success).toBe(true);
  });
});

describe("humanizeApiError", () => {
  it("maps INVALID_REQUEST and network codes", () => {
    expect(
      humanizeApiError(
        new RyptonApiError("bad", {
          status: null,
          code: "INVALID_REQUEST",
          requestId: null,
        }),
      ),
    ).toMatch(/invalid/i);

    expect(
      humanizeApiError(
        new RyptonApiError("down", {
          status: null,
          code: "NETWORK_ERROR",
          requestId: null,
        }),
      ),
    ).toMatch(/engine/i);
  });
});

describe("SECURITY_MODULES", () => {
  it("only marks live modules with hrefs as navigable", () => {
    for (const entry of SECURITY_MODULES) {
      if (entry.status === "live") {
        expect(entry.href).toBeTruthy();
      }
      if (entry.status === "planned") {
        expect(entry.href).toBeNull();
      }
    }
  });
});
