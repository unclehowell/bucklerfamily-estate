#!/usr/bin/env python3
"""Canonical apex webapp navigation manifest and deterministic route resolver."""
from __future__ import annotations

import json
import pathlib
import re
from typing import Any

SCHEMA = "bucklerfamily.webapps/v1"
VERSION = "2.0.1"
TOTAL = 59
DEFAULT_ID = "directory"
_ID = re.compile(r"^[a-z0-9][a-z0-9-]*$")
# 2.0.1 (4 Dec 2026, bucklerfamily-estate#136/#141): extra routes a slot owns, kept as data, so a page with no slot of its own
# (/catalogue/, /theories/, /gallery/) shows the header of the slot it belongs to instead of the default id's number.
NAV_ALIASES_FILE = pathlib.Path(__file__).resolve().parent.parent / "data" / "nav-aliases.json"


def _load_nav_aliases(path: pathlib.Path = NAV_ALIASES_FILE) -> dict[str, list[str]]:
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {}
    aliases = raw.get("aliases", raw) if isinstance(raw, dict) else {}
    if not isinstance(aliases, dict):
        raise ValueError("data/nav-aliases.json must map app ids to lists of routes")
    out: dict[str, list[str]] = {}
    for app_id, routes in aliases.items():
        if app_id.startswith("_"):
            continue
        if not _ID.match(app_id) or not isinstance(routes, list):
            raise ValueError("bad nav alias entry: %r" % app_id)
        out[app_id] = [str(r) for r in routes]
    return out


NAV_ALIASES = _load_nav_aliases()


def _route(value: Any) -> str:
    """Return a canonical same-origin route ending in '/', or reject it."""
    if not isinstance(value, str) or not value.strip():
        raise ValueError("navigation routes must be non-empty strings")
    value = value.strip()
    if value.startswith("//") or "://" in value:
        raise ValueError("navigation routes must be same-origin paths: %r" % value)
    value = value.split("#", 1)[0].split("?", 1)[0]
    if not value.startswith("/"):
        value = "/" + value
    bits = value.split("/")
    if any(bit in (".", "..") for bit in bits):
        raise ValueError("navigation route contains a dot segment: %r" % value)
    value = "/" + "/".join(bit for bit in bits if bit)
    if value == "/":
        return value
    return value.rstrip("/") + "/"


def _add_route(routes: list[str], value: Any) -> None:
    route = _route(value)
    if route not in routes:
        routes.append(route)


def _app_routes(app: dict[str, Any]) -> list[str]:
    routes: list[str] = []
    source_paths: list[str] = []
    for value in [app.get("path"), app.get("apex"), app.get("href")] + list(app.get("aliases") or []) + NAV_ALIASES.get(app["id"], []):
        if value:
            _add_route(routes, value)
            _add_route(source_paths, value)
    if app["id"] == "dartboard":
        _add_route(routes, "/")
    if app["id"] == "wiki":
        _add_route(routes, "/docs/ghf_legalwiki/")
    skip = set(app.get("skip_in") or [])
    for section, exclusion in (("wales", "wales"), ("argentina", "patagonia")):
        if exclusion in skip:
            continue
        for base in source_paths:
            if base != "/":
                _add_route(routes, "/" + section + base)
    if app["id"] == "patagonia":
        _add_route(routes, "/argentina/")
    return sorted(routes, key=lambda route: (-len(route), route))


def build_manifest(nav: list[dict[str, Any]], total: int = TOTAL) -> dict[str, Any]:
    if int(total) != TOTAL:
        raise ValueError("the estate navigation contract is 59 slots, not %s" % total)
    entries = sorted(nav, key=lambda item: int(item.get("slot") or item.get("serendipity_slot") or 0))
    if len(entries) != TOTAL:
        raise ValueError("expected exactly 59 registered webapps; found %d" % len(entries))
    apps: list[dict[str, Any]] = []
    ids: set[str] = set()
    routes: dict[str, str] = {}
    slots: list[int] = []
    for raw in entries:
        app_id = str(raw.get("id") or "")
        if not _ID.fullmatch(app_id):
            raise ValueError("invalid or missing stable webapp id: %r" % app_id)
        if app_id in ids:
            raise ValueError("duplicate webapp id: %s" % app_id)
        ids.add(app_id)
        slot = int(raw.get("slot") or raw.get("serendipity_slot") or 0)
        slots.append(slot)
        if not 1 <= slot <= TOTAL:
            raise ValueError("%s has an invalid slot %s" % (app_id, slot))
        if raw.get("built") is False:
            raise ValueError("%s is registered but not built; refusing a partial navigation release" % app_id)
        path = _route(raw.get("path") or raw.get("src") or ("/" + app_id + "/"))
        apex = _route(raw.get("apex") or ("/" + app_id + "/"))
        href = _route(raw.get("href") or path)
        aliases = [_route(x) for x in (raw.get("aliases") or [])]
        app = {
            "id": app_id,
            "slot": slot,
            "title": str(raw.get("title") or app_id),
            "cy": str(raw.get("cy") or ""),
            "es": str(raw.get("es") or ""),
            "group": str(raw.get("group") or ""),
            "path": path,
            "src": _route(raw.get("src") or path),
            "href": href,
            "apex": apex,
            "aliases": sorted(set(aliases)),
            "skip_in": sorted(set(raw.get("skip_in") or [])),
            "sec": bool(raw.get("sec")),
            "worker": bool(raw.get("worker")),
            "built": True,
        }
        app["routes"] = _app_routes(app)
        for route in app["routes"]:
            prior = routes.get(route)
            if prior and prior != app_id:
                raise ValueError("route %s is claimed by both %s and %s" % (route, prior, app_id))
            routes[route] = app_id
        apps.append(app)
    expected = list(range(1, TOTAL + 1))
    if slots != expected:
        raise ValueError("slots must be exactly 1..59 in order; received %s" % slots)
    if DEFAULT_ID not in ids:
        raise ValueError("safe fallback webapp %r is missing" % DEFAULT_ID)
    manifest = {
        "schema": SCHEMA,
        "version": VERSION,
        "source": "data/site-areas.json + themes.json slots + data/coming-soon.json",
        "order": "ascending stable slot; previous and next wrap exactly once at 59/1",
        "wrap": True,
        "count": TOTAL,
        "default_id": DEFAULT_ID,
        "apps": apps,
    }
    validate_manifest(manifest)
    return manifest


def validate_manifest(manifest: dict[str, Any]) -> None:
    if not isinstance(manifest, dict) or manifest.get("schema") != SCHEMA:
        raise ValueError("webapp manifest has an unsupported schema")
    apps = manifest.get("apps")
    if not isinstance(apps, list) or manifest.get("count") != TOTAL or len(apps) != TOTAL:
        raise ValueError("webapp manifest must contain exactly 59 entries")
    seen_ids: set[str] = set()
    seen_routes: dict[str, str] = {}
    slots: list[int] = []
    for index, app in enumerate(apps, start=1):
        if not isinstance(app, dict):
            raise ValueError("manifest entry %d is not an object" % index)
        app_id = app.get("id")
        slot = app.get("slot")
        if not isinstance(app_id, str) or not _ID.fullmatch(app_id) or app_id in seen_ids:
            raise ValueError("manifest entry %d has a missing or duplicate id" % index)
        if slot != index:
            raise ValueError("manifest entry %s must have slot %d, not %r" % (app_id, index, slot))
        if not app.get("title") or not app.get("apex") or not app.get("path"):
            raise ValueError("manifest entry %s is missing title/path/apex" % app_id)
        route_list = app.get("routes")
        if not isinstance(route_list, list) or not route_list:
            raise ValueError("manifest entry %s has no routes" % app_id)
        seen_ids.add(app_id)
        slots.append(slot)
        for route in route_list:
            if not isinstance(route, str) or _route(route) != route:
                raise ValueError("%s has a non-canonical route %r" % (app_id, route))
            prior = seen_routes.get(route)
            if prior and prior != app_id:
                raise ValueError("route %s is claimed by both %s and %s" % (route, prior, app_id))
            seen_routes[route] = app_id
    if slots != list(range(1, TOTAL + 1)):
        raise ValueError("manifest slots are not the complete 1..59 sequence")
    if manifest.get("default_id") not in seen_ids:
        raise ValueError("manifest fallback id is not present")


def write_manifest(manifest: dict[str, Any], destination: pathlib.Path) -> None:
    validate_manifest(manifest)
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def header_chain(manifest: dict[str, Any]) -> list[list[Any]]:
    """Build the no-network first-paint fallback in the header's legacy tuple shape."""
    validate_manifest(manifest)
    return [
        [app["id"], app["title"], app["group"], app["cy"], app["es"],
         app["skip_in"], app["slot"], app["href"], 1 if app["sec"] else 0,
         app["apex"], app["routes"]]
        for app in manifest["apps"]
    ]


def step(index: int, direction: int, count: int = TOTAL) -> int:
    if count < 1:
        raise ValueError("navigation count must be positive")
    if direction not in (-1, 1):
        raise ValueError("direction must be -1 or 1")
    return (index + direction) % count


def resolve_index(manifest: dict[str, Any], pathname: str) -> int:
    """Resolve the longest matching route; unknown routes recover to directory."""
    validate_manifest(manifest)
    path = _route(pathname)
    best = -1
    best_length = -1
    for index, app in enumerate(manifest["apps"]):
        for route in app["routes"]:
            matches = path == "/" if route == "/" else path.startswith(route)
            if matches and len(route) > best_length:
                best = index
                best_length = len(route)
    if best >= 0:
        return best
    return next(i for i, app in enumerate(manifest["apps"]) if app["id"] == manifest["default_id"])
