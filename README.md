# RYPTON App

Premium consumer-facing web application for **pre-signing** EVM transaction and wallet-signature security analysis.

This repository is independent from the RYPTON engine. It talks to the engine over its versioned HTTP API (`/v1`) and never embeds or reimplements the analysis core.

## Product principles

- Analyze **before signing** — RYPTON never executes transactions or signatures.
- Preserve engine presentations exactly: `dangerous`, `review`, `no_known_risk_detected`, `unknown`.
- Never invent security scores or absolute safety guarantees.
- Never expose raw JSON / API payloads in the primary UI.
- Keep scan history, workspaces, and reports **client-side** unless the user exports them.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Motion
- Zustand + Zod
- Recharts + jsPDF

## Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Connect a local engine

The app cannot analyze anything until the sibling engine API is running on port `8787`.

Terminal 1 — engine:

```powershell
npm run engine:dev
```

Or from `D:\Mohammad\vscode\project\RYPTON`:

```powershell
$env:RYPTON_API_KEYS='[{"id":"dev","key":"dev-key-000000000000000000000000"}]'
$env:PORT='8787'
$env:RYPTON_ALLOWED_ORIGINS='http://localhost:3000,http://127.0.0.1:3000'
npm run dev:api
```

Terminal 2 — app:

```powershell
npm run dev
```

Then open **Connect**:

1. Leave API base URL empty (uses the Next.js `/v1` proxy)
2. Paste API key: `dev-key-000000000000000000000000`
3. Or click **Use local engine defaults**
4. Verify connection

If verify fails with a network error, the engine is not running.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Run production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (Vitest) |
| `npm run engine:dev` | Start sibling engine on :8787 |

## Local data

Stored only in the browser:

- API key / settings
- Scan history
- Workspaces
- Generated reports (from stored scans)

Clear them anytime from **Settings → Privacy**.

## Routes

- `/connect` — API-key onboarding
- `/dashboard` — recent local analyses
- `/analyze` — transaction / signature workflows
- `/results/[id]` — human-readable results
- `/workspaces` — labeled local collections
- `/history` — local scan history
- `/reports` — printable / PDF reports
- `/settings` — connection, theme, language, privacy

## Product foundation

Cross-repo planning docs for the consumer app (engine remains the analysis authority):

- [Product vision](docs/PRODUCT_VISION.md)
- [Architecture](docs/ARCHITECTURE.md)
- [API contract](docs/API_CONTRACT.md)
- [Roadmap](docs/ROADMAP.md)
- [Security model](docs/SECURITY_MODEL.md)

Engine design docs live in the sibling [RYPTON](https://github.com/MohammadA89/RYPTON) repository (`docs/01`–`15`).
