# Chubut H3 — update cycle (flywheel)

Owner architecture, 27 Dec 2026: every webapp has its own flywheel keeping it
updated; catalogue records are the central database; each webapp has its own
backend slice drawing only the records that pertain to it, synced read-only so
information is not duplicated; client-side cache plus the slice for speed;
semi-federated, RAID-like — the union of all webapp slices must be able to
rebuild the centre. Every webapp needs a working github.io fallback mirror.

## This webapp's slice

- Pertaining records: **EV-0211** (Stewart survey plan, 1824 — the parcel
  outlines are traced from it) and **EV-0215** (1841 tithe apportionment — the
  tracing runs through it). Listed in `data/sources.json`; add an ID there when
  the page starts showing another record, nowhere else.
- `tools/sync_central.py` pulls those records' fields read-only from the
  central catalogue into `data/central.json` (every 6 hours,
  `.github/workflows/sync-central.yml`). Derived, never hand-edited.
- `tools/build_slice.py` builds `data/slice.json` from sources + central +
  outline: full held payload per record, fields held named, missing named,
  outline geometry hashed. The page reads the slice and caches it (and the
  outline) on the visitor's device, falling back to the cache when the network
  or the main address is down.
- Rebuild honesty: the slice holds 7 fields per record (id, kind, title,
  date_display, date_sort, status, page). That is what a centre-rebuild from
  slices recovers for these two records today. Widening the held fields is a
  deliberate change to `FIELDS` in `tools/sync_central.py`, not a hand edit.

## Cycle

1. Sync: `python3 tools/sync_central.py` then `python3 tools/build_slice.py`;
   commit only if something changed. (Workflow does the sync; slice build joins
   the same workflow in the deploy bundle.)
2. Check the rendered page, not the commit: https://bucklerfamily.estate/chubut-h3/
   — fields tap open, Chubut/Llandough switch works, hexagon count shows,
   About box lists both records. Low-rate checks only; stop at the first
   rate-limit response and carry the check to the next slot.
3. Mirror: https://unclehowell.github.io/cedwyn-chubut-h3/ must serve the same
   version. If the main address is down (Cloudflare quota), visitors land on
   the mirror; the page must work there without the shared header script.
4. Lodge every suggestion/task as a GitHub issue in this repo when made;
   unknowns go to the existing HubSpot draft for the holder who can answer
   (one draft per recipient, gate applies, nothing sent ungated).
5. Never regress the 23 Dec purge: map and controls only, no heading/intro,
   nothing under the map except the one-line hint and footer.
