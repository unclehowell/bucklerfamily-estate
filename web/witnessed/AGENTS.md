# AGENTS.md — Witnessed (`/witnessed/`)

Agent operating notes for this webapp. `agent.md` in this folder is the same
document for tools that look for that filename; keep both in step.

## Purpose

18-month witnessed statements for bucklerfamily.estate: witnessed / suspected /
unproved, per statement, with institutions, months and unanswered questions as
gauges/bars on the landing. Statement text in modal only. Printable affidavit
layout per statement.

## Hard rules

1. **Suspected, not alleged.** No copy, title, data or print output presents
   fraud, dishonesty, misfeasance, negligence or incompetence as a finding.
   Those words appear only as the owner's suspected characterisation to be
   tested, in the suspected section, with the banner/note intact.
2. **Owner approves final text before public live.** Owner directed the
   webapp 2027-01-02 19:00 GMT; v0.1.0 preview carries all 35 statements
   for his review. Do not invent placeholder statements; do not soften or
   remove owner statements beyond the discipline in rule 1.
3. **Three sections stay separate.** Witnessed = directly witnessed /
   record-shown only. Suspected = characterisation to be tested. Unproved =
   what is missing + the settling record. Never merge into one narrative.
4. **Sources exact.** Every statement: `sourceRef` and, where available, a
   direct `catalogueRef` record link — never a search link.
5. **Privacy.** Living people initial + birth year only; no private
   correspondence text, personal data or CRM IDs in public files. Nothing
   from Proton Mail, ever.
6. **Dashboard lock.** Landing = gauges/bars + filters + cards (title/meta
   only). No text walls on landing; statement text in modal/selection only.
7. **Header/footer/theme gate.** Never show a preview/live page without the
   standard bucklerfamily.estate header thirds, footer version/as-of and
   matched dark/light theme. Visual-check rendered output first.
8. **Rigid update SOP.** One pending PR per repo (update it, never a parallel
   PR), Cloudflare preview presented before deploy, CHANGELOG entry,
   README + AGENTS.md/agent.md updated if needed, semver +0.0.1 per
   rerelease, rollback possible. Auto-accept only after 4 hours idle with no
   updates — and rule 2 still applies to statement text regardless.
9. **No URL until live and rendered-verified.** Queued/prepared/merged is not
   live. A preview link is presented as a preview, never as live.
10. **Approval guardrail.** Do not demand owner approval more than once per
    25 minutes; bundle everything into one ask via the approval-guardrail
    ledger. Prepare-only/background work makes no approval demand at all.

## Data

`statements.json`: 35 statements, each witnessed[] / suspected[] /
unproved[] / unansweredQuestions[], types[], sourceRef, catalogueRef,
status, version. Validate JSON and the inline JS (`node --check` on the
extracted script) before any PR update. Empty `statements: []` must always
render the graceful empty state with zeroed gauges — never guessed numbers.

## Print

The affidavit layout is a template: unsigned, unsworn, suspected-not-alleged
note and statement-of-truth/signature lines included. Never describe a printout
as a sworn affidavit unless it has actually been sworn/affirmed.
