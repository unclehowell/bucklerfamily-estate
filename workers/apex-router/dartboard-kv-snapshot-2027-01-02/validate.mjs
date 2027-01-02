import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const dir = new URL(".", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("./manifest.json", import.meta.url), "utf8"));
for (const [name, item] of Object.entries(manifest.keys)) {
  const content = readFileSync(new URL("./" + name, import.meta.url));
  const gitBlob = createHash("sha1").update(Buffer.concat([Buffer.from("blob " + content.length + "\0"), content])).digest("hex");
  assert.equal(gitBlob, item.git_blob_sha, name + " Git blob identity");
  const s = content.toString("utf8");
  assert.doesNotMatch(s, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}/i, name + " must not contain email addresses");
  assert.doesNotMatch(s, /(?:api[_-]?key|secret|password|bearer)\\s*[:=]\\s*["'][^"']{8,}/i, name + " must not contain credential-like assignments");
}
const db = JSON.parse(readFileSync(new URL("./dartboard-db-2026-12-31.json", import.meta.url), "utf8"));
assert.equal(db.source.rows, manifest.database.source.rows);
assert.equal(db.source.latestEmail, manifest.database.source.latestEmail);
assert.deepEqual(db.ramps.map(x => x.key), manifest.database.ramps);
assert.ok(manifest.warning.includes("Do not deploy directly"));
console.log("Dartboard KV snapshot integrity and privacy checks passed; snapshot remains non-deployable.");
