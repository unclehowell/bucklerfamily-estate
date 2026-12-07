#!/usr/bin/env python3
"""Exact-copy test for the Legal Wiki archive before the public-page scrub."""
import hashlib
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
INV = json.loads((ROOT / "data/wiki-retirement/source-inventory-2026-12-07.json").read_text(encoding="utf-8"))
ARCHIVE = DIST / "legal-wiki-archive"

def git_blob_id(data: bytes) -> str:
    return hashlib.sha1(b"blob " + str(len(data)).encode("ascii") + b"\0" + data).hexdigest()

counts = {}
total_bytes = 0
for entry in INV["entries"]:
    rel = pathlib.PurePosixPath(entry["path"])
    target = ARCHIVE.joinpath(*rel.parts)
    if not target.is_file():
        raise SystemExit(f"FAIL: missing source archive file: {entry['path']}")
    data = target.read_bytes()
    actual = git_blob_id(data)
    if actual != entry["git_blob_sha"]:
        raise SystemExit(f"FAIL: blob mismatch {entry['path']}: {actual} != {entry['git_blob_sha']}")
    counts[entry["kind"]] = counts.get(entry["kind"], 0) + 1
    total_bytes += len(data)

if len(INV["entries"]) != 1146:
    raise SystemExit(f"FAIL: source inventory count changed: {len(INV['entries'])} != 1146")
for kind, expected in (("rendered_page", 977), ("pdf_attachment", 39), ("image_asset", 36)):
    if counts.get(kind) != expected:
        raise SystemExit(f"FAIL: {kind} count {counts.get(kind)} != {expected}")
print(json.dumps({"status":"passed","files":len(INV["entries"]),"bytes":total_bytes,"counts":counts},sort_keys=True))
