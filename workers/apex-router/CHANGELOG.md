## Proposed — 2 January 2027 (not deployed)

- Preserve the original live app.js blob identity in the manifest and change the proposed rich app source to start with no selected institution unless a valid institution is explicitly named in the URL.
- Keep the bullseye, Roadmap and per-institution details empty until selection; add a clear-selection option and sensible previous/next behaviour from the empty state.
- Extend the PR-only validator with source assertions and a JavaScript syntax check. No production KV/Worker write or deployment.

## Prepared — 2 January 2027 (Dartboard source preservation; not deployed)

- Retrieved the live rich Dartboard HTML, JavaScript, CSS and 31 Dec database from the Worker-bound BLOGKV namespace using read-only GETs.
- Preserved complete assets under `dartboard-kv-snapshot-2027-01-02/`, with exact decoded character counts and Git blob identities.
- Privacy scan found no email-address literals or credential-like assignments in the four assets.
- The DB remains stale (2,176 rows; latest email 25 Dec 2026; source commit null) and retains the legacy Chase ramp. The snapshot is not deployable and no production KV/Worker mutation was made.

# Apex router changelog

## Released — 2 January 2027 (later same day, ICO v0.8.3)

- Retired the hard-coded legacy `/ico` KV branch (BLOGKV `ico:site:*`, 302 to `/ico/`, `ico-v077.cedwyn-analytics.pages.dev` fallback) with owner approval relayed via Muse. `/ico` and `/ico/*` now fall through to the generic `env.ORIGIN` site flow.
- Source transform only: `deployed-export-2027-01-02/assemble.mjs` removes the 1,593-character block and keeps every other character of the recorded export; `test-ico-branch-retired.mjs` guards it. KV keys `ico:site:*` kept, not deleted. Routes, DNS and bindings unchanged; compatibility date `2025-01-01`.
- Rollback baseline: Worker version 533 (`78cb1566-0388-4010-99bb-957ea2a3a737`), deployment `96002d9b-e199-4902-bd3d-a973b59859f0`.
- New version and deployment IDs are recorded at deploy time in the hive report (#89).

## Released — 2 January 2027

- Reconciled the complete deployed `bfe-apex-router` module and inlined assets into a deterministic 20-part source export.
- Added a private set of every registered flat-app slug to the cached `/areas.json` registry while preserving the existing alternate-href map.
- Gated the generic three-section fallback behind registered-app membership. Unknown flat paths no longer fan out into three additional origin requests; registered app fallback behavior is preserved.
- Deployed to production as Worker version 533 (`78cb1566-0388-4010-99bb-957ea2a3a737`), 100% traffic, deployment `96002d9b-e199-4902-bd3d-a973b59859f0`.
- Verified the production root and Docs routes. The new version's initial sample had zero Worker errors.
- Deleted both temporary preview Workers after release verification. No production routes, DNS records, bindings or data stores were changed.

## Historical
- Baseline before release: version 532 (`38ab3d1c-b047-4cf0-87a6-205e892c91f8`), deployment `9ef8cae9-f02e-42f6-b5fd-f467329e76ee`.
