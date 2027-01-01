# ICO complaints — bucklerfamily.estate/ico/

Dashboard of Information Commissioner complaints arising from the Great House Farm / Cedwyn estate research.
Version v0.8.0 (placeholder until merge; SOP re-release +0.0.1 after merge), as at 1 Jan 2027.
Gauges/bars landing, detail in modal, standard header/footer/theme (shared GHF header via ghf-boot.js, injected by the site build).

## State shown
- 30 Dec 2026: 17 submissions = 13 intended new complaints + 4 intended supplements registered as new cases.
- Only MoJ IC-626482-G3D9 mapped by receipt; 16 references unassigned, never by sequence.
- Containment: nothing further is sent to the ICO; gated HubSpot/hive supplements only.
- Suspected, not proved: no allegation against any named person or body.
- Private material (dates of birth, home addresses, complaint dossiers) is never published here.

## Design standardisation (owner 22:21 GMT, incremental)
Order: direction -> tokens -> components -> references -> implementation -> responsive/accessibility/visual QA.
- Direction: liquid-glass panels on a quiet estate palette; floating layered cards; dashboard lock preserved.
- Tokens (in `index.html`): radii 14/20/24px, blur 18px, saturation 1.45, hairline border, rim highlight, three-layer soft shadow, day/night colour sets tied to `data-ghf-mode`, tabular numerals.
- Components: gauge tile, gradient bar run, glass panel, dialog, caption label.
- Motion: cursor-led gentle tilt and light on fine pointers only; disabled for touch and `prefers-reduced-motion`; never blocks clicks or covers content.
- QA: rendered preview checked at desktop and mobile for header, footer, theme and overflow.

## Endpoints
- Restored: `api/llms.txt` (this app's API status) and `_db/guestbook.json` (static change log).
- Clearly retired with 200 JSON notices: `api/snapshot.json`, `_db/complaints.json`, `_db/institutions.json`, `_db/enquiries.json`, `_db/sources.json`.
  They were generated from Gmail/HubSpot by `tools/sync_sources.py`; they cannot be truthfully regenerated here and the old copies are superseded. Nothing silently 404s.

## Release and rollback
- One pending PR (#864); auto-merge only after 4 hours idle (timer resets on any update), preview verified, owner approval.
- Rollback: revert the merge commit; `themes.json` ico entry and `web/ico/` removed; previous router-served page returns.
