import type {
  HealthResponse,
  ScanEnvelope,
  VersionsResponse,
} from "@/lib/types";
import { RyptonApiError } from "@/lib/engine/errors";
import {
  apiErrorSchema,
  healthSchema,
  scanEnvelopeSchema,
  signatureScanRequestSchema,
  transactionScanRequestSchema,
  versionsSchema,
} from "@/lib/engine/schemas";

export interface RyptonClientOptions {
  readonly baseUrl: string;
  readonly apiKey: string;
  readonly timeoutMs?: number;
  readonly fetch?: typeof fetch;
}

export interface RequestOptions {
  readonly signal?: AbortSignal;
}

function normalizeBaseUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    if (typeof window !== "undefined") {
      return window.location.origin;
    }
    return "http://127.0.0.1:8787";
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new TypeError("baseUrl must be an absolute http(s) URL");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new TypeError("baseUrl must use http or https");
  }
  parsed.pathname = parsed.pathname.replace(/\/+$/, "");
  return parsed.toString().replace(/\/$/, "");
}

export function createRyptonClient(options: RyptonClientOptions) {
  const baseUrl = normalizeBaseUrl(options.baseUrl);
  if (!options.apiKey.trim()) {
    throw new TypeError("apiKey must be a non-empty string");
  }
  const fetchImpl = options.fetch ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? 30_000;

  async function request(path: string, init: RequestInit, requestOptions?: RequestOptions) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const external = requestOptions?.signal;
    const onAbort = () => controller.abort();

    if (external) {
      if (external.aborted) controller.abort();
      else external.addEventListener("abort", onAbort, { once: true });
    }

    try {
      const response = await fetchImpl(`${baseUrl}${path}`, {
        ...init,
        signal: controller.signal,
      });
      const requestId = response.headers.get("x-request-id");
      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const parsed = apiErrorSchema.safeParse(payload);
        if (parsed.success) {
          throw new RyptonApiError(parsed.data.error.message, {
            status: response.status,
            code: parsed.data.error.code,
            requestId: parsed.data.error.requestId,
            details: parsed.data.error.details,
          });
        }
        throw new RyptonApiError("response did not match the documented envelope", {
          status: response.status,
          code: "INVALID_RESPONSE",
          requestId,
        });
      }

      return { payload, requestId };
    } catch (error) {
      if (error instanceof RyptonApiError) throw error;
      const abortedByCaller = external?.aborted === true;
      const aborted = controller.signal.aborted;
      throw new RyptonApiError(
        abortedByCaller
          ? "request was aborted by the caller"
          : aborted
            ? "request timed out"
            : "network request failed",
        {
          status: null,
          code: abortedByCaller ? "ABORTED" : aborted ? "TIMEOUT" : "NETWORK_ERROR",
          requestId: null,
        },
      );
    } finally {
      clearTimeout(timer);
      external?.removeEventListener("abort", onAbort);
    }
  }

  const authHeaders = {
    authorization: `Bearer ${options.apiKey}`,
    accept: "application/json",
  };

  return {
    async scanTransaction(
      body: unknown,
      requestOptions?: RequestOptions,
    ): Promise<ScanEnvelope> {
      const requestBody = transactionScanRequestSchema.safeParse(body);
      if (!requestBody.success) {
        throw new RyptonApiError("transaction request failed local validation", {
          status: null,
          code: "INVALID_REQUEST",
          requestId: null,
          details: requestBody.error.issues.slice(0, 8).map((issue) => ({
            path: issue.path.join(".") || "$",
            reason: issue.message,
          })),
        });
      }
      const { payload, requestId } = await request(
        "/v1/scans/evm/transaction",
        {
          method: "POST",
          headers: { ...authHeaders, "content-type": "application/json" },
          body: JSON.stringify(requestBody.data),
        },
        requestOptions,
      );
      const parsed = scanEnvelopeSchema.safeParse(payload);
      if (!parsed.success) {
        throw new RyptonApiError("response did not match the documented envelope", {
          status: 200,
          code: "INVALID_RESPONSE",
          requestId,
        });
      }
      return parsed.data as ScanEnvelope;
    },

    async scanSignature(
      body: unknown,
      requestOptions?: RequestOptions,
    ): Promise<ScanEnvelope> {
      const requestBody = signatureScanRequestSchema.safeParse(body);
      if (!requestBody.success) {
        throw new RyptonApiError("signature request failed local validation", {
          status: null,
          code: "INVALID_REQUEST",
          requestId: null,
          details: requestBody.error.issues.slice(0, 8).map((issue) => ({
            path: issue.path.join(".") || "$",
            reason: issue.message,
          })),
        });
      }
      const { payload, requestId } = await request(
        "/v1/scans/evm/signature",
        {
          method: "POST",
          headers: { ...authHeaders, "content-type": "application/json" },
          body: JSON.stringify(requestBody.data),
        },
        requestOptions,
      );
      const parsed = scanEnvelopeSchema.safeParse(payload);
      if (!parsed.success) {
        throw new RyptonApiError("response did not match the documented envelope", {
          status: 200,
          code: "INVALID_RESPONSE",
          requestId,
        });
      }
      return parsed.data as ScanEnvelope;
    },

    async health(requestOptions?: RequestOptions): Promise<HealthResponse> {
      const { payload, requestId } = await request(
        "/v1/health",
        { method: "GET", headers: authHeaders },
        requestOptions,
      );
      const parsed = healthSchema.safeParse(payload);
      if (!parsed.success) {
        throw new RyptonApiError("response did not match the documented envelope", {
          status: 200,
          code: "INVALID_RESPONSE",
          requestId,
        });
      }
      return parsed.data;
    },

    async versions(requestOptions?: RequestOptions): Promise<VersionsResponse> {
      const { payload, requestId } = await request(
        "/v1/versions",
        { method: "GET", headers: authHeaders },
        requestOptions,
      );
      const parsed = versionsSchema.safeParse(payload);
      if (!parsed.success) {
        throw new RyptonApiError("response did not match the documented envelope", {
          status: 200,
          code: "INVALID_RESPONSE",
          requestId,
        });
      }
      return parsed.data;
    },
  };
}

export type RyptonClient = ReturnType<typeof createRyptonClient>;
