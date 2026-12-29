#!/usr/bin/env python3
"""Regenerate slice.json from data.json. Never hand-edit slice.json.

Federated architecture (owner, 27 Dec 2026): catalogue records are the
central database; each webapp keeps its own backend database holding only
what pertains to it, synced one way from the centre, and the union of all
webapp slices must be able to rebuild the centre if it is lost.

The Release Machine cites no catalogue (EV) records in its source — checked
27 Dec 2026 — so its slice holds no EV payloads and says so, rather than
inventing some. What it does hold, in full, is this webapp's own backend:
the 71-slot registry fields it displays (slot, title, path, repo — owned
centrally, copied here by sync, never edited here) plus every GitHub
Release and branch list it counted, each app hashed. If the centre is
lost, this slice rebuilds the registry rows and release history for all
71 slots; other webapps' slices rebuild their cited catalogue records.
"""
import hashlib
import json
import pathlib

here = pathlib.Path(__file__).parent
data = json.loads((here / "data.json").read_text())

apps = []
for a in data["apps"]:
    payload = json.dumps(a, sort_keys=True, ensure_ascii=False)
    apps.append({**a, "sha256": hashlib.sha256(payload.encode()).hexdigest()})

slice_ = {
    "schema": "cedwyn-federated-slice/1",
    "webapp": {"slot": 40, "id": "releases", "title": "The Release Machine",
               "path": "/releases/", "repo": "unclehowell/cedwyn-releases",
               "canonical": "https://bucklerfamily.estate/releases/"},
    "generated_from": "data.json (this repo) by sync_slice.py — do not hand-edit",
    "as_of": data["as_of"],
    "method": data["method"],
    "central_catalogue": {
        "records_cited": [],
        "note": "No catalogue (EV) records are cited by this webapp's source "
                "(checked 27 Dec 2026), so none are held here. Registry "
                "fields slot/title/path/repo are central-owned and reach "
                "this slice only through the sync that regenerates "
                "data.json; a title corrected centrally (e.g. slot 10) "
                "must flow down that sync, not be patched in two places.",
    },
    "totals": {
        "slots": len(apps),
        "github_releases": sum(a["release_count"] or 0 for a in apps),
        "ever_released": sum(1 for a in apps if a["release_count"]),
        "never_released": sum(1 for a in apps if a["repo"] and a["release_count"] == 0),
        "gap_no_repo": sum(1 for a in apps if not a["repo"]),
    },
    "apps": apps,
}
assert slice_["totals"]["ever_released"] + slice_["totals"]["never_released"] \
    + slice_["totals"]["gap_no_repo"] == slice_["totals"]["slots"]
(here / "slice.json").write_text(json.dumps(slice_, indent=1, ensure_ascii=False) + "\n")
print("slice.json", slice_["totals"])
