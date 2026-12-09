# RYPTON — Security Model

**Status:** Application + platform trust model  
**Date:** 2026-12-10  
**Related:** Engine `docs/06-security-and-trust-model.md`, ADR set in `docs/DECISIONS.md`

## 1. Threat framing

RYPTON helps users evaluate **unsigned** EVM transactions and signature payloads. Adversaries include malicious dApps, phishing sites, hostile RPC providers, compromised API keys, and UI spoofing that overstates analysis coverage.

RYPTON is **not** a wallet, custodian, or chain of custody for keys.

## 2. Non-negotiable guarantees

| Guarantee | Implication |
|---|---|
| Non-custodial | Never collect seed phrases, private keys, or signing material |
| Analyze-only | Never sign or broadcast transactions |
| Fail visible | Missing analyzers / timeouts / unknown selectors remain in coverage |
| No fake safety | UI must not invent scores, “safe” badges, or synthetic findings |
| Evidence-backed findings | Material risk claims need reason + provenance in the Core result |

## 3. Trust boundaries

```
User browser / extension
        │  user-supplied tx/sig JSON, API key (today)
        ▼
RYPTON_App (presentation + local storage)
        │  HTTPS / local rewrite; Bearer token
        ▼
Product API (auth, quotas, envelopes, audit metadata)
        │  validated Core request
        ▼
Core analyzers (decoder, rules, signature, optional sim/reputation)
        │  optional
        ▼
Operator RPC / admitted reputation sources
```

| Boundary | Trust assumption | Residual risk |
|---|---|---|
| User ↔ App | User controls device | XSS / malware can read localStorage keys & history |
| App ↔ API | TLS + API key | Browser-held keys are bearer secrets |
| API ↔ Core | In-process composition | Misconfiguration (no sim / no reputation) must surface as coverage |
| Core ↔ RPC | Operator-chosen node | Provider can lie; simulation is not a state-diff proof |
| Core ↔ Reputation | Operator-admitted sources only | Spoofable `context.origin`; stale/conflict must be explicit |
| Demo / reference UIs | Dev aids | Not hardened production consoles |

## 4. Data handling

### Engine API

- Stores **no** scan bodies or results
- Audit log: request metadata and sizes only — no calldata, typed data, findings, or secrets
- API key secrets hashed at startup (SHA-256); compared with timing-safe equality

### Application (today)

| Data | Storage | Risk |
|---|---|---|
| API key | `localStorage` (`rypton.app.settings`) | Plaintext at rest on device |
| Scan history (full envelopes) | `localStorage` (cap 100) | Sensitive addresses/findings on device |
| Workspaces | `localStorage` | Labels + scan ids |
| Pending scan | `sessionStorage` | Cleared with tab session |

**Privacy controls:** Settings → clear local history/workspaces. Clearing must remain easy. Long-term: encrypted-at-rest options or BFF session keys.

### What we never log in product UI paths

- Private keys / seed phrases (must not exist in the product)
- Raw API secrets in analytics
- Invented “risk scores”

## 5. Authentication & authorization

**Current model:** shared API keys with per-key rate and daily quota (in-memory, single process).

**Limitations (documented):**

- Quotas reset on process restart
- No distributed coordination across instances without a gateway/shared store
- No key scopes, rotation API, or user accounts in contract `1.0.0`

**Auth-ready direction:**

1. Abstract credentials behind a provider interface in the app (`src/lib/engine/credentials.ts`)
2. Prefer server-held keys + short-lived session (BFF) for production consumer deployments — do not move secrets server-side without HTTPS and an updated threat model
3. Settings **Verify** must use draft form credentials, not only the last saved client
4. Keep engine auth fail-closed (`RYPTON_API_KEYS` required)

## 6. Analysis integrity rules

1. **Presentation** is derived from Core assessment by product policy — the app displays; it does not recompute risk.
2. **Coverage** is first-class: `not_run`, partial, and unknown outcomes must be visible.
3. **Simulation** (when enabled) reports pinned block metadata and heuristic effects; it is not a safety proof.
4. **Reputation** (when configured) carries source id, freshness, and conflicts; default API server may leave it `not_run`.
5. **Shared selectors** (e.g. ERC-20/721 overlap) must not silently assert a token standard.
6. **EIP-55** is not verified; addresses are format-checked and lowercased with warnings.

## 7. Application security checklist

- [x] Do not embed or reimplement Core risk rules
- [x] Do not show mock findings in planned modules
- [x] Validate / humanize engine errors without leaking secrets
- [x] Treat API keys as secrets (warn on shared machines; plan BFF)
- [ ] Keep CORS intentional when using direct engine URLs
- [ ] Avoid shipping `.env` secrets; use `.env.example` only
- [x] Add automated tests for client error mapping and schema validation
- [ ] Review PDF/export paths so they do not claim unsupported guarantees
- [x] Version and re-validate local scan history on load; warn on export

## 8. Incident & abuse notes

| Scenario | Expected behaviour |
|---|---|
| Invalid / missing API key | 401; connect UX prompts re-entry |
| Rate / quota exceeded | 429 + Retry-After; user-visible backoff |
| Analysis timeout | 504 `ANALYSIS_TIMEOUT`; coverage-safe failure UX |
| Engine down | Network error; no fabricated result |
| Malicious oversized body | Engine rejects (size / validation) |

## 9. License & disclosure

Engine license is **not selected** (all rights reserved by default per ADR-0005). Security disclosures should follow engine `SECURITY.md` when contacting maintainers. Do not assume open-source redistribution rights.
