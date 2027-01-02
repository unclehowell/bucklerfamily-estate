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

This is a candidate optimisation only. The live production Worker has not been changed. The source export includes the deployed module and inlined assets; Worker settings, secrets, bindings and routes remain account-level configuration and are not recreated by the assembler.

### Cloudflare previews

- **Full-source preview:** `bfe-apex-router-preview` at https://bfe-apex-router-preview.righteous.workers.dev/ . This is the complete deployed Worker source with the candidate registry guard, all production bindings, no production routes, and a strict GET/HEAD allowlist for `/`, `/docs/`, `/mcp/archive`, `/chat/chat.json`, one representative font path and `/_static/docs-modal.js`. The preview wrapper exposes `x-preview-fallback-probes`; diagnostic paths under `/__preview_diag/` report the target path and probe count. The root and `/docs/` rendered content were externally fetched successfully.
- **Isolated logic harness:** `bfe-apex-router-fallback-preview` in the secondary `cedwyn-labs` account at https://bfe-apex-router-fallback-preview.cedwyn-labs.workers.dev/ . It has only a read-only origin URL binding and no production routes or data-store/service bindings. It provides a lightweight independent check of the fallback branch.

Neither preview has a production route or receives production traffic. The full-source preview is temporary and must be removed after the production release is verified.

Run the source checks after assembly with `node workers/apex-router/deployed-export-2027-01-02/assemble.mjs` followed by `node workers/apex-router/deployed-export-2027-01-02/test-fallback-guard.mjs`.
