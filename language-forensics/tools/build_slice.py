#!/usr/bin/env python3
"""Rebuild data/slice.json: this webapp's slice of the central catalogue.
Centre = catalogue records. Slice = only the EV records index.html cites,
with central fields copied at sync time. Union of all webapp slices must
rebuild the centre's evidence index. Missing records are listed, not invented.
Usage: build_slice.py <catalogue-mirror.json>"""
import hashlib, json, pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent.parent
mirror = json.loads(pathlib.Path(sys.argv[1]).read_text())
h = (root / "index.html").read_text()
ev = sorted(set(re.findall(r"EV-\d{4}", h)))
rec = {r["id"]: r for r in mirror["records"]}
slice_ = {"webapp": "language-forensics", "route": "/language-forensics/",
 "fallback_mirror": "https://unclehowell.github.io/coming-soon-57/",
 "central_source": mirror.get("source"), "central_built": mirror.get("built"),
 "counts": {"cited_evidence": len(ev), "central_fields_held": sum(e in rec for e in ev)},
 "cited_evidence": ev, "missing_from_central": [e for e in ev if e not in rec],
 "records": {e: {k: rec[e].get(k) for k in ("id","kind","title","date","holder","summary","page")} for e in ev if e in rec}}
slice_["sha256"] = hashlib.sha256(json.dumps(slice_, ensure_ascii=False, sort_keys=True).encode()).hexdigest()
(root / "data/slice.json").write_text(json.dumps(slice_, ensure_ascii=False, indent=1) + "\n")
print(slice_["counts"], "missing", slice_["missing_from_central"])
