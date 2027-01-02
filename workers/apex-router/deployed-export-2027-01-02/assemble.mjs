import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const dir = dirname(fileURLToPath(import.meta.url));
const parts = Array.from({ length: 20 }, (_, i) => readFileSync(join(dir, `part-${String(i + 1).padStart(2, "0")}.js`), "utf8"));
const source = parts.join("");
const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
if (source.length !== manifest.source_length) throw new Error(`Source length mismatch: ${source.length} != ${manifest.source_length}`);

// v0.8.3 (2 Jan 2027, owner approval relayed via Muse): retire the legacy hard-coded
// /ico KV branch. The reviewed replacement text is recorded in manifest.json; every
// other character of the recorded deployed export is kept byte-for-byte.
const startMarker = "    // ICO complaints dashboard (published 30 Nov 2026 on Sion's go): /ico/ is proxied to its Pages preview origin, GET/HEAD only.\n";
const endMarker = "    // Analytics webapp (slot 45):";
if (source.split(startMarker).length !== 2) throw new Error("Legacy /ico branch start marker not found exactly once");
const start = source.indexOf(startMarker);
const end = source.indexOf(endMarker, start + startMarker.length);
if (end < 0) throw new Error("Legacy /ico branch end marker not found");
const transformed = source.slice(0, start) + manifest.retired_ico_branch.replacement + source.slice(end);
if (transformed.length !== manifest.retired_ico_branch.transformed_length) {
  throw new Error(`Transformed length mismatch: ${transformed.length} != ${manifest.retired_ico_branch.transformed_length}`);
}
writeFileSync(join(dir, "..", "router.production.js"), transformed);
process.stdout.write(`Assembled ${source.length} characters, retired legacy /ico branch (${transformed.length} characters) into workers/apex-router/router.production.js\n`);
