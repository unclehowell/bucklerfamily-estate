# Apex router changelog

## Unreleased — 2 January 2027

- Reconciled the complete deployed `bfe-apex-router` module and inlined assets into a deterministic 20-part source export.
- Gated the generic three-section fallback behind the canonical `/areas.json` registry so arbitrary unknown flat paths no longer fan out into three additional origin requests. Registered app paths retain their existing fallback behavior.
- This change is a candidate for a secondary-account preview only. No production Worker, route, DNS record, binding or account configuration has been changed.

## Historical
- Production deployment history and rollback versions are recorded in the Worker dashboard and in the release record above in README.
