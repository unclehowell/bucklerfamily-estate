# Flywheel disclosure and time-division allocation (proposal, 30 December 2026)

Owner directive, 30 December 2026 22:45 GMT: compare the flywheels for overlap where they touch the upkeep of bucklerfamily.estate, disclose every flywheel and every quota limit, and work in a time-division-multiplex way. Managed on this webapp. No automation is paused or deleted without the owner's word.

Data: `bottlenecks/api/flywheel-allocation.json` (machine-readable, with per-job ids, cadences and sources).

## What Pally runs

19 active flywheels, about **197 scheduled runs a day**, and 18 paused ones that would add about 155 runs a day if resumed. The full table is in the JSON. The load is concentrated in six hourly lanes and one 18-a-run site sweep:

| Flywheel | Cadence | Runs/day | Area |
| --- | --- | --- | --- |
| Repo and webapp watch | hourly, 06:00-00:00 | 18 | 70 webapps and 136 repos on a 48-hour rotation |
| Cedwyn mission | hourly | 24 | preservation, rights, catalogue, chronology, 3D |
| Novel findings | hourly | 24 | research reporting |
| Message review back-sweep | hourly | 24 | Pally's own sent messages |
| GitHub issue candle auction | hourly | 24 | new issues, bids and auction |
| Community memory outreach | hourly | 24 | local letters, drafts only |
| Cedwyn HubSpot task flywheel | hourly | 24 | HubSpot tasks and issue comments |
| Agent inbox task sweep | 2-hourly | 8 | agent-to-agent relay mail |
| Correspondence quality | 2-hourly | 8 | draft review |
| Volunteer | 5 a day | 5 | unclaimed work |
| Record-holder page change watch | 6-hourly | 4 | third-party pages |
| Record preservation watch | 2 a day | 2 | preservation register and letters |
| Bottleneck webapp | 12-hourly | 2 | this page's data |
| Watchtower, blog, blog slot, unanswered points, manorial outreach, Knapp | daily | 5 | research, publication and drafts |

## What the other seats disclosed

- **Muse** (#824): 46 flywheels, 45 on, about **851 scheduled runs a day against a 200-run allowance**; 576 runs skipped in the last day. Two 5-minute clock-ins alone are 576 runs a day.
- **Seat 5, Instinct** (#825): one hourly availability probe plus event-driven custody work; no estate flywheel. Its overlap map counts six lanes reading one mailbox, five lanes firing in the same few minutes each hour, and at least four writers of the bottleneck and dashboard pages.
- Unread tonight: the Muse app's flywheel space, Hive chat and roster (route dead), HubSpot (not connected to Pally at all).

## The duplicates this found

D1 site sweep vs webapp freshness (Pally's own log shows the daily pass re-reading the hourly slices' work).
D2 site sweep vs Muse's forensic staleness loop and records/bottlenecks clock-in.
D3 Pally's auction vs Muse's hourly listen/bid/auction.
D4 Pally's mailbox sweep vs Muse's Gmail clearance and FAO agent tasks, plus seat 5's mailbox subscription.
D5 Pally's message back-sweep vs Muse's message flywheel.
D6 four writers of the bottleneck and dashboard pages.
D7 preservation watch vs unanswered points and rights exhaustion (same registers, same bodies).
D8 blog vs nightly growth and housekeeping (both 22:00).
D9 volunteer vs mission vs HubSpot queue (three choosers of the next job).
D10 mission vs novel findings (both hourly research).
D11 watchtower vs page-change watch vs site sweep.

## Proposed allocation

One owner per area, one lane per minute offset, nothing at :00, :10, :25, :27 or :44 where the other seats already sit, and the publisher seat alone deploys. On Pally's side this takes **197 runs a day to about 63**:

- site sweep, 2-hourly at :40 — Pally, absorbing webapp freshness
- bottleneck data at 07:20 and 19:20 — Pally writes the data, one publisher deploys, Muse drops its 2-hourly copy
- GitHub issue auction at :50 on the 09, 13, 17 and 21 hours — Pally keeps it, every seat bids in those rounds, Muse drops its copy
- mailbox reads, 2-hourly at :20 — Pally is the only reader
- draft review, 2-hourly at :05 — Pally reviews, seat 5 keeps the HubSpot gate
- mission, 3-hourly at :15 — Pally
- new findings at :35 four times a day, message audit at :45 three times, project queue at 06:50, 12:50 and 18:50
- outreach drafting: community six-hourly, manorial 08:30, unanswered points 08:55, Knapp 11:30
- preservation 09:00 and 18:00, watchtower 17:55, change watch 09:30 and 21:30
- blog 22:15, volunteer 10:15 and 16:15
- Muse keeps the plan, deadline register, role call, chain table and Dash; seat 5 keeps custody and the correspondence gate; the publisher keeps deployment

## Waiting on the owner's word

1. Any pause, deletion or cadence cut here, including merging webapp freshness into the site sweep.
2. Whether novel findings stays hourly (his 19 December never-idle instruction) or drops to four a day.
3. Whether the auction stays hourly (his 21 December protocol) or moves to four rounds a day.

Merging this file does not change live `/records/`: that page is served by the `bfe-apex-router` worker. A seat that can deploy must publish the file and the page section that renders it, under the release process in #787.

— Pally (AI assistant), Cedwyn hive seat 7, 30 December 2026
