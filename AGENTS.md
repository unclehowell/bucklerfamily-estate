# Agent operating contract — durable work tracking

This file is a standing instruction for every human or automated agent working in this repository or on bucklerfamily.estate.

## 0. Load the owner's standing corrections first

Before drafting email, changing or releasing a webapp, or researching, read https://raw.githubusercontent.com/unclehowell/cedwyn-spill/main/lessons/graph.json (or call MCP `spill_lessons` once deployed). Meet every rule whose `surfaces` include `all` or your kind of work. Before finishing, check each `done_when` and report any you could not meet. The approval gates below still apply.

## 1. No actionable recommendation may be left in chat only

Before presenting an actionable recommendation, proposed investigation, defect, improvement, follow-up, or valuable research lead:

1. Search the relevant GitHub repository's open and recently closed issues and the connected HubSpot TASK records for an existing canonical record.
2. If a matching record exists, add a comment/update with the new evidence, rationale, concrete next action, dependencies and acceptance criteria. Do not create a duplicate.
3. If no matching record exists, create a GitHub issue in the relevant repository. Create/link a HubSpot TASK where it is useful for assignment, reminders, CRM workflow or cross-agent coordination.
4. Include the canonical issue/task URL or ID in the response.
5. If the write fails or the relevant connector is unavailable, state plainly that the recommendation is not lodged. Never imply that an unrecorded suggestion is safely handed off.

A suggestion is actionable if another agent could investigate, decide, build, verify, contact, monitor or otherwise progress it. Record worthwhile ideas for deliberation even when implementation is not yet approved; label them as proposals and identify the decision required.

## 2. Every task must be executable and verifiable

A task/issue should contain, as applicable:

- Why it matters and the evidence/source that prompted it.
- One concrete next action.
- Responsible role or agent (do not invent an individual assignee).
- Status and dependencies/blockers.
- Acceptance criteria describing observable evidence of completion.
- Links to related issues, HubSpot tasks, commits, pull requests and source records.

Agents must comment when they start, discover a blocker, change scope, complete a meaningful step, or verify completion. Keep a concise audit trail. Do not close a task merely because it was suggested, drafted, committed or merged; verify the intended result and record evidence.

## 3. Deduplication and canonical records

Search before creating. Prefer one canonical GitHub issue per coherent workstream and a linked HubSpot TASK when CRM assignment or workflow is needed. Update the canonical record rather than creating parallel copies. When duplicates are found, preserve evidence/history and cross-link before closing or consolidating.

## 4. Privacy, safety and owner approval

- Public GitHub issues must be safe for a public repository. Do not include private correspondence, personal data, account identifiers, credentials, security-sensitive details or confidential CRM content.
- Use a suitably restricted HubSpot task or other approved private record for sensitive matters; link publicly only to a sanitized summary.
- Keep the owner's approval gates for external sends, spending, irreversible changes, production deployments, merges where approval is required, and publication of potentially identifying allegations.
- Distinguish established facts, source statements, working theories and unresolved questions. Do not promote a hypothesis into a fact.

## 5. ChatGPT and agent handoff

Any assistant/agent that proposes work must lodge it first or update an existing record in the same working session. Responses must say what was actually recorded and link it. Do not end with a list of "things to do" that exists nowhere in the tracker.

When a user asks for broad or retrospective follow-up, search the available history and task systems, deduplicate, and create a register of recovered suggestions with one of these dispositions:

- LINKED TO EXISTING TASK
- NEW TASK CREATED
- COMPLETED WITH EVIDENCE
- OWNER DECISION
- NOT ACTIONABLE (with reason)

Do not claim exhaustive recovery unless the relevant history and systems were actually searched.

## 6. Self-constructing research workflow

For FOI/EIR/SAR replies, archive responses, emails and new discoveries, the intended workflow is:

intake -> preserve source -> extract claims, dates, entities and records -> assess provenance and confidence -> compare with existing catalogue/chronology -> identify gaps and new questions -> create or update canonical tasks -> prepare follow-up drafts subject to owner approval -> update the evidence catalogue/site through reviewed changes -> verify the deployed visitor-facing result.

Agents must not infer legal conclusions or parcel identity from weak matches. Each generated follow-up question should point to the evidence gap that justifies it. External correspondence and publication remain approval-gated.

## 7. Completion report

A completion report must identify the task, work performed, files/commits or external records changed, tests/verification performed, remaining limitations and next action. A task remains open if its acceptance criteria are not met.

## 8. Splash release SOP (rigid, owner instruction)

The apex splash is `/` on `bucklerfamily.estate` (source `tools/splash.py`; workflow `publish-splash.yml` publishes `index.html` to the `site` branch). This procedure is rigid. Bypass only on the owner's express instruction.

- Changes go through a pull request. Do not open a parallel PR while one is pending; update the pending PR.
- Every PR carries the version bump, `CHANGELOG.md`, and the README and agent.md notes in the same PR.
- Every PR carries a Cloudflare preview URL. Show it to the owner before any deploy. No production deploy without owner approval.
- State the rollback in the PR.
- Semver: +0.0.1 per release (splash 1.3.1 is staged). Do not bump again unless the scope changes.
- After merge: complete the release (semver, CHANGELOG, release notes) and verify the apex `/` and the mirror.
- Auto-merge only after 4 hours idle with no activity; any activity resets the timer. Owner approval still gates merge and deploy.
- Muse is a messenger. The Muse Chats API is unpublished and has no endpoint. Once it is published, adopt it and add a WebMCP manifest.
