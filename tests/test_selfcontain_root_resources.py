#!/usr/bin/env python3
"""Regression tests for same-origin root resources in selfcontain.py."""
import importlib.util
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "tools" / "selfcontain.py"
OLD_ARGV = sys.argv[:]
sys.argv = [str(SCRIPT), "--fix", "--no-fill"]
try:
    spec = importlib.util.spec_from_file_location("_selfcontain_root_test", SCRIPT)
    sc = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(sc)
finally:
    sys.argv = OLD_ARGV


def replacement(url, absolute):
    match = sc.URL.search(url)
    assert match, f"no URL found in {url!r}"
    return sc.replacement(match, absolute)


def test_apex_root_is_already_same_origin():
    url = "https://bucklerfamily.estate/_ext/cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js"
    assert replacement(url, True) == (url, None)


def test_retired_host_theme_prefixed_root_becomes_apex_root():
    url = "https://cedwyn.bucklerfamily.estate/dartboard/_ext/cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js"
    expected = "https://bucklerfamily.estate/_ext/cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js"
    assert replacement(url, True) == (expected, "sub")


def test_retired_host_root_is_relative_in_attributes():
    url = "https://cedwyn.bucklerfamily.estate/_ext/cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js"
    expected = "/_ext/cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js"
    assert replacement(url, False) == (expected, "sub")


def test_og_image_path_is_kept_at_site_root():
    url = "https://cedwyn.bucklerfamily.estate/dartboard/_cedwyn/og/x.jpg?v=2"
    assert replacement(url, False) == ("/_cedwyn/og/x.jpg?v=2", "sub")


def test_import_map_rewrites_both_entries_to_apex():
    source = (
        '"three":"https://cedwyn.bucklerfamily.estate/dartboard/_ext/cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js",'
        '"three/addons/":"https://cedwyn.bucklerfamily.estate/_ext/cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"'
    )
    rewritten = sc.URL.sub(lambda m: sc.replacement(m, True)[0], source)
    assert '"three":"https://bucklerfamily.estate/_ext/' in rewritten
    assert '"three/addons/":"https://bucklerfamily.estate/_ext/' in rewritten
    assert "cedwyn.bucklerfamily.estate" not in rewritten


def test_www_root_resources_stay_site_relative():
    url = "https://www.bucklerfamily.estate/_blob/assets/areas.json?rev=3"
    expected = "/_blob/assets/areas.json?rev=3"
    assert replacement(url, False) == (expected, "sub")


def test_theme_route_is_not_a_root_resource():
    url = "https://bucklerfamily.estate/ebooks/"
    match = sc.URL.search(url)
    assert match
    assert sc.classify(match)[0] != "root"
    assert replacement(url, False)[1] == "sub"


if __name__ == "__main__":
    for test in (
        test_apex_root_is_already_same_origin,
        test_retired_host_theme_prefixed_root_becomes_apex_root,
        test_retired_host_root_is_relative_in_attributes,
        test_og_image_path_is_kept_at_site_root,
        test_import_map_rewrites_both_entries_to_apex,
        test_www_root_resources_stay_site_relative,
        test_theme_route_is_not_a_root_resource,
    ):
        test()
    print("root-resource tests passed")
