#!/usr/bin/env python3
"""Deterministic tests for the 59-slot webapp navigation contract."""
import unittest

from webapps_nav import build_manifest, resolve_index, step, validate_manifest


def sample_nav():
    rows = []
    for slot in range(1, 60):
        app_id = "directory" if slot == 1 else "app-%02d" % slot
        path = "/" + app_id + "/"
        rows.append({
            "id": app_id, "slot": slot, "title": app_id.title(),
            "path": path, "src": path, "href": path, "apex": path,
            "aliases": [], "skip_in": [], "built": True,
        })
    return rows


class WebappNavigationTests(unittest.TestCase):
    def setUp(self):
        self.manifest = build_manifest(sample_nav())

    def test_exact_59_slot_order(self):
        self.assertEqual(self.manifest["count"], 59)
        self.assertEqual([app["slot"] for app in self.manifest["apps"]], list(range(1, 60)))
        validate_manifest(self.manifest)

    def test_forward_visits_every_slot_once_then_wraps(self):
        index = 0
        visited = []
        for _ in range(59):
            visited.append(index)
            index = step(index, 1)
        self.assertEqual(visited, list(range(59)))
        self.assertEqual(index, 0)
        self.assertEqual(step(58, 1), 0)

    def test_reverse_visits_every_slot_once_then_wraps(self):
        index = 0
        visited = []
        for _ in range(59):
            visited.append(index)
            index = step(index, -1)
        self.assertEqual(visited, [0] + list(range(58, 0, -1)))
        self.assertEqual(index, 0)
        self.assertEqual(step(0, -1), 58)

    def test_previous_and_next_are_inverse(self):
        for index in range(59):
            self.assertEqual(step(step(index, 1), -1), index)
            self.assertEqual(step(step(index, -1), 1), index)

    def test_every_landing_route_resolves_to_its_unique_slot(self):
        for expected, app in enumerate(self.manifest["apps"]):
            self.assertEqual(resolve_index(self.manifest, app["apex"]), expected)
            self.assertEqual(resolve_index(self.manifest, app["path"] + "subpage/"), expected)

    def test_longest_route_wins_and_unknown_route_falls_back_safely(self):
        rows = sample_nav()
        rows[1]["aliases"] = ["/directory/nested/"]
        self.manifest = build_manifest(rows)
        self.assertEqual(resolve_index(self.manifest, "/directory/nested/page/"), 1)
        self.assertEqual(resolve_index(self.manifest, "/not-a-webapp/"), 0)

    def test_duplicate_ids_slots_and_route_ownership_are_rejected(self):
        rows = sample_nav()
        rows[1]["id"] = rows[0]["id"]
        with self.assertRaises(ValueError):
            build_manifest(rows)
        rows = sample_nav()
        rows[1]["slot"] = 1
        with self.assertRaises(ValueError):
            build_manifest(rows)
        rows = sample_nav()
        rows[1]["path"] = rows[0]["path"]
        with self.assertRaises(ValueError):
            build_manifest(rows)

    def test_missing_app_is_rejected(self):
        with self.assertRaises(ValueError):
            build_manifest(sample_nav()[:-1])


if __name__ == "__main__":
    unittest.main(verbosity=2)
