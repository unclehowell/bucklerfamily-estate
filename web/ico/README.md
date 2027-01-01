# ICO complaints — bucklerfamily.estate/ico/

Dashboard of Information Commissioner complaints arising from the Great House Farm / Cedwyn estate research.
Version v0.8.2, as at 1 Jan 2027.
Gauges/bars landing, detail in modal, standard header/footer/theme (shared GHF header via ghf-boot.js, injected by the site build).

## State shown
- 30 Dec 2026: 17 submissions = 13 intended new complaints + 4 intended supplements registered as new cases.
- Only MoJ IC-626482-G3D9 mapped by receipt; 16 references identified by timing correlation in v0.8.2 (very high, receipt confirmation pending).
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

## v0.8.2 selectable complaints
- Every complaint (13 new + 4 supplements from 30 Dec 2026, and the 4 pre-existing cases separately) is selectable; its modal shows who, what for (their reference + grounds), submitted GMT time, ICO reference and identification basis, status and catalogue EV IDs (none verified yet — stated plainly, never a search link).
- Reference identification modal lists the 16 correlated references with receipt times (v0.8.2).

## v0.8.2 reference identification
- MoJ IC-626482-G3D9 confirmed by receipt; other 16 identified by timing correlation (confidence very high, receipt confirmation pending — correlation, not receipt fact), receipt GMT shown in each modal. 17 submissions; 14 = realignment drafts, not complaints.
