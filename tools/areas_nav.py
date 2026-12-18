#!/usr/bin/env python
"""areas_nav.py - keep /areas.json's nav equal to /webapps/index.json.

18 Dec 2026 (unclehowell/cedwyn#179). The build assembles the slot list twice: once as
/webapps/index.json (tools/webapps_nav.build_manifest, which validates one app per slot, 1..N,
no shared route) and once as /areas.json "nav" (rows built from data/site-areas.json plus every
theme that declares a slot plus the coming-soon placeholders). Nothing checked that the two
agreed, and live they did not: at 21:45 GMT tonight /areas.json served 58 nav rows, every one
reading "of 59", slot 1 missing and nav_order handed out as an array of single characters,
beside a /webapps/index.json declaring 71 apps in slots 1..71.

Every reader that counts the chain reads /areas.json, not the manifest: the shared header's
arrows and menu (basecamp.js), the no-JS bar (tools/nav.py), and the apex router's flat-path
map (workers/apex-router/router.js). So the total shown to a visitor was wrong everywhere.

This module projects the nav from the manifest, so there is one list and one count.

    python3 tools/areas_nav.py <dist-dir>            # rewrite <dist>/areas.json if it disagrees
    python3 tools/areas_nav.py <dist-dir> --check    # change nothing; exit 1 if it disagrees

The projection follows the manifest's own count, so it does not care whether the estate
registry holds 59 slots or 71: whatever the manifest says is what the nav says.
"""

from __future__ import annotations

import json
import pathlib
import sys
from typing import Any

SCHEMA = "cedwyn_areas/v1"
NAV_VERSION = "1.2.0"
NAV_ORDER = ("slot order; previous/next step through every built slot and wrap from the last "
             "to the first")

# the keys a nav row has always carried, in the order the readers expect them
ROW_KEYS = (
    "id", "path", "src", "title", "cy", "es", "group", "aliases", "skip_in",
    "built", "slot", "of", "apex", "href", "sec", "worker",
)

# flags only the build knows: they come from data/coming-soon.json or the theme entry
EXTRA_KEYS = ("placeholder", "repo", "webapp")


def project(manifest: dict[str, Any], extras: dict[str, dict[str, Any]] | None = None) -> list[dict[str, Any]]:
    """Return the /areas.json nav rows for every app in the manifest, in slot order.

    manifest: the dict tools/webapps_nav.build_manifest() returns and that is written to
              /webapps/index.json. Its "count" is the number of slots this build declares.
    extras:   optional rows keyed by app id, from which the build-only flags are re-attached,
              so a "coming soon" placeholder keeps its placeholder flag and repo name.
    """
    apps = manifest.get("apps")
    if not isinstance(apps, list) or not apps:
        raise ValueError("a webapps manifest must carry its apps list")
    total = int(manifest.get("count") or len(apps))
    if total != len(apps):
        raise ValueError(
            "the manifest declares %d slots but carries %d apps" % (total, len(apps))
        )
    extras = extras or {}
    rows: list[dict[str, Any]] = []
    for app in apps:
        row = {key: app.get(key) for key in ROW_KEYS}
        row["of"] = total
        prior = extras.get(app["id"]) or {}
        for key in EXTRA_KEYS:
            if key in prior:
                row[key] = prior[key]
        if row.get("placeholder"):
            row["webapp"] = True
        rows.append(row)
    slots = [int(row["slot"]) for row in rows]
    if slots != list(range(1, total + 1)):
        raise ValueError("projected nav slots are not 1..%d: %s" % (total, slots))
    return rows


def sync(dist: pathlib.Path, check: bool = False) -> tuple[bool, str]:
    """Rewrite <dist>/areas.json's nav from <dist>/webapps/index.json.

    Returns (changed, message). With check=True nothing is written.
    """
    areas_path = dist / "areas.json"
    manifest_path = dist / "webapps" / "index.json"
    if not areas_path.is_file():
        raise ValueError("no areas.json at %s" % areas_path)
    if not manifest_path.is_file():
        raise ValueError("no webapps/index.json at %s" % manifest_path)
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    areas = json.loads(areas_path.read_text(encoding="utf-8"))
    prior = {row.get("id"): row for row in (areas.get("nav") or []) if isinstance(row, dict)}
    rows = project(manifest, prior)
    fixed = dict(areas)
    fixed["schema"] = areas.get("schema") or SCHEMA
    fixed["nav"] = rows
    fixed["nav_version"] = NAV_VERSION
    fixed["nav_order"] = NAV_ORDER
    if not isinstance(areas.get("nav_order"), str):
        note = "nav_order was served as %s, not a string" % type(areas.get("nav_order")).__name__
    else:
        note = ""
    changed = fixed != areas
    if changed and not check:
        areas_path.write_text(
            json.dumps(fixed, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
        )
    message = "%s: %d manifest apps -> %d nav rows reading 'of %d'%s" % (
        dist, len(manifest.get("apps") or []), len(rows), len(rows),
        "; " + note if note else "",
    )
    return changed, message


def main(argv: list[str]) -> int:
    args = [a for a in argv[1:] if not a.startswith("--")]
    check = "--check" in argv
    dist = pathlib.Path(args[0] if args else "dist")
    try:
        changed, message = sync(dist, check=check)
    except ValueError as exc:
        print("::error::areas_nav: %s" % exc)
        return 1
    print(("would change: " if check and changed else "changed: " if changed else "in sync: ") + message)
    if check and changed:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
