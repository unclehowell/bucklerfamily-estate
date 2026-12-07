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
