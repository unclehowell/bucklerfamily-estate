# cedwyn-cyberspace

The Digital Estate online arcade, served at
https://bucklerfamily.estate/cyberspace/ (split from
unclehowell/cedwyn section/cyberspace). One static file, `index.html`;
no build step. The Arcade page at https://bucklerfamily.estate/arcade/
is the carousel front door; the games themselves play here.

## Games

| Game | Deep link |
|---|---|
| Farm Attack | https://bucklerfamily.estate/cyberspace/?game=farm-attack |
| Hold the House | https://bucklerfamily.estate/cyberspace/?game=hold-house |
| Registry Rush | https://bucklerfamily.estate/cyberspace/?game=registry-rush |
| Courtroom 87 | https://bucklerfamily.estate/cyberspace/?game=courtroom-87 |
| Daily Personality Quiz | https://bucklerfamily.estate/cyberspace/?game=daily-quiz |

Selecting a game updates the address bar to its deep link, so any game
can be shared directly. The four cabinets share one canvas engine in
`index.html` (see `configs`); the quiz is a separate script block in
the same file.

## Saved on the visitor's device only

- `cedwyn-arcade-best-v1` — best score per cabinet.
- `cedwyn-daily-quiz-v1` — quiz archive and retakes.
- `arcade_fx` — screen-effects on/off.

Nothing is sent to a server. Gameplay is fictionalised and does not
represent findings about the BP v Buckler case; the page says so.

## Version

v1.1.0, 27 Dec 2026: Digital Estate naming reconciled, at-a-glance
strip, best scores saved per cabinet, deep links for every game,
touch-first controls wording, no-JavaScript games list.

## Catalogue slice and fallback mirror

`data/cited.json` lists the five catalogue records cited on the page,
grouped by game; `tools/sync_slice.py` rebuilds `data/slice.json`
(full payloads + checksums) from the central catalogue mirror.
`FLYWHEEL.md` holds the update cycle. Fallback mirror:
https://unclehowell.github.io/cedwyn-cyberspace/ (GitHub Pages,
main/root; 404 until switched on in the publish bundle).
