# Legal Wiki archive assets

The files in this directory preserve the Legal Wiki's local PDF and image assets at their original relative paths. The archive path is `/legal-wiki-archive/`.

- Source: `unclehowell/cedwyn-wiki`
- Pinned source commit: `SPLIT.json records source branch section/wiki at a0770e19cef2640a2f66d78167b0d3753166323d when split on 2026-11-05; this inventory is from current main tree.`
- Source inventory: `data/wiki-retirement/source-inventory-2026-12-07.json`
- Asset manifest: `asset-manifest.json`
- Verified binary objects: 75 (39 PDFs; 36 images)
- Missing source-export assets: 2; see manifest.

Every archive file was fetched as base64 from the source repository and stored as a Git blob in this repository. Its target blob SHA matched the source repository's Git blob SHA. This records byte identity; it does not, by itself, identify which catalogue record a file belongs to. Record-level linking is a separate migration task.

The original Wiki repository and history must remain preserved. The public route should not be considered purge-ready until the pinned HTML archive build, catalogue indexing, media links, privacy review and legacy URL handling have all passed.
