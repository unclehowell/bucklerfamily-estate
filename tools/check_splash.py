#!/usr/bin/env python3
"""Fail the production build if the approved minimal apex splash is absent or incomplete."""
import pathlib
import sys

dist = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
page = dist / "index.html"
if not page.is_file():
    raise SystemExit("splash guard: dist/index.html is missing")
source = page.read_text(encoding="utf-8")
checks = {
    "Wales title": "Manor House &amp; Estate: Seige &amp; Occupation" in source,
    "Argentina title": "Great House II, Cedwyn Park" in source,
    "Wales 3D tour": 'href="wales-3d/"' in source,
    "Argentina 3D tour": 'href="argentina-3d/"' in source,
    "no footer links on landing": ".cw-foot-links{display:none!important}" in source,
    # data-removed="sp-burger-menu" marker is allowed (see splash.py); no button/drawer/menu may render.
    "no burger menu": 'class="sp-burger"' not in source and 'id="sp-menu"' not in source and 'class="sp-drawer"' not in source,
    "single canonical splash stylesheet": source.count('id="approved-minimal-splash"') == 1,
    "single canonical splash script": source.count("id='approved-minimal-splash-js'") == 1,
    "Wales picture-in-picture": 'class="sp-wales-pip"' in source,
    "Wales PiP autoplay with sound": "autoplay playsinline" in source and "Tap for sound" in source,
    "Wales PiP doubled size": "width:40%" in source,
    "PiP images after clips": "archaeological-inventories-llandough.jpg" in source and "chronological-stratigraphy-buckler.jpg" in source and "showImg" in source,
    "PiP fullscreen expand": "sp-pip-expand" in source and "requestFullscreen" in source,
    "Wales PiP poster": "poster=" in source,
    "share preview image": 'property="og:image"' in source,
    "Wales PiP clip MED-0233": "attachment-1-7a10ba.mp4" in source,
    "Wales PiP clip MED-0234": "attachment-1-19e97a.mp4" in source,
}
failed = [name for name, ok in checks.items() if not ok]
if len(source) < 90000:
    failed.append(f"homepage shell unexpectedly short: {len(source)} characters (minimum 90000)")
if failed:
    raise SystemExit("splash guard failed: " + "; ".join(failed))
print("splash guard passed: both 3D tours, Wales picture-in-picture, no burger menu")
