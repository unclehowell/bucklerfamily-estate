# Apex router

Historical bootstrap source for the deployed Cloudflare Worker `bfe-apex-router`.

This is a platform routing Worker, not a webapp. It presents the estate's site at `https://bucklerfamily.estate/<app>/`, reads `/areas.json` from the configured `ORIGIN`, and proxies or rewrites requests. Its Cloudflare route table is managed in the account and is deliberately not recreated by this source file.\n\n**Important source-drift warning (7 December 2026):** `router.js` below is the original compact bootstrap snapshot at version `1.1.3`; it is not a full export of the current production script and must not be uploaded over production by itself. The live script has since accumulated additional inlined overlays, app handlers and routing fixes. Cloudflare's immutable Worker version history is the authoritative rollback record until this repository is synchronised with a complete export.

## Current bindings

| Binding | Type | Current value |
|---|---|---|
| `ORIGIN` | Plain text | `https://cedwyn.bucklerfamily.estate` |
| `APEX_PAGES` | Plain text | `https://bucklerfamilyfarm.pages.dev` |

`APEX_PAGES` remains the separate BucklerFamilyFarm Pages origin for paths in `KEEP`. `ORIGIN` currently remains the old Cedwyn origin and must not be changed until the successor Pages project has a successful deployment and all staging routes have passed smoke checks.

## Production release record — 7 December 2026

- Live Worker: `bfe-apex-router`, code version **1.3.47**, Cloudflare version **66** (`fbd1ef7b-1624-4be4-a8aa-146bca33c7a8`), deployed at 100% traffic.
- Change: exact apex path `/dartboard/terms/` is served from the successful dedicated Dartboard Pages release at `https://cedwyn-dartboard.pages.dev/terms/`, rather than the stale `cedwyn-274.pages.dev` site build.
- Immutable pre-change backup: Cloudflare version **65**, tag `backup-1.3.46-before-1.3.47` (`865b39b5-5e30-492b-b44c-d1fe5c75476b`). Previous production version **64** remains available (`a19a1d9a-3144-4a42-9130-29140e678bf6`).
- Rollback: redeploy Worker version 64 or backup version 65 through the Cloudflare Worker deployments API; do not replace the live script with the historical `router.js` snapshot.
- Verification: production route returned the new Family Estate/trustee terms in a rendered 390px mobile viewport with no DATRO company-name occurrence; cache was purged for apex and www terms URLs.

## Handover order

1. Build and publish `unclehowell/bucklerfamily-estate` to its own Pages project.
2. Verify the staging hostname, root, `/areas.json`, `/academy/`, `/library/`, `/theories/`, `/spill/`, catalogue and `/db/` chunks.
3. Only then set `ORIGIN` to the verified successor Pages hostname.
4. Keep the existing Worker routes and `APEX_PAGES` binding unchanged.
5. After the binding change, check apex paths, redirects, app registry and the opaque agent-bridge route. Roll back `ORIGIN` to the old hostname if any smoke check fails.

## Guardrails

- Do not change DNS, Pages domains or Worker routes from this file.
- Do not use the apex Pages project as a catch-all fallback; it is a separate site and can return soft-200s.
- Preserve the distinct old subdomain constant used by the request/response rewrite logic unless a separately reviewed code change demonstrates it is no longer needed.
- Deploys must preserve compatibility date `2025-01-01`, flag `global_fetch_strictly_public`, bundled usage model, and observability settings. The Worker has no secret bindings.
- A change to `ORIGIN` is a cutover action and must follow staging verification; a code deploy alone is not a cutover.

## Deployed-source reconciliation and unknown-path fan-out guard (2 January 2027)

The complete deployed module was exported from Cloudflare on 2 January 2027 and preserved under `deployed-export-2027-01-02/` in 20 deterministic chunks. Run `node workers/apex-router/deployed-export-2027-01-02/assemble.mjs` to reconstruct `workers/apex-router/router.production.js`. The manifest records the source deployment ID, byte/character length and the sole intentional source change.

The live router's generic flat-path fallback previously attempted up to three extra origin requests (`/online/<path>`, `/argentina/<path>`, `/wales/<path>`) for every unknown flat URL returning 404. This included arbitrary bot scans, stale asset paths and unknown application names. The reviewed change now performs those fallback probes only when the first path segment is a registered flat app in the cached `/areas.json` registry. Known apps retain their existing fallback behavior; section-prefixed requests and canonical redirects are unchanged.

**Production release:** 2 January 2027, Worker version 533 (`78cb1566-0388-4010-99bb-957ea2a3a737`) deployed at 100% traffic under deployment `96002d9b-e199-4902-bd3d-a973b59859f0`. The change modifies only the Worker code; production routes, DNS, secrets, bindings and data stores were not changed. The source export includes the deployed module and inlined assets; Worker settings remain account-level configuration and are not recreated by the assembler.

### Preview verification (completed)

Before release, a full-source preview ran the candidate code with the same production bindings, no production routes and a strict GET/HEAD allowlist. The root and `/docs/` rendered successfully. Its diagnostic path confirmed `/chat/chat.json` remained a 404 with three fallback probes for a registered app. A separate lightweight harness ran in the secondary `cedwyn-labs` account.

Both temporary preview Workers were deleted after the production release was verified. The primary account no longer carries a preview copy of the apex router; the secondary account retains only the three relocated app previews.


Run the source checks after assembly with `node workers/apex-router/deployed-export-2027-01-02/assemble.mjs` followed by `node workers/apex-router/deployed-export-2027-01-02/test-fallback-guard.mjs`.

## Legacy `/ico` KV branch retired — 2 January 2027 (ICO v0.8.3)

With owner approval relayed via Muse, the hard-coded `/ico` branch (`// ICO complaints dashboard (published 30 Nov 2026 on Sion's go)` … up to `// Analytics webapp (slot 45):`) is removed from the reviewed source. `/ico` and `/ico/*` now fall through to the generic site flow (`env.ORIGIN` — `https://cedwyn-datro.bucklerfamily.estate`), served by the `site` branch Pages build. The branch used to 302 `/ico` to `/ico/`, read KV keys `ico:site:*` from `BLOGKV` and fall back to `https://ico-v077.cedwyn-analytics.pages.dev`.

- **KV unchanged:** keys `ico:site:*` are kept, nothing deleted.
- **Transform:** `deployed-export-2027-01-02/assemble.mjs` removes only that 1,593-character block (replaced by a 3-line comment; 6,919,174 → 6,917,862 characters). The 20 recorded parts are unchanged. `test-ico-branch-retired.mjs` guards the removal and that the generic `env.ORIGIN` proxy and the 10 `BLOGKV` references elsewhere remain.
- **Checks:** `.github/workflows/apex-router-source-check.yml` runs assemble + both source tests on any `workers/apex-router/**` change. `site-build-core.yml` also assembles the file into `dist/_cedwyn/reports/router.production.js` so the approved release can fetch the exact module from the `site` branch / build reports on `main`.
- **Deployment settings:** compatibility date `2025-01-01` (as currently set), all 10 existing bindings inherited unchanged, no routes/DNS/KV changes. New version and deployment IDs recorded at deploy time in the hive report (#89); the record is not inferred here.
- **Rollback:** redeploy Worker version 533 (`78cb1566-0388-4010-99bb-957ea2a3a737`, deployment `96002d9b-e199-4902-bd3d-a973b59859f0`) at 100%; this restores the legacy `/ico` branch and the KV `ico:site:*` copy. No KV deletion is part of the change or the rollback.


## Dartboard KV asset snapshot — 2 January 2027

The richer live Dartboard HTML, JavaScript, CSS and historical DB are preserved read-only under `dartboard-kv-snapshot-2027-01-02/`, with exact decoded character counts and Git blob IDs. This is a migration/rollback comparison only, not a deployment package. The database is stale (latest indexed email 25 Dec 2026) and retains the old Chase lane. The live UI defaults to Vale. Preserve the richer app features while building the evidence-backed rights/action register and new ring/ramp model. Never write production KV from this snapshot; require a reviewed source PR, genuinely isolated preview, interaction tests and a verified rollback.
