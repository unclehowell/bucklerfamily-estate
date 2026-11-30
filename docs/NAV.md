# Webapp navigation standard (2.0.0, 30 November 2026)

Every Great House Farm / Llandough webapp header on the apex site uses one ordered, versioned sitemap. The counter, both chevrons, the drawer's all-webapps list and the no-JavaScript fallback are generated from the same 59-entry manifest.

## Canonical manifest

- Public URL: \`https://bucklerfamily.estate/webapps/index.json\`.
- Source: \`tools/webapps_nav.py\`, called by \`tools/site.py\` after the 59 slots have been assembled from \`data/site-areas.json\`, \`themes.json\` and \`data/coming-soon.json\`.
- Schema: \`bucklerfamily.webapps/v1\`; version: \`2.0.0\`.
- \`apps\` is sorted by stable, unique \`slot\` values 1 through 59. Each entry has one stable \`id\`, a title, canonical flat \`apex\` URL, source \`path\`, any aliases, and a deduplicated list of routes used to identify that app.
- The manifest is the sole source for the header's order, displayed count, identity, route recognition and previous/next destinations. \`/areas.json\` remains available for the apex router and other existing consumers; it is no longer the header's navigation authority.

## Traversal and route resolution

- Next uses \`(index + 1) % 59\`; previous uses \`(index - 1 + 59) % 59\`. The two operations are inverses for every slot.
- The header resolves the current app by the longest matching route, with segment-safe trailing slashes. This covers nested pages and legacy Wales/Argentina copies without allowing a parent route to steal a more specific app route.
- The current app's slot and the total are read from the same manifest used to select its neighbours.
- An unknown route safely selects the Directory webapp rather than an invalid index or an arbitrary last/first stop.
- The embedded first-paint fallback is generated from the manifest during the same build. It is not a second hand-maintained list.
- The public JSON is fetched on apex pages with cache bypass. The legacy \`cedwyn.bucklerfamily.estate\` path remains separate and is not part of this release's target.

## Build and verification

The build fails closed unless all 59 slots exist exactly once, in order, and all app IDs and route ownership are unique. Each route is a same-origin path; the fallback ID must exist. The build also runs \`tools/test_webapps_nav.py\`, which verifies:

1. Forward traversal reaches each of the 59 slots exactly once before wrapping.
2. Reverse traversal reaches each slot exactly once before wrapping.
3. Previous then next, and next then previous, return to the original slot.
4. Every app landing route resolves to its own unique slot; longest nested routes win.
5. Unknown routes recover to Directory.
6. Duplicate IDs, slots, routes and incomplete 59-slot lists are rejected.

\`tools/nav.py\` stamps a no-JavaScript header bar into every built webapp page from this same manifest and verifies the slot number on every page.

## Cache and deployment rule

The shared header is built once under \`web/_cedwyn/ghf/\` and vendored into the apex site's shared assets. Both loader paths must request the same cache-busted \`basecamp.js\` URL. The former mismatch (boot requested \`basecamp.js?v=2.1.25\`, while \`ghf-lang.js\` could independently win the race with \`basecamp.js?v=2.1.20\`) allowed a stale header implementation to survive on some pages. Version bumps for the boot, language loader and basecamp script are coordinated in this release; \`tools/selfcontain.py\` also normalizes older per-page references before the shared build is published.

The \`bucklerfamily-estate\` build assembles and republishes every in-scope apex webapp page with the same shared header. No subdomain deployment or unrelated repository is part of this contract.
