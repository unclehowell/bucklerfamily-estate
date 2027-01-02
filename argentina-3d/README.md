# Argentina Tŷ Mawr 3D world

The Argentina Tŷ Mawr 3D world webapp, served at [bucklerfamily.estate/argentina-3d/](https://bucklerfamily.estate/argentina-3d/) (direct route; the legacy /argentina/ path is retained).

It was split out of `unclehowell/cedwyn` (branch `section/argentina-3d`) on 5 Nov 2026, because that repository holds about 290 branches
(~43 GB with history) and a job on one webapp should never need the rest. This repository is a few MB
(12 files, 0.2 MB at the split).

## Get the code

```
git clone --depth 1 https://github.com/unclehowell/cedwyn-argentina-3d.git
```

## Where to send changes

The current estate split inventory lists this app as `mode: split-repo` and `deploy: repo`. **This repository's `main` branch is the app source of truth.**

1. Make app changes on a feature branch in this repository.
2. Open the pull request into this repository's `main`.
3. The estate build reads this repository directly for `deploy: repo` apps (see `tools/assemble.py` in `unclehowell/cedwyn`). It records the source commit and fails the build if the repository cannot be read; it does not fall back to a legacy branch.
4. Do not submit app changes to the retained `section/argentina-3d` branch in `unclehowell/cedwyn`. The central `sync-split-repos` workflow deliberately skips entries with `deploy: repo`; that branch is not this app's development or deployment source.

The local `mirror.yml` is mode-gated. While this app remains `split-repo`, it must not copy the old branch over this repository's `main`.

Full instructions: [REPO-SPLIT.md](https://github.com/unclehowell/cedwyn/blob/main/docs/REPO-SPLIT.md).


## Previews

Cloudflare Pages builds this repository itself (project `cedwyn-argentina-3d`): `main` at https://cedwyn-argentina-3d.pages.dev/ and every
branch or pull request at `https://<branch>.cedwyn-argentina-3d.pages.dev/`, with the link commented on the pull request.
`preview.yml` is the fallback route (wrangler with the secrets `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID`, unset; it stops quietly).

## Version, deploy and rollback

Current version: 0.10.5 (see `VERSION` and the page footer). `agent.md` lists the rules for agents who change this repo. v0.10.5 is the release of PR #24 (merged 2 Jan 2027 as `027ce84`), with Worker 1.1.0 deployed in Cloudflare.

The apex at https://bucklerfamily.estate/argentina-3d/ is served by the Cloudflare Worker `worker/bfe-argentina-3d.js` (source 1.1.0).
The Worker reads HTML and `VERSION` fresh from `main`. A push to `main` is not live on the apex until the Worker is deployed
(manual Cloudflare deploy; no workflow deploys it).

Rollback: delete the broken preview deployment, or revert the merge commit on `main`, then redeploy Worker 1.0.1 in Cloudflare. After merge, re-release +0.0.1 from the merged `main` version. The mirror at
https://unclehowell.github.io/cedwyn-argentina-3d/ and the Pages site https://cedwyn-argentina-3d.pages.dev/ follow `main`.

## Preview checks and standing rules

- Owner standing gate: never show the webapp without the proper bucklerfamily header/footer/theme. The preview loads `https://bucklerfamily.estate/_cedwyn/ghf/ghf-boot.js` (absolute URL); the visual check must confirm the header, footer and theme on desktop and on mobile (390 px).
- Green pasture (owner correction 2 Jan 2027, v0.10.3): one irregular south-heavy green patch centred on the farm, farmhouse dead centre of the footprint (patch bounding box centre offset 0.0 m). Green may exceed 220 acres where the shape requires it; the exact computed acreage, parcel count and area-centroid offset are reported on screen and in Sources. Parcels are 117.945 m square (3.4375 acres each) on a unit grid aligned to the farmstead. Green only on uninhabited parcels and never a building or a parcel with a building: 0 mapped building hits on green parcels (8 m clearance), 600 m inland from the mapped sea, 300 m inside the terrain edge. The owner screenshot patch outline was not in the workspace: the patch outline is an assumption and needs owner confirmation.
- Golf-course detail inside the green parcels (v0.10.3): nine holes with dark cups and white rings, tall poles with big coloured flags, putting greens with thin white fringe rings, fairways, tees and sand bunkers, three bright blue ponds, a cart path, eight buggies and 26 golfers with caps and golf bags, ringed by a pine forest on the green parcels. Features are oversized and brightly coloured so holes, golfers and buggies are clearly distinct at desktop and mobile sizes; a Golf view frames them and a Pasture view frames the whole green patch.
- Map layers never cover the farm, parcels or golf: map layers and skewer poles stay off on load and after the walkthrough; a chosen rail level shows alone at 45% opacity by default and the slider adjusts it. "Clean 3D view · maps off" hides maps.
- Great House layout: the default view and every 2027–2037 walkthrough stop show the completed GLB farmstead with a fresh white limewash render (not beige), Welsh slate roof and three chimneys (two stone, one red brick); the crude construction-stage house is not shown.
- Share panel and buttons removed entirely (owner correction, v0.10.3, kept in v0.10.4). Controls (owner correction, v0.10.4): a Playback/Interactive toggle sits top-centre with a round glass Settings gear (⚙) beside it; Settings opens one modal with views, sun (with the night notice), tour modes, language, maps (skewer rail and opacity slider), Flywheel, pasture figures, walkthrough caption, Sources and Changelog; the lower player bar holds Back, Play/Pause, Next and a compact year/step label; the street joystick sits bottom-middle. No other text, chips, captions or rails sit on the scene (the big year, acreage chip, night banner, walkthrough caption, map rail text, joystick caption, title chip and header chip row are removed from the 3D view; the loading chip shows only while loading or on error). Nothing floats over the centre of the scene or the start.
- Clean scene (v0.10.4): the year and step sit in the player bar label, the acreage/parcel figures and the walkthrough caption sit in the Settings modal, and the night notice sits in the Settings modal under Sun. No overlay text covers the farm, parcels or golf on desktop (1024×700) or mobile (390×844). Pressing Play in the lower player bar returns the tour to guided mode first. The 3 ft (0.91 m) building grass stays visible when the GLB loads and with the completed farmstead in the 2027–2037 walkthrough, and the GLB URL is cache-busted with the release query (`models/tymawr.glb?v=0.10.5a`).
- Verify the externally rendered preview before relaying its URL: 3D starts, 12:00 sun renders, header/footer/theme present, map layers do not cover the view, patch parcel lines with no building parcel green, golf holes/flags/greens/golfers/buggies/pines distinct inside green parcels, completed Great House layout with white walls, stable roofs the right way round, no low front walls or greenhouse, 3 ft grass against buildings, share panel absent, Playback/Interactive toggle and Settings gear top-centre, Settings modal opens and holds views/sun/tour modes/language/maps/pasture/caption/Sources, Play/Pause in the lower player bar toggles playback, no overlay text, chips, captions or rails on the scene, desktop and mobile. Record the evidence in pull request #24, `agent.md`, `CHANGELOG.md` and this README.
- Auto-start: the 2027–2037 walkthrough still starts 3 s after boot when the visitor touches no control. Any deliberate use of a view button (for example Golf or Pasture), the Playback/Interactive toggle, the Settings gear or dialog, a map rail level, the opacity slider, the walkthrough transport, tour modes, the joystick, the tour panel or the 3D canvas before 3 s cancels the auto-start, so it never overrides the visitor's choice (v0.10.2, kept in v0.10.4).
- Watch MCP is the primary channel, with the private token kept private via hive/FAO (`WATCH_SEAT_TOKEN`); GitHub comments are the fallback when the token is not set.
- Brand guideline (checked before the v0.10.3 and v0.10.4 changes): `unclehowell/cedwyn-brand` `GUIDELINE.md` v0.1.0, as of 2027-01-01. Record the version and as-of date in the PR; use its glass, radii, shadow, label and tabular-numeral tokens.
- One pull request only (PR #24); no parallel PR. Auto-merge only after 4 h idle; bypass only on owner express instruction. Never use Proton or the Cedwyn editors. Re-release +0.0.1 after merge. Suspected means suspected, not alleged. VERIFY, never guess.

## History before the split

The full history stays on the old branch: https://github.com/unclehowell/cedwyn/commits/section/argentina-3d

Latest commits on `section/argentina-3d` at the split:

| Date | Commit | Change |
| --- | --- | --- |
| 2026-11-05 | `0359f8a` | section/argentina-3d: note the Cloudflare staging preview URL in README |
| 2026-11-04 | `8d97ea5` | Argentina 3D v0.2.0: frame the helicopter view closer on phones |
| 2026-11-04 | `4f148f9` | Argentina 3D v0.2.0: changelog |
| 2026-11-04 | `2e65beb` | Argentina 3D v0.2.0: Tŷ Mawr rebuilt from three reference photographs, helicopter and ground views |
| 2026-11-04 | `b36e8de` | argentina-3d v0.1.0: stone and lime-wash textures cut from album photograph 098 |
| 2026-11-04 | `c8a7f9b` | argentina-3d v0.1.0: sky shader (three r160), README, changelog |
| 2026-11-04 | `3aaa5de` | argentina-3d v0.1.0: separate Patagonia 3D world with Tŷ Mawr reconstructed from the 1974 survey and album pho |

Never force-push; never delete the old branch.
