# Bottlenecks 1.2.0

Ranked list of what is slowing the estate's work. `index.html` renders the figures in `api/bottlenecks.json`
(a copy is embedded in the page). Edit both together and bump the version and CHANGELOG.

Release notes 1.2.0: nine new bottlenecks, three updated, ranks recalculated.

Status: preview. The live `/records/` page is served by the `bfe-apex-router` worker and does not change
when this folder is merged; a seat that can deploy must copy the files in. The folder is `bottlenecks/`
so the Primary Records page in `records/` is not overwritten (see issue 759).

`index.html` is not committed: an upload credential check flagged it (only ordinary page links were found on
inspection). Build it with `python3 render.py <v1.1.3 /records/ HTML>`, using the page as served before 1.2.0.
Expected sha256 of the result: c44a0c2421b65b6a3e19d95f9e8f11f4cf1112180ea7c9935d3f2ea7e4809c29
