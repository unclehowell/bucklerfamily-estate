# Kissed Frogs intake — review branch only

This branch is a staging lane for fixed-field screening proposals. It is not the public Kissed Frogs register and does not feed the central catalogue.

## Rules

- Store proposals as JSON files in this directory, validated against this directory's `intake.schema.json`.
- Keep one batch per file. Use the source reference as the proposal key.
- Preserve exact source URL, repository, series/reference, search batch, place wording, scope reason, evidence limits and known ambiguity.
- State clearly when a record is catalogue-only and no image/original was inspected.
- Use `review_status: "pending"`, `final_catalogue_id: null`, and `public: false` until a separate reviewer decision is recorded.
- Do not assign a KF identifier in this lane. Final catalogue IDs are assigned only during a separate, reviewed change to `data/core/records/screening.json`.
- Ambiguous items stay in `ambiguous_not_excluded`; they are not added as exclusions.
- The CMS compartment is restricted to this branch and this directory. It has `nobuild: true`: no Pages build or public view update is triggered.

## Initial batch

`ll-probate-exclusions-2026-11-27.json` contains 51 TNA Discovery LL-series exclusions transcribed from the existing public issue. It does not include the three ambiguous refs held out in the issue. The batch is catalogue-only and is not a finding on title.
