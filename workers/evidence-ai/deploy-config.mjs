import fs from "node:fs";

const base = JSON.parse(fs.readFileSync(new URL("./wrangler.jsonc", import.meta.url), "utf8"));
const bindings = [];

const anthropicOrganization = process.env.ANTHROPIC_ORGANIZATION_ID || "";
const anthropicRule = process.env.ANTHROPIC_FEDERATION_RULE_ID || "";
if (anthropicOrganization && anthropicRule) {
  const anthropic = {
    binding: "CLAUDE",
    provider: "anthropic",
    organization_id: anthropicOrganization,
    federation_rule_id: anthropicRule,
  };
  if (process.env.ANTHROPIC_WORKSPACE_ID) anthropic.workspace_id = process.env.ANTHROPIC_WORKSPACE_ID;
  if (process.env.ANTHROPIC_SERVICE_ACCOUNT_ID) anthropic.service_account_id = process.env.ANTHROPIC_SERVICE_ACCOUNT_ID;
  bindings.push(anthropic);
}

const openaiProvider = process.env.OPENAI_IDENTITY_PROVIDER_ID || "";
const openaiServiceAccount = process.env.OPENAI_SERVICE_ACCOUNT_ID || "";
if (openaiProvider && openaiServiceAccount) {
  bindings.push({
    binding: "OPENAI",
    provider: "openai",
    identity_provider_id: openaiProvider,
    service_account_id: openaiServiceAccount,
  });
}

const partialAnthropic = !!anthropicOrganization !== !!anthropicRule;
const partialOpenAI = !!openaiProvider !== !!openaiServiceAccount;
if (partialAnthropic || partialOpenAI) {
  throw new Error("Incomplete federated provider configuration. Supply both IDs for each provider, or neither.");
}

if (bindings.length) {
  base.federated_credentials = bindings;
} else {
  delete base.federated_credentials;
}
fs.writeFileSync(new URL("./wrangler.generated.jsonc", import.meta.url), JSON.stringify(base, null, 2) + "\n");
console.log(bindings.length
  ? "Generated Worker config with " + bindings.length + " federated provider binding(s)."
  : "Generated bootstrap-only Worker config; no provider bindings are configured yet.");
