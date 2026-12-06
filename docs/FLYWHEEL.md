# Hourly webapp maintenance flywheel

## Objective

Maintain every distinct split-repository webapp in a deterministic round-robin: one selected app at a time, no overlapping runs, no more than one app per hourly cycle, then wrap to the first app.

The 59-entry navigation manifest is a visitor-facing ordering contract, not the maintenance inventory. The inventory is deduplicated by repository from `split-repos.json`, then mapped to the generated `dist/webapps/index.json` where a route match exists.

Current source audit: **75 manifest entries, 73 unique repositories**. **72** declare `deploy: repo`; **Terrain** is explicitly listed but has no `deploy: repo` declaration, so it remains manual-review until its deployment contract is verified. Initial route matching finds **59 repositories mapped to 56 distinct NAV slots**, with **14 unmapped repositories**. Three NAV slots are shared by repository routes that are aliases of the same visitor-facing app; slots 8, 51 and 55 have no exact repository-page match. The inventory records these overlaps and gaps instead of pretending there is a one-to-one relationship. The committed inventory is a bootstrap reconstruction from the NAV source files; it must be regenerated with the actual built NAV manifest before activation. The reproducible generator uses that built manifest after the normal site build.

## One-app cycle

1. Acquire a durable lock; refuse a second active run.
2. Load `data/maintenance-inventory.json` and verify its hash against the saved cursor.
3. Select exactly one app at the cursor.
4. Inspect the repository, recent commits, issues/PRs, README/MANUAL-STEPS/ROADMAP, build/test instructions, deployment configuration and canonical live route.
5. Make at most one small, evidence-backed improvement. No-change is acceptable; never manufacture a change.
6. Run app-specific checks. Prefer a PR to the app's default branch; preserve required reviews and branch protection.
7. Deploy only through that app's established mechanism and only after checks pass.
8. Verify the live route and critical content/assets; record build, deploy and live-verification results separately.
9. Append an immutable ledger entry and advance the cursor according to the outcome policy.
10. Release the lock.

## Outcomes

- `UPDATED`: a real change passed checks, was merged/deployed through its approved path, and the live result was verified.
- `NO_CHANGE`: inspection completed and no justified change was found.
- `BLOCKED`: owner decision, missing authorisation, missing credential, or unverified deployment contract. Log the reason; never claim an update.
- `FAILED`: technical/transient failure. Retain the cursor for bounded retry; quarantine only after a documented retry limit.

Wales 3D remains `BLOCKED` on its unresolved owner decision about promotion to the main 3D world. Terrain remains `BLOCKED` from automated deployment until its deployment mechanism is confirmed.

## Architecture selected

- **Scheduler:** GitHub Actions, hourly UTC schedule `0 * * * *`, plus manual dispatch.
- **Concurrency:** one concurrency group with `cancel-in-progress: false`; persistent lock and cursor are still required.
- **State:** dedicated `flywheel-state` branch, separate from the public site build.
- **Ledger:** append-only JSONL, readable to other agents.
- **Agent:** a real, authorised coding-agent runner; a prompt written to a log is not agent execution.
- **Cross-repository access:** least-privilege GitHub App installation token or equally narrow authorised mechanism. The central repository's default `GITHUB_TOKEN` cannot automatically write PRs to every app repository.
- **Cost:** no paid service introduced. If the authorised runner or write credential is unavailable, the cycle must report `BLOCKED`; it must not pretend to have improved an app.

GitHub Actions schedule events can be delayed or dropped. Log actual starts and do not claim every hourly tick executed. The lock must be stale-recoverable and safe against concurrent claims.

## Activation gates

1. Generate and review the inventory after the normal site build creates `dist/webapps/index.json`.
2. Reconcile all 73 repositories, 59 NAV mappings and unmapped outliers.
3. Establish the dedicated state branch and atomic lock/cursor/ledger updates.
4. Verify a real cross-repository agent runner and write permission without bypassing branch protection.
5. Prove a dry-run cycle, including lock recovery and ledger update.
6. Enable the hourly schedule.
7. Add deploy/live verification per app; begin with low-risk repositories.

## Current status

This bootstrap PR adds the inventory and its reproducible generator. It does **not** activate the hourly runner. The runner must remain off until cross-repository agent execution and authorisation are verified. Do not describe the flywheel as continuously running until a scheduled run succeeds and its run log is visible.
