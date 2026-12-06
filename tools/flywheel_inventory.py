#!/usr/bin/env python3
"""Generate the deduplicated maintenance inventory from split-repos and the built canonical NAV manifest."""
from __future__ import annotations
import argparse, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent

def load(path: pathlib.Path):
    return json.loads(path.read_text(encoding="utf-8"))

def canonical(route: str) -> str:
    bits = [part for part in str(route or "").split("#", 1)[0].split("?", 1)[0].split("/") if part]
    return "/" + "/".join(bits) + ("/" if bits else "")

def build(split_doc: dict, nav_doc: dict) -> dict:
    grouped = {}
    source_rows = split_doc.get("apps", [])
    for row in source_rows:
        if row.get("mode") != "split-repo":
            continue
        repo = row.get("repo")
        if not repo:
            raise ValueError("split-repo entry is missing repo")
        item = grouped.setdefault(repo, {
            "app": row.get("app") or repo, "repo": repo, "mode": "split-repo",
            "deploy": row.get("deploy"), "pages": [], "manifest_records": 0
        })
        item["manifest_records"] += 1
        if row.get("deploy") == "repo":
            item["deploy"] = "repo"
        page = row.get("page")
        if page and page not in item["pages"]:
            item["pages"].append(page)

    nav_apps = nav_doc.get("apps", [])
    if nav_doc.get("count") != 59 or len(nav_apps) != 59:
        raise ValueError("generated NAV manifest must contain exactly 59 apps")
    route_slots = {}
    for nav in nav_apps:
        slot = nav.get("slot")
        if not isinstance(slot, int) or not 1 <= slot <= 59:
            raise ValueError(f"invalid NAV slot: {slot!r}")
        for route in nav.get("routes", []):
            route_slots.setdefault(canonical(route), set()).add(slot)

    apps = []
    for item in grouped.values():
        slots = sorted({slot for page in item["pages"] for slot in route_slots.get(canonical(page), set())})
        item["nav_slots"] = slots
        item["nav_slot"] = slots[0] if len(slots) == 1 else None
        item["nav_mapping_status"] = "mapped" if len(slots) == 1 else ("ambiguous" if slots else "unmapped")
        item["deployment_status"] = "configured" if item["deploy"] == "repo" else "manual-review"
        apps.append(item)
    apps.sort(key=lambda x: (x["nav_slot"] is None, x["nav_slot"] or 999, x["app"].casefold(), x["repo"]))
    slot_groups = {}
    for item in apps:
        if item["nav_slot"] is not None:
            slot_groups.setdefault(str(item["nav_slot"]), []).append(item["repo"])
    mapped_slots = sorted(int(slot) for slot in slot_groups)
    return {
        "schema": "bucklerfamily.maintenance-inventory/v1",
        "generated_from": ["split-repos.json", "dist/webapps/index.json"],
        "generation_status": "canonical built NAV manifest",
        "navigation_contract": "59 visitor-facing slots; separate from maintenance app count",
        "source_nav_reconstruction_valid": True,
        "manifest_entries": len(source_rows),
        "unique_repositories": len(apps),
        "deploy_repo_repositories": sum(x["deploy"] == "repo" for x in apps),
        "manual_review_repositories": sum(x["deploy"] != "repo" for x in apps),
        "mapped_repositories": sum(x["nav_slot"] is not None for x in apps),
        "unmapped_repositories": sum(x["nav_slot"] is None for x in apps),
        "nav_slot_coverage": {
            "distinct_slots_mapped": len(mapped_slots),
            "missing_slots": [slot for slot in range(1, 60) if slot not in mapped_slots],
            "shared_slots": {slot: repos for slot, repos in slot_groups.items() if len(repos) > 1}
        },
        "order": "mapped NAV slot ascending; unmapped applications alphabetical",
        "apps": apps
    }

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--split", type=pathlib.Path, default=ROOT / "split-repos.json")
    parser.add_argument("--nav", type=pathlib.Path, default=ROOT / "dist" / "webapps" / "index.json")
    parser.add_argument("--out", type=pathlib.Path, default=ROOT / "data" / "maintenance-inventory.json")
    args = parser.parse_args()
    inventory = build(load(args.split), load(args.nav))
    if inventory["unique_repositories"] != 73 or inventory["manifest_entries"] != 75:
        raise ValueError("source inventory changed: review the expected 75 entries / 73 unique repositories before updating")
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(inventory, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {args.out}: {inventory['unique_repositories']} unique repositories; "
          f"{inventory['deploy_repo_repositories']} deploy=repo; "
          f"{inventory['manual_review_repositories']} manual review")

if __name__ == "__main__":
    main()
