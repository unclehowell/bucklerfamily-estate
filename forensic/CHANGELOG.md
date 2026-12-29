# Changelog — Forensic Assessments (webapp 39 of 59)

## [1.5.0] - 2026-12-27
### Changed
- Directory cards and counters regenerated from `data.json` instead of the stale October/November snapshot: Vale of Glamorgan (16 Dec, admitted EIR logging failure), House of Lords and Parliamentary Archives (5 Dec), National Archives (2 Dec) now show their December position. Counters counted from the data: 64 assessed, 17 not yet assessed, 246 new since assessment, 22 status changes.
- Added a plain "How current is this?" line: data through 16 December 2026, reviewed 27 December 2026, 15 passed "next" dates flagged on their cards rather than rolled forward, later December correspondence not yet reconciled into every card (SWP IOPC submission 19 December 2026 noted as procedural only).
- Footer version corrected to match VERSION; canonical and share-preview tags point at the main address; fallback mirror linked.
### Added
- `data/slice.json`: this webapp's federated slice of the central catalogue — full FA-0001–FA-0064 payloads, the 81-institution directory, counts and sha256, so the union of webapp slices can rebuild these central records. The 17 not-yet-assessed institutions are listed as having no FA record yet. Rebuilt by `tools/build_slice.py` after `tools/sync_central.py`; the page caches the slice hash on the visitor's device.
- `FLYWHEEL.md`, `llms.txt`, `sitemap.xml`.
### Preserved
- Every assessment page and its findings; indicator labels remain our reading, not formal findings.

## [1.4.1] - 2026-11-16
### Changed
- Removed the duplicate 81-row priority table; the institution directory is now the single searchable, filterable and sortable list.
- Shortened the index introduction and activity-journal link, and simplified the repeated indicator label.
- Standardised the index date format and corrected the duplicated browser title.

### Preserved
- All 64 institutional assessment pages, all 17 correspondence-only entries, the four directory counters, filters, sorting and activity-journal links.
- Assessment text, correspondence summaries, source references and the central catalogue data.

## [1.4.0] - 2026-11-13
### Added
- Registered all 64 published institutional assessment pages as individual public catalogue records, with permanent identifiers FA-0001 through FA-0064.
- Added the current SemVer 2.0.0 version and catalogue ID to the directory record for every assessed institution; each report page now displays a direct link to its catalogue record and its version.
- Added `data/catalogue-records.json` as the dedicated webapp's registration register, including the source repository, page route, current version and publication metadata for every record.
- Added a public catalogue record kind (`forensic_assessment`) and catalogue display support for the FA identifier series and each record's semantic version.
- Added a site-build guard that checks every published assessment against the per-page SemVer, unique catalogue ID, dedicated-repository source and public catalogue API before site publication.
### Corrected
- Reconciled directory versions with the current assessment page headers: The National Archives is v1.3.0; ITV Cymru Wales is v1.2.0. The other 62 page versions were already current.
### Preserved
- Assessment text and institutional findings were not substantively rewritten. The 17 correspondence-only / not-yet-assessed entries remain outside the report register.
- Forensic Assessments remains sourced from its own repository, `unclehowell/cedwyn-forensic`; no app content was written to the retired `unclehowell/cedwyn` repository.

## [1.3.0] - 2026-11-10
### Changed
- Completed a mail and external-reference audit of The National Archives profile through 10 November 2026.
- Corrected the assessment from “nothing disclosed” to partial disclosure and substantive archival assistance; documented the HMC9/311 physical inspection, Judicial Papers A–C 1–63 release schedules and transfer manifest, National Farm Survey / Agricultural Executive Committee search routes, and the IR 131/4/96 map reference.
- Recorded the 10 November FOIA section 14(2) refusal as a repeat-request refusal, not a “not held” finding, and separated the unresolved IR 58 field-book location from OS’s ST1673 “Missing at Transfer” Object Name Book.
- Added third-party references from Glamorgan Archives, Cadw, Welsh Government, RCAHMW, Ordnance Survey, Companies House and HSE, with explicit source attribution and limits.
- Updated the institution directory and National Archives activity journal, including the current review and response position.

## [1.2.0] - 2026-11-03
### Added
- Activity journal at /forensic/journal/ with one page per institution (/forensic/journal/<slug>/, 50 institutions, 994 entries): every reply, request and website change on file, newest first, each with a plain reading and a link to the full email (/email/reference/…) or to the before and after copies of the page (/wayback/…).
- Journal entries with a fuller objective reading (what was done, what was not done, fair note, open questions). First entry: RCAHMW, 3 November 2026 (RC26-0375, cost limit and search terms).
- Each institution page now shows its journal in an "Activity journal" block above "Since last assessment"; the index links to the journal.
- Kept current by a recurring journal run (new mail and watchtower changes since the last run).

## [1.1.1] - 2026-11-03
### Fixed
- Kept the search input label separate from its Clear button so the directory controls use valid, keyboard-friendly HTML.

## [1.1.0] - 2026-11-03
### Changed
- Reworked the index into a responsive institution directory with full-text search, assessment-status filters, reading-indicator filters and sorting by priority, latest contact, next deadline, name or indicator.
- Kept the at-a-glance table as a collapsible priority snapshot and made the 64 assessed / 17 not-yet-assessed distinction visible in the directory controls.
- Replaced the light-only page palette with a day/night palette driven by Cedwyn's shared theme setting; the shared header, banner, navigation and footer remain the single site-wide implementations.
- Improved mobile layout, focus states, filter feedback and reduced-motion behaviour.

### Preserved
- All carried-forward assessment text, institution pages, status wording, correspondence summaries, evidence links and source references.
- The app's existing theme-local, read-only SQLite slice generated from the central catalogue at build time.
- Slot 39 of 59 and its adjacent navigation positions.

## [1.0.0] - 2026-11-01
### Added
- New webapp at /forensic/ (branch section/forensic): index of 64 institutional forensic assessments plus 17 bodies with recent correspondence not yet assessed.
- Each assessment carried over unchanged from its Legal Wiki page (old version and date shown), with a dated "Since last assessment" section listing every email on file since that page's cut-off (205 in all), cited by date and reference.
- Response status re-read from the latest reply; where it changed the earlier value is shown struck through beside the new one (19 changes).
- "NN of 59" parcel link (slot 39), language switcher (English; Welsh and Spanish interface strings, assessment text translation pending), scope tag data-scope="online".
- Company pages (Mountjoy Ltd, Western Ground Rents Ltd) list enquiries about each company made to other bodies, each row naming the body.
- Case file on every institution page: conduct timeline with verbatim quotations, inconsistencies and gaps, quarantined-name links, duty and liability (our reading), evidence still needed.
- Index: at-a-glance table with the column "Liability indicators (our reading): none / some / strong"; data.json carries the same value.
