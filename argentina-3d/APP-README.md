# Great House II in 3D · Patagonia (section/argentina-3d)
A separate 3D world for the Patagonia half: flat steppe near Puerto Madryn (Chubut) with Tŷ Mawr and its outbuildings
reconstructed from the 1974 measured survey and the family album photographs shown on the Patagonia pages.
Served at /argentina-3d/ (and /argentina/argentina-3d/ once the halves mapping lists it). Separate from the Wales world (/terrain/).

Files: index.html, argentina-3d.js (scene + farm builder), argentina-3d.css, world-backend.js (WorldBackend / ThreeBackend:
init, step, steer, getFrame, getAudio), vendor/Sky.js (three r160 Preetham sky), tex/ (stone + lime-wash colour and normal
maps cut from album photograph 098, tone-corrected). Three.js r160 through the site's /_ext mirror.

Geometry is generated in code from survey dimensions (a few KB) rather than shipped as glTF; every texture is under 40 KB.
Budget: about 20 draw calls and 130-200k triangles; 1024 shadow map and fewer grass clumps on phones.
Query flags: ?view=front|quarter|yard|above, ?low (phone budget on desktop), ?debug (fps, draws, triangles).
v0.7.0 adds the construction-through-time tour (stages 0–8), guided / interactive / Street View modes, heritage exhibits with evidence-grade badges, and the map-week.xml flywheel loader. Geometry is in data/tymawr-geometry.json. Photographs are Great House Farm Part 1 album shots only.
What is evidence and what is a best guess: the Sources dialog in the page. Argentina scope: no money words. — Cedwyn editors

Staging preview (Cloudflare Pages, rebuilt on every push to this branch): https://section-argentina-3d.cedwyn-274.pages.dev/

## Federated slice, cache, mirror, flywheel (v0.10.0, prepared 27 Dec 2026)
- Own backend slice: `data/catalogue-slice.json` holds in full only the records this webapp uses
  (geometry, tour, north stable block, 220-acre pasture, views), drawn one way from the central
  catalogue (mirror https://unclehowell.github.io/cedwyn-catalogue/); fingerprints drive sync,
  re-pull only changed records, never hand-edit the slice. Union of all webapp slices rebuilds
  the centre if it is lost.
- Client cache: `sw.js` — page network-first so the front page is never stale, versioned assets
  and the slice cache-first for speed and offline use.
- Fallback mirror: https://unclehowell.github.io/cedwyn-argentina-3d/ (already serving v0.9.0);
  worker redirects there on upstream failure instead of a dead page; page links to it.
- Own flywheel: check apex VERSION/front page, mirror VERSION, slice fingerprints and stable/
  pasture wording; publish only in the one approval bundle; verify rendered apex and mirror
  before calling anything live; queue exact while blocked, never a separate prompt.
