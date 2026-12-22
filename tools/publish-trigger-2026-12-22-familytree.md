# 22 December 2026 — familytree v0.11.0 publish trigger

Purpose: request one full production build so the active central site re-assembles the family tree from its dedicated repository: 75 people, dated overlays a–d5, remarriages drawn on their own marriage row rather than among the children, and the detail sheet showing place and the basis of each link.

- App: Family Tree (`/familytree/`)
- Source repository: `unclehowell/cedwyn-familytree`
- Source branch: `main`
- Source commit: `c4796f3917066732c8d28ee19c11e98ec426ff9a`
- Preceding commits carried in the same assembly: `cb2cc695f18e080cfb0c3e14c549078b6922a0e3` (v0.10.0 overlay loader, 75 people), `dd78b43ead7e87bf0ac4e78ac00e6feec63ef057` (remarriage connectors separate from sibling rows)

Required acceptance:
- `build-cedwyn` succeeds and its assembly report pins the source commit above.
- Live `/familytree/people.json` reports version `0.11.0`.
- Live `/familytree/` renders all 75 people, including PE-0024 Thomas Rees, PE-0026 John Williams (seaman), PE-0027 Cerita B. Seamore (Matthews), PE-0029 Henry Matthews and the GAP-0005 to GAP-0009 placeholders.
- Branwen and Jeff Sloper sit on their own marriage row, not among the children.

No private correspondence, contact details, case evidence or source-document contents are included in this trigger record.
