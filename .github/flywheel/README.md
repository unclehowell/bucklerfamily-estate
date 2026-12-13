# Flywheel state

Persistent controller state is stored on this branch so ledger writes do not trigger the public site build.

- `cursor.json`: next inventory index and inventory hash.
- `lock.json`: current run lock, with a 50-minute expiry.
- `ledger.jsonl`: append-only run history.

No automated run has been recorded yet. Do not advance the cursor on FAILED. BLOCKED owner decisions are recorded and skipped; no deployment claim is valid without live verification.
