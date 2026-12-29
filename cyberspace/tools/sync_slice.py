#!/usr/bin/env python3
"""Regenerate this webapp's catalogue slice. Never hand-edit data/slice.json.

Cited IDs and their game grouping live in data/cited.json. Full record
payloads come from the central catalogue mirror on github.io, which stays
up when bucklerfamily.estate is down. The slice holds full payloads with
checksums so the union of all webapp slices can rebuild the centre index.
Usage: python3 tools/sync_slice.py [--mirror-file PATH]
"""
import argparse, datetime, hashlib, json, pathlib, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
CITED = ROOT / "data" / "cited.json"
OUT = ROOT / "data" / "slice.json"
MIRROR = "https://unclehowell.github.io/cedwyn-catalogue/mirror/mirror.json"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mirror-file", help="local mirror.json instead of fetching")
    args = ap.parse_args()
    cited = json.loads(CITED.read_text())
    if args.mirror_file:
        mirror = json.loads(pathlib.Path(args.mirror_file).read_text())
        source = {"name": "catalogue mirror (local copy)", "built": mirror.get("built"),
                  "count": mirror.get("count")}
    else:
        with urllib.request.urlopen(MIRROR, timeout=60) as r:
            mirror = json.load(r)
        source = {"name": "catalogue mirror", "url": MIRROR,
                  "built": mirror.get("built"), "count": mirror.get("count")}
    by_id = {rec["id"]: rec for rec in mirror["records"]}
    game_of = {}
    for game, ids in cited["games"].items():
        for rid in ids:
            game_of.setdefault(rid, []).append(game)
    records, missing = [], []
    for rid in sorted(game_of):
        if rid not in by_id:
            missing.append(rid)
            continue
        rec = dict(by_id[rid])
        rec["games"] = game_of[rid]
        rec["sha256"] = hashlib.sha256(
            json.dumps(rec, sort_keys=True, ensure_ascii=False).encode()
        ).hexdigest()
        records.append(rec)
    out = {
        "webapp": cited["webapp"],
        "route": cited["route"],
        "mirror": cited["mirror"],
        "generated_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "rule": cited["rule"],
        "sources": [source],
        "count": len(records),
        "missing": missing,
        "records": records,
    }
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=1))
    print(f"slice: {len(records)} records, {len(missing)} missing -> {OUT}")
    if missing:
        raise SystemExit(f"missing from mirror (newer than mirror build?): {missing}")


if __name__ == "__main__":
    main()
