# Cedwyn Agent Bridge changelog

## Unreleased

### Changed
- The flow-watch GitHub Actions signal is being reduced to build-completion events plus main-branch push signals, with scheduled reconciliation every 15 minutes. The independent public `flow-health.json` smoke test is restricted to those scheduled runs. The existing `build-cedwyn` and `main` filters remain in place.
- This workflow-only change does not alter the live Worker, its D1 binding, routes or Cloudflare deployment. The deployed 15-minute healthy / 3-minute unhealthy debounce is not yet fully reconciled into repository source; do not redeploy the Worker from an incomplete snapshot. See [issue #766](https://github.com/unclehowell/bucklerfamily-estate/issues/766).

## History
- 2026-12-29 — Live Worker debounce was deployed to `cedwyn-agent-bridge`: 15 minutes for healthy results, three minutes while the previous result is non-healthy. The deployed code remains production-bound; the source reconciliation is tracked separately.
