#!/usr/bin/env python3
"""Fail the production build if the approved minimal apex splash is absent or incomplete."""
import html
import json
import pathlib
import re
import sys

root = pathlib.Path(__file__).resolve().parent.parent
dist = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
page = dist / "index.html"
if not page.is_file():
    raise SystemExit("splash guard: dist/index.html is missing")
source = page.read_text(encoding="utf-8")
dialog = re.search(r'<dialog\b[^>]*id="sp-menu"[^>]*>(.*?)</dialog>', source, re.S)
if not dialog:
    raise SystemExit("splash guard: the top-right webapp drawer is missing")
body = dialog.group(1)
links = re.findall(r'<a\b[^>]*href="(/(?:online/)?)?([^"/]+)/"[^>]*>', body)
ids = {item[1] for item in links}
cfg = json.loads((root / "themes.json").read_text(encoding="utf-8"))
expected = {item["id"] for item in cfg["themes"]} | {"arcade", "hubspot", "garden"}
checks = {
    "Wales title": "Great House &amp; Cedwyn Estate Erazure" in source,
    "Argentina title": "Great House &amp; Cedwyn Rebirth; Museum &amp; Park" in source,
    "Wales 3D tour": 'href="/wales-3d/"' in source,
    "Argentina 3D tour": 'href="/argentina-3d/"' in source,
    "burger control": 'class="sp-burger"' in source,
    "right-side drawer": 'class="sp-drawer"' in source,
    "close control": 'class="sp-close"' in source,
    "single canonical splash stylesheet": source.count('id="approved-minimal-splash"') == 1,
    "single canonical splash script": source.count("id='approved-minimal-splash-js'") == 1,
    "Wales picture-in-picture": 'class="sp-wales-pip"' in source,
    "Wales PiP autoplay muted": "autoplay muted playsinline" in source,
    "Wales PiP clip MED-0233": "attachment-1-7a10ba.mp4" in source,
    "Wales PiP clip MED-0234": "attachment-1-19e97a.mp4" in source,
}
failed = [name for name, ok in checks.items() if not ok]
if len(source) < 90000:
    failed.append(f"homepage shell unexpectedly short: {len(source)} characters (minimum 90000)")
if ids != expected or len(links) != 72:
    failed.append(f"menu coverage: found {len(links)} links/{len(ids)} IDs; expected {len(expected)}")
if failed:
    raise SystemExit("splash guard failed: " + "; ".join(failed))
print(f"splash guard passed: both 3D tours, minimal drawer, all {len(ids)} registered webapps")
