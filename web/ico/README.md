# ICO complaints — bucklerfamily.estate/ico/

Dashboard of Information Commissioner complaints arising from the Great House Farm / Cedwyn estate research.
Version v0.8.5, as at 2 Jan 2027. Brand tokens aligned to cedwyn-brand guideline v0.1.0 (as at 1 Jan 2027).
Gauges/bars landing, detail in modal, standard header/footer/theme (shared GHF header via ghf-boot.js, injected by the site build).

## State shown
- 30 Dec 2026: 17 submissions = 13 intended new complaints + 4 intended supplements registered as new cases.
- Only MoJ IC-626482-G3D9 mapped by receipt; 16 references identified by timing correlation (very high, receipt confirmation pending), shown as such in v0.8.3.
- Containment: nothing further is sent to the ICO; gated HubSpot/hive supplements only.
- v0.8.5 Spiderweb refresh (v13.0.0, 2 Jan 2027): 19 ICO record nodes from 14 institution nodes; pattern modal (delay 6, refusal 6, partial disclosure 2, vexatious label 2, not held 2, apology late 1, cost deflection 1, destroyed records 1); gaps modal (5 gaps, settling records named; graph nodes missing for IC-591931-B6H0 and IC-546505-W6P0; 51 unanswered items across 14 institutions route to HubSpot drafts via hive gate). 17 individual-reference drafts gate 0/10.
- Suspected, not proved: no allegation against any named person or body.
- Private material (dates of birth, home addresses, complaint dossiers) is never published here.

## Design standardisation (owner 22:21 GMT, incremental)
Order: direction -> tokens -> components -> references -> implementation -> responsive/accessibility/visual QA.
- Direction: liquid-glass panels on a quiet estate palette; floating layered cards; dashboard lock preserved.
- Tokens (in `index.html`, aligned to cedwyn-brand v0.1.0 on 2 Jan 2027): radii tag 12px, card/panel 20px, dialog 24px, pill 999px; glass blur 16px; saturation 1.6 (160%); hairline border; rim highlight; three-layer soft shadow; day/night colour sets tied to `data-ghf-mode`; tabular numerals; site accent pair teal/gold kept (guideline allows each site its own `--ghf-p`/`--ghf-s` pair).
- Components: gauge tile, gradient bar run, glass panel, dialog, caption label.
- Motion: cursor-led gentle tilt and light on fine pointers only, tilt capped at 1.6° (factor 3.2); timings 140/220/320ms, easing cubic-bezier(.2,.8,.2,1); disabled for touch and `prefers-reduced-motion`; never blocks clicks or covers content. Solid card fallback under `prefers-reduced-transparency`.
- QA: rendered preview checked at desktop and mobile for header, footer, theme and overflow.

## Endpoints
- Restored: `api/llms.txt` (this app's API status) and `_db/guestbook.json` (static change log).
- `tools/dbserve.py` keeps `/ico/api/snapshot.json` and `/ico/_db/{guestbook,complaints,institutions,enquiries,sources}.json` as plain files (APPDB keep list, v0.8.3), so the notices and guestbook stay reachable at a checked path straight from the `site` branch / Pages.
- Clearly retired with 200 JSON notices: `api/snapshot.json`, `_db/complaints.json`, `_db/institutions.json`, `_db/enquiries.json`, `_db/sources.json`.
  They were generated from Gmail/HubSpot by `tools/sync_sources.py`; they cannot be truthfully regenerated here and the old copies are superseded. Nothing silently 404s.

## Release and rollback (v0.8.3, 2 Jan 2027)
- Single draft PR for v0.8.3 (+0.0.1 on the same series): page, canonical/og:url, tokens, endpoints keep, router source retirement, docs. Preview non-production verified externally desktop+mobile before deploy.
- Canonical/og:url: `themes.json` `apex.paths` gains `"/ico/": "ico"`, so the built page emits `https://bucklerfamily.estate/ico/` instead of the `/dartboard/ico/` mapping.
- Apex router: with owner approval (relayed via Muse) the legacy hard-coded `/ico` KV branch in `bfe-apex-router` is retired in `workers/apex-router/deployed-export-2027-01-02/` (`assemble.mjs` applies the reviewed transform) and deployed to 100%. `/ico` and `/ico/*` then fall through to the generic site flow (`env.ORIGIN`, the `site` branch Pages build). No KV key is deleted; `ico:site:*` is left in place.
- Rollback: Cloudflare deployment back to Worker version 533 (`78cb1566-0388-4010-99bb-957ea2a3a737`, deployment `96002d9b-e199-4902-bd3d-a973b59859f0`), which restores the legacy `/ico` branch and the KV `ico:site:*` copy; page rollback is reverting the v0.8.3 merge commit.
- Worker deployment record for this change: see `workers/apex-router/CHANGELOG.md` (version and deployment IDs recorded at deploy time).

## v0.8.2 selectable complaints
- Every complaint (13 new + 4 supplements from 30 Dec 2026, and the 4 pre-existing cases separately) is selectable; its modal shows who, what for (their reference + grounds), submitted GMT time, ICO reference and identification basis, status and catalogue EV IDs (none verified yet — stated plainly, never a search link).
- Reference identification modal lists the 16 correlated references with receipt times (v0.8.2).

## v0.8.2 reference identification
- MoJ IC-626482-G3D9 confirmed by receipt; other 16 identified by timing correlation (confidence very high, receipt confirmation pending — correlation, not receipt fact), receipt GMT shown in each modal. 17 submissions; 14 = realignment drafts, not complaints.

## Build fix — canonical keep and guard (2 Jan 2027, page stays v0.8.3)
- The one-off canonical replace step was removed from `.github/workflows/site-build-core.yml`. The proper fix is `'/ico/'` in `tools/selfcontain.py` `APEX_KEEP`, with a new build guard `tools/check_ico_canonical.py` that fails unless the built `/ico/` page has exactly one canonical and one og:url, both `https://bucklerfamily.estate/ico/`.
- No app version change (semver stays 0.8.3). Page content is unchanged: 17 identified selectable complaints, containment, no private data.
- Rollback: revert the merge commit; the prior build (one-off replace step) returns.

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

## v0.8.3 — 2 Jan 2027 (+0.0.1)
- Brand tokens aligned to cedwyn-brand v0.1.0: tag radius 12px, panel 20px, dialog 24px, pill 999px; blur 16px; saturate 160%; motion 140/220/320ms cubic-bezier(.2,.8,.2,1); fine-pointer tilt max 1.6°; `prefers-reduced-transparency` solid fallback. Dashboard lock kept (gauges/bars landing, text only in modal, header thirds, standard footer/theme).
- Modal rows for all 17 identified complaints: who it is about, what it is for, submitted (GMT), ICO reference, **source and confidence** (split from the existing reference text: receipt-confirmed for MoJ, timing correlation very high for the other 16; pool text for the 16-reference identification modal), status, catalogue EV IDs (none verified yet, no search link ever invented). Gauges show 17/17 references identified; "unassigned" wording is gone from the page.
- Row-for-row check of the 17-row table below against the page arrays (`NEW` 13 + `SUPP` 4) and the identification modal (`POOL` 16): all 17 references, institutions, submitted times and receipt times match. Two subject wordings differed and the page now uses the table wording: `blanket bar 10/21 Dec 2026` (IC-626695-F2L5) and `WDTK Herbert/Vaughan FOI` (IC-626704-B6Y2). The canonical `REFERENCE-MAPPING.md` was not present in any accessible repo on 2 Jan 2027 (GitHub code search `org:unclehowell` returned 0); this README table is the relayed copy checked against the page. Nothing missing was guessed.
- Canonical and og:url resolve to `https://bucklerfamily.estate/ico/` (`themes.json` `apex.paths` `"/ico/": "ico"`; `tools/selfcontain.py` `APEX_KEEP` includes `'/ico/'` so the self-contained pass keeps the apex address as written). Build step `tools/check_ico_canonical.py` fails the build if either tag is missing or not the apex URL.
- Endpoints: retired JSON notices and guestbook stay real plain files (`tools/dbserve.py` APPDB keep list). No live write path.
- Containment: nothing sent to the ICO; gated supplements only. Suspected, not proved; no private data.

## v0.8.4 modal detail
- Each of the 17 modals: exact submitted text, form fields, attachment, confidence, direct catalogue EV record links (backend-checked 2 Jan 2027, 15/15 held), and plain queued state for the submission catalogue record (none exists yet; exact queue in workspace spill file). Never search links, never private data.

- Header chevrons: ICO slot 59 of 71 (manifest v2.1.1); prev Uptime 58 /uptime/, next Hive 60 /hive/, +1 carousel no loop interior. Docs 59-entry mismatch flagged, neither assumed.

Production note 2 Jan 2027: v0.8.5 merged (PR #920); assembly publish retriggered so apex serves exact-text modals.
