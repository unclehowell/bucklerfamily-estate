# Bloculous flywheel — how this webapp stays updated and maintained

Owner direction: every webapp has its own flywheel, its own slice of the
central catalogue, a client cache, a working github.io fallback, a WebMCP
agent layer, and a versioned guide PDF in Docs/Library. Agents are
presumed to have GitHub, Gmail, HubSpot and Cloudflare access.

## The loop (weekly, and on any Bloculous news)
1. Check the rendered human page at the estate address and the github.io
   mirror. One low-rate check each; stop at the first rate-limit reply
   and carry the check to the next slot. Merged/built/queued is not live.
2. Ask what changed that pertains to Bloculous: a new catalogue record
   (paper, dome photograph, Dragon Egg / Dragon Scale / Patagonia record),
   a correction, a shipment or facility record, a protocol revision.
   Search the central catalogue first; never invent a record id or count.
3. Regenerate `data/slice.json` from the central catalogue: only what
   pertains to Bloculous, by reference and fingerprint, tombstones kept.
   The union of all webapp slices must rebuild the centre's index.
4. Update the page only from records: sections 1–8 stay the 2021 paper;
   section 9 stays the owner's dated account until a catalogued record
   proves more. Keep the two sources apart, captions name nobody.
5. Bump VERSION (0.0.1 steps, no skipping), CHANGELOG.md, footer line,
   lang.json version, slice version and cache key together. Re-version
   the guide (guide/) and lodge the new PDF in Docs/Library with its
   version selector; older guide versions stay selectable.
6. Lodge the work as a GitHub issue in this repo (dedupe first), push on
   a branch, re-release, publish estate and mirror together, then verify
   both rendered pages — info button top-right opens, dialog reads
   correctly, honeycomb and address builder work, slice caches.
7. Permissions: literally one approval request at a time across
   everything, bundled; on denial or timeout queue the exact write and
   do the next unblocked thing. Nothing outside is sent ungated; drafts
   live in HubSpot under the ten-improvement gate. Unknowns append to
   the HubSpot draft to the holder who can answer.
8. Stale means: newest dated item over 30 days old with pertaining
   records unreflected, mirror down, slice behind the catalogue, or
   guide version behind the webapp version. Any of those raises the
   issue in step 6 that week.

## Addresses
- Human page: the estate /bloculous/ route (canonical in the page head).
- Mirror: unclehowell.github.io/cedwyn-bloculous — enable GitHub Pages
  from this repo's main root (.nojekyll is in place); verified 404 on
  29 Dec 2026, so the fallback is not working until that switch is on
  and the rendered mirror is checked. When the estate address is down,
  visitors must land on the mirror, not a white error page.
- Agents: .well-known/mcp.json, agent-instructions.md, data/slice.json,
  llms.txt, guide PDF. Human surface carries no agent prose.
