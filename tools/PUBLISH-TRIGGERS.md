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

# Publish trigger ledger

This file is deliberately metadata-only. A change under tools/ triggers the BucklerFamily.estate site build, which assembles the dedicated application repositories listed in split-repos.json. Never add email text, private names, contact details, case identifiers, or case evidence here.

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
