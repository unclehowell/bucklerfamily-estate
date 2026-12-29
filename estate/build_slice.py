#!/usr/bin/env python3
"""Generate this webapp's backend slice (slice.json) from data/source.json.

Federated catalogue design (owner, 27 Dec 2026):
- Catalogue records are the central database. This webapp keeps only the
  slice that pertains to it: headline aggregates, the four tracks, the open
  questions and the room registry, each pointing back to the central
  catalogue / owning room. No catalogue record is copied here, so nothing
  is duplicated across repos (the symlink-type sync: one source, pointers
  everywhere else).
- Every slice entry carries id, title/label, status/value, owner room,
  source and as-of date, plus a content hash of the whole slice. The union
  of all webapps' slices therefore rebuilds the centre's index if the
  central catalogue is ever lost (semi-federated, RAID-like).
- Run by this webapp's flywheel whenever a headline number changes.
"""
import hashlib
import json
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
src = json.loads((HERE / "data" / "source.json").read_text())

entries = []
for g in src["gauges"]:
    entries.append({"kind": "gauge", **g})
for t in src["tracks"]:
    entries.append({"kind": "track", **t})
for q in src["open_questions"]:
    entries.append({"kind": "open_question", **q})
for f in src.get("finding_status", []):
    entries.append({"kind": "finding_status", **f})
for r in src["rooms"]:
    entries.append({"kind": "room", **r})

slice_doc = {
    "webapp": src["webapp"],
    "title": src["title"],
    "as_of": src["as_of"],
    "central_catalogue": src["central_catalogue"],
    "generated_from": "data/source.json via build_slice.py — do not edit by hand",
    "entries": entries,
}
canonical = json.dumps(slice_doc, sort_keys=True, ensure_ascii=False)
slice_doc["sha256"] = hashlib.sha256(canonical.encode()).hexdigest()

out = HERE / "slice.json"
out.write_text(json.dumps(slice_doc, indent=1, ensure_ascii=False) + "\n")
print(f"slice.json written: {len(entries)} entries, as_of {src['as_of']}, sha256 {slice_doc['sha256'][:12]}…")
