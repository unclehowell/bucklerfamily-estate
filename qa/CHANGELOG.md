# Changelog — Great House Farm Q&A

## [0.4.0] - 2026-12-03

### Interface
- Replaced the long accordion layout with an operational dashboard using KPI summaries, a response-coverage gauge, a status donut, organisation bars and date-coverage bars.
- Added a searchable, sortable and paginated question register.
- Selecting a question opens an accessible detail modal with the complete recorded answer, metadata and source information.
- Kept the source statuses distinct, including not held, refused, redirected, pending, no reply, withdrawn, contested, statement only and open.
- Added root-path API routes at `/qa/api/qa.json`, `/qa/api/ask`, `/qa/api/mcp` and `/qa/api/graphql`.

### Data and provenance
- The dashboard merges the 19 October 2026 base snapshot with the correspondence supplement dated 3 December 2026.
- The released view contains 405 unique records: 362 base records, 43 additional records and 24 stable-ID status updates.
- Private email sources remain labelled as private correspondence, not public catalogue citations.
- The supplement is separately maintained and is not a live Gmail sync. Recorded dataset dates are retained and shown to readers.

### Hosting
- Canonical production path: `https://bucklerfamily.estate/qa/` on the main site.
- No separate Q&A hostname or subdomain is used.

## [0.2.0] - 2026-11-14

### Added
- `research/`: a page of six research questions drawn from public sources read on 13 and 14 November 2026 (neighbouring Coflein records, the Mathew family papers, the Plymouth estate plans, the published Cadw response ATISN 27021, the Ministry of Defence reply FOI2026/09019, and the May 1897 Marconi trials). Each gives the sources, what is not yet established and the records still to check.
- `research/questions.json`: the same six questions as data in the item shape of `kb.json` (`kind: case`).
- A link to the research page under the hall heading.

### Unchanged
- The original source snapshot dates are preserved. A UI redeploy does not relabel the source data as newly generated.

## [0.1.1] - 2026-10-24

### Improved
- Display a warning when the static knowledge-base snapshot is older than 72 hours.
- Keep the recorded generation date intact; do not imply that the snapshot was refreshed merely because the interface was rereleased.
