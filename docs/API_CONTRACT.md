# RYPTON — API Contract (Application View)

**Status:** Mirrors engine product API contract **1.0.0** / route namespace **v1**  
**Date:** 2026-12-10  
**Authoritative sources (engine repo):**

- `products/rypton/src/api/server.ts`
- `products/rypton/src/api/schemas.ts` / `products/rypton/schema/*.schema.json`
- `packages/api-contracts/schema/*.schema.json`
- `docs/07-api-and-verdict-contract.md`, `docs/15-api-and-sdk.md`

This document is the **application-facing** contract summary. When it disagrees with engine committed schemas, **engine schemas win**.

## 1. Base URL & transport

| Environment | Typical base | Notes |
|---|---|---|
| Local app (default) | `http://localhost:3000` | Next rewrite `/v1/:path*` → `RYPTON_ENGINE_ORIGIN` (default `http://127.0.0.1:8787`) |
| Direct engine | `http://127.0.0.1:8787` | Requires CORS (`RYPTON_ALLOWED_ORIGINS`) |

- JSON only (`Content-Type: application/json`)
- Max body (engine): **262,144** bytes
- Analysis timeout (engine default): **15,000** ms
- Response headers of note: `x-request-id`, `x-api-version: v1`, `x-api-contract: 1.0.0`

## 2. Routes

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `GET` | `/v1/health` | No | Liveness + contract versions |
| `GET` | `/v1/versions` | No | Component version matrix |
| `POST` | `/v1/scans/evm/transaction` | **Yes** | Unsigned transaction analysis |
| `POST` | `/v1/scans/evm/signature` | **Yes** | EIP-712 / EIP-7702 payload analysis |

**Not available today (do not call or claim):** token-only, address-only, wallet-only, approval-inventory, or extension-specific routes.

## 3. Authentication

Either header:

```http
Authorization: Bearer <secret>
```

```http
X-API-Key: <secret>
```

| Failure | HTTP | Code |
|---|---|---|
| Missing key | 401 | `MISSING_API_KEY` |
| Invalid key | 401 | `INVALID_API_KEY` |
| Rate exceeded | 429 | `RATE_LIMITED` |
| Quota exceeded | 429 | `QUOTA_EXCEEDED` |

Default windows (per key, **in-process memory**): 30/min, 1000/day.

## 4. Transaction scan request

`POST /v1/scans/evm/transaction`

```json
{
  "chainId": 1,
  "transaction": {
    "from": "0x…",
    "to": "0x…",
    "value": "0",
    "data": "0x…"
  },
  "context": { "origin": "https://example.invalid" },
  "options": { "simulate": true }
}
```

| Field | Required | Rules |
|---|---|---|
| `chainId` | Yes | Integer ≥ 1; product policy allow-list today: **1**, **11155111** |
| `transaction.to` | Yes | Address or `null` (creation) |
| `transaction.value` | Yes | Decimal uint256 **string** |
| `transaction.data` | Yes | Even-length `0x` hex |
| `transaction.from` | No | Address |
| `context.origin` | No | Self-declared; not authenticated |
| `options.simulate` | No | Needs `RYPTON_SIMULATION_RPC_URL` or coverage `not_run` |

`additionalProperties: false` — unknown fields are rejected.

## 5. Signature scan request

`POST /v1/scans/evm/signature`

EIP-712 example:

```json
{
  "chainId": 1,
  "signer": "0x…",
  "payload": {
    "kind": "eip712",
    "typedData": {
      "domain": { "name": "…", "version": "1", "chainId": 1, "verifyingContract": "0x…" },
      "types": { "Permit": [{ "name": "owner", "type": "address" }] },
      "primaryType": "Permit",
      "message": { }
    }
  },
  "context": { "origin": "https://example.invalid" }
}
```

Also supported payload kind: `eip7702_authorization` (see engine schema).

**Not performed:** cryptographic signature verification, signer recovery, bytecode inspection.

## 6. Success envelope

Both scan routes:

```json
{
  "result": { },
  "presentation": "dangerous | review | no_known_risk_detected | unknown",
  "warnings": [{ "code": "ADDRESS_CASE_NORMALIZED", "message": "…" }]
}
```

- `result` is the **Core** analysis object (schema **0.6.0**): assessment, findings, coverage, evidence, digests, etc.
- `presentation` is **product policy** wording derived from assessment — the app must display these four values only; never invent scores.
- `warnings` document normalisations (e.g. address case), never silent “fixes.”

## 7. Error envelope

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "…",
    "details": [{ "path": "transaction.data", "reason": "…" }],
    "requestId": "req_…"
  }
}
```

Transport codes include: `MISSING_API_KEY`, `INVALID_API_KEY`, `RATE_LIMITED`, `QUOTA_EXCEEDED`, `INVALID_JSON`, `UNSUPPORTED_MEDIA_TYPE`, `NOT_FOUND`, `METHOD_NOT_ALLOWED`, `ANALYSIS_TIMEOUT`, `ORIGIN_NOT_ALLOWED`, plus Core validation codes.

## 8. Health & versions

**Health**

```json
{
  "status": "ok",
  "apiVersion": "v1",
  "contractVersion": "1.0.0",
  "uptimeSeconds": 12
}
```

**Versions** (illustrative field set)

```json
{
  "apiVersion": "v1",
  "contractVersion": "1.0.0",
  "core": "0.6.0",
  "schema": "0.6.0",
  "ruleset": "0.3.0",
  "decoder": "0.2.0",
  "signature": "0.1.0",
  "productVersion": "0.1.0"
}
```

Store version fields with any persisted scan for auditability.

## 9. App client expectations

| Requirement | Current (`src/lib/engine`) | Target |
|---|---|---|
| Methods | `scanTransaction`, `scanSignature`, `health`, `versions` | Same until new routes ship |
| Response validation | Zod envelopes | Prefer schema artefacts synced from engine |
| Request validation | Mostly UI-side | Shared Zod/TypeBox mirrors of request schemas |
| Fake results | Forbidden | Forbidden |

## 10. Capability honesty

The app’s **Token Check** builds ERC-20 `approve` / `transfer` calldata and calls **transaction** scan. That is **not** a Token Intelligence API. Document and UI copy must stay explicit until a dedicated engine route exists.
