# Legal Wiki salvage and retirement — audit status

**Status:** In progress; no retirement or public publication yet.  
**Tracking:** [bucklerfamily-estate issue #166](https://github.com/unclehowell/bucklerfamily-estate/issues/166)  
**Audit date:** 7 December 2026

## Executive finding

The standalone Legal Wiki is substantially redundant as a separately maintained application, but it contains material that must be preserved before retirement. The existing Research Library, FCG case app, Forensic Assessments app and central catalogue already cover much of its content. The correct action is to reuse those canonical destinations, add catalogue records for genuinely missing items, preserve the original source repository, and only then replace the /wiki/ deployment with page-specific redirects or archival notices.

## Source inventory

Repository: [unclehowell/cedwyn-wiki](https://github.com/unclehowell/cedwyn-wiki), branch main.

- 2,223 Git tree entries; 1,146 files.
- 977 rendered HTML pages.
- 39 PDF files and 36 image assets.
- The repository's crawl report says all 977 pages fetched (133,963,336 bytes); 157/159 assets succeeded.
- Two PDF assets are missing:
  - `/wp-content/uploads/2025/10/Complaint-form-public-services-1.pdf&gt` — 404; the encoded suffix appears malformed.
  - `/wp-content/uploads/2026/03/Vento-bands-presidential-guidance-April-2026-addendum-1.pdf` — 404.
- The Wiki's derived `data/central.json` snapshot contains 523 catalogue IDs and identifies EV-0900 as the sole ID absent from the catalogue snapshot.

The original Wiki repository and history remain intact.

## Cross-application comparison

The machine-readable page crosswalk is `data/wiki-retirement/page-crosswalk-2026-12-07.json`.

| Comparison | Candidate matches | Meaning |
|---|---:|---|
| Research Library exact paths | 918 | Same page path exists; content parity not yet proven |
| Research Library unique basename matches | 3 | Candidate only |
| FCG exact slugs | 25 | Candidate case-app destination |
| FCG unique basename matches | 102 | Candidate only |
| Forensic institutional-review pages mapped to FA records | 61 | Strong institution/record match; page-level parity still required |
| Wiki pages with any Research/FCG path candidate | 942 / 977 | Not proof of full content parity |
| Wiki pages with no Research/FCG path candidate | 35 | Must be reviewed individually |

The Research Library README says its main branch mirrors the old Cedwyn research section, while the current main-site `split-repos.json` registers it as a split repo. Resolve this documentation/source-of-truth discrepancy before using Research routes as final redirects.

The 61 institutional review pages map to existing published FA records. Reuse those FA records and the `/forensic/` destinations; do not duplicate them.

The Docs repository contains a large non-indexed file set, so a zero HTML-path match is not evidence that it contains no corresponding material. The Nomenclature app and its two current slug candidates also require content-level checks.

## First content migration

Three records have been staged in the production D1 catalogue database `cedwyn-apps`, table `core_items`. All are **unpublished** (`public=0`) and have `core_changes` audit entries and typed `core_links`.

| ID | Migrated material | Supporting links | Publication |
|---|---|---:|---|
| OBS-0001 | Bute Lordship Courts at Llandough — evidence, venues and legal context | 5 | Hidden draft |
| OBS-0002 | 1987 Judgment Reconstruction Matrix | 4 | Hidden draft |
| EV-0900 | Archaeology: 1990 GGAT evaluation and 1994 excavation | 9 | Hidden draft |

The structured source payloads are under `data/wiki-retirement/drafts/`. EV-0900 was absent from the central catalogue despite being cited by the Wiki's snapshot; the source page contains a malformed metadata string, which is documented rather than silently propagated.

No record has been published. The catalogue's long-form renderer and public search behaviour must be checked before changing any `public` flag.

## Preservation rules

1. Preserve the Wiki repository, original blobs, source paths and history.
2. Keep source evidence separate from observation, interpretation and legal argument.
3. Retain all citations, source dates, uncertainty, counter-evidence and correction notices.
4. Do not treat manorial jurisdiction, court participation or archaeological context as proof of parcel title.
5. Do not copy the uploaded Dianetics book/PDF or private Dianetics-derived reasoning material into this project.
6. Do not silently drop missing attachments or redirect every Wiki page to the catalogue homepage.

## Remaining work before retirement

1. Inspect and classify all 977 pages, including the 35 without Research/FCG slug matches.
2. Compare candidate pages against their target content, not just filenames; record exact source-to-target mapping.
3. Reconcile all 39 PDFs and 36 image assets; recover or explicitly mark the two missing PDF files.
4. Review the three hidden catalogue records and verify their rendering, links and source text.
5. Identify any further unique legal analysis, chronology, title-chain matrix, nomenclature or institutional material and migrate it into existing canonical record types or new records as appropriate.
6. Build a complete page-level redirect map. Use precise 301 redirects where parity is verified; otherwise retain an archival notice with a working catalogue/search route.
7. Test legacy URLs, internal links, search, mobile layout and deployment.
8. Only after acceptance checks pass, remove the independent Wiki deployment/navigation entry. Do not delete the source repository.

## Current decision

**Retire the standalone Wiki application after salvage; retain its repository as the immutable historical source archive.** The retirement is not yet safe to deploy.


## 7 December 2026 — archive and catalogue integration

- Verified the source repository's pinned main commit: `9570d2177f33f593edeaf31baad2621f6b3d3e0e` (Git tree `5cf7ef961d5ca8f03b27bfdb96be9916cb9f1c92`).
- Preserved all 75 available PDF and image assets as exact Git blobs under `web/legal-wiki-archive/`; every copied binary blob ID matches the source inventory.
- Added a build-time archive copier that verifies and copies all 1,146 inventory entries (977 HTML pages, 39 PDFs, 36 images and 94 other documentation/data/runtime files). It fails the site build if the pin, count or any source/copy blob hash differs.
- Added archive-aware URL rewriting so links back to the original WordPress Wiki resolve within `/legal-wiki-archive/`, without injecting the live-app runtime into archived pages.
- Added a non-navigation `legal-wiki-archive` theme to the central static SQLite catalogue build, including full-text rows for each unique archived page artefact.
- Added build tests for all source blobs and central catalogue coverage: all 1,146 locations, 977 HTML pages, 39 PDFs and 36 images. Tests also require OBS-0013–OBS-0016 in the built catalogue.
- Structured four unique Legal Wiki controls as Level 2 observations: Bute lordship courts, 1987 judgment reconstruction, claimant standing, and Mary Williams estate evidence. Each links to existing Level 1 EV records and its original page in the archive.
- The archaeology item remains canonical as EV-0899 (formerly EV-0900); the old EV-0900 draft is not to be published as a duplicate.
- Two absent PDF URLs remain unresolved and are explicitly marked missing, not recovered.

### Still required before the separate Wiki app can be purged

1. Run the full GitHub Actions build and resolve any failures from archive rewriting, privacy scrub, link guards, section database generation or Pages file limits.
2. Test the live deployed `/legal-wiki-archive/` route on desktop and phone; test representative HTML pages and all PDF/image downloads.
3. Verify the four observations display in the Level 2 catalogue and their linked EV rows resolve.
4. Audit every old Wiki route and produce explicit redirects to the matching archived page or canonical catalogue record; do not rely on path similarity alone.
5. Review the 35 pages without Research/FCG candidates and the remaining 942 candidate pages for proper destinations and content parity; the full archived content is preserved even where a duplicate exists.
6. Verify embedded/internal links, media and historical citations from the archive after the root build rewrites them.
7. Decide separately whether the missing PDFs can be recovered from another source; their absence does not block preservation of the rest but must remain visible.
8. Keep `cedwyn-wiki` and its Git history intact as the source-of-record archive. This task does not authorise repository deletion.
