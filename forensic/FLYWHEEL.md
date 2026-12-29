# Forensic Assessments flywheel

Keeps https://bucklerfamily.estate/forensic/ current. Mirror:
https://unclehowell.github.io/cedwyn-forensic/

Weekly, and whenever a reply lands:
1. Reconcile new correspondence into `data.json` (status, last contact, next
   date, verdict) — public-safe only, no private thread/CRM identifiers.
2. Run `tools/sync_central.py` (centre → `data/central.json`), then
   `tools/build_slice.py` (→ `data/slice.json`, full FA payloads + hash).
3. Regenerate the directory cards and counters from `data.json`; never
   hand-type a count. Flag passed "next" dates; never roll them forward.
4. Update the "How current is this?" line and footer dates; bump VERSION
   and CHANGELOG.md.
5. Publish, then verify the rendered page at the main address AND the
   github.io mirror before calling anything live. If the main address is
   down, the mirror is the public route.
6. Lodge what changed on the owning GitHub issue; unknowns go to the
   existing HubSpot draft for that holder (one per recipient, gate applies).

Open work carried in: cedwyn-forensic#18 (SWP IOPC procedural entry,
19 Dec 2026), #17 (stale data review), #12 (Hugh James / Capital Law
reconciliation and stale template wording), #10 (Cadw / RCAHMW freshness).
