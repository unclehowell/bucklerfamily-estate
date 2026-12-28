# Changelog

## [0.2.1] - 2026-12-28

### Fixed
- Owner report 28 Dec 2026: page looped to itself. The site build injects a redirect-to-Records snippet into any page whose title/h1 declares the placeholder wording; that second timer beat this page's own. Title no longer declares it, so the only countdown is this page's, to the catalogue search field page https://bucklerfamily.estate/catalogue/ — the header magnifier destination.

## [0.2.0] - 2026-12-28

### Changed
- Owner direction 28 Dec 2026: /records/ is a coming-soon page — loading bar counting down 3 seconds, then redirect to the catalogue search https://bucklerfamily.estate/catalogue/ , with a manual link. Nothing else on the page. Supersedes the queued 27 Dec dashboard register.

## [0.1.0] - 2026-10-24

### Changed
- Retire the separate records-subdomain workflow by redirecting requests to the research wiki's Sources and Archives page.
- Preserve this branch as an auditable historical snapshot; no source register content is deleted from Git.

### Reviewed
- Verified that the visible register labels original instruments, search leads and unresolved verification questions separately.
- Consolidation should be considered complete only once the research page visibly contains the useful register material; the redirect is a routing change, not proof that every row has been migrated.
