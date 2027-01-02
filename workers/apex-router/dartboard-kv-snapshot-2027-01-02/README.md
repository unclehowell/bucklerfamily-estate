# Live Dartboard KV snapshot — 2 January 2027

Read-only preservation of the richer production Dartboard assets from the Worker-bound BLOGKV namespace. This is a migration baseline, not a deployment package or a current data source.

## Provenance
- Retrieved 2 January 2027 using Cloudflare KV GET operations only.
- Namespace: `e6995663e4fc493a817ac95e6531f835`.
- Serving path: `bucklerfamily.estate/dartboard/*` → `bfe-apex-router` → KV-first `dart:site:*` mirror.
- Exact key names and byte lengths are recorded in `manifest.json`.
- The database is stale: built 31 December 2026, catalogue updated 25 December, latest email 25 December, 2,176 catalogue rows, and legacy ramps. It is preserved only for comparison and rollback provenance.

## Files
- `index.html`, `app.js`, `app.css`: richer live UI assets with ratings, public-evidence markers, HMCTS review markers, Roadmap and animation. Preserve these features in subsequent work.
- `dartboard-db-2026-12-31.json`: historical DB snapshot, not fit for publication as current data.

## Safety
- No production KV writes or Worker mutations were made.
- Do not deploy these files directly or replace the richer live implementation with the simpler Pages prototype.
- The live app currently selects Vale by default. Its database still contains a separate Chase lane and lacks the physical-record-check ramp.
- Future changes must be source-controlled through a reviewed PR, built in a genuinely isolated preview with no production KV/service/R2 bindings and mutating paths rejected, tested, and deployed with a verified rollback.
- The retrieval scan found no email addresses or credential-like assignments in these files. Database subjects/metadata remain subject to the existing public-data privacy policy.
