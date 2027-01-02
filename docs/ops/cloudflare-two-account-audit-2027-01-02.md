# Cloudflare two-account architecture audit — 2 January 2027

**Prepared:** 2 January 2027 (Europe/London), from the connected GitHub repositories and the recorded Cloudflare issues.
**Status:** repository-side audit only. Cloudflare is not connected to Pally (checked 2 January 2027 05:19), so no live account, Worker, route, binding or script-count read was possible. Account ownership below is taken from the owner's operating instruction of 2 January 2027, the repository docs and the recorded Cloudflare deployment issues; anything not evidenced is marked **unverified**.

## Accounts

| Role | Account | Account ID | workers.dev namespace | Notes |
|---|---|---|---|---|
| PRIMARY — production | hywelapbuckler@gmail.com | `42a4a8d7bfb96321118ada213638d050` | `righteous.workers.dev` | Production hosting, zones (`bucklerfamily.estate`, financecheque.uk), production Workers, routes, existing D1/KV/R2/DO. Pages project cap reached (100; error `8000027`, recorded in cedwyn-releases PR #8 and cedwyn-cyberspace PR #9). D1 database cap reached (10). 5 free cron triggers in use (cedwyn-cloudflare APP-README). Worker script inventory recorded as 99 after the cyberspace preview was removed (cedwyn-cyberspace issue #10). |
| SECONDARY — Cedwyn Labs | (Cedwyn Labs, separate account) | `16f7d77b0442ab7571517958141e1d37` | `cedwyn-labs.workers.dev` | Independent development, staging, PR previews. Not a namespace of the primary account: no shared CPU, databases, caches, bindings, request allowances or storage. Currently holds the three relocated preview Workers (below); no zones, routes or custom domains. |

A third account ID, `77672efb598df743fe4eac6762713248`, appears in `cedwyn-projects/flywheel-cf/wrangler.toml` under `[env.production] vars.CF_ACCOUNT_ID`. It matches neither the primary nor the Cedwyn Labs account. **Unverified:** it may be a stale or unrelated account or a typo; confirm against the live account before deploying or migrating `datro-flywheel`.

## Production Workers — keep in PRIMARY

All production routes, service bindings and persistent data stay in the primary account. Bindings (D1, KV, R2, Durable Objects, service bindings) cannot cross account boundaries; none of these is a migration candidate.

| Worker | Source in repository | Documented routes / trigger | Bindings and state | Owning account | Evidence |
|---|---|---|---|---|---|
| `bfe-apex-router` | `bucklerfamily-estate/workers/apex-router` (deployed export dated 2 Jan 2027) | Apex router: worker routes on `bucklerfamily.estate` (route table is account configuration, not in source) | `ORIGIN`, `APEX_PAGES` plain-text vars; no secret bindings; compatibility date 2025-01-01, `global_fetch_strictly_public`, bundled usage model, observability. Live version 533 (deployment `96002d9b-e199-4902-bd3d-a973b59859f0`), 100% traffic, 2 Jan 2027 | PRIMARY | `workers/apex-router/README.md`; `docs/ops/cloudflare-route-ownership.md` |
| `cedwyn-agent-bridge` | `bucklerfamily-estate/workers/agent-bridge/index.js` (same source mirrored in `cedwyn/` and `cedwyn-hubspot/`) | `bucklerfamily.estate/x78s8jej33i8f8rrj4is88*`, `bucklerfamily.estate/x78s8jej33i8f8rrj4is88/*`, `cedwyn.bucklerfamily.estate/x78s8jej33i8f8rrj4is88*`, `cedwyn.bucklerfamily.estate/x78s8jej33i8f8rrj4is88/*` (route IDs `3af623a74a104f89b2db7bf9e7dbd603`, `0d6e0cf228814c94a3830c65388acb8b`) | D1 `cedwyn-apps` (`6fb11d8e-5d14-41a4-a7a0-ebf3d3de410a`); no email sender | PRIMARY | `docs/ops/cloudflare-route-ownership.md`; `workers/agent-bridge/README.md` |
| `cedwyn-api` | `bucklerfamily-estate/workers/cedwyn-api/index.js` | Multi-repository API (page history, `/api/catalogue`, `/api/v`, guestbook asset bridge, Academy endpoints); exact route patterns not restated in the README — **verify live** | D1 `cedwyn-apps` (`6fb11d8e-5d14-41a4-a7a0-ebf3d3de410a`); secret bindings preserved; read-only toward GitHub; service target of `CATALOGUE_API` for `cedwyn-spill` | PRIMARY | `workers/cedwyn-api/README.md`; `cedwyn-spill/APP-README.md` |
| `cedwyn-cms` | `bucklerfamily-estate/workers/cedwyn-cms/` | `cedwyn.bucklerfamily.estate/admin/*` | Existing CMS KV namespace (drafts, queue, audit log, encrypted optional GitHub token); existing D1; service binding `LIST`; secrets; Cron `*/5 * * * *`; no migration on deploy | PRIMARY | `workers/cedwyn-cms/README.md` |
| `ghf-status` | `bucklerfamily-estate/workers/ghf-status/worker.js` | Public `/daily-refresh.json`; host recorded as `ghf-status.righteous.workers.dev` | D1 `DB` `f26a7c7d-a3d8-4ee9-9311-5a97b29c8676`; KV `GHF_STATUS` `350d63f198c94e1e841dfb5ec51bb361`; secret `DIGEST_DRAIN_KEY`; crons `*/30 * * * *` and `35 4 * * *` | PRIMARY | `workers/ghf-status/README.md` (deployed 28 Nov 2026, deployment `294ffa00-d2c5-4de2-81fd-f3b1d13e5ab0`) |
| `github-issue-mail` | `bucklerfamily-estate/workers/github-issue-mail` | `bucklerfamily.estate/api/github-issue-mail` (POST) | Secrets `GH_WEBHOOK_SECRET`, `RESEND_API_KEY`; no D1/KV in wrangler.toml; `workers_dev = false` | PRIMARY | `workers/github-issue-mail/wrangler.toml`, `README.md` |
| `ghf-watch` | `cedwyn-hive/worker/` (wrangler.jsonc documentation-only shape) | Workers.dev enabled; `/hive/*` fronted by the hive proxy | Durable Object `WATCH_STATE` (SQLite, migration `watch-state-v1`); existing KV `WATCH` namespace (id in live settings, not in repo); Cron `*/5 * * * *` | PRIMARY | `cedwyn-hive/worker/wrangler.jsonc`; `cedwyn-hive/hive/ARCHITECTURE.md`; `workers/hive-proxy/README.md` |
| hive proxy Worker (name not restated in source — **verify live**) | `bucklerfamily-estate/workers/hive-proxy/index.js` (copies in `cedwyn/`, `cedwyn-hubspot/`) | Serves `/hive/*` on `cedwyn.bucklerfamily.estate` | Service binding `HIVE` → `ghf-watch` (production); no new database, secret, queue, DO or Pages project | PRIMARY | `workers/hive-proxy/README.md` |
| `cedwyn-hive-github-queue` | `cedwyn-hive/queue-worker/` | Workers.dev enabled, `preview_urls` true | Durable Object `ISSUE_LEASES` (SQLite, migration `v1`); vars `PUBLIC_REPOS`; observability logs/traces. Recorded as an isolated pilot, not wired into the live Hive UI/JOIN contract | PRIMARY | `cedwyn-hive/queue-worker/wrangler.jsonc`; `cedwyn-hive/hive/ARCHITECTURE.md` |
| `cedwyn-spill` | `cedwyn-spill/worker/index.js` | `cedwyn-datro.bucklerfamily.estate/spill*` (public apex gateway proxies `/spill*` to this route) | SQLite-backed Durable Object `SPILL` (class `SpillDB`, migration tag preserved); secret `SPILL_ADMIN_KEY`; service binding `CATALOGUE_API` → `cedwyn-api` (production); deployed baseline 1.6.7, branch 1.6.8 | PRIMARY | `cedwyn-spill/APP-README.md` |
| `cedwyn-hubspot-calendar-sync` | `cedwyn-hubspot/workers/calendar-sync/index.js` | `https://cedwyn-hubspot-calendar-sync.righteous.workers.dev` (no custom domain/route); invoked every 15 min by GitHub Actions with OIDC to `/internal/scheduled` | KV `STATE` `3692642c84404821957f0e4cc5996f79` (named `cedwyn-hubspot-calendar-sync-state`); secrets `HUBSPOT_SERVICE_KEY`, `GOOGLE_CLIENT_SECRET`, `TOKEN_ENCRYPTION_KEY`, `SYNC_ADMIN_PASSWORD`; fail-closed, not yet activated | PRIMARY | `cedwyn-hubspot/wrangler.jsonc`; `workers/calendar-sync/README.md`; `.github/workflows/calendar-sync-scheduler.yml` |
| `agent-ready` | `bucklerfamily-estate/workers/agent-ready/index.js` | Worker `agent-ready`; exact route not restated — **verify live** | Service binding `GARDEN_STORE`; four deployed parts (`footer.js`, `index.js`, `registry.txt`, `webmcp.txt`) | PRIMARY | `workers/agent-ready/README.md` |
| `cedwyn-online` | `bucklerfamily-estate/workers/cedwyn-online/index.js` (mirrors in `cedwyn/`, `cedwyn-arcade/`) | `/online/` section routing and redirects (`MOVED`, `ARG_MOVED` apps); route pattern **verify live** | None declared | PRIMARY | `workers/cedwyn-online/index.js` v1.2.2 |
| `ebook-gate` | Not in repository (live Worker referenced by deploy docs) | `ebooks.bucklerfamily.estate/api/*` (free-PDF gate); also referenced on `/api/free` | **Unverified** — settings not in repo | PRIMARY | `tools/ebook_reader_deploy.py`; `infra/cloudflare/ebooks-reader-proxy.js` |
| ebooks reader proxy Worker (name not restated in source — **verify live**) | `bucklerfamily-estate/infra/cloudflare/ebooks-reader-proxy.js` | `ebooks.bucklerfamily.estate/read/*` | Fixed upstream raw GitHub document pinned to commit `22d0203e…`; keeps `/api/free` on the host | PRIMARY | `infra/cloudflare/ebooks-reader-proxy.js` |
| `cedwyn-calendar` | Not in repository (existing Worker referenced by docs) | Serves historical estate chronology; exact route **verify live** | **Unverified** — settings not in repo | PRIMARY | `cedwyn-hubspot/workers/calendar-sync/README.md` ("Do not repurpose the existing `cedwyn-calendar` Worker") |
| `dartboard` | `cedwyn-dartboard/wrangler.jsonc` | Worker `dartboard`, TanStack Start server entry; route/custom domain not in wrangler config — **verify live** | Vars `GROK_PROJECT_ID`, `VITE_AUTH_ENABLED`; observability enabled; no D1/KV in config | PRIMARY (inferred from production app role; **verify live**) | `cedwyn-dartboard/wrangler.jsonc` |
| `bfe-analytics` | `cedwyn-cloudflare/worker/index.js` | `cedwyn.bucklerfamily.estate/cloudflare*` | Own SQLite-backed Durable Object storage (worker's own database `cedwyn-cloudflare`); read-only analytics API token secret; alarm every 15 min (cron triggers all in use); about 200 rows written a day | PRIMARY | `cedwyn-cloudflare/APP-README.md` |

## Other Workers / configurations found — account and status to verify

These have wrangler/worker source in unclehowell repositories but no documented production route or owning account in the material reviewed. Classify them against the live account lists once Cloudflare is connected; none should be deployed or moved on assumption.

| Worker | Source | Documented settings | Status / account |
|---|---|---|---|
| `fcg-wp` | `cedwyn-projects/fcg/wrangler.toml` | D1 `fcg-wp-d1` (`a15aedf1-a4d3-49fe-bd28-c2974c323b96`); vars `ENVIRONMENT=production`, `SITE_TITLE`, `WP_SOURCE_URL` | Account **unverified**; legacy FCG edge CMS configuration |
| `datro-flywheel` | `cedwyn-projects/flywheel-cf/wrangler.toml` | Cron `*/10 * * * *`; KV `FLYWHEEL_STATE` (`ed3052fb8c2249979074b6096abc64f6`); `[env.production] CF_ACCOUNT_ID = 77672efb598df743fe4eac6762713248` | Account ID does not match primary or Cedwyn Labs; **unverified / stale candidate** |
| `cedwyn-graphrag-trigger` | `cedwyn-graphrag/worker/wrangler.toml` | Entry `trigger.js`; no bindings declared | Test/experiment candidate; account **unverified** |
| `cclerk` | `cclerk/wrangler.jsonc`; `.github/workflows/cloudflare.yml` | `workers_dev` true, TanStack Start server entry; deployed by GitHub Actions using repository secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` | Account depends on repository secret — **unverified**; not referenced by the estate site docs |
| `moltbot-sandbox` | `moltbot-sandbox/wrangler.jsonc` | Archived template repository | Not part of estate; abandon/leave archived |
| `bpvsbuckler` (Pages project, not a Worker) | `static/bpvsbuckler/wrangler.toml` copied in `cedwyn-storytime`, `cedwyn-qa`, `cedwyn-story`, `cedwyn-meeting` | `pages_build_output_dir = ./dist`; D1 `bpvsbuckler-graph` (`fe824415-4bfd-48b5-82d7-1bfc8f503fc9`); host `bpvsbuckler.bucklerfamily.estate` | A Pages project config duplicated as stale copies across four repos; Pages project cap blocks creating more in primary |
| `estate-event-ledger` | `bucklerfamily-estate/workers/estate-event-ledger.mjs` | Candidate only: no Worker, D1, Queue, Workflow, R2, route or secret provisioned | **Not deployed** (README states so) |

## Preview Workers — Cedwyn Labs (SECONDARY)

Relocated 1–2 January 2027, each verified externally in a browser before the primary-account twin was deleted. All are read-only snapshots pinned to a commit, with no route on `bucklerfamily.estate`, no Pages project, no data bindings.

| Worker | URL | Pinned source | Evidence |
|---|---|---|---|
| `cedwyn-cyberspace-preview` | https://cedwyn-cyberspace-preview.cedwyn-labs.workers.dev/ | `8a54ef9990e4ef239e5d870cbd05cac14a922aee` | `cedwyn-cyberspace` issue #10 (closed 2 Jan 2027); PR #9 |
| `cedwyn-estate-preview` | https://cedwyn-estate-preview.cedwyn-labs.workers.dev/ and version https://24595e85-cedwyn-estate-preview.cedwyn-labs.workers.dev/ | `b1a248f1355177670177ff118ff481373ff2fed7` | `cedwyn-estate` issue #12; PR #10 |
| `cedwyn-releases-preview` | https://cedwyn-releases-preview.cedwyn-labs.workers.dev/ and version https://4565ef1e-cedwyn-releases-preview.cedwyn-labs.workers.dev/ | `3389da13c7cb9a14dbad74f39e51f78f79f463eb` | `cedwyn-releases` PR #8 |

**Retired from PRIMARY after verification (not to be recreated there):**

- former primary `cedwyn-cyberspace-preview` (deleted 2 Jan 2027; primary script inventory fell 100 → 99).
- former primary `cedwyn-estate-preview` (deleted after secondary replica verified; `cedwyn-estate` issue #12).
- former primary `cedwyn-releases-preview` (deleted after secondary replica verified; `cedwyn-releases` PR #8).
- both temporary apex-router preview Workers (deleted after the 2 Jan production release; `workers/apex-router/README.md`). The primary account no longer holds a preview copy of the apex router.
- Later removals of the estate and releases previews are recorded in their issues; no new script-count read is recorded, so a current count around 97 is an inference, **not verified**.

**Remaining preview gap:** there is no automated per-PR preview Worker pipeline yet. `cedwyn-estate` issue #12 leaves that open as its only remaining acceptance item. Building it in Cedwyn Labs (one Worker version per PR head, pinned commit, read-only, no bindings, deleted on PR close) matches the pattern now proven three times and keeps the primary Pages/Worker limits untouched.

## Duplicates, abandoned deployments and repeated work found in repositories

1. **Worker source duplicated across repositories.** `workers/hive-proxy/index.js`, `workers/agent-bridge/index.js` and `workers/cedwyn-online/index.js` exist in more than one of `bucklerfamily-estate`, `cedwyn`, `cedwyn-hubspot` and `cedwyn-arcade`. These are source copies, not evidence of extra deployments, but they risk a stale copy being deployed. Record `bucklerfamily-estate` as the owning source for the estate infrastructure Workers and treat the other copies as mirrors or remove them in a reviewed change.
2. **Pages project config duplicated.** The `bpvsbuckler` Pages config (`static/bpvsbuckler/wrangler.toml`, D1 `bpvsbuckler-graph`) is copied in four repos. One canonical copy is needed; the rest should go when the owning repo is confirmed.
3. **Legacy/experimental configs with no current documentation:** `fcg-wp`, `datro-flywheel`, `cedwyn-graphrag-trigger`, `cclerk`, `moltbot-sandbox`. Do not provision or migrate until the live account list confirms whether they exist.
4. **Resource ceilings already hit in PRIMARY:** D1 databases at the free-plan limit of 10; all 5 free cron triggers in use (Cron Triggers are account-wide on the free plan); Pages projects at the limit (error `8000027`). New scheduled work must reuse an existing cron trigger or a Durable Object alarm, as `cedwyn-cloudflare` did; new preview work should use Workers in Cedwyn Labs.

## Repeated origin requests, subrequests and caching opportunities (evidence-backed)

- **`bfe-apex-router` request and subrequest load.** Cloudflare analytics for 1 Jan 2027: 43,558 requests, 37,101 subrequests, 272.44 CPU seconds (bucklerfamily-estate issue #867). The 2 Jan release (version 533) restricts the unknown-path fallback fan-out (which previously made up to three extra origin requests per unknown flat URL) to registered flat apps only. Before/after measurement against equivalent analytics windows is still owed; do not claim savings until measured. Candidate follow-ups: cache `/areas.json` registry and static JSON at the Worker; batch or cache origin fetches; confirm remaining 404/redirect sources by path from analytics.
- **Static assets and chunking (already improved, keep).** The estate database chunks were halved from 512 KB to 256 KB after measuring Pages answering HTTP Range requests with the whole chunk file (README build 9). Keep 256 KB chunks; avoid restoring whole-file reads.
- **`ebooks-reader-proxy`.** Each read re-fetches a pinned raw GitHub HTML document; an edge cache rule or Cache API wrapper on the fixed commit URL would cut repeated upstream fetches. No measurement yet; only a candidate.
- **Duplicate preview hosting.** Moving previews to Cedwyn Labs removes preview Worker scripts from the primary account and avoids Pages project creation (blocked at the primary cap). Keep previews unbound and read-only.

## Production dependencies that must remain in PRIMARY

- All zone DNS and routes for `bucklerfamily.estate`, `cedwyn.bucklerfamily.estate`, `ebooks.bucklerfamily.estate`, `terrain.bucklerfamily.estate`, `webbrich.bucklerfamily.estate` and `*-datro` hosts.
- Workers with state or service bindings: `bfe-apex-router`, `bfe-analytics`, `cedwyn-agent-bridge`, `cedwyn-api`, `cedwyn-cms`, `ghf-status`, `ghf-watch`, hive-proxy, `cedwyn-hive-github-queue`, `cedwyn-spill`, `cedwyn-hubspot-calendar-sync`, `agent-ready`, `cedwyn-online`, `ebook-gate`, ebooks reader proxy, `cedwyn-calendar`, `dartboard`.
- Existing D1 databases (`cedwyn-apps` `6fb11d8e-5d14-41a4-a7a0-ebf3d3de410a`, `ghf-status` DB `f26a7c7d-a3d8-4ee9-9311-5a97b29c8676`, `fcg-wp-d1`, `bpvsbuckler-graph`), KV namespaces (`GHF_STATUS`, `WATCH`, CMS KV, `FLYWHEEL_STATE`, `STATE`), Durable Object namespaces and R2 buckets.
- Pages projects: `cedwyn` (production branch `site`, from `bucklerfamily-estate`), `bucklerfamilyfarm`, `bpvsbuckler` and existing project custom domains.

## Safe migration proposals

No migration of a production Worker is proposed. The safe actions available without live account access are:

1. **Keep all PR previews in Cedwyn Labs.** Complete the open automation task on `cedwyn-estate` issue #12 in that account; use read-only Workers pinned to the PR commit, no bindings, no routes, delete on close. Never create a preview Pages project in PRIMARY.
2. **Adopt the `cedwyn-labs.workers.dev` namespace as the default preview host** in the repository release docs for every webapp; stop using `*.righteous.workers.dev` for previews.
3. **Reconcile duplicate Worker and Pages source copies** so each Worker has one owning source; record the owning path in its README.
4. **Resolve the unmatched account ID** in `cedwyn-projects/flywheel-cf/wrangler.toml` (`77672efb…`) and classify `fcg-wp`, `datro-flywheel`, `cedwyn-graphrag-trigger`, `cclerk`, `moltbot-sandbox` once the live account list is available.
5. **Measure the apex-router change** from issue #867 over equivalent analytics windows after 2 Jan 2027.
6. **No cross-account binding moves.** A Worker with D1/KV/R2/DO/service bindings is production-bound; only stateless preview Workers qualify.

## Open items requiring the owner or live access

- **Connect Cloudflare** to Pally (the 1 Jan sign-in link was not opened; a fresh one can be issued). Required to: list both accounts' Workers, routes, custom domains, D1, KV, R2, DO, cron triggers and Pages projects; confirm the three Cedwyn Labs previews and count the primary scripts; resolve the third account ID; verify every "unverified" row above.
- **Confirm whether to open a tracking issue** (issue creation needs the owner's yes). The findings are offered as a comment on the existing Cloudflare tracker, `cedwyn-cloudflare` issue #1; the inventory is filed by pull request under `docs/ops/cloudflare-two-account-audit-2027-01-02.md` in `bucklerfamily-estate` (the same file could not be written to `unclehowell/cedwyn` — the connected GitHub app refused the write there).
- **Owner decision** on the proposal to make Cedwyn Labs the standard PR preview host for all webapps.

## Sources

Repository files read on 2 Jan 2027: `bucklerfamily-estate/README.md`, `docs/ops/cloudflare-route-ownership.md`, `workers/READMEs` (apex-router, github-issue-mail, hive-proxy, cedwyn-api, cedwyn-cms, ghf-status, agent-bridge, agent-ready, estate-event-ledger), `workers/github-issue-mail/wrangler.toml`, `infra/cloudflare/ebooks-reader-proxy.js`, `tools/ebook_reader_deploy.py`, `.github/workflows/apex-router-source-check.yml`, `.github/workflows/flow-watch-events.yml`; `cedwyn-cloudflare/APP-README.md`, `worker/index.js`; `cedwyn-hive/worker/wrangler.jsonc`, `queue-worker/wrangler.jsonc`, `hive/ARCHITECTURE.md`; `cedwyn-hubspot/wrangler.jsonc`, `workers/calendar-sync/README.md`, `.github/workflows/calendar-sync-scheduler.yml`; `cedwyn-dartboard/wrangler.jsonc`; `cedwyn-projects/fcg/wrangler.toml`, `flywheel-cf/wrangler.toml`; `cedwyn-graphrag/worker/wrangler.toml`; `cclerk/wrangler.jsonc`, `.github/workflows/cloudflare.yml`; `cedwyn-spill/APP-README.md`; `cedwyn-storytime/static/bpvsbuckler/wrangler.toml`; `moltbot-sandbox/wrangler.jsonc`.

Recorded issues: `cedwyn-cyberspace` #10; `cedwyn-estate` #12 and PR #10; `cedwyn-releases` #8; `bucklerfamily-estate` #867; `cedwyn-cloudflare` #1. Repository listings: 144 `unclehowell/*` repositories (100 on page 1, 44 on page 2), code searches for wrangler files, d1/durable-object and deploy usage on default branches.
