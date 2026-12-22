# BucklerFamily.estate release, verification and rollback runbook

**Applies to:** `unclehowell/bucklerfamily-estate`  
**Cloudflare Pages project:** `cedwyn`  
**Production source branch:** `site`  
**Canonical host:** `https://bucklerfamily.estate`  
**Last verified release baseline:** 25 November 2026

## 1. Release architecture

The repository's production flow is:

1. A change is merged into `main`.
2. The `build-cedwyn` GitHub Actions workflow runs the full generation pipeline: preflight, theme assembly, catalogue checks, data views, link rewrite, self-containment, database build, evidence/Q&A checks and Pages file-limit check.
3. After a successful build, the generated `dist/` output is committed to the repository's `site` branch.
4. Cloudflare Pages project `cedwyn` deploys from `site` to the configured production hostnames.
5. The build stamp at `/_cedwyn/reports/build.json` records the `main` SHA used to generate the published site.

**Do not push source files directly to `site`.** The `site` branch is generated output, not the source of truth. Do not change the Pages production branch away from `site`.

## 2. Normal release checklist

Before merge:
- Confirm the PR's required editorial/evidence/scope checks are green.
- For changes under `tools/**`, `web/**`, `data/**`, `themes.json`, `split-repos.json`, `sections.lock` or relevant build files, require the full read-only generated-site build check once the PR build gate is merged and operational.
- Confirm no generated data, secrets, private task content or unintended records were added to public pages.

After merge:
1. Open Actions → `build-cedwyn` and confirm the run corresponds to the new `main` commit.
2. Confirm every required build step completed successfully, including:
   - forensic catalogue publication guard;
   - built SQLite catalogue and hierarchy verification;
   - strict outbound-link guard;
   - strict self-contained check;
   - app-page and Q&A completeness guards;
   - nav validation;
   - Pages 20,000-file limit.
3. Confirm the `Publish to branch site` step succeeded or correctly reported no changes.
4. Read `/_cedwyn/reports/build.json` from the production host. Its `commit` value must equal the `main` SHA built by Actions.
5. In Cloudflare Dashboard → Workers & Pages → Pages → `cedwyn` → Deployments, confirm the newest production deployment has status `success`, branch `site`, and the expected site commit SHA.
6. Verify production:
   - `https://bucklerfamily.estate/`
   - `https://bucklerfamily.estate/research/parcel-separation-possession-scope-1916-1987/`
   - `https://bucklerfamily.estate/parcels/`
   - `https://bucklerfamily.estate/_cedwyn/reports/build.json`
   - `https://bucklerfamily.estate/x78s8jej33i8f8rrj4is88/flow-health.json`
7. Confirm the public flow-health endpoint returns HTTP 200 JSON with schema `cedwyn.flow-watch/1.0`; confirm the OIDC event signal completed successfully.

A successful GitHub build alone is not proof of deployment. The `site` commit, Cloudflare production deployment and public response checks must agree.

## 3. Emergency rollback: Cloudflare Pages

Use a rollback when the current production deployment is harmful or materially broken and the last known-good production deployment is still retained.

### 3.1 Identify a safe target

1. Pause merges and avoid triggering another production build while investigating.
2. Query the latest production deployment list:

   ```http
   GET /accounts/{account_id}/pages/projects/cedwyn/deployments?env=production&per_page=20
   ```

3. Select a deployment only if all are true:
   - `environment` is `production`;
   - `latest_stage.status` is `success`;
   - its `deployment_trigger.metadata.branch` is `site`;
   - its site commit is identified;
   - its deployment URL and important pages have been checked;
   - the target has not been deleted.
4. Do not use a preview deployment as a rollback target. Cloudflare only permits successful production deployments that remain available.
5. Record the current bad deployment ID, proposed rollback target ID, both site commit SHAs, the associated `main` build SHAs and the reason for rollback in the incident record.

### 3.2 Execute rollback

**Dashboard method (preferred during an incident):**

1. Open Cloudflare Dashboard → Workers & Pages → Pages → `cedwyn` → Deployments.
2. Find the selected previous successful production deployment.
3. Open its actions menu and choose **Rollback to this deployment**.
4. Review the deployment ID and commit one final time, then confirm.

**API method (for an authorised operator):**

Cloudflare documents the Pages rollback endpoint as:

```http
POST /accounts/{account_id}/pages/projects/cedwyn/deployments/{deployment_id}/rollback
Authorization: Bearer <CLOUDFLARE_API_TOKEN>
```

Use the **previous successful production deployment ID** as `{deployment_id}`. The required token permission is **Pages Write**. Do not put tokens in the repository, issue text, workflow logs or chat.

Source: Cloudflare, *Roll back a Pages deployment* (API reference, accessed 25 November 2026): https://developers.cloudflare.com/api/resources/pages/subresources/projects/subresources/deployments/methods/rollback/.

### 3.3 Verify rollback

After the rollback request:
1. Query the production deployment list again.
2. Confirm Cloudflare reports the rollback target's deployment/commit as the current successful production deployment and that its aliases include the canonical production hostnames.
3. Fetch `/_cedwyn/reports/build.json` and check the main SHA represented by the restored site.
4. Probe the homepage, parcel page, Q&A and key evidence catalogue routes.
5. Probe the public flow-health endpoint. Worker route changes may be independent of Pages content; check them rather than assuming rollback restores Worker configuration.
6. Re-run the authenticated flow-watch signal or confirm its next scheduled run.
7. Record the rollback time, previous and restored deployment IDs, both site commit SHAs, main build SHA and probe results.

Cloudflare's Pages rollback changes the production deployment; it does **not** rewind the Git repository's `main` or `site` branch. Keep the bad source commit available for diagnosis and make a corrective PR.

## 4. Recover and roll forward

1. Identify the regression from the failed build log, deployment logs or production probe.
2. Fix the source on a topic branch and open a PR. Do not hot-edit the `site` branch.
3. Require the relevant CI and full read-only site build to pass before merging when the full PR gate is available.
4. Merge the fix to `main`.
5. Allow the serialized `build-cedwyn` pipeline to build and publish. Do not start competing manual builds while a production build is active.
6. Repeat the post-merge checks in section 2.
7. Once the corrected production deployment is verified, the rollback target can remain in deployment history as a known-good point until normal Cloudflare retention removes it.

For a manual rebuild without a new merge, use Actions → `build-cedwyn` → Run workflow on `main`. Keep `dry_run=false` only when a production publish is intended. A dry run must never be described as a deployment.

## 5. Verified 25 November 2026 release record

The corrected parcel research release is recorded as:

| Layer | Identifier | Result |
|---|---|---|
| Source PR | #60 | Merged |
| Source `main` build SHA | `766ef8331db73087f929ee0249b445cfeb98b195` | Built successfully |
| Generated `site` commit | `0aa21c6191ec5b8a694d64bd2edc0c97cdb7d74d` | Published |
| Cloudflare Pages deployment | `d309298d-ddf0-4c8b-8a51-79e990e097fe` | Production deploy successful |
| Prior successful production deployment | `0d76e19a-927b-4c23-9d1e-efb9ef0585ab` | Retained at time of verification |

This is an example release record, **not** a permanent rollback instruction. Always query current deployment state and verify the chosen target at the time of an incident.

## 6. Operational boundaries

- `main` is source; `site` is generated production output.
- The production build is serialised; keep `cancel-in-progress: false`.
- Never bypass the full build by manually pushing generated files to `site`.
- Never give PR code Cloudflare tokens or a `contents: write` publisher token.
- Do not close an incident until the public site and deployment state have been verified.
- Keep this runbook updated when the deployment workflow, Pages project, domains or build-check names change.


## 7. 5 December 2026 — Q&A dashboard release

- Q&A source release: `unclehowell/cedwyn-qa` PR #11 (merged); follow-up contrast/metric correction PR #13 (merged).
- Forensic assessment catalogue consistency: `unclehowell/cedwyn-forensic` PR #16 (merged), aligning the National Archives FA-0008 register and data version to v1.4.0 to match its published assessment and directory.
- The full site build must pass the forensic catalogue publication guard before this release is considered deployed. Verify the generated `site` commit, Cloudflare Pages production deployment and public `/qa/` route using section 2; do not mark the release live on source merges alone.


## 8. 22 December 2026 — stale build regression and recovery

A full-site build generated from main commit `b5251e8b44a137cc129536745ca8329bfe396bcc` was published to `site` at 03:07:29 UTC, after the approved splash had been separately published at 02:28:23 UTC. The full build therefore replaced the newer landing page with the older pre-splash output. The source branch had advanced by eight commits after the build's source SHA. This is a confirmed stale-artifact regression, not an intentional design reversal.

Recovery: the two-tour splash was restored to `site/index.html`, with the exact approved labels, both 3D destinations and all 71 registered menu entries. The source `tools/splash.py` was corrected to retain the owner's exact spelling, “Erazure”.

Preventive controls now in the source:
- `build-cedwyn` snapshots the `site` branch head before generation. If a scoped publisher advances `site` while the full build is running, the full publisher refuses to replace it.
- A separate cancellation workflow compares source ancestry and cancels older queued/running full builds when a newer site-source revision arrives. The full build itself also cancels superseded runs, so an obsolete build cannot sit in front of the current one.
- Immediately before publishing, the full build checks that its source SHA is still the current `main` tip and that the `site` branch still equals the recorded starting SHA.
- The generated splash is mandatory: render failure fails the build rather than preserving an older homepage.
- `tools/check_splash.py` is run late in the generator, after root-file assembly. It requires both exact card labels, both 3D routes, the burger/drawer controls and exactly the 71 IDs in the canonical theme registry.
- The build workflow contract test checks that these deployment guards remain present.
- The build-report publisher independently checks the source SHA before writing generated reports to `main`, so a stale build cannot move the source branch tip or interfere with the next queued build.
- The focused splash publisher is idempotent: it removes only its own CSS and JavaScript before re-inserting one canonical copy. The guard also requires one stylesheet, one handler and a minimum homepage-shell size to catch accidental truncation.

The Story and Family Tree paths were also reviewed because their scoped publishers ran in the same window. Their pages were regenerated by the full build, but the available source-commit evidence does not establish that their underlying latest source changes were lost; they are not recorded as confirmed regressions.

A live GitHub branch check confirms the restored splash HTML and 71 menu links on `site`. A successful GitHub branch update is not, by itself, proof that Cloudflare has finished serving it; verify the public host and Pages deployment as part of the release checklist.


## 9. Historical stale-build audit — 19 to 21 December 2026

A retrospective comparison of the `site` branch's `_cedwyn/reports/build.json` history with the contemporaneous `main` commit history found several more cases where a full build was published from a source SHA that pre-dated substantive changes already merged to `main`. These were temporary production regressions: the source commits remained in `main`, and later full builds incorporated them. They were not permanent source-data loss.

| Published site build (UTC) | Build source SHA | Newer source change omitted at publication |
|---|---|---|
| 19 Dec 05:38 | `4241bed` | `4e8659a` (05:09) added the 19 December newspaper batch; `ab6ab75` (05:24) updated screening records. |
| 19 Dec 17:36 | `2313d78` | `1038494` (17:00) and `bc6abac` (17:11) updated the chestnut dating/evidence register. |
| 19 Dec 18:37 | `a283492` | `3456ab4` (17:46) and `19c60c5` (17:57) added the parcel UID records to `data/core/records/parcels.json`. |
| 19 Dec 19:23 | `19c60c5` | `fa73659` (19:04) added Barn PL-0006 and the Jim Driscoll reported association. |
| 19 Dec 21:54 | `f8b6bd1` | `2430725` and `772fd78` (21:14) added the NPRN 15342 / PL-0007 record and associated tithe tracing. |
| 20 Dec 11:24 | `a628242` | `e3867c2` (10:41) added the 1877 prospects cluster record. |
| 21 Dec 20:42 | `1de0a7c` | `b8b5185` (19:44) changed `data/coming-soon.json`, `tools/coming_soon.py` and `tools/site.py` for the countdown/loading-bar improvement. |

In each case the later full build history shows a subsequent build from a newer source revision, so these changes were eventually republished. The important failure was the intervening production rollback and the absence of a guard preventing it. The 22 December splash regression in section 8 is the same failure mode.

The audit also checked the Story and Family Tree targeted publishers. Their source commits were already available to the full assembler at the relevant build point; a page-level re-render alone is not evidence of lost application changes. They are therefore not counted as confirmed losses.

**Control:** the full publisher now refuses to publish unless its build SHA is still the current `main` tip and the `site` branch is unchanged from the pre-build snapshot. This directly blocks the stale-source cases in this table. The scoped database rechunker is another writer of `site`; its push is fast-forward-only, and the full-build site-head check prevents the full build from replacing a newer rechunk publication.
