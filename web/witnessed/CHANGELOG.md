# Changelog — Witnessed (`/witnessed/`)

All notable changes to this webapp. Versions are semantic; each rerelease
bumps +0.0.1 under the rigid update SOP.

## v0.1.0 — 2027-01-02 (preview for owner review, not live)

- Initial prepare-only package for the new `/witnessed/` route:
  18-month witnessed statements.
- Self-contained `index.html`: standard bucklerfamily.estate header thirds
  (brand / Cymraeg · Patagonia · Translate / theme toggle), footer with
  version + as-of, dark/light theme, glass gauges/bars landing only
  (statements, institutions, months of 18, unanswered questions;
  witnessed/suspected/unproved bars).
- Institution and type filters; statement text in modal only, split into
  Witnessed / Suspected / Unproved with unanswered questions and source.
- Printable affidavit layout per statement via print CSS (template only,
  unsigned/unsworn, suspected-not-alleged note, statement-of-truth and
  signature/date lines).
- `statements.json` carries all 35 institution statements (100 still-
  unanswered points) for owner preview review; graceful empty state retained.
  Canonical/og:url `https://bucklerfamily.estate/witnessed/`. Type bars and
  filters use the statement types (delay, refusal, not-held, etc.); modal
  and print layout render witnessed/suspected/unproved lists separately.
- Content discipline in UI copy: suspected-not-alleged banner;
  misfeasance/negligence/incompetence only as the owner's suspected
  characterisation to be tested.
- README, AGENTS.md/agent.md and QUEUED-PR.md (exact PR + issue text).
