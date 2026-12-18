"""The /areas.json nav is a projection of /webapps/index.json (unclehowell/cedwyn#179).

Live evidence at 21:45 GMT 18 Dec 2026: /areas.json carried 58 nav rows all reading "of 59",
slot 1 missing and nav_order an array of single characters, beside /webapps/index.json
declaring 71 apps in slots 1..71 - so every reader counting the chain showed a wrong total.
"""

import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))

import areas_nav  # noqa: E402


def _manifest(total):
    """A manifest in the shape tools/webapps_nav.build_manifest() returns."""
    apps = []
    for n in range(1, total + 1):
        apps.append(
            {
                "id": "app%d" % n,
                "slot": n,
                "title": "App %d" % n,
                "cy": "",
                "es": "",
                "group": "research",
                "path": "/app%d/" % n,
                "src": "/app%d/" % n,
                "href": "/app%d/" % n,
                "apex": "/app%d/" % n,
                "aliases": [],
                "skip_in": [],
                "sec": True,
                "worker": False,
                "built": True,
                "routes": ["/app%d/" % n],
            }
        )
    return {"schema": "bucklerfamily.webapps/v1", "count": total, "apps": apps}


def test_projection_matches_the_manifest_it_comes_from():
    rows = areas_nav.project(_manifest(59))
    assert len(rows) == 59
    assert [r["slot"] for r in rows] == list(range(1, 60))
    assert [r["id"] for r in rows] == ["app%d" % n for n in range(1, 60)]
    assert {r["of"] for r in rows} == {59}
    assert all(r["href"] == r["path"] for r in rows)


def test_projection_follows_a_larger_manifest_rather_than_a_fixed_total():
    rows = areas_nav.project(_manifest(71))
    assert len(rows) == 71
    assert [r["slot"] for r in rows] == list(range(1, 72))
    assert {r["of"] for r in rows} == {71}


def test_coming_soon_flags_survive_the_projection():
    rows = areas_nav.project(_manifest(59), {"app7": {"placeholder": True, "repo": "unclehowell/coming-soon-07"}})
    assert rows[6]["placeholder"] is True
    assert rows[6]["repo"] == "unclehowell/coming-soon-07"
    assert rows[6]["webapp"] is True
    assert "placeholder" not in rows[0]


def test_a_manifest_whose_count_and_apps_disagree_is_refused():
    broken = _manifest(59)
    broken["count"] = 71
    try:
        areas_nav.project(broken)
    except ValueError:
        return
    raise AssertionError("a manifest with 71 declared slots and 59 apps must be refused")


def test_a_manifest_with_a_slot_gap_is_refused():
    broken = _manifest(59)
    broken["apps"][10]["slot"] = 12
    try:
        areas_nav.project(broken)
    except ValueError:
        return
    raise AssertionError("a projected nav with a repeated slot must be refused")


def test_sync_fixes_a_stale_nav_and_a_character_array_nav_order(tmp_path):
    import json

    (tmp_path / "webapps").mkdir()
    manifest = _manifest(71)
    (tmp_path / "webapps" / "index.json").write_text(json.dumps(manifest), encoding="utf-8")
    stale = {
        "schema": "cedwyn_areas/v1",
        "parcel_total": 59,
        "areas": [],
        "nav_version": "1.1.0",
        "nav_order": list("slot order"),
        "nav": _manifest(59)["apps"][1:],  # 58 rows, slot 1 missing, all reading "of 59"
    }
    (tmp_path / "areas.json").write_text(json.dumps(stale), encoding="utf-8")

    changed, _ = areas_nav.sync(tmp_path, check=True)
    assert changed is True, "a stale nav must be reported as out of sync"
    assert json.loads((tmp_path / "areas.json").read_text())["nav"] == stale["nav"], "--check must write nothing"

    changed, message = areas_nav.sync(tmp_path)
    assert changed is True
    fixed = json.loads((tmp_path / "areas.json").read_text())
    assert len(fixed["nav"]) == 71
    assert [r["slot"] for r in fixed["nav"]] == list(range(1, 72))
    assert {r["of"] for r in fixed["nav"]} == {71}
    assert isinstance(fixed["nav_order"], str)
    assert fixed["areas"] == [], "the areas list is left exactly as it was"
    assert "71" in message

    changed, _ = areas_nav.sync(tmp_path, check=True)
    assert changed is False, "a second pass must find nothing to do"


def test_sync_refuses_when_the_manifest_is_missing(tmp_path):
    (tmp_path / "areas.json").write_text("{}", encoding="utf-8")
    try:
        areas_nav.sync(tmp_path)
    except ValueError:
        return
    raise AssertionError("a missing manifest must be refused, not guessed at")
