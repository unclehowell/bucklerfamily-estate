import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const dir = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(dir, "..", "router.production.js"), "utf8");
const checks = {
  legacyBranchCommentAbsent: !source.includes("published 30 Nov 2026 on Sion's go"),
  legacyIcoConditionAbsent: !source.includes("path === '/ico' || path.startsWith('/ico/')"),
  legacyIcoKvReadAbsent: !source.includes("'ico:site:' +"),
  legacyIcoFallbackOriginAbsent: !source.includes("ico-v077.cedwyn-analytics.pages.dev"),
  legacyIcoRedirectAbsent: !source.includes("location: '/ico/' + url.search"),
  retirementCommentPresent: source.includes("legacy /ico KV branch retired 2 January 2027 with owner approval"),
  analyticsSlotPreserved: source.includes("// Analytics webapp (slot 45):"),
  genericOriginProxyPreserved: source.includes("let r = await fetch(upstreamReq(req, env.ORIGIN + path + url.search, buf));"),
  blogKvBindingUnchanged: (source.match(/BLOGKV/g) || []).length === 10,
  exportedEntryPointPresent: source.includes("export default {") && source.includes("async fetch0(req, env)")
};
for (const [name, ok] of Object.entries(checks)) process.stdout.write(`${ok ? "PASS" : "FAIL"} ${name}\n`);
if (Object.values(checks).some(ok => !ok)) process.exitCode = 1;
