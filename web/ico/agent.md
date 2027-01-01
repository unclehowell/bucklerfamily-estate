# Agent instructions — ICO complaints (/ico/)
- Build upon, never overhaul. Read README/CHANGELOG before editing; proper re-release: PR, Cloudflare preview presented before deploy, version +0.0.1 after merge, changelog entry, auto-merge only after 4 hours idle (timer resets on any update) and owner approval.
- Same pending PR for this repo: update it, never a parallel PR. 
- Containment (issue #844): no ICO submit/email/withdraw/amend/delete/retry. Gated supplements only.
- References map only from receipt bodies; 16 unassigned, never by sequence. Only IC-626482-G3D9 mapped. 30 Dec 2026: 17 submissions = 13 intended new complaints + 4 supplements registered as new.
- Dashboard lock: gauges/bars only, modal text, header thirds, standard footer/theme, visual check mobile+desktop before showing.
- Design standard (owner 22:21 GMT, incremental): glass tokens, floating cards, soft shadows, 16–24px radii, tiny sans labels, tabular numerals, cursor-led motion that is touch and reduced-motion safe and never blocks clicks. Do not break the dashboard lock.
- Endpoints: `api/llms.txt` and `_db/guestbook.json` are restored static files. `api/snapshot.json`, `_db/complaints.json`, `_db/institutions.json`, `_db/enquiries.json`, `_db/sources.json` are clearly retired with 200 JSON notices; do not remove them without a replacement, so nothing silently 404s.
- Never publish private data or dossier links. Suspected, not alleged.
- v0.8.1: keep every complaint individually selectable with who/what-for/submitted-GMT/ICO-reference-or-unassigned/status/EV-ID modal fields; keep the 16-reference unassigned pool modal; EV IDs only when verified (direct catalogue link only with a verified URL pattern, else EV ID text, never a search link).
