# RYPTON — Product Vision

**Status:** Foundation document (consumer product + platform)  
**Date:** 2026-12-10  
**Repos:** [MohammadA89/RYPTON](https://github.com/MohammadA89/RYPTON) (security engine), [MohammadA89/RYPTON-APP](https://github.com/MohammadA89/RYPTON-APP) (this application)

## 1. Vision

RYPTON is an independent **Web3 Security Intelligence Platform** focused on **pre-signing** analysis: help users and developers understand what an EVM transaction or wallet signature will do **before** anyone signs it.

Quality bar (aspirational peer): the product ecosystem discipline of GoPlus Labs — clear APIs, evidence-oriented results, and honest coverage — without copying proprietary methods or claiming feature parity.

## 2. Product principles

1. **Evidence before verdict** — every material finding needs a reason and provenance.
2. **Unknown is valid** — incomplete analysis must remain visible; it must never look “clean.”
3. **No custody** — never request, store, or handle seed phrases or private keys; never sign or broadcast.
4. **Engine owns security logic** — the application presents results; it does not reimplement analyzers or invent scores.
5. **Version everything** — API contract, Core schema, ruleset, decoder, and signature analyzer versions travel with results.
6. **Do not advertise unsupported capabilities** — UI and marketing must match acceptance-tested behaviour.

## 3. Product surfaces (target)

| Surface | Role |
|---|---|
| **Security Engine API** | Versioned HTTP (`/v1`) + TypeScript SDK — source of truth for analysis |
| **Consumer Web App** (this repo) | Human workflows: connect, analyze, results, history, workspaces, reports |
| **Developer API & SDK** | Embeddable client for wallets, dApps, and partners |
| **Browser Extension** (future) | Pre-sign intercept UX; same contracts as the app — no duplicated rules |

## 4. Capability taxonomy

### Existing (shipped in engine today)

- EVM **transaction** scan (`POST /v1/scans/evm/transaction`)
- EVM **signature** scan (`POST /v1/scans/evm/signature`) — reviewed EIP-2612 / Permit2 / EIP-7702 shapes; other EIP-712 stays partial / unknown
- **Health** and **versions** endpoints
- Optional **simulation** (operator-supplied Anvil-compatible RPC; not a state-diff proof)
- Optional **reputation** boundary (operator-admitted sources; not bundled in default API server)
- Narrow deterministic decoder + approval / operator / SIG risk rules
- Engine reference UI (`products/rypton-web`) and static demo — not the consumer product

### Planned (require new engine contracts + tests before product claims)

- **Token Intelligence** as a first-class API (metadata, risk signals, coverage) — distinct from the app’s current “build approve/transfer calldata” wizard
- **Address Intelligence** (subject risk / reputation presentation with provenance)
- **Wallet Security** workflows (allowance review, pending permission inventory) backed by engine endpoints
- Distributed quotas, key lifecycle, and production embedding docs
- Browser extension using the same scan contracts

### Experimental (research / gated; not product claims)

- Broader ABI / selector catalogs with unknown-preserving behaviour
- Simulation-derived risk rules (today simulation is informational)
- Live reputation feed adapters (none shipped; admission policy required)
- Multi-chain beyond the product allow-list
- Shared Core reuse by a separately branded product (CERQAVA) — architectural option only

## 5. Explicit non-goals

- General-purpose smart-contract audit / decompiler
- Guarantees that a “clean” scan means a transaction is safe
- Custodial signing, broadcasting, or key management
- Fake honeypot / rug scores without engine evidence
- Duplicating security logic inside the Next.js app

## 6. Repository roles

| Repository | Responsibility |
|---|---|
| **RYPTON** | Shared Core packages, product HTTP API, SDK, rules, fixtures, engine docs (`docs/01`–`15`) |
| **RYPTON_App** | Consumer UX, typed API client, local history/workspaces/reports, product foundation docs in `docs/` |

The app **must** remain deployable against the published `/v1` contract without importing Core packages.

## 7. Success criteria (foundation)

- Audited, versioned API contract documented and mirrored in the app client
- Clear separation of existing vs planned vs experimental capabilities in UX and docs
- GitHub milestones/issues drive work; no silent feature inflation
- Tests and CI exist for every change that claims behaviour
- Security model remains non-custodial and fail-visible
