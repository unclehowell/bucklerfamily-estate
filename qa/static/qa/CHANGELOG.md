# Changelog — Great House Farm Q&A

## [0.3.1] - 2026-12-03

### Added and corrected
- Expanded the curated correspondence supplement to 43 additional Q&A records.
- Added Audit Wales, Lloyds Banking Group Archives, Open Spaces Society, Collections Trust and Llandough Community Council responses, plus three Welsh Government attachment-only response records awaiting document review.
- Applied 24 stable-ID status updates to existing Vale of Glamorgan Q&As: 00210772 and 00211463 were reactivated with an 11 December update target; 00211483, 00211484 and 00211557 remain withdrawn.
- Added a withdrawn record for Vale request 00211722 and made the withdrawn status filterable.
- Browser, JSON, ask, MCP and GraphQL APIs now merge status updates by stable ID rather than duplicating existing questions.


## Release wiring — 3 December 2026
- Production target: `qa-datro.bucklerfamily.estate` via Cloudflare Pages project `datro-qa`.
- Source of truth: `unclehowell/cedwyn-qa`, branch `main`, Pages root directory `static/qa`.

## [0.3.0] - 2026-12-03

### Added
- A curated correspondence addendum with 29 new or updated Q&A records reconciled against Gmail through 3 December 2026.
- New coverage for RICS, Historic England, BGS, Dŵr Cymru, the Local Government Association, Glamorgan Archives, Lambeth Palace Library, The Postal Museum, Defra, IHBC, and recent follow-ups to Heneb, Cadw, the Museum, MOJ and MHCLG.
- Explicit pending status and due dates for unanswered items; acknowledgements are not presented as substantive answers.
- Private email sources are visibly labelled as private correspondence and not represented as public catalogue citations.
- Browser search, /api/qa.json, /api/ask, /api/mcp and /api/graphql now merge the supplement with the base dataset.

### Important data provenance
- The base kb.json snapshot remains dated 19 October 2026 and is not silently relabelled as newly generated.
- The new supplement is dated 3 December 2026. The daily agent still does not read Gmail; the supplement is maintained separately until correspondence is ingested into the public catalogue.

## [0.2.0] - 2026-11-14

### Added
- research/: a page of six research questions drawn from public sources read on 13 and 14 November 2026 (neighbouring Coflein records, the Mathew family papers, the Plymouth estate plans, the published Cadw response ATISN 27021, the Ministry of Defence reply FOI2026/09019, and the May 1897 Marconi trials). Each gives the sources, what is not yet established and the records still to check.
- research/questions.json: the same six questions as data, in the item shape of kb.json (kind: case).
- A link to the research page under the hall heading.

### Unchanged
- kb.json and api/qa.json are not edited in this release; their generation dates stand.

## [0.1.1] - 2026-10-24

### Improved
- Display a clear, accessible warning when the static kb.json snapshot is older than 72 hours.
- Keep the recorded generation date intact; do not imply the snapshot was refreshed merely because the UI was rereleased.

### Validated
- The 19 October 2026 knowledge base contains 362 records with unique IDs, all required question/answer/status fields and at least one source reference each. Status counts sum to 362.
- Deployment still generates /api/qa.json from the shared bpvsbuckler export and retains its UID, syntax and live smoke checks.
