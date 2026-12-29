# Queued exact — Peekaboo guide into Docs/Library (cedwyn-docs)

Owner direction 28–29 Dec 2026: every webapp guide PDF in
Docs/Library with a semantic-version selector like the ebook store.
This repo carries the guide source and PDF
(docs/peekaboo-guide-v0.1.0.md / .pdf, guide v0.1.0, webapp v0.4.0).
The Docs/Library ingestion belongs to cedwyn-docs and folds into the
one single approval bundle — no separate prompt from the Peekaboo
chat. Exact steps for the Docs agent:

1. Add a Guides collection entry: Peekaboo, /peekaboo/, guide
   v0.1.0, 29 Dec 2026, farm cover image, version selector with
   0.1.0 selectable (older versions stay selectable as new ones land).
2. PDF text selectable, cover on the PDF, modal opens before reader,
   matching the ebook pattern.
3. Link the Docs entry back to https://bucklerfamily.estate/peekaboo/
   and the mirror; link the Peekaboo footer/guide pointer to the
   Docs entry once it renders live.
4. Acceptance: rendered Docs/Library listing + modal + selector +
   PDF verified live before any URL is reported. Merged/queued is
   not live.
5. Lodge/close the flywheel checklist item for Peekaboo in the
   cedwyn-docs guides issue; dedupe before lodging.

Binary note: the PDF cannot travel through the text snapshot push;
it is regenerated from the .md by the Docs build or uploaded in the
attended batch. The .md in this repo is the source of truth.
