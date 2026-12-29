#!/usr/bin/env python3
"""Build this webapp's own catalogue slice, data/slice.json.

Federated design (owner direction, 27 Dec 2026): the central catalogue is the
database; each webapp keeps its own backend slice holding only the records that
pertain to it, synced read-only (symlink-type: one source of truth, no hand
copies). Semi-federated, RAID-like: if the centre is ever lost, the union of
every webapp's slice must rebuild it — so this slice carries the full held
payload for each of its records, names the fields it does NOT hold, and hashes
itself and the outline geometry it rests on.

Inputs (never hand-edited outputs):
  data/sources.json  — the record IDs this webapp shows, and what each is used for
  data/central.json  — those records' fields, pulled by tools/sync_central.py
  data/outline.json  — the field geometry (this webapp's own data, hashed here)
Output:
  data/slice.json    — what the page reads (cached on the visitor's device too)
"""
import datetime
import hashlib
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent


def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def sha256_of(path):
    return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()


sources = load("data/sources.json")
central = load("data/central.json")
outline = load("data/outline.json")

records, missing = [], []
for entry in sources.get("records", []):
    rid = entry["id"]
    payload = central.get("items", {}).get(rid)
    if payload is None:
        missing.append(rid)
    records.append({
        "id": rid,
        "used_for": entry.get("used_for"),
        "central": payload,          # full held payload, verbatim from the centre
        "held_in_slice": payload is not None,
    })

slice_doc = {
    "webapp": "chubut-h3",
    "url": "https://bucklerfamily.estate/chubut-h3/",
    "mirror": "https://unclehowell.github.io/cedwyn-chubut-h3/",
    "generated_utc": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    "centre": {
        "source": central.get("source"),
        "synced_utc": central.get("synced_utc"),
        "fields_held": central.get("fields", []),
        "note": "Only these fields are held per record. A rebuild of the centre from "
                "webapp slices recovers these fields for these records; fields not "
                "listed here must be re-pulled from the centre while it exists, or "
                "held by another webapp's slice. Never hand-edit this file.",
    },
    "records": records,
    "missing_from_centre": missing + list(central.get("not_in_central", [])),
    "outline": {
        "file": "data/outline.json",
        "version": outline.get("version"),
        "source": outline.get("source"),
        "method": outline.get("method"),
        "sha256": sha256_of("data/outline.json"),
        "parcels": len(outline.get("chubut", {}).get("parcels", [])),
        "area_ha": outline.get("chubut", {}).get("area_ha"),
        "centre_chubut": outline.get("chubut", {}).get("centre"),
        "centre_wales": outline.get("wales", {}).get("centre"),
        "d_centre_m": outline.get("chubut", {}).get("d_centre_m"),
    },
}
body = json.dumps(slice_doc, ensure_ascii=False, indent=1, sort_keys=True)
slice_doc["sha256"] = hashlib.sha256(body.encode("utf-8")).hexdigest()
out = ROOT / "data" / "slice.json"
out.write_text(json.dumps(slice_doc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print("written", out, len(records), "records,", len(slice_doc["missing_from_centre"]), "missing")
