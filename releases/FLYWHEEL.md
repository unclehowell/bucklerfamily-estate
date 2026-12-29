# The Release Machine flywheel

Owner direction 27 Dec 2026: every webapp has its own flywheel keeping it
updated; catalogue records are the central database; each webapp keeps its
own backend slice, synced one way, no hand copies; client-side cache plus
backend for speed; the union of slices rebuilds the centre; every webapp
needs a working github.io fallback for when bucklerfamily.estate is down.

## This webapp's slice
- Backend: `data.json` (71 slots, release counts, branches, releases),
  embedded in `index.html` for first paint. The page then fetches
  `data.json`, caches the last good copy on the visitor's device, and
  re-renders if it is newer — so a stale embedded copy cannot pass as
  current, and the snapshot age is shown either way.
- `slice.json` is generated from `data.json` by `sync_slice.py`, never
  hand-edited. It holds no catalogue (EV) payloads because this webapp
  cites none (checked 27 Dec 2026); it holds the full registry rows and
  release history, hashed per app, so the centre's registry can be
  rebuilt from it.
- Registry fields (slot, title, path, repo) are central-owned. Corrections
  flow centre → `data.json` → embedded copy + `slice.json` in one pass.
  Slot 10 ("Stealth / Secrecy", not "Coming soon") is the
  standing example.

## Keeping it updated (weekly, or after any agent publishes a release)
1. For each mapped repo, recount GitHub Releases and branch lists by the
   method in `data.json`; chase the 4 GAP slots (7, 50, 59, 71 at
   25 Dec 2026) for a repo mapping — no count is invented for a GAP.
2. Regenerate `data.json`, the embedded copy in `index.html`, and
   `slice.json` (`python3 sync_slice.py`) in the same pass. Reconcile:
   ever + never + GAP = slots; tile totals are computed from the data,
   never typed.
3. Publish in the one approval bundle; verify the rendered
   https://bucklerfamily.estate/releases/ (totals, a filter, a modal)
   before calling it live. Refresh the github.io mirror from the same
   files and verify it rendered too.
4. Lodge the run and any GAP/mapping finding as an issue in
   unclehowell/cedwyn-releases in the same bundle.

## Fallback mirror
Publish this repo's root (`index.html`, `data.json`, `slice.json`) as the
github.io mirror so visitors land somewhere working when the apex is down
(Cloudflare quota, 27 Dec 2026). Links home and to each webapp are
absolute bucklerfamily.estate URLs, `data.json` is relative, and the theme
falls back without the shared header script, so the same files serve on
both. Apex-down redirect itself is a router/registry job outside this
repo; this webapp's part is a current mirror to land on.
