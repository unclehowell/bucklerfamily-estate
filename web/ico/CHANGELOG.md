# Changelog — ICO complaints (/ico/)

## v0.8.5 — 2 Jan 2027 (+0.0.1, same single PR as v0.8.4 modal fix)
- Spiderweb-sourced refresh (Cedwyn Spiderweb v13.0.0, generated 2 Jan 2027; sourced local graph queried, no credential stored or published): 19 ICO record nodes (17 submissions of 30 Dec 2026 + pre-existing IC-618109-F4Z0, IC-618033-Z8P8) linked from 14 institution nodes. New selectable modal: escalation patterns across those 14 institutions — delay 6, refusal 6, partial disclosure 2, vexatious label 2, not held 2, apology late 1, cost deflection 1, destroyed records 1 (witnessed dates; motive suspected/unproved, never alleged).
- New selectable modal: gaps and settling records (5 gaps) — graph nodes missing for pre-existing IC-591931-B6H0 and IC-546505-W6P0; 16 timing-correlation identifications receipt-confirmation pending; 17 submission catalogue records queued; named officer/preservation hold unanswered across 14 institutions (51 unanswered items on graph evidence); search/destruction/severability records unevidenced where modals say so. Each gap names its settling record; unknowns route to HubSpot draft for the right holder through the hive gate.
- Draft state corrected: 17 separate individual-reference drafts at gate 0/10 (supersedes 14 amalgamated realignment drafts wording).
- Header/footer/theme, dashboard lock, exact-text modals and direct catalogue links unchanged. Containment #844; suspected, not proved; no private data.
- Rollback: revert this merge commit to return to v0.8.3 (v0.8.4+v0.8.5 ship in the same single PR).

## v0.8.4 — 2 Jan 2027 (+0.0.1, single PR)
- Every one of the 17 complaint modals now shows the exact text submitted to the ICO (verbatim from the forensic dossiers), form fields, attachment, institution, ICO reference, submitted GMT, new vs supplement, and confidence (MoJ confirmed by receipt; 16 timing correlation, very high, receipt confirmation pending).
- Catalogue: every cited EV checked against the catalogue backend 2 Jan 2027 (15/15 held) and linked direct to its record (`/catalogue/?id=EV-…`, never a search link) with its title. No catalogue record exists yet for the 17 submissions themselves; each modal states plainly that its record is queued for creation (dedupe done, exact text queued) — no dead end.
- Header/footer/theme and dashboard lock unchanged. Containment in force; suspected, not proved; no private data (no DOB/home address/phone/email in page).
- Rollback: revert this merge commit to return to v0.8.3.

## v0.8.3 build fix — 2 Jan 2027 (page stays v0.8.3; no app version change)
- Moved the canonical/og:url fix into the proper `tools/selfcontain.py` `APEX_KEEP` list (`'/ico/'`), so the self-contained pass leaves the apex canonical `https://bucklerfamily.estate/ico/` as written. Removed the one-off replace step from `.github/workflows/site-build-core.yml`.
- Added `tools/check_ico_canonical.py` and a build step "ICO canonical guard": the build fails unless `dist/ico/index.html` has exactly one canonical and one og:url, both `https://bucklerfamily.estate/ico/`.
- Page content is unchanged v0.8.3: 17 identified selectable complaints, gauges 17/17, containment in force (nothing sent to the ICO), suspected not proved, no private data. App semver stays 0.8.3; the +0.0.1 rule applies when page content changes.
- Rollback: revert this merge commit; the previous build (one-off replace step) returns.

## v0.8.3 — 2 Jan 2027 (+0.0.1, single draft PR)
- Brand tokens aligned to cedwyn-brand guideline v0.1.0 (as at 1 Jan 2027): tag radius 12px, panel 20px, dialog 24px, pill 999px, blur 16px, saturation 160%, motion 140/220/320ms easing cubic-bezier(.2,.8,.2,1), fine-pointer tilt max 1.6° (factor 3.2), `prefers-reduced-transparency` solid fallback. Site teal/gold accent pair kept per guideline. Dashboard lock unchanged.
- Canonical and og:url fixed to `https://bucklerfamily.estate/ico/`: `themes.json` `apex.paths` gains `"/ico/": "ico"` (previously the `/` mapping built `/dartboard/ico/`).
- Every one of the 17 identified complaints modal now shows who, what it is for, when submitted (GMT), ICO reference, source and confidence, status and catalogue EV IDs. Gauges: 17/17 references identified; no "unassigned" wording. Containment in force (nothing sent to the ICO); suspected, not proved; no private data.
- Row-for-row check of the 17-row reference table (README) against page `NEW`+`SUPP` and `POOL`: all references/institutions/times match; two subject wordings aligned to the table (`blanket bar 10/21 Dec 2026`, `WDTK Herbert/Vaughan FOI`). `REFERENCE-MAPPING.md` was not present in accessible repos; the relayed README table was checked; nothing missing was guessed.
- Endpoints: retired JSON notices (`api/snapshot.json`, `_db/{complaints,institutions,enquiries,sources}.json`) and `_db/guestbook.json` stay real plain files via `tools/dbserve.py` APPDB keep list; `api/llms.txt` updated.
- Apex router: legacy hard-coded `/ico` KV branch retired in `workers/apex-router/deployed-export-2027-01-02/` under owner approval relayed via Muse; deployed to 100%; KV keys `ico:site:*` kept (not deleted). Rollback: redeploy Worker version 533 (`78cb1566-0388-4010-99bb-957ea2a3a737`).
- Rollback for the page: revert this merge commit.

## v0.8.2 production trigger — 2 Jan 2027 (docs only, page unchanged)
- PR #864 merged v0.8.2 but apex kept serving v0.7.8: assembly publish skipped after a scoped Story publish changed the `site` branch during the build and main advanced. This docs change (README production note + reference mapping for paired agents) triggers a fresh build-cedwyn assembly on merge. Rollback: revert the merge.

## v0.8.2 — 1 Jan 2027 (+0.0.1 on the same pending PR #864)
- References identified by timing correlation, labelled as correlation not receipt fact: MoJ IC-626482-G3D9 confirmed by receipt; the other 16 identified by submission order/times against ICO receipt timestamps (1–5 minutes after submission, monotonic, ascending references), confidence very high, receipt confirmation pending. Each modal now shows its reference, that identification basis and the receipt GMT time; the Reference identification modal lists all 16 with institution and receipt time.
- Wording corrected wherever it appeared: 17 submissions on 30 Dec 2026; 14 is the count of realignment drafts (gate 0/10), not complaints.
- Header/footer/theme, gauges/bars landing and modal-only text preserved. Suspected, not alleged; no private data.
- Rollback: revert this commit on PR #864 to return to v0.8.1.

## v0.8.1 — 1 Jan 2027 (+0.0.1 on the same pending PR #864)
- Every complaint is now individually selectable: the 13 intended new complaints and 4 intended supplements submitted 30 Dec 2026 (with GMT submission times), plus the 4 pre-existing cases separately.
- Each modal shows who it is about, what it is for (the body's own reference and grounds), when submitted (GMT, 30 Dec 2026), ICO reference or "unassigned — in pool below, mapping only from receipt body", status, and catalogue EV IDs. No EV ID was verified for these complaints, so the modal says so plainly rather than guessing; no search links are used.
- Added a selectable unassigned-pool modal listing the 16 unmapped references. Gmail receipts were rate-limited on 1 Jan 2027, so no new mapping was made; Ministry of Justice IC-626482-G3D9 remains the only mapped reference, from its receipt body. References are never assigned by sequence.
- Header/footer/theme, gauges/bars landing and modal-only text preserved. Suspected, not alleged; no private data.
- Rollback: revert this commit on PR #864 to return to v0.8.0; auto-merge only after 4 hours idle, preview verified, owner approval.

## v0.8.0 — 1 Jan 2027 (placeholder until merge; re-release +0.0.1 after merge)
- Owner decision 21:03, approved via Muse 22:24: v0.8.0, one PR, preview first. Reconciled onto the existing pending PR #864 branch; no parallel PR (the named branch `fix/ico-live-v080-2027-01-01` was never pushed; no commit `f8dc6d3` exists).
- v0.8.0 is a placeholder version shown on the page until merge. After merge the SOP says re-release +0.0.1 (v0.8.1).
- Truthful state, as at 1 Jan 2027: 30 Dec 2026 filed 17 ICO submissions = 13 intended new complaints + 4 intended supplements, which the ICO registered as new cases. Only Ministry of Justice IC-626482-G3D9 is mapped, by receipt body; 16 references are unassigned and never assigned by sequence. Containment (issue #844): no further ICO submission, email, withdrawal, amendment, deletion or retry; gated HubSpot/hive supplements only. 4 pre-existing cases; 14 realignment drafts at gate 0/10; forensic export 17/17; 3 held packs not ready. Suspected, not proved; no raw personal data.
- Design standardisation (owner 22:21 GMT, incremental, first webapp): tokens, glass/liquid-glass panels (translucency, backdrop blur, refraction light, hairline borders, rim highlights), floating layered cards, soft shadows, 16–24px radii, generous space, tiny sans labels, tabular numerals, cursor-led gentle tilt/light (fine pointers only; touch and reduced-motion safe; never blocks a click). Kept the dashboard lock: gauges/bars landing, text in modal, header thirds, standard footer/theme.
- Responsive QA fix: gauge tiles stack as full-width rows under the 560px container query (ring 52px, 30px number, label beside), so the three gauges no longer clip at 390px; desktop unchanged.
- Endpoints: restored `/ico/api/llms.txt` and `/ico/_db/guestbook.json`; clearly retired `/ico/api/snapshot.json`, `/ico/_db/complaints.json`, `/ico/_db/institutions.json`, `/ico/_db/enquiries.json` and `/ico/_db/sources.json` with HTTP 200 JSON retirement notices (no silent 404 after merge).
- Rollback: revert the merge commit; `themes.json` ico entry and `web/ico/` are removed and the previous router-served page returns.
- Auto-merge only after 4 hours idle, timer resets on any update, and only with the preview verified and owner approval.

## v0.7.9 — 1 Jan 2027 (superseded by v0.8.0 on the same PR)
- Updated from the stale 16 Dec 2026 page (v0.7.8, registration pending) to the truthful current state.
- 30 Dec 2026: 13 intended new complaints and 4 intended supplements registered as new cases (17 submissions).
- Only Ministry of Justice IC-626482-G3D9 mapped by receipt; 16 references unassigned, never assigned by sequence.
- Containment shown: no further ICO submission, email, withdrawal, amendment, deletion or retry; gated HubSpot/hive supplements only.
- Pre-existing cases, 14 realignment drafts at gate 0/10, forensic export 17/17, and 3 held packs not ready.
- Dashboard standard: gauges/bars only, text in modal, header in thirds, standard footer, version/as-of shown.
