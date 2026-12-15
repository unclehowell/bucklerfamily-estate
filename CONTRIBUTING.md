# Contributing to Cedwyn

**Start at the Cedwyn Academy** at /academy/ for editorial rules, chronology, the self-test and technical references. It is a guide and discovery layer, not the authoritative project work queue.

**REPO SPLIT (5 Nov 2026):** durable webapps each have their own repository and that repo is the source of truth. Before editing a webapp, read **[docs/REPO-SPLIT.md](docs/REPO-SPLIT.md)** and [\`split-repos.json\`](split-repos.json). Clone the separate repo; do not open feature PRs against the old monorepo theme branches for apps in \`split-repo\` mode. Site-wide work still goes to \`main\` on this repository.

## Research and evidence-source discovery

The repository split applies to research and records audits as well as code changes. A partial search of the central site repository or the retired monolith is not enough to conclude that a source, accession, object, attachment or record is absent.

Before an agent reports that something is missing:

1. Read `README.md`, [`docs/REPO-SPLIT.md`](docs/REPO-SPLIT.md), `split-repos.json` and the relevant theme/route manifest on the current `main` branch.
2. Identify the relevant active repositories from the manifest. Search the canonical catalogue and every relevant active split-app source; do not substitute the old monolithic repository for those sources.
3. Record the default branch and commit inspected. Use GitHub code search to discover candidate files, then read the actual files and relevant catalogue/API/generated SQLite output. Search-index excerpts alone do not establish absence.
4. Classify each result: canonical public catalogue record, active app-source page, generated read-only view, unpublished staging/draft, metadata-only attachment, original bytes held, original bytes pending, redirect/alias, or historical snapshot. Do not conflate these states.
5. Reuse canonical record IDs and follow explicit redirects/aliases. Do not create duplicate records because a legacy page or former ID differs from the current canonical ID.

### Repository roles

- `unclehowell/bucklerfamily-estate` is the active central site/build repository and holds the central catalogue source and site-wide tooling. The central SQLite catalogue is the record source of truth; theme-local databases are generated read-only views, not independent authoring stores.
- A dedicated repository listed in `split-repos.json` is the source for that app's code and content when its entry uses `deploy: "repo"`. The `cedwyn-` prefix on a dedicated split repository is a historical naming convention; it does not make that repository obsolete.
- `unclehowell/cedwyn` is historical only for new central-site work, production builds, issue tracking and fallback-source decisions. Consult it only for a specifically historical/provenance task or where an explicit current manifest entry requires it.
- A source-app page is not automatically proof that the same item is present as a published record in the central catalogue. Verify the canonical catalogue record and its publication/availability state separately.

### Reporting negative searches

Use bounded wording such as “not located in the repositories and files listed below”. State the repositories, branches/commits, source classes and meaningful search terms/variants checked. A failure to find a string does not establish that an object, record or accession does not exist. Distinguish “not located”, “not catalogued”, “metadata only”, “original bytes not held”, “not yet inspected” and “awaiting an institution's response”.

For archaeological and place-based research, preserve distinctions between separate sites, excavations, findspots, accessions and parcels. Do not infer that similarly named places or records are the same location, or that archaeological evidence establishes title. Record unresolved identity and provenance questions as unresolved.

Material findings, repository coverage, exact IDs, limitations and unresolved gaps belong in the relevant GitHub issue. Do not put private correspondence, restricted source material or confidential identities in public issues.

## GitHub Issues are the project work ledger

- Search the relevant repository and linked repositories for an existing issue that covers the deliverable. Reuse the matching issue; do not create duplicates.
- Create a new issue only when no suitable issue exists. Use the **Agent work item** form. An Academy job ID is an optional discovery reference, not the work record.
- GitHub Issues own project scope, priority, owner/assignee, current state, dependencies, decisions, blockers and acceptance criteria. Keep material progress and decisions in issue comments.
- Claim an existing issue with a comment recording agent identity/version, UTC timestamp, intended scope and planned branch. Assign the issue where appropriate.
- Use issue open/closed state honestly. Active, blocked, waiting and review work stays open. Close only when acceptance criteria have been verified.
- Every implementation PR must link to its issue. Use a closing reference such as \`Fixes #123\` only when the PR fully satisfies that issue. A merged PR or green build alone is not proof of production acceptance.
- \`/academy/work.json\` is a discovery index. It must not override GitHub issue ownership, status or completion.

## Private correspondence boundary

HubSpot is restricted to private recipient-facing drafts and exact-version correspondence review records; it is not the general project board. Do not copy email text, recipients, private names, contact details, personal data, message/thread identifiers, attachments, confidential sources or case-specific facts into public GitHub issues, comments, branches, PRs or build artifacts. Do not link a public issue to a private CRM record.

Public issue summaries, dashboards and highlight reports may be derived from GitHub's allowlisted issue fields. They must not import private HubSpot content or silently overwrite GitHub state.

## PR and verification rules

- Submit a pull request to the branch the issue names (section branches; \`main\` only for site-wide work, labelled \`site-wide\`).
- Every pull request runs the agent lint (\`tools/agent_lint.py\`). A failing lint is never merged.
- Record relevant tests, check-run links, preview/live inspection and deployment evidence on the issue. Report source commit, deployed version and visitor-level verification separately.
- Research public material. Contact no private individual. Spend nothing. Outreach in the family's name goes through the Hive for the owner's sign-off.

Commits by the household agents end with the house sign-off. — Sion's Tab agent

## Outside links and Wayback snapshots (rule of 27 Oct 2026)

This rule overrides the older "no outbound links" rule in exactly one place: the two lines under each Wayback snapshot.

- Every link to an outside page opens that page's Cedwyn snapshot under `/wayback/` (`/wayback/go/?u=<address>`, built from `web/_cedwyn/archive/go.html`). The old "leaving the archive" notice page is deleted and must never come back.
- A snapshot shows, in this order (owner's order of 29 Oct 2026): our captured copy of that ONE page (Bootstrap 5 styling from `/_cedwyn/vendor/bootstrap-5.3.3.min.css` when the original CSS does not carry), then a link to the live website (a plain working link, no warning page), then a link to the Internet Archive (web.archive.org) copy of the address, then a "Captured <date>" line. An address held in the Vault's archived-websites list shows a link to that copy and the same two lines.
- Every URL given to the project in an FOI/EIR/SAR reply is checked on the Internet Archive and saved there once if missing; the log is /watchtower/data/foi-urls.csv (brief: docs/briefs/2026-10-29-foi-preservation-wayback-changewatch.md). These two lines are the only links out of Cedwyn; they are built at run time in the page script.
- Inside a captured copy every hyperlink is removed (kept as plain text) unless it opens another Cedwyn snapshot.
- Capture only pages that concern this project, one page at a time. Never crawl, mirror or clone a whole site. Keep captures small: no scripts, trackers, embedded media or large images.
- An address with no capture yet still gets the snapshot page, marked "Snapshot not yet captured", with the Internet Archive link and the live link.
- Captures live in `web/wayback/snap/b/NN.json` (16 buckets; key = FNV-1a 32-bit hex of the address, bucket = last two hex digits mod 16; value = base64 gzip JSON {u, t, title, html, ia, src, pdf}). Add captures by appending to the right bucket; never rewrite another bucket's entries.
- Checkout, payment and mailing-list links (buy.stripe.com, checkout.stripe.com, gumroad.com) are not outside reference links: the snapshot page passes them straight through. Never send them to a snapshot.
- Everywhere else on the site, links stay internal.

## Webapps are parcels: "NN of 59" (rule of 31 Oct 2026)
- Every webapp is one of the estate's 59 land parcels. Its header carries "NN of 59" as a link to the shared parcel modal, `web/_cedwyn/parcel-modal.js` (served at `/_cedwyn/parcel-modal.js`): `<a class="cw-parcel-link" href="/parcels/" data-parcel-slot="NN" data-parcel-of="59" data-parcel-src="_db/view.json">NN of 59</a>`. Without JavaScript the link opens `/parcels/`.
- NN is the webapp's `serendipity_slot` in `data/site-areas.json` (the registry; `parcel_total` is 59). `/areas.json` publishes each area's `slot` and `of` for the edge router and other readers. The shared header has its own canonical sitemap at `/webapps/index.json`, generated by `tools/webapps_nav.py`; it alone controls the counter, route matching and both chevrons. A new webapp takes the next free slot and raises `area_count`; `tools/site.py` reads the count from the registry. NN is an editorial index, not a tithe plot number, until EV-0215 is checked row by row.
- Each webapp's secondary duty is to gather everything about its parcel into its view's `copy.parcel` block (names, grid references, tithe and title evidence, replica rows); the modal shows it.
- That Old Chestnut (`/that-old-chestnut/`, 38 of 59) displays the FOI/EIR evasion audit. Its records are kind `foi_finding` (ids `TOC-NNN`, `data/core/records/foi-chestnuts.json`), written only by `tools/chestnut_sync.py` on the `that-old-chestnut` branch; no hand edits, no invented rows.
