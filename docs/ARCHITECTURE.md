# RYPTON — System & Application Architecture

**Status:** Proposed target + current as-built  
**Date:** 2026-12-10  
**Related:** Engine `docs/05-system-architecture.md`, `docs/11-shared-core-and-product-architecture.md`

## 1. As-built topology

```
┌─────────────────────────────┐     rewrite /v1/*      ┌──────────────────────────┐
│  RYPTON_App (Next.js 16)    │ ─────────────────────► │  RYPTON Engine API       │
│  Consumer UI                │     (dev proxy)        │  node:http :8787         │
│  - typed fetch client       │                        │  /v1/scans/evm/*         │
│  - localStorage history     │ ◄── Bearer API key ─── │  /v1/health, /versions   │
│  - no security core         │                        │  Core packages           │
└─────────────────────────────┘                        └──────────────────────────┘
         │                                                         │
         │ optional direct baseUrl                                 │ optional
         ▼                                                         ▼
   browser CORS + RYPTON_ALLOWED_ORIGINS              Anvil RPC / reputation sources
```

### Engine monorepo (authoritative analysis)

```
products/rypton          → HTTP API, SDK, composition root, policy
products/rypton-web      → Vite reference console (separate from RYPTON_App)
packages/core-domain
packages/api-contracts
packages/transaction-decoder
packages/signature-analyzer
packages/risk-engine
packages/evidence-verdict
packages/simulation
packages/reputation
```

Dependency direction is enforced by `tools/boundaries.test.ts` in the engine repo.

### Application (this repo)

```
src/app/(app)/*          → routes (dashboard, analyze, results, history, …)
src/lib/engine/*         → HTTP client, Zod response schemas, errors
src/lib/storage/*        → settings, history, workspaces (browser-only)
src/lib/presenter/*      → human copy from engine action/signature kinds
src/stores/app-store.ts  → Zustand hydration
src/components/rypton/*  → presentation UI (verdict, findings, coverage)
```

## 2. Target product architecture

### Layers

| Layer | Owns | Must not own |
|---|---|---|
| **Presentation** (App / Extension) | UX, i18n, local retention, export | Verdict invention, decoding, risk rules |
| **Integration** (typed client / BFF) | Auth transport, retries, schema validation, timeouts | Business risk logic |
| **Product API** (`@rypton/product-rypton`) | Envelopes, API keys, quotas, audit metadata, presentation mapping | Chain-specific decoding internals |
| **Core packages** | Canonical result, analyzers, rules, coverage | Product branding, user accounts |

### Capability modules (product map)

| Module | Existing | Planned | Experimental |
|---|---|---|---|
| Transaction Security | Engine tx scan + App wizard | Broader selectors; sim-informed rules | Multi-provider simulation proofs |
| Signature Intelligence | Engine sig scan + App form | More reviewed EIP-712 shapes | Cryptographic verify / recovery |
| Token Intelligence | App wizard → **tx** scan only | Dedicated token API + honest UI | On-chain heuristic catalogs |
| Address Intelligence | Reputation *boundary* only | Address scan endpoint + provenance UI | Bundled threat feeds |
| Wallet Security | Stub/reference ideas in engine web | Allowance / permission workflows | Full portfolio risk scoring |
| Developer API & SDK | HTTP + in-repo SDK | Publish path, schema distribution | Multi-language SDKs |
| Browser Extension | None | Shared contracts + deep links | Full intercept product |

## 3. Application architecture requirements

### Independent frontend / backend integration

- App talks **only** to `/v1` (via Next rewrite or absolute engine URL).
- Engine remains independently runnable (`npm run dev:api`).
- No importing `@rypton/*` Core packages into the Next app.

### Typed API client

- Single factory (`createRyptonClient`) for all engine calls.
- Validate **responses** with Zod (or generated types from committed JSON Schema).
- Prefer validating **requests** before send for UX; engine remains fail-closed.

### Authentication-ready

**Today:** browser-held API key → `Authorization: Bearer`.

**Target seams (do not implement until approved):**

1. Keep a `RyptonSession` / credential provider interface in front of the client.
2. Optional Next.js Route Handler / BFF that holds server-side keys and issues short-lived session cookies.
3. Leave room for future user accounts without rewriting scan pages.

### Error handling & loading

- Map engine `error.code` to user-visible copy (`RptonApiError`).
- Distinguish network / timeout / auth / validation / rate-limit.
- Loading states must not invent partial security results.

### Scan history

**Today:** up to 100 full envelopes in `localStorage`.

**Target:**

- Versioned history record schema (`schemaVersion`, request digest, envelope, presentation, timestamps).
- Re-validate on load; drop or quarantine corrupt entries.
- Export / import; clear privacy path.
- Server-side history only after explicit product decision (engine currently stores **no** scans).

### Extensible security modules

- Module registry: `{ id, title, status: 'live' | 'planned' | 'experimental', route, requires }`.
- Live modules call real engine routes only.
- Planned modules show honest “not available” — never mock findings.

### Responsive design

- Preserve existing App Shell patterns; mobile-first for analyze / results / history.
- Keep brand and presentation components consistent across modules.

## 4. Dual-UI note

| UI | Repo | Purpose |
|---|---|---|
| **RYPTON_App** | `RYPTON-APP` | Premium consumer product |
| **rypton-web** | engine `products/rypton-web` | Engineer / operator reference console |
| **Static demo** | engine `GET /` | Same-origin API smoke UI |

Do not merge these without an explicit ADR. Prefer converging on **shared contracts**, not a single UI codebase, until product ownership is clear.

## 5. Deferred infrastructure (engine docs; not claimed)

- PostgreSQL scan metadata store
- Redis / gateway for distributed rate limits
- OpenTelemetry
- Isolated simulation worker process (deployment responsibility today)
- npm publish pipeline for the SDK (ADR-0011)

## 6. Change rule

Any new security capability requires:

1. Engine contract + fixtures + tests  
2. Documented coverage / limitations  
3. App module marked `live` only after the above  
4. GitHub issue with acceptance criteria
