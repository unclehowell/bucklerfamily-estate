## 28 December 2026 — Estate hub dashboard + Primary Records coming-soon (turbo bundle)

Purpose: request one full production build so the active central site re-assembles the Estate hub dashboard and the Primary Records coming-soon page from their dedicated repositories. /records/ must show the 3-second countdown landing on the catalogue search field page; /estate/ must show the Cedwyn Estate hub dashboard, not a redirect stub.

- Estate hub: unclehowell/cedwyn-estate main 296ddfa2eba27c19ab27036f9bda377fd59c6010
- Primary Records: unclehowell/cedwyn-records main (coming-soon, countdown to /catalogue/)

Required acceptance: build succeeds; live /estate/ title "Cedwyn Estate · Great House Farm, Llandough" with gauges/modals; live /records/ counts down and lands on https://bucklerfamily.estate/catalogue/ search field. Mirror https://unclehowell.github.io/cedwyn-estate/ already verified serving the hub 28 Dec 23:43 GMT.

No private correspondence, HubSpot text, contact details or case material included.

## 19 December 2026 — csscpsg dashboard re-trigger

Previous build failed at forensic catalogue guard; re-request full build to re-assemble cedwyn-csscpsg 690637c dashboard gauges S1-S6, no src>. Acceptance: live /csscpsg/ gauges.

## 19 December 2026 — Dartboard dated reconciled header v1.1.0

Purpose: request one full production build so the active central site re-assembles the merged Dartboard source (dated reconciled header, gauge modal detail).

- Source repository: unclehowell/cedwyn-dartboard
- Source branch: main
- Source commit: ab8e37388d428726ed67bc0818343fd36cae16bb

Required acceptance: build-cedwyn succeeds; live /dartboard/ header shows v1.1.0 reconciled 19 Dec 2026 and gauges open detail modal.

## 19 December 2026 — csscpsg dashboard repair

Purpose: request one full production build so the active central site re-assembles the merged Grammar House (CSSCPSG) source: src-link leak fixed, syntax/grammar error dashboard gauges S1-S6 with tap modals, chronology 188 items to 18 Dec 2026.

- Source repository: unclehowell/cedwyn-csscpsg
- Source branch: main
- Source commit: 690637c1bcb2bc41db15f152fa06a59495e0e487
- Previous deployed source stamp in the site assemble report: ae6d838a1b411a813bbb65c04348737790353c81
- Required acceptance: build succeeds; assemble report pins 690637c; live /csscpsg/ shows dashboard gauges, no src> text.

No private correspondence, HubSpot text, contact details or case material included.

## 19 December 2026 — familytree silhouettes v0.6.0

Purpose: request one full production build so the active central site re-assembles the merged familytree source (male/female silhouette heads, borderless text, faded child placeholders, co-parents, sisters named).

- Source repository: unclehowell/cedwyn-familytree
- Source branch: main
- Source commit: 765a56a95081eac52b888151616c9fb82d706b9b

Required acceptance: build-cedwyn succeeds; live /familytree/ shows silhouette heads above borderless names, faded placeholders; people.json version 0.6.0.

## 19 December 2026 — That Old Chestnut fixed comment area + twice-as-long cycle

Purpose: request one full production build so the active central site re-assembles the merged That Old Chestnut source (fixed-height comment area at top, no floating labels on radar, active envelope enlarges/opens, each comment shows 8.4s).

- Source repository: unclehowell/cedwyn-that-old-chestnut
- Source branch: main
- Source commit: 2fc47433cdbc4864f3cb764016b4b96e09059008

Required acceptance: build-cedwyn succeeds; live /that-old-chestnut/ shows fixed comment area above radar, no floating label, each comment 8.4 seconds.

## 19 December 2026 — That Old Chestnut radar-only redesign + dating batch

Purpose: request one full production build so the active central site re-assembles the merged That Old Chestnut source (radar-only front-end per owner spec; dated entries TOC-L01-L17).

- Source repository: unclehowell/cedwyn-that-old-chestnut
- Source branch: main
- Source commit: 62067b75702ddc1b5f30d23c260988b2acefae1b

Required acceptance: build-cedwyn succeeds; live /that-old-chestnut/ shows comment above radar only (no text wall), auto-cycling labels latest to oldest, dated entries render.

No private correspondence, contact details or case-document contents included.

## 5 December 2026 — republish E-book Shelf and unblock full build

Purpose: rebuild the production site from the current dedicated app sources after the latest ebook commits were ahead of the published assembly. The prior build stopped at the forensic catalogue guard before publishing.

| App | Dedicated repository | Source commit | App version / change |
|---|---|---|---|
| E-book Shelf | `unclehowell/cedwyn-ebooks` | `864065d54c3a271aaacec3598bdb7198298d3d56` | 0.1.2 app source; adds the Latest Working Theory e-book page and catalogue entry |
| Forensic Assessments | `unclehowell/cedwyn-forensic` | `974206d7761cacf97a662f1598f0fa3b46b148da` | Align FA-0059 Parliamentary Archives catalogue record and data version to 1.2.0, matching its directory and page |

The forensic change repairs the exact build guard mismatch observed in build-cedwyn run 177. The E-book Shelf is assembled at `/ebooks/` from the dedicated repository's `public/` tree.

Required acceptance: build-cedwyn succeeds; its assemble report pins both source commits; `/ebooks/latest-working-theory/` is present in the published `site` branch; and the live URL returns the ebook page rather than 404.

No private correspondence, contact details or case-document contents included.

## 4 December 2026 — ship carousel nav fixes (#143, #144)

Purpose: request one full production build so Pages origin serves the merged main tip that contains:
- data/nav-aliases.json (#143): /catalogue/ and /theories/ → slot 20, /gallery/ → fb
- web/_cedwyn/ghf/ghf-boot.js (#144): no "Choose your destination" over Dartboard/Estate; Coming-soon placeholders honour ‹ direction

Required acceptance: build-cedwyn succeeds; live `/_cedwyn/ghf/ghf-boot.js` contains the "bug 3" and "bug 6" comments; `/catalogue/` header resolves as Research (20 of …).

No private correspondence or case material included.

# Publish trigger ledger

This file is deliberately metadata-only. A change under tools/ triggers the BucklerFamily.estate site build, which assembles the dedicated application repositories listed in split-repos.json. Never add email text, private names, contact details, case identifiers, or case evidence here.

## 29 November 2026 — refresh three dedicated app sources

Purpose: request one full production build so the active central site re-assembles the merged Old Bill, Research Library and E-book Shelf application sources.

| App | Dedicated repository | Source commit | App version / change |
|---|---|---|---|
| Old Bill | `unclehowell/cedwyn-oldbill` | `ff50bc0e130d7057698b310a28762327634f8bf5` | 3.0.3 — accessible first paint, correct no-JavaScript fallback, and refreshed public status summary |
| Research Library | `unclehowell/cedwyn-research` | `255226293fa3c5c3705d1503f724e25348e5bfe1` | Add the `/research/search/` query hand-off page |
| E-book Shelf | `unclehowell/cedwyn-ebooks` | `79690eb94c19d9e865efcc67bfa315e02830fee5` | Mobile buy-box layout improvement |

All three sources are on their dedicated `main` branches and are assembled from the directories declared in this repository's `split-repos.json` and `themes.json`.

Required acceptance: the production `build-cedwyn` workflow succeeds; its assemble report pins the three source commits above; `/oldbill/`, `/research/search/` and `/ebooks/` are present on the published `site` branch; and the three Old Bill JSON files under `/oldbill/data/` are served and parse as JSON.

No private correspondence, contact details, case evidence or source-document contents are included in this trigger record.

## 24 November 2026 — refresh dedicated app source

Purpose: request one full site rebuild so the central published site re-assembles the latest dedicated That Old Chestnut source after its freshness/non-inference guardrail changes.

- Source repository: unclehowell/cedwyn-that-old-chestnut
- Source branch: main
- Source commit: a070a76f3e372c2af4cfcc1678b5badfd141aae8
- App version: 0.6.1
- Changed source files: public/_ui/latest-mail.a2ui.json; tools/view.template.json; VERSION; APP-README.md; CHANGELOG.md
- Previous deployed source stamp in the site's assemble report: 480667ade4169b85e8e4742fc973af293e8c13c6
- Required acceptance: build-cedwyn succeeds; the new site branch contains the static-snapshot and non-inference warning in /that-old-chestnut/; the published page and its served JSON are checked after deployment.

Dartboard is independently deployed from its dedicated Pages project and was verified at commit e5926ff0bd0b373697975285e3a6f84365d8dc7d. Its central-site route remains a separate crawl-derived output and is not claimed updated by this trigger.

No private correspondence, HubSpot text, contact details or case material is included.

## 29 November 2026 — subsequent merged source updates

The following dedicated application `main` tips were merged after the initial trigger at PR #89. Include all of them in the next production assembly.

| App | Dedicated repository | Source commit | Change |
|---|---|---|---|
| Old Bill | `unclehowell/cedwyn-oldbill` | `ff50bc0e130d7057698b310a28762327634f8bf5` | 3.0.3 first-paint truthfulness/accessibility/status refresh; deployment-source metadata corrected |
| FCG | `unclehowell/cedwyn-fcg` | `3af3db7543a936e734b9d57b1d9955e0595f5eff` | Correct lapsed-deadline labels; scoring unchanged |
| That Old Chestnut | `unclehowell/cedwyn-that-old-chestnut` | `c27683bdfd60004827f8711e7de153d113e96cd7` | Correct app slot metadata to 38 of 59 |
| Documentary | `unclehowell/cedwyn-documentary` | `74d39da0f8f9a8533d00606b5834821ae7a76b3e` | Correct no-JavaScript scene count |
| Docs / Evidence Catalogue | `unclehowell/cedwyn-docs` | `e3b8c64bc2999ac0df5b7c9bfceced1c199e08dd` | EV-0629; six archival catalogue leads explicitly marked as not examined |
| Theories | `unclehowell/cedwyn-theories` | `7eaffee7c1e4002448166da6624784926c5b53ba` | Repair 40 dead evidence/register links |
| Arcade | `unclehowell/cedwyn-arcade` | `c9916b1b2e91cbc16cb8adde25f63f99ed0e73a9` | No-JavaScript fallback, app-specific description and canonical URL |
| Legal Wiki | `unclehowell/cedwyn-wiki` | `9570d2177f33f593edeaf31baad2621f6b3d3e0e` | Remove duplicate page-local navigation; regression test passes |
| Estate hub | `unclehowell/cedwyn-estate` | `1152d5d9d48d87ff51e84a1fa3e645c929f618db` | Point campus links at verified live apex Map Room |
| Watchtower | `unclehowell/cedwyn-watchtower` | `5b4034ae6bccefd181a9f204dd377b42cca11765` | Prevent mobile clipping of Live record checks table |
| Ask the Archive | `unclehowell/cedwyn-chat` | `6b7482dab1056c2239fff19d5819636d9a8b9e32` | Improve coming-soon title, noindex and interim catalogue route |
| Disclosure Dartboard | `unclehowell/cedwyn-dartboard` | `6324039a04c659c45003b579e5885070bb280d21` | Align browser title with app name |
| Case Office | `unclehowell/cedwyn-app` | `2dd78ea103c63cb314b4d2705100773e3ec5927b` | Correct heading and document title |

The separate `cedwyn-hive` repository has a non-theme governance/tooling merge (#33) for append-only HubSpot TASK-body safety; it is not assembled as a site theme and is not included in this Pages trigger table.

Acceptance checks remain: the production workflow succeeds, the assembly report identifies the source commits above, the generated app routes are present, Old Bill's JSON data links resolve and parse, and the Docs catalogue includes EV-0629. Do not treat this log entry itself as evidence that those checks have passed.

## 6 December 2026 — Mr Wolf dedicated branch deployment

| App | Dedicated repository | Source branch | Change |
|---|---|---|---|
| Mr Wolf 4.1.4 | `unclehowell/cedwyn-mr-wolf` | `mr-wolf` | Build from the dedicated production branch; serve the same-origin tree and gauge JSON assets; exclude the legacy Cedwyn section branch |

Acceptance: production build succeeds; `_assemble_report.json` records `repo_branch: mr-wolf` and a source commit; `/mr-wolf/` reports v4.1.4; Tree and Gauge both load their JSON assets.

- 2026-12-19 familytree v0.7.0: common chrome, silhouettes, no GAP labels, living initial+birth year. Acceptance: live /familytree/ header/footer/menu visible, silhouette heads, no GAP text, living initial+year.
