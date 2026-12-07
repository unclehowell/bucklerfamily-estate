# Legal Wiki salvage drafts

These JSON files preserve the structured migration payloads for two Legal Wiki pages. Both proposed observation records have now been inserted into the production catalogue database as **unpublished drafts** (`public=0`). They are hidden from the public catalogue; no legal analysis has been published by this migration step.

## Staged records

- `OBS-0001-bute-lordship-courts-llandough.json` — source-led research synthesis on Bute lordship courts, reported venues and archival limits. Preserves the distinction between manorial jurisdiction and parcel title; links EV-0243, EV-0283, EV-0278, EV-0238 and EV-0614.
- `OBS-0002-1987-judgment-reconstruction-matrix.json` — working matrix for reconstructing BP v Buckler from pleadings, evidence, submissions, judgments, appeal papers and later material. Links EV-0073, EV-0074, EV-0076 and EV-0080.

## Publication gate

Do not change either record to public until:
1. Its source page and revision are verified against the preserved Wiki repository.
2. Every linked catalogue ID and destination resolves to the intended record.
3. Source wording, interpretation, uncertainty and counter-evidence remain distinct.
4. The catalogue's actual record renderer has been checked for the proposed `observation` structure and long-form detail fields.
5. A reviewer confirms the public-safe text and corrects any stale conclusions.

The production D1 rows are audited in `core_changes` and linked through `core_links`. The source Wiki repository remains the immutable source for the original page. These records are staged, not published, and the original source pages remain intact until the acceptance criteria in issue #166 are met.
