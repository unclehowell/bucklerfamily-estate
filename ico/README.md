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

## Production deploy note (2 Jan 2027)
PR #864 merged v0.8.2 at 00:09 GMT, preview verified, but apex kept serving v0.7.8: the full assembly build's publish step skipped because a scoped Story-theme publish changed the production `site` branch (612a3bf, 00:11 GMT) during the build, and `main` then advanced. This README change is the fresh production-build trigger: merging it pushes `web/**` on `main`, firing build-cedwyn assembly from the then-current main tip to the `site` branch, which Cloudflare Pages project `cedwyn` (production branch `site`, domain bucklerfamily.estate) deploys. Page content is unchanged v0.8.2. Verify apex and mirror rendered v0.8.2 before any live claim. Rollback: revert this merge; page returns to the previous production build.

## Reference mapping supplied for paired agents (Freebuff)
Timing-correlation confidence labels stay visible: MoJ confirmed by receipt; other 16 very high correlation, receipt confirmation pending, never receipt proof.

Identified 1 Jan 2027 read-only under containment #844 (no ICO contact). Evidence: forensic register submission order/times + ICO receipt emails (icocasework@ico.org.uk) with exact received timestamps preserved in synced mailbox export; each receipt follows its submission by ~1–5 minutes, order monotonic, reference numbers ascending. MoJ mapped by receipt directly. Confidence: MoJ confirmed; other 16 very high (timing+sequence correlation, receipt bodies do not name organisation).

| ICO reference | About (institution) | Subject / original ref | Type | Submitted GMT 30 Dec 2026 | Receipt GMT |
|---|---|---|---|---|---|
| IC-626482-G3D9 | Ministry of Justice | FOI 250628005 | new | ~16:00 | mapped by receipt |
| IC-626682-S4G0 | Ministry of Defence | FOI2026/09019 | new | 21:19 | 21:21:21 |
| IC-626684-W8G2 | Wales Office | 26FOI 103 / IR/26/16 | new | 21:22 | 21:24:16 |
| IC-626686-Y7B1 | National Police Chiefs' Council | 3203/2026 | new | 21:23 | 21:26:16 |
| IC-626687-V8Z2 | Heneb | HER change log / 1990 commissioning identities | new | 21:25 | 21:27:11 |
| IC-626690-T7T8 | The National Archives | CAS-356384-B2F5L9 | new | 21:27 | 21:28:21 |
| IC-626694-R2G8 | Ordnance Survey | FOI-26-46 | new | 21:28 | 21:31:07 |
| IC-626695-F2L5 | Llandough Community Council | blanket bar 10/21 Dec 2026 | new | 21:30 | 21:32:52 |
| IC-626697-W3H9 | South Wales Police | SAR 1293/26 | new (DP) | 21:34 | 21:38:47 |
| IC-626698-B9W8 | Vale of Glamorgan Council | 00211483 | new | 21:36 | 21:40:42 |
| IC-626700-L0C1 | South Wales Police | FOI 1264/26 | new | 21:38 | 21:40:57 |
| IC-626702-K7X5 | HM Land Registry | SAR D260928 | new (DP) | 21:43 | 21:45:57 |
| IC-626704-B6Y2 | MHCLG | WDTK Herbert/Vaughan FOI | new | 21:48 | 21:50:57 |
| IC-626707-T5V4 | Welsh Government / Cadw | ATISN 26-0425, 26-0423, 26-0010 query (prev IC-618109-F4Z0) | supplement via new form | 21:50 | 21:51:58 |
| IC-626709-J2D3 | South Wales Police | FOI 1524/26 (prev IC-618033-Z8P8) | supplement via new form | 21:51 | 21:53:07 |
| IC-626710-H6B2 | HM Land Registry | F260213 (prev IC-546505-W6P0) | supplement via new form | 21:53 | 21:54:52 |
| IC-626713-V1Y3 | Amgueddfa Cymru / Museum Wales | FOI 2026-40 chase (prev IC-591931-B6H0) | supplement via new form | 21:55 | 21:57:07 |

Gmail live search 1 Jan 2027 hit connector_rate_limited terminal; mapping uses preserved synced receipt export, no retry. No DOB/home address included.
