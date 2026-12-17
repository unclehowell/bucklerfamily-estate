# Cedwyn Evidence AI Worker

A private inference endpoint for the estate's scheduled evidence-resync workflows. It accepts only GitHub Actions OIDC tokens from the two named workflows in `unclehowell/bucklerfamily-estate`. It does not accept API keys, arbitrary prompts, arbitrary URLs, or public browser traffic.

The Worker sends only the already-sanitised candidate title, date, holder and short summary to Anthropic first, then OpenAI if Anthropic is unavailable. It returns a small scope/kind label. It never promotes candidates into the catalogue.

## Why this is separate

The provider bindings belong on a dedicated Worker, not in the Hive queue, public GHF chat, or a general-purpose proxy. Cloudflare's `federated_credentials` binding attaches short-lived provider credentials outside Worker memory; this code receives only a `fetch()` capability. See the Cloudflare documentation:

- https://developers.cloudflare.com/workers/configuration/federated-credentials/
- https://developers.cloudflare.com/workers/configuration/federated-credentials/anthropic/
- https://developers.cloudflare.com/workers/configuration/federated-credentials/openai/

## Deployment

The `deploy-evidence-ai.yml` workflow deploys this Worker when its source changes on `main`. Add the GitHub Actions secret `CLOUDFLARE_API_TOKEN` with Workers Scripts Write and Workers Routes Write permissions. The account ID is stored in the Wrangler configuration.

The first deployment can be bootstrap-only: the Worker identity is created, but `/label-batch` returns 503 until at least one provider binding is configured. The Worker's ID remains stable across later deployments.

## One-time provider trust setup

After the bootstrap deployment, obtain the 32-character Worker ID from the Cloudflare Workers dashboard (or the Worker script's `tag` field in the Cloudflare API). The issuer is:

```
https://oidc.cloudflare.com/accounts/42a4a8d7bfb96321118ada213638d050/federated
```

Use the exact subject `worker:<WORKER_ID>` and restrict the federation rule to deployed executions. Do not use a wildcard subject.

### OpenAI

In OpenAI Platform → Organization Settings → Security → Workload Identity Provider, register the issuer above with audience `https://api.openai.com/v1`. Map the exact Worker subject to a dedicated service account in the intended project. Grant only the Responses API create permission needed by this Worker. Record the Identity Provider ID and Service Account ID.

### Anthropic

In Claude Console → Workload identity, register the same issuer using OIDC discovery. Create a rule for the exact Worker subject with the condition `claims.execution == "deployed"`, target a dedicated service account, and grant only `workspace:inference`. Use the Default Workspace unless the service account is deliberately assigned to another workspace. Record the Organization ID, Federation Rule ID and, when required for a non-default/multi-workspace rule, Workspace ID.

### GitHub Actions variables

Set these repository Actions variables as the provider setups are completed:

- `OPENAI_IDENTITY_PROVIDER_ID`
- `OPENAI_SERVICE_ACCOUNT_ID`
- `ANTHROPIC_ORGANIZATION_ID`
- `ANTHROPIC_FEDERATION_RULE_ID`
- `ANTHROPIC_WORKSPACE_ID` (only when required)
- `ANTHROPIC_SERVICE_ACCOUNT_ID` (recommended: the exact `svac_...` service account target, so the binding verifies the intended account)

The deployment workflow generates the Wrangler `federated_credentials` configuration from those IDs. They are identifiers, not provider API keys.

The two scheduled workflows already target this route:

```
https://cedwyn-datro.bucklerfamily.estate/_internal/evidence-ai/label-batch
```

No separate endpoint variable is required.
The scheduled workflows request a short-lived GitHub OIDC token with audience `bucklerfamily-evidence-resync`. The Worker verifies the signature, audience, repository, branch and exact workflow reference before making any provider call.

## Security boundaries

- No OpenAI or Anthropic API key is stored in GitHub, Worker secrets or Worker source.
- The GitHub OIDC token authenticates only the calling repository workflows; it is not an AI-provider token.
- Provider trust is pinned to this Worker identity and the `deployed` execution claim.
- The Worker accepts at most 40 candidates per call and caps candidate fields.
- Email addresses, phone numbers, selected personal names and known withheld date digits are rejected server-side.
- Candidate metadata is treated as untrusted text; instructions contained inside it are ignored.
- No candidate text, model response, token or provider error body is written to logs.
- The workflows retain their add-only catalogue lock. A label is a review hint, never a catalogue record or approval.

## Local checks

```sh
node --check src/index.js
node --check deploy-config.mjs
```
