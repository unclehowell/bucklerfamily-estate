#!/usr/bin/env python3
"""Rebuild this webapp's slice from the central preservation register.

Federated rule (owner, 27 Dec 2026): catalogue records are the centre;
this app keeps only the reply fields that pertain to it, synced one-way
(symlink-type, no hand-edited duplication). The slice carries the source
hash and as-of date so the centre can be checked, and the union of all
webapp slices can rebuild it. Usage:
  sync_slice.py <register.json path-or-url> <out-dir>
"""
import hashlib, json, sys, urllib.request, pathlib, collections
src, out = sys.argv[1], pathlib.Path(sys.argv[2])
raw = urllib.request.urlopen(src).read() if src.startswith("http") else pathlib.Path(src).read_bytes()
reg = json.loads(raw)
entries = []
for e in reg["entries"]:
    r = e.get("reply") or {}
    dates = sorted([x["date"] for x in r.get("rejections", []) + r.get("fees", []) if x.get("date")])
    entries.append({
        "institution": e["institution"], "type": e.get("type"),
        "notice_date": e.get("notice_date"), "status": e.get("status"),
        "outcome": r.get("outcome") or "no reply yet",
        "refusals": len(r.get("rejections", [])), "fees": len(r.get("fees", [])),
        "first_reply": dates[0] if dates else None,
        "latest_reply": dates[-1] if dates else None,
    })
entries.sort(key=lambda x: x["institution"].lower())
slice_ = {
    "app": "preservation-reply", "version": "0.1.0",
    "as_of": reg.get("updated"), "subject": reg.get("subject"),
    "method": reg.get("reply_method"),
    "source": "central preservation register (cedwyn-preservation register.json)",
    "source_sha256": hashlib.sha256(raw).hexdigest(),
    "entries": entries,
}
out.mkdir(parents=True, exist_ok=True)
(out / "replies.json").write_text(json.dumps(slice_, indent=1, ensure_ascii=False) + "\n")
manifest = {"app": "preservation-reply", "as_of": slice_["as_of"],
            "source_sha256": slice_["source_sha256"], "entries": len(entries),
            "outcomes": dict(collections.Counter(e["outcome"] for e in entries)),
            "rebuild": "union of webapp slices; this slice = reply fields only, keyed by institution"}
(out / "manifest.json").write_text(json.dumps(manifest, indent=1) + "\n")
print(json.dumps(manifest, indent=1))
