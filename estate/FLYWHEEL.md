# Cedwyn Estate hub flywheel

Owner architecture, 27 Dec 2026: every webapp has its own flywheel keeping it
updated; catalogue records are the central database; each webapp has its own
backend database drawing from the centre only what pertains to it, with a
symlink-type sync so information is not duplicated across repos; client-side
cache plus the webapp's backend database for speed; semi-federated, RAID-like
— if the central catalogue is ever lost, the union of the webapps' slices
rebuilds it. Every webapp needs a working github.io fallback mirror for when
bucklerfamily.estate is down.

## This webapp's slice
- `data/source.json` — the single hand-maintained source: five headline
  gauges, four tracks, four open questions, twelve rooms. Aggregates point
  back to the central catalogue (https://unclehowell.github.io/cedwyn-catalogue/mirror/mirror.json)
  and the owning room; no catalogue record is copied here.
- `build_slice.py` — generates `slice.json` (this webapp's backend database)
  from the source: 25 entries, each with id, kind, label/title, value/status,
  owner room, source and as-of date, plus a SHA-256 of the whole slice.
  Never edit `slice.json` by hand.
- `index.html` loads `slice.json`, caches it on the visitor's device, and
  falls back to the cached copy, then to the numbers baked into the page, so
  the hub reads true even if the centre is slow or down.
- Reconstruction: this slice is index-level (aggregates, tracks, questions,
  rooms with provenance). Record-level slices live in the rooms that own the
  records; the union of all slices rebuilds the centre's index, and each
  entry's source pointer says where its full record lives.

## The cycle (this webapp's own flywheel)
1. Check the five headline numbers against their owning rooms: catalogue
   count (/docs/), case-email denominator (/dartboard/), preservation holds
   (/preservation/), Wales 3D stops (/wales-3d/), missing instruments
   (/theories/). Check the registry count until 59-vs-71 is reconciled.
2. If any number, track status or open question changed, update
   `data/source.json` only, with the new as-of date and source.
3. Run `python3 build_slice.py`; confirm the entry count and hash changed.
4. Publish `index.html` + `slice.json` + `data/source.json` + `build_slice.py`
   in the one approval bundle (never a separate prompt), to the apex route
   and the github.io mirror in the same batch so the mirror never lags.
5. Verify rendered, phone and desktop: apex https://bucklerfamily.estate/estate/
   and mirror https://unclehowell.github.io/cedwyn-estate/ both show the hub,
   gauges match the slice, mirror banner shows on the mirror only, room
   links with mirrors (catalogue, Map Room) go to those mirrors from there.
6. Lodge any change or failure as an issue in `unclehowell/cedwyn-estate`
   in the same batch. Chat-only is forgotten.

## Fallback mirror
- Mirror address: https://unclehowell.github.io/cedwyn-estate/ (GitHub Pages
  from the same repository root that serves /estate/; enable in the bundle).
- The page detects the github.io host, shows a plain "Fallback copy" banner,
  and rewrites room links that have mirrors. Rooms without mirrors yet still
  link to the apex — each such room needs its own mirror under the same
  direction; that is their chats' work, tracked in the registry.
- Honest limit: when the apex itself is down it cannot redirect anyone. The
  mirror has to be reachable from places that are still up — the registry,
  other rooms' mirrors, and any social bio link pointing at this webapp.
7. Finding status (sub-goal, 28 Dec 2026): whenever identification of fraud,
   concealment or government involvement changes — new primary evidence, a
   holder producing a settling record, a threshold element moving — update
   the four `finding_status` entries in `data/source.json` in the same cycle,
   keeping happened / court-decided / suspected / unproved separate and
   making no finding without primary evidence.
