# Witnessed — 18 Months (`/witnessed/`)

Version **v0.1.0** · as of **2027-01-02** · preview for owner review, **not live**

A bucklerfamily.estate webapp for witnessed statements covering the last
18 months: what was witnessed, what is suspected, and what remains unproved —
kept in separate sections, statement by statement.

> **Suspected, not alleged.** Nothing here is a finding. Misfeasance,
> negligence or incompetence appear only as the owner's suspected
> characterisation, to be tested against records.

## What it does

- Landing is gauges/bars only (dashboard standard): **statements**,
  **institutions**, **months covered** (of 18) and **unanswered questions**,
  plus a witnessed / suspected / unproved bar breakdown.
- Filters by **institution** and **type** (witnessed / suspected / unproved).
- Statement text appears only in a **modal** on selection, split into
  Witnessed / Suspected / Unproved, with unanswered questions and source.
- **Printable affidavit layout** per statement (print CSS): only the affidavit
  template prints. It is unsigned and unsworn unless signed and sworn/affirmed
  before a person authorised to administer oaths.
- Data loads from `statements.json`; an empty or missing file shows a graceful
  empty/error state — numbers are never guessed.
- Standard bucklerfamily.estate header (thirds: brand / Cymraeg · Patagonia ·
  Translate / theme), footer with version + as-of, dark/light theme
  (system preference first, toggle stored locally), glass gauge/bar styling.

## Files

| File | Purpose |
|---|---|
| `index.html` | Self-contained page (CSS + JS inline; only external fetch is `statements.json`) |
| `statements.json` | Data: all 35 institution statements v0.1.0 (witnessed / suspected / unproved / still unanswered) |
| `README.md` | This file |
| `CHANGELOG.md` | Release history |
| `AGENTS.md` / `agent.md` | Agent operating notes for this webapp |
| `QUEUED-PR.md` | Exact queued PR + GitHub issue text (prepare-only; nothing pushed) |

## Data

Each statement has a stable `id`, `date`, `institution`, `type`/`types[]`
(delay, refusal, not-held, destroyed-records, vexatious-label, apology-late,
partial-disclosure, cost-deflection, preservation-refused, not-overdue,
not-yet-asked), neutral `title`, three separate lists (`witnessed[]`,
`suspected[]`, `unproved[]`), `unansweredQuestions[]`, `sourceRef`,
`catalogueRef`, `status` and `version`. Owner directed the webapp
2027-01-02 19:00 GMT; preview is presented for his review before live.

## Content discipline

- Suspected, not alleged — banner on the page and on the printed layout.
- Witnessed / suspected / unproved never merged into one narrative.
- Misfeasance / negligence / incompetence only as the owner's suspected
  characterisation to be tested.
- Living people: initial + birth year only (public officials in role excepted
  only on owner direction).
- No private correspondence text, personal data or CRM IDs in public data.
- **Owner approves the final text of every statement before public live.**

## Run locally

```sh
cd webapp && python3 -m http.server 8000   # then open http://localhost:8000/
```

(`fetch("statements.json")` needs http(s); opening via `file://` shows the
graceful error state by design.)

## Release

Rigid SOP: one pending PR per repo, Cloudflare preview presented before
deploy, header/footer/theme visually checked, CHANGELOG + README/agent docs
updated, semver +0.0.1 per rerelease, auto-accept only after 4 hours idle
with no updates — and for this route, owner approval of final statement text
before anything goes public/live. Exact queued text: `QUEUED-PR.md`, updated in the PR to carry the 35
statements for owner preview review.
