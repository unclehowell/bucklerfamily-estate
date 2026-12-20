# Resilience architecture: reducing single-provider dependence (zero spend)

**Tracks:** #446 (programme), #445 (plan summary), #427 (Workers request limit), #163 (D1/R2 domains)
**Status:** assessment plus proof of concept. No production DNS, routes, Workers, bindings, secrets or deployment pipeline were changed.
**Facts checked:** 20 December 2026. Provider terms change; re-check before relying on any figure.

## 1. What the repository shows today

| Layer | Today | Evidence |
|---|---|---|
| Source of truth | GitHub, `unclehowell/bucklerfamily-estate` `main`, plus per-app repositories | `docs/REPO-SPLIT.md` |
| Build | GitHub Actions `build-cedwyn` (read-only build, then a publisher job) | `.github/workflows/build.yml` |
| Generated output | `site` branch | `docs/ops/release-and-rollback.md` |
| Production hosting | Cloudflare Pages project `cedwyn` serves `site` on `bucklerfamily.estate` and two aliases | `docs/ops/cloudflare-route-ownership.md` |
| Edge routing | Cloudflare Worker `bfe-apex-router` fronts the apex | `workers/apex-router/README.md`, #427 |
| Dynamic services | Workers: agent-bridge (D1), cedwyn-cms (KV, cron), hive-proxy, ghf-status, agent-ready, cedwyn-online, cedwyn-api, catalogue workers | `workers/*`, #427, #163 |
| Pages Functions | `functions/api/preview.js` and `functions/research/*` inside `site` | `site` branch listing |
| DNS | Zone `bucklerfamily.estate` is managed in Cloudflare (routes are zone routes). Registrar not recorded in the repo. | route-ownership doc |

Cloudflare is therefore not only a PR-preview tool. Preview deployments are disabled on the canonical Pages project (#446). Cloudflare is the production host, the edge router, the compute layer, the database layer (D1/KV/R2) and the DNS provider.

## 2. Measured size of the generated site

From `reports/size.json` and `reports/pages_fit.json` (build of 20 Dec 2026, source commit `a6282423`):

- 19,729 files, 2,046,432,231 bytes (about 2.05 GB), largest file 23,789,940 bytes.
- Cloudflare Pages refuses a deploy over 20,000 files (`tools/pages_fit.py`). Headroom is 271 files (about 1.4%). **This is a nearer-term risk than any provider outage.**
- `site` also carries a 185,707-byte `_redirects` file (rewrite rules) and a `_headers` file. Both are Cloudflare Pages features.

## 3. Why a repository URL, or GitHub Pages alone, is not a full fallback

- The `github.com/...` repository URL is a code browser, not a website. A site URL exists only if GitHub Pages is enabled; for this repo it would be `https://unclehowell.github.io/bucklerfamily-estate/`. A fetch of that address on 20 Dec 2026 did not return the estate site (it resolved to an unrelated Netlify address that returned an error), so it is not currently serving this repository. Treat that redirect as an item to explain, not as a fallback.
- GitHub Pages limits (docs.github.com, checked 20 Dec 2026): published site no larger than 1 GB; source repository recommended no larger than 1 GB; soft bandwidth limit 100 GB a month; deployments time out after 10 minutes; not for e-commerce or SaaS use. The full site is 2.05 GB, so **the whole site cannot be published there**.
- GitHub Pages does not run Cloudflare-style `_redirects`, `_headers` or Functions. Any route that depends on them behaves differently on a mirror.
- A mirror carries one limit per repository. Several small app repositories can each publish their own project site, which is how a larger set of static apps could be spread across GitHub Pages without breaching the 1 GB cap. Each app must be proven to work under its own base path first (see `spa-basepath.json` for how crawled single-page apps are handled today).

## 4. The actual cause of the 17 and 20 December outages

The Workers Free plan allows 100,000 requests a day across all Workers in the account, reset at 00:00 UTC (Cloudflare docs). On 20 Dec the account reached 151,661 by about 18:05 UTC, with `bfe-apex-router` at about 106,279 (#427).

Cloudflare states that static asset requests on Pages are free and unlimited, but Pages Functions and Worker invocations are billed against the Workers quota. So:

1. A second host does not reduce Workers load by itself. Moving **static** requests off the Worker path does.
2. Highest-leverage zero-spend step: stop the apex router (and `functions/`) from being invoked for static paths. That is tracked in #427; this document does not duplicate it.
3. Crawler traffic is large (zone analytics in #427). Keep it out of the Worker path before adding capacity elsewhere.

## 5. Free-tier comparison (sources checked 20 Dec 2026)

| Provider | Free allowance relevant here | Fit |
|---|---|---|
| GitHub Pages | 1 GB site, 100 GB/month soft bandwidth, static only, no commercial/SaaS use | Emergency front door and small static app mirrors. Not the whole site. |
| Cloudflare Workers Free | 100,000 requests/day for all Workers and Pages Functions; static assets free | Current primary. Quota is the constraint. |
| Netlify Free (credit plan) | 300 credits/month; 20 credits/GB bandwidth; 2 credits per 10,000 web requests; production deploys also cost credits | Could hold a cold copy. At the 20 Dec request level (about 150,000/day) requests alone would use about 30 credits a day, roughly 900 a month, so it cannot carry primary traffic. |
| Vercel Hobby | Non-commercial personal use only (fair-use guidelines) | Not suitable if the site sells e-books, merchandise or plants. |
| Deno Deploy Free | About 1M requests/month (current pricing summaries; verify on deno.com) | Small stateless endpoints only. |
| Google Cloud Run | 2M requests/month, 240,000 vCPU-seconds, 450,000 GiB-seconds (us-central1), billing account required | Needs owner approval because it creates billing exposure. Not a true $0 setup. |
| GitLab Pages, Codeberg Pages, others | Not yet checked | Candidates for a second static mirror. Check before use. |

Sources: docs.github.com/pages/getting-started-with-github-pages/github-pages-limits; developers.cloudflare.com/workers/platform/pricing and /pages/functions/pricing; docs.netlify.com credit-based plans; vercel.com/docs/limits/fair-use-guidelines; deno.com/pricing; cloud.google.com/run/pricing.

## 6. Proposed target architecture

1. **GitHub stays the recovery plane.** Everything deployable is rebuildable from GitHub without reading anything from Cloudflare.
2. **Primary stays on Cloudflare Pages**, with static traffic kept off Workers (#427).
3. **Tier A, emergency front door on GitHub Pages** (this PR): a small public-safe page under `fallback/` with links to the repositories, runbooks and issue tracker. It makes no requests to production, so it adds no load.
4. **Tier B, per-app static mirrors** on each app repository's own GitHub Pages site, only for apps proven to run under a sub-path. Start with a small set that has no Worker dependency.
5. **Tier C, optional cold copy of the full site** on a second static host, not announced and not indexed, rebuilt from the same `main` SHA and recorded with its SHA and artefact hash. Netlify is a candidate only as a cold standby because of its credit model.
6. **Compute:** classify each Worker as static-buildable, stateless HTTP, scheduled, stateful or edge-routing. Only stateless ones (for example `hive-proxy`, `ghf-status`) are cheap to duplicate. Stateful ones (`agent-bridge` D1, `cedwyn-cms` KV, catalogue D1) stay on Cloudflare until an export and restore path exists (#163).
7. **DNS independence:** while the zone is on Cloudflare, a Cloudflare outage can take the domain with it. Mirrors on `github.io` hostnames are independent of that. Record the registrar and authoritative DNS first, and do not change nameservers without the reviewed migration and owner approval.
8. **Monitoring:** an external check from outside Cloudflare, within the daily production request budget in #427, using one tiny static file.

## 7. Non-negotiable safeguards

- No changes to production DNS, routes, Worker bindings, secrets or the `site` pipeline in this work.
- No paid plan, trial that converts to paid, or billing activation without owner approval.
- No private case material, personal data or tokens on any public fallback.
- Do not describe a mirror as resilient until a failover has been tested and dated.

## 8. Open decisions and gaps

- Enable GitHub Pages with source set to GitHub Actions (a repository setting; the proof-of-concept workflow needs it once).
- Explain the redirect from `unclehowell.github.io/bucklerfamily-estate` to a Netlify address seen on 20 Dec.
- Add a build warning at 19,500 files, ahead of the hard 20,000 limit.
- Record the registrar and authoritative DNS.
- Check GitLab Pages and Codeberg Pages terms and limits.
- Confirm which Worker routes cover static paths (needs Cloudflare access; tracked in #427).
