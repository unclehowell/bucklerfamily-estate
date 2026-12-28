# Analytics flywheel

This webapp keeps itself current. One pass a week, and after every release.
Anything found is lodged as an issue in this repository the same pass; chat-only
findings are forgotten.

## Weekly pass

1. **Figures agree with themselves.** Read the snapshot
   (https://bucklerfamily.estate/analytics/api/snapshot). The headline 7-day
   totals must match the 7-day tables (referrers, hosts, devices). If they
   disagree, the page already warns visitors and uses the tables — lodge or
   update the fault issue (first seen: cedwyn-analytics#14, 18 Dec 2026,
   totals 0 against tables of 660) and chase the snapshot generator, not the page.
2. **Figures are fresh.** `generated_at` within the last hour and per-day
   graphs ending at yesterday (UTC). A stale date on the page is a fault,
   however good the graphs look.
3. **Humans first.** Note human visits and the not-human share for the week.
   If automation and own tools dominate, say so in the issue thread; do not
   present machine checks as reader growth.
4. **Mirror alive.** https://unclehowell.github.io/cedwyn-analytics/ loads the
   current version and shows figures or a dated saved copy. If
   bucklerfamily.estate is down, the mirror is where visitors land; a dead
   mirror during an outage is the top fault.
5. **Slice in sync.** `slice/records.json` regenerated from the central
   catalogue, checksum recorded, record count reconciled with the centre.
   This webapp's slice plus every sibling slice must rebuild the catalogue.
6. **No stale labels.** Version on the page matches `VERSION`; no hard-coded
   slot number (the shared registry owns numbering); canonical address is
   https://bucklerfamily.estate/analytics/ everywhere.
7. **Close the loop.** Comment the pass result on the flywheel issue with the
   exact URLs checked and the date. Silence is not a pass.

## Every release

- Bump `VERSION`, add a `CHANGELOG.md` entry, update `slice.json` version.
- Publish to the apex and to the GitHub Pages mirror in the same bundle.
- Verify the rendered page at both addresses (desktop and phone width)
  before calling it live: tiles, warning banner behaviour, graph date labels,
  modal explanations, saved-copy behaviour with the network blocked.
