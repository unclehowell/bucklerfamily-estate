# Military Involvement
Parts: index.html (site shell: shared header boot, dashboard tiles), military.css, military.js (renders `data/timeline.json`
with strand and label filters), data/timeline.json (the timeline; schema below), worker/preview.js (preview Worker, files inlined).

## Strands
1 Military presence before the 1897 Lavernock / Flat Holm trials · 2 Williams and Marconi (the Post Office engineer) ·
3 The German observer at the trials · 4 War Agricultural Executive Committee and Parcel B · 5 The 1958 Crichel Down remark · 0 later context.

## Entry fields
id, strand, date, title, quote (verbatim), source, url (shown in full and linked, owner source-citation rule 22 Dec 2026), label (record | testimony | hypothesis), kind,
status (NEW | KNOWN against the evidence catalogue on the build date), ids (catalogue IDs), cuts (what cuts against it), next (the free request).

## Rules for editors
Add entries; never rewrite an existing quote. New evidence goes to the evidence catalogue as a candidate first. Neutral wording;
the project's banned-word list applies. Write "not checked" where something has not been confirmed. Source URLs are shown in full and linked so any reader can check them.


## Federated slice (owner, 27 Dec 2026)
data/timeline.json is this webapp's slice of the central evidence catalogue: only military-pertaining records, full fields kept so the union of all webapp slices can rebuild the centre. Its `slice` block states the sync rule and flywheel. Client-side cache in military.js keeps the last good copy rendering when the centre is down; the github.io mirror is the fallback address.
