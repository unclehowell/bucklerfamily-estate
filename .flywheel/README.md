# Flywheel persistent state

This branch is the durable state store for the hourly maintenance controller. It is intentionally separate from `main` so ledger updates do not trigger the public site build.

- `cursor.json`: next inventory index and inventory fingerprint.
- `lock.json`: active run lock; 50-minute expiry.
- `ledger.jsonl`: append-only run history.

No automated run has been recorded. The cursor starts at index 0. Do not advance it after FAILED; BLOCKED owner decisions are logged and skipped. Never claim UPDATED without a successful change, checks, approved deployment and live verification.
