# Peekaboo

Records found despite their labels: records about Great House Farm / Tŷ Mawr, Llandough and its neighbours that turned up
where a catalogue, a label or a reply said they were not. Each entry gives what the label said, what was there, who found it
(us, or the holder on a fresh check) and when. Served at `/peekaboo/` (apex `bucklerfamily.estate/peekaboo/` through the
apex router; no route of its own).

## Scope
- **Peekaboo**: records that were already mislabelled, misdescribed, misplaced, or said not to be there, whoever found them.
- **That Old Chestnut** (`/that-old-chestnut/`, slot 38): the wording of replies from 2025 onwards, read line by line.
  Records that fit both appear in both and link to each other (TOC-F01, F02, F03, F05).

## Its own database
`data/peekaboo.json` holds only the fields this page shows. It is pulled from the central evidence catalogue
(`data/core/records/*.json` on `unclehowell/bucklerfamily-estate`, refs main + core/peekaboo-records overlay) by `tools/peekaboo_sync.py`:
- every record whose `scope.tags` carries `peekaboo` is picked up automatically;
- records listed in `tools/picks.json` are added by hand, with the short "said / found / why" lines;
- missing or non-public records are left out and listed under `skipped`.
The sync also renders the entries and the notices into `index.html` (between the `PEEKABOO` markers), so the page reads with
no JavaScript and agents can read plain HTML. `data/notices.json` holds the correction notices (draft text only).

```
python3 tools/peekaboo_sync.py                                        # main only
python3 tools/peekaboo_sync.py --ref main --ref core/peekaboo-records # overlay an unmerged catalogue branch
python3 tools/peekaboo_sync.py --core <checkout>/data/core/records    # local checkout
```
First run: 3 Nov 2026, refs `main` + `core/peekaboo-records` (PR #141): 6 entries, 3 notices, nothing skipped.
After PR #141 is merged, run it against `main` alone and commit `data/peekaboo.json` + `index.html`.

## Hallmarks
- Standard header and burger (`ghf-boot.js`), day/night theme from the header toggle (`html[data-ghf-mode]`), the Garden banner
  (loaded by `ghf-boot.js`, the one site-wide promotion), its number in the carousel comes only from the shared header
  (`/webapps/index.json`); the page never hard-codes it (bucklerfamily-estate#141).
- Header ‹ › step to the previous and next webapp in the one shared list.
- Agent guest book in the footer: injected by the site build (collapsed by default, rows from this branch's commit history).
- Version v0.1.0, changelog table in the ⓘ modal and `CHANGELOG.md`, release tag `peekaboo-v0.1.0`.
- WebMCP tools `peekaboo_list`, `peekaboo_record`, `peekaboo_notice`, `peekaboo_status` (read-only), manifest `.well-known/mcp.json`, instructions `agent-instructions.md`.
- Dashboard-first landing (v0.4.0): gauges/bars/rows counted from the slice at load, modal detail, full text collapsed below.
- Drop guard: the sync refuses to write if a shown record would disappear (two records live only on the overlay branch).
- `data/slice-manifest.json` fingerprints every claimed record; client cache stale-while-revalidate.
- Flywheel: 6-hourly sync + weekly health check raising one issue; see `FLYWHEEL.md`. Guide: `docs/peekaboo-guide-v0.1.0.md` (+ PDF; Docs/Library copy queued for cedwyn-docs).
- Mirror: https://unclehowell.github.io/cedwyn-peekaboo/ (gh-pages branch, same tree, pushed every release).

## Evidence
`evidence/` keeps the dated copies read on 3 Nov 2026 01:34 UTC for the Newman entry: the Internet Archive item metadata JSON
and the item's MARC, Dublin Core and meta files. The Wayback Machine does not capture archive.org pages, so no Wayback copy
exists.

## Editorial
Facts and dates only; role titles, no officers' names; internal links only; the sync's word gate runs on every output.
