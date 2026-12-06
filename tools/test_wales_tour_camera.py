#!/usr/bin/env python3
"""Contract checks for the Wales tour's 3D camera and narration controls."""
import ast
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "tools" / "halves.py"
TOUR = SOURCE.read_text(encoding="utf-8")
TREE = json.loads((ROOT / "data" / "halves.json").read_text(encoding="utf-8"))
STOP_IDS = [stop["id"] for stop in TREE["stops"]]

assert STOP_IDS[:4] == ["tymawr", "church", "villa", "brynwell"]
assert STOP_IDS[4:7] == ["driscoll", "bay", "lavernock"]
assert STOP_IDS[8] == "retrace"

ast.parse(TOUR, filename=str(SOURCE))

required = (
    'data-camera="{E(camera)}"',
    'data-i18n="w_artist_view"',
    'data-i18n="w_beyond_map"',
    'id="hv-world-frame"',
    'src="/terrain/?view=tymawr"',
    "W.flyTo(target)",
    "data-world-lat",
    "data-world-lon",
    "W.llToXZ(lat,lon)",
    "cameraAliases={",
    "villa:{distance:",
    "brynwell:{distance:",
    "floorMs=3000+(words/3)*1000",
    "u.onend=ended;u.onerror=ended",
    "sy.cancel()",
    "sy.pause()",
    "sy.resume()",
    "ArrowRight",
    "ArrowLeft",
    'id="hv-tour-progress"',
)
for fragment in required:
    assert fragment in TOUR, f"missing Wales tour contract: {fragment}"

assert "T['w_artist_view']" in TOUR
assert "T['w_beyond_map']" in TOUR
print("Wales tour camera, artwork and narration contracts passed")
