# RYPTON — Cross-Repository Roadmap

**Status:** Planning baseline after dual-repo audit (2026-12-10)  
**Engine phase context:** Phases 0–5 complete; Phase 6 (research/benchmarks) open — see engine `docs/08-roadmap.md`

## 1. Priority order

Work proceeds **foundation → honesty → depth → new surfaces**. No new security product claims without engine contracts and tests.

```
A0 App Foundation ─┐
M0 Platform Hardening ─┼─► A1 Integration / Auth-ready ─► A2 History & Modules
                       │
                       ├─► M1 Tx/Sig Depth
                       │
                       └─► M2 Token/Address/Wallet APIs ─► A2 module go-live
                              │
                              ├─► M3 Developer Platform
                              └─► M4 Extension contracts ─► A3 Extension prep
                                     │
                                     └─► M5 Research / Benchmarks (parallelizable)
```

## 2. GitHub milestones

### Engine — [MohammadA89/RYPTON](https://github.com/MohammadA89/RYPTON/milestones)

| ID | Milestone | Intent |
|---|---|---|
| M0 | Platform Hardening | Production posture for **existing** v1 API |
| M1 | Transaction & Signature Depth | Expand analyzed shapes with evidence + fixtures |
| M2 | Token / Address / Wallet Intelligence APIs | New endpoints only after contracts |
| M3 | Developer Platform | SDK packaging, schema distribution, key/quota evolution |
| M4 | Extension & Integration Contracts | Embeddable contracts; no extension code in engine |
| M5 | Research & Benchmarks (Phase 6) | Corpus, competitor audit, evaluation package |

### App — [MohammadA89/RYPTON-APP](https://github.com/MohammadA89/RYPTON-APP/milestones)

| ID | Milestone | Intent |
|---|---|---|
| A0 | Application Foundation | CI, tests, docs, client parity, DX |
| A1 | Integration & Auth-Ready Architecture | Hardened client/BFF seams, error/loading |
| A2 | Scan History & Module Shells | Versioned history; live vs planned modules |
| A3 | Extension Companion Prep | Deep links / shared types for a future extension |

## 3. Near-term delivery slices (proposed; await approval)

### Slice 0 — Foundation (recommended first implementation)

- Land foundation docs (this folder)
- App: CI workflow, Vitest (or equivalent), client/schema tests
- App: fix `start-engine.ps1` key messaging drift
- Engine: optional reputation wiring documentation / operator config path clarity
- No new product endpoints

### Slice 1 — Integration hardening

- Auth-ready credential provider interface
- Decide browser-key vs BFF for production
- Settings verify uses draft credentials
- Stronger request validation in the app client

### Slice 2 — Analysis depth (engine-led)

- Additional decoder selectors / SIG shapes with corpus fixtures
- Keep unknown paths explicit
- App only gains UI for newly covered cases

### Slice 3 — New intelligence APIs (engine-led)

- Design Token / Address / Wallet contracts
- Implement behind feature flags / version bumps
- Flip App modules from `planned` → `live`

### Slice 4 — Developer & extension readiness

- SDK distribution decision (ADR update if publishing)
- Extension message/scan payload contracts
- App deep-link entry points

## 4. What “done” means

A milestone is complete only when:

- [ ] Acceptance criteria on linked issues are met
- [ ] Tests cover success, adversarial, and failure modes
- [ ] Docs state limitations honestly
- [ ] App UI does not claim engine capabilities that are not live
- [ ] PR checklist (engine) or equivalent app checklist is satisfied

## 5. Explicit deferrals

| Item | Why deferred |
|---|---|
| Rewriting the engine | Out of scope; preserve Phase 5 contract |
| Fake token/honeypot scores | Violates product principles |
| Merging rypton-web into RYPTON_App | Needs separate product decision |
| Server-side scan storage | Engine currently stores none; privacy/product decision required |
| Browser extension implementation | Contracts first (M4 / A3) |
