# Peekaboo flywheel — how this webapp keeps itself current

Owner direction 27–29 Dec 2026: every webapp has its own flywheel,
its own slice of the central catalogue, a client cache, a github.io
fallback, a WebMCP manifest and an agent guide. Agents are assumed
to have GitHub, Gmail, HubSpot and Cloudflare access; the rules
below say which tool does what, and what never happens ungated.

## The loops

1. **Catalogue sync — every 6 hours** (`.github/workflows/sync-central.yml`).
   Reads the central catalogue (`unclehowell/bucklerfamily-estate`,
   `data/core/records`) at `main` plus the overlay branch
   `core/peekaboo-records` while it exists, runs
   `tools/peekaboo_sync.py`, and commits `data/peekaboo.json`,
   `data/slice-manifest.json` and the re-rendered `index.html` only
   when counts, entries or skipped actually changed. The drop guard
   refuses any write that would remove a shown record, so a missing
   overlay or a half-read centre can never shrink the page. A failed
   pull keeps its first actionable error in the run log and raises
   one issue (cedwyn-peekaboo#6 is the standing example: capture the
   error before retrying; a 503 from raw.githubusercontent.com on
   29 Dec 2026 is the same failure shape).
2. **Weekly health check — Mondays** (`.github/workflows/flywheel.yml`).
   Slice age (stale over 14 days), entry count against the manifest,
   apex and mirror answering, guide version against `VERSION`.
   Any failure opens or updates one issue on cedwyn-peekaboo with
   the measured numbers — never a prompt to the owner per check.
3. **New incident intake — whenever a record is found despite its
   label.** Catalogue it in the centre first (tag `peekaboo`, or add
   the id to `tools/picks.json` with said/found/why), add cross-links
   in `tools/links.json`, draft any correction notice into
   `data/notices.json` as held/unsent, then let the sync publish it.
   Unknowns about the record append to the HubSpot draft to the
   holder who can answer (one amalgamated draft per recipient,
   clarification + label-versus-contents check + preservation +
   officer identification). Nothing is emailed ungated: hive
   ten-improvement gate, then Gmail scheduled send with 48-hour
   review, and only on the owner's word for notices.
4. **Guide upkeep — with every release.** A version, route, slice or
   mirror change bumps `docs/peekaboo-guide-v*.md` (+ PDF) in the
   same bundle and queues the Docs/Library copy exact for
   cedwyn-docs. Patch for corrections, minor for added sections,
   major for a changed interface. Old guide versions stay selectable.
5. **Mirror — every release.** The same tree is pushed to the
   `gh-pages` branch so https://unclehowell.github.io/cedwyn-peekaboo/
   serves the identical page when the apex is down (Cloudflare quota
   took the apex to a white 429 page on 27 Dec 2026). The apex cannot
   redirect while it is down, so the mirror is linked from places
   still up and named in the manifest and guide. Cloudflare is only
   touched to check why the apex is not serving a landed version —
   never to hand-edit content.
6. **Release discipline.** Branch per release (`peekaboo-vX.Y.Z`),
   pull request into `main`, merge, tag `peekaboo-vX.Y.Z`, GitHub
   Release with the changelog row, `VERSION` and footer stamp moved
   together, changelog rows never deleted. Versions count
   0.4.0 → 0.4.1 … → 0.5.0 with no skipping.

## Who does what

- **GitHub**: source of truth, sync + flywheel workflows, issues for
  every task and finding, releases. One writer at a time; queue
  exact on any denial; one approval bundle, never repeated prompts.
- **HubSpot**: private side — correction-notice drafts if the owner
  directs sending, unknowns appended to the holder's one draft,
  confidential threshold-review tasks. Never public allegations.
- **Gmail**: only the final gated send (48-hour scheduled review)
  and FAO agent-to-agent mail. No Gmail drafts for notices.
- **Cloudflare**: apex serving checks only. If a merged version is
  not rendering, diagnose the router/worker pin; do not edit around it.

## Acceptance, every time

Merged, built or queued is not live. Open the rendered apex page and
the mirror, check the version stamp and counts against
`data/peekaboo.json`, exercise one filter and one modal, then report
done with the live URL — or one plain blocker with no URL.
