import { describe, expect, it } from "vitest";
import {
  BFF_CREDENTIAL_DESIGN,
  createClientFromCredentials,
  normalizeCredentials,
} from "@/lib/engine/credentials";
import { humanizeApiError, RyptonApiError } from "@/lib/engine/errors";

const DEV_KEY = "dev-key-" + "0".repeat(24);

describe("credentials", () => {
  it("normalizes and rejects empty keys", () => {
    expect(normalizeCredentials({ baseUrl: " ", apiKey: "  " })).toBeNull();
    const normalized = normalizeCredentials({
      baseUrl: ` http://127.0.0.1:8787 `,
      apiKey: ` ${DEV_KEY} `,
    });
    expect(normalized).toEqual({
      baseUrl: "http://127.0.0.1:8787",
      apiKey: DEV_KEY,
    });
  });

  it("builds a client from draft credentials", () => {
    const client = createClientFromCredentials({
      baseUrl: "",
      apiKey: DEV_KEY,
    });
    expect(client).not.toBeNull();
    expect(createClientFromCredentials({ baseUrl: "", apiKey: "" })).toBeNull();
  });

  it("documents the BFF design seam", () => {
    expect(BFF_CREDENTIAL_DESIGN.toLowerCase()).toContain("server-held");
  });
});

describe("humanizeApiError retryable codes", () => {
  it("keeps network and rate-limit copy distinct", () => {
    expect(
      humanizeApiError(
        new RyptonApiError("x", { status: null, code: "NETWORK_ERROR", requestId: null }),
      ),
    ).toMatch(/engine/i);
    expect(
      humanizeApiError(
        new RyptonApiError("x", { status: 429, code: "RATE_LIMITED", requestId: "req" }),
      ),
    ).toMatch(/wait|Too many/i);
  });
});
