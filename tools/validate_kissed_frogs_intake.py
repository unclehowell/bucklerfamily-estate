#!/usr/bin/env python3
"""Fail-closed validation for pending Kissed Frogs intake batches.

These files are review packets, not Cedwyn core records. They must never carry
final KF identifiers or be marked public. Promotion to screening.json is a
separate reviewed change.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

REF = re.compile(r"^LL/\d{4}/\d+$")
EXPECTED_LABEL = "Out of scope — no connection established"
EXPECTED_SCHEMA = "kissed-frogs-intake/1.0"


def validate(path: Path) -> list[str]:
    errors: list[str] = []
    try:
        doc = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        return [f"{path}: cannot read JSON: {exc}"]

    if doc.get("schema_version") != EXPECTED_SCHEMA:
        errors.append("schema_version must be " + EXPECTED_SCHEMA)
    if doc.get("status") != "pending_review":
        errors.append("batch status must remain pending_review")
    batch_id = doc.get("batch_id")
    if not isinstance(batch_id, str) or not re.fullmatch(r"[A-Za-z0-9-]+", batch_id):
        errors.append("batch_id must contain only letters, digits and hyphens")
    if not isinstance(doc.get("source_issue"), str) or not doc["source_issue"].startswith(
        "https://github.com/unclehowell/cedwyn-kissed-frogs/issues/"
    ):
        errors.append("source_issue must link to the public source issue")

    scope = doc.get("search_scope") or {}
    if scope.get("holder") != "The National Archives Discovery" or scope.get("series") != "LL":
        errors.append("search_scope must identify TNA Discovery LL")
    if scope.get("date_range") != "1568–1857":
        errors.append("search range must remain 1568–1857")
    if scope.get("combined_union_rows") != 171:
        errors.append("combined union count must remain 171 for this batch")

    limits = doc.get("method_limits") or {}
    for key in ("images_opened", "original_documents_inspected"):
        if limits.get(key) is not False:
            errors.append(f"{key} must remain false for catalogue-only screening")
    if limits.get("no_title_finding") is not True:
        errors.append("method_limits.no_title_finding must be true")
    if limits.get("no_completeness_claim") is not True:
        errors.append("method_limits.no_completeness_claim must be true")

    rows = doc.get("records")
    if not isinstance(rows, list) or not rows:
        errors.append("records must be a non-empty array")
        return errors
    if scope.get("excluded_references_in_this_batch") != len(rows):
        errors.append("declared batch count does not equal records length")

    seen: set[str] = set()
    for i, row in enumerate(rows, start=1):
        where = f"records[{i}]"
        key = row.get("proposal_key")
        source = row.get("source") or {}
        ref = source.get("reference")
        if not isinstance(key, str) or not REF.fullmatch(key):
            errors.append(f"{where}.proposal_key must be an LL reference")
        if key in seen:
            errors.append(f"duplicate proposal key: {key}")
        if key:
            seen.add(key)
        if ref != key:
            errors.append(f"{where}.source.reference must equal proposal_key")
        parsed = urlparse(source.get("url", ""))
        if parsed.scheme != "https" or parsed.netloc != "discovery.nationalarchives.gov.uk":
            errors.append(f"{where}.source.url must be a TNA Discovery URL")
        if not row.get("place_as_catalogued") or not row.get("reason_as_recorded"):
            errors.append(f"{where} must preserve place and reason")
        proposed = row.get("proposed_scope") or {}
        if proposed.get("disposition") != "out_of_scope" or proposed.get("label") != EXPECTED_LABEL:
            errors.append(f"{where} must retain the qualified pending scope label")
        assessment = row.get("assessment") or {}
        if assessment.get("catalogue_only") is not True:
            errors.append(f"{where} must remain marked catalogue_only")
        if assessment.get("image_opened") is not False or assessment.get("original_inspected") is not False:
            errors.append(f"{where} must not imply image/original inspection")
        if row.get("review_status") != "pending":
            errors.append(f"{where} must remain pending")
        if row.get("final_catalogue_id") is not None:
            errors.append(f"{where} must not receive a final catalogue ID in the intake lane")
        if row.get("public") is not False:
            errors.append(f"{where} must not be public")

    held = doc.get("ambiguous_not_excluded") or []
    held_refs = {x.get("reference") for x in held}
    if held_refs.intersection(seen):
        errors.append("ambiguous references must not be included as exclusions")
    for ref in ("LL/1679/68", "LL/1692/58", "LL/1685/137"):
        if ref not in held_refs:
            errors.append(f"ambiguous reference must remain on hold: {ref}")

    if doc.get("batch_id") == "LL-probate-exclusions-2026-11-27":
        if len(rows) != 51:
            errors.append("initial LL probate batch must contain exactly 51 proposals")
        groups = [x.get("assessment", {}).get("query_group") for x in rows]
        if groups.count("surname_query") != 7 or groups.count("three_no_surname_exports") != 44:
            errors.append("initial batch must retain the 7 + 44 search split")
        if "LL/1852/110" not in seen:
            errors.append("initial batch must retain LL/1852/110")
    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("paths", nargs="+", type=Path)
    args = parser.parse_args()
    failures = 0
    for path in args.paths:
        if path.name.endswith(".schema.json"):
            continue
        errors = validate(path)
        if errors:
            failures += 1
            for error in errors:
                print(f"FAIL: {path}: {error}", file=sys.stderr)
        else:
            print(f"PASS: {path}")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
