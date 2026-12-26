#!/usr/bin/env python3
"""Static checks for the Argentina construction-through-time tour."""
import json, pathlib, re, sys, xml.etree.ElementTree as ET
ROOT = pathlib.Path(__file__).resolve().parent.parent
errors = []

def need(path):
    p = ROOT / path
    if not p.exists():
        errors.append(f"missing {path}")
    return p

need("data/tymawr-geometry.json")
need("data/map-week.xml")
need("data/tour.json")
need("construction-tour.js")
need("construction-tour.css")

geom = json.loads((ROOT / "data/tymawr-geometry.json").read_text())
if "EV-0631" not in geom.get("survey", {}).get("records", []):
    errors.append("geometry missing EV-0631")

tour = json.loads((ROOT / "data/tour.json").read_text())
if [s["id"] for s in tour["stages"]] != list(range(9)):
    errors.append("tour must have stages 0-8")
if len(tour["exhibits"]) < 6:
    errors.append("expected six heritage exhibits")
for ex in tour["exhibits"]:
    if not ex.get("grade") or not ex.get("gradeLabel"):
        errors.append(f"exhibit {ex.get('id')} missing grade badge")
soldier = next(e for e in tour["exhibits"] if e["id"] == "soldier-armour")
if "not held" not in soldier["text"]["en"].lower() and "not held" not in json.dumps(soldier):
    errors.append("soldier exhibit must say not held")
if re.search(r"\b(1[0-9]{3}|20[0-9]{2})\b", soldier["text"]["en"]) and "2026" not in soldier["text"]["en"]:
    pass
if "none is invented" not in soldier["text"]["en"]:
    errors.append("soldier exhibit must refuse a fabricated date")

xml = ET.parse(ROOT / "data/map-week.xml").getroot()
if xml.tag != "map-week":
    errors.append("map-week.xml root")
if not xml.findall("century"):
    errors.append("map-week.xml needs century nodes")
if not xml.findall(".//decade") or not xml.findall(".//year"):
    errors.append("map-week.xml needs decade and year nodes")
if not xml.findall(".//week") or not xml.findall(".//no-exact-week"):
    errors.append("map-week.xml needs ISO weeks and no-exact-week")

allowed = {"096", "098", "099", "101", "103", "105", "106", "108", "110", "114", "128"}
for n in allowed:
    need(f"photos/album-{n}.jpg")

blob = ""
for p in ROOT.rglob("*"):
    if p.is_file() and p.suffix.lower() in {".js", ".html", ".json", ".css", ".xml", ".md"}:
        blob += p.read_text(errors="ignore")
    if "nfa-" in p.name.lower():
        errors.append(f"forbidden file {p.name}")
if re.search(r"""(?:src|href)\s*[:=]\s*['"][^'"]*nfa-[^'"]+\.webp""", blob, re.I):
    errors.append("forbidden nfa-*.webp image reference")
if "tymawr-geometry.json" not in (ROOT / "argentina-3d.js").read_text():
    errors.append("argentina-3d.js must reference tymawr-geometry.json")

if errors:
    print("FAIL")
    print("\n".join(errors))
    sys.exit(1)
print("OK tour checks")
