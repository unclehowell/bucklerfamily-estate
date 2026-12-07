# Legal Wiki salvage drafts

This folder preserves working migration payloads and their source provenance. The source repository remains intact.

## Canonical Level 2 observation IDs

- `OBS-0013` — Bute lordship courts at Llandough: venue, participants, archive leads and the strict distinction between manorial jurisdiction and parcel title.
- `OBS-0014` — 1987 BP v Buckler judgment reconstruction matrix.
- `OBS-0015` — claimant-standing register; remedy-specific claimant identification and missing evidence.
- `OBS-0016` — Mary Williams estate, identity, title and successor evidence checklist.

The first two were drafted earlier under provisional file names `OBS-0001` and `OBS-0002`. Those identifiers already existed in the central Level 2 register and were not suitable for these records. The canonical records are now appended to `data/observations.json` using fresh IDs 0013–0016. The older JSON payload files remain as historical working drafts and must not be imported under their old IDs.

## Archaeology cross-reference

The archaeological chronology formerly labelled `EV-0900` is represented in the current catalogue by `EV-0899`, whose migration metadata says “formerly numbered EV-0900”. The source Docs edition and the original Legal Wiki page are retained in the pinned archive. The hidden D1 `EV-0900` draft is not to be published as a duplicate.

## D1 staging is not the central static catalogue

Earlier hidden D1 rows were staged under provisional IDs. They are separate from the central static SQLite catalogue built from the compiled site. The D1 rows remain unpublished and are not evidence of public visibility. The authoritative migration path is the structured Level 2 source data plus the archived source pages/assets ingested into the central static catalogue. Do not publish any D1 record until IDs, renderer, links and public-safety review are complete.

## Publication / purge gate

Do not purge the Legal Wiki Pages app or source repository until:
1. The build reproduces every file in the pinned source inventory and verifies its Git blob SHA.
2. The central SQLite catalogue contains all archive files, media and full page-text rows, with automated count and search checks.
3. Level 2 observations and every linked Level 1 reference resolve.
4. The EV-0900 → EV-0899 identity is consistent; no duplicate is made public.
5. Every legacy Legal Wiki URL has a tested destination; no path-only match is treated as parity.
6. Privacy, mobile layout, accessibility, full-text search and static asset loading checks pass.
7. The source repository and Git history remain preserved independently of the webapp purge.
