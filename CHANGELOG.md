# Changelog

This file records source changes to `unclehowell/bucklerfamily-estate`. It is not a release record. Release and rollback steps are in `docs/ops/release-and-rollback.md`.

## Unreleased

### 2027-01-01 — Unified inference kernel and BP v Buckler case framework (#838, PR #839)

- Added `data/bp-v-buckler-unified-inference.json` and `data/bp-v-buckler-owner-claims.json`: versioned case specification, candidate domain and owner claims, with the owner's explanation carried as an unproven hypothesis.
- Added `docs/UNIFIED-INFERENCE-BP-V-BUCKLER.md`: human/AI comparison protocol and limits.
- Added `web/unified-inference/index.html`: the first-pass entry page at `/unified-inference/`.
- Updated `web/thousand-cuts/index.html`, `web/thousand-cuts/layer.json` and `.github/workflows/evidence-hierarchy-ci.yml`; added `tools/test_unified_inference.py`.
- Added `AGENTS.md` section 8 on unified inference, and a change-log pointer.
- Added this changelog file and a README section.
- Deliberate limits: no proof of fraud or state involvement, no decision on title or liability, no case-wide probability model. The page is not live until merge and deploy.
- Rollback: see the Rollback section of PR #839.
