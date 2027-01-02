import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const dir = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(dir, "..", "router.production.js"), "utf8");
const checks = {
  deployedEntryPointPresent: source.includes("export default {") && source.includes("async fetch0(req, env)"),
  canonicalRegistryPresent: source.includes("async function registry(env)"),
  registeredSlugSetPresent: source.includes("map.__known.add(slug)"),
  unknownPathGuardPresent: source.includes("knownApp.__known && knownApp.__known.has(seg)"),
  guardExplainsAvoidedFanout: source.includes("Unknown paths (including"),
  oldUnconditionalFallbackAbsent: !source.includes("if (r.status === 404) {\n        for (const s of SECTIONS)"),
  sectionOrderPreserved: source.includes("const SECTIONS = ['online', 'argentina', 'wales']")
};
for (const [name, ok] of Object.entries(checks)) process.stdout.write(`${ok ? "PASS" : "FAIL"} ${name}\n`);
if (Object.values(checks).some(ok => !ok)) process.exitCode = 1;
