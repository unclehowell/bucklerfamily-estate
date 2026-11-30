#!/usr/bin/env python3
"""Safely reword the repeated FCG source-banner sentence.

Run from a clone of unclehowell/cedwyn-fcg:
  python3 tools/rewrite_case_source_banner.py          # dry run
  python3 tools/rewrite_case_source_banner.py --apply   # write changes

Only the exact standard sentence inside a <div class="fcg-src"> block is
changed. Other warnings, evidence qualifications, source links and body text
are left alone. The script validates the full change set before writing.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

OLD = (
    "Fraud, concealment and government-involvement points here are our case "
    "and lines of enquiry, not findings of any court or public body."
)
NEW = (
    "This page presents the project's case and lines of enquiry for public "
    "scrutiny; supporting sources are identified below."
)
BLOCK = re.compile(r'<div class="fcg-src">.*?</div>', re.DOTALL)


def rewrite_text(text: str, path: Path) -> tuple[str, bool]:
    blocks = list(BLOCK.finditer(text))
    in_blocks = sum(match.group(0).count(OLD) for match in blocks)
    total = text.count(OLD)
    if total != in_blocks:
        raise ValueError(f"{path}: target sentence found outside an fcg-src block")
    if in_blocks > 1:
        raise ValueError(f"{path}: target sentence occurs {in_blocks} times; refusing ambiguous edit")
    if in_blocks == 0:
        return text, False

    def replace_block(match: re.Match[str]) -> str:
        return match.group(0).replace(OLD, NEW, 1)

    updated = BLOCK.sub(replace_block, text)
    if updated.count(OLD) != total - 1 or updated.count(NEW) != text.count(NEW) + 1:
        raise AssertionError(f"{path}: post-edit validation failed")
    return updated, True


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1],
                        help="repository root (default: inferred from this script)")
    parser.add_argument("--apply", action="store_true", help="write the planned changes")
    args = parser.parse_args()

    case_dir = args.root / "case"
    if not case_dir.is_dir():
        parser.error(f"{case_dir} is not a case/ directory; pass --root for the repository root")

    plan: list[tuple[Path, str]] = []
    errors: list[str] = []
    for path in sorted(case_dir.rglob("*.html")):
        original = path.read_text(encoding="utf-8")
        try:
            updated, changed = rewrite_text(original, path.relative_to(args.root))
        except (ValueError, AssertionError) as exc:
            errors.append(str(exc))
            continue
        if changed:
            plan.append((path, updated))

    if errors:
        print("Validation failed; no files were written:", file=sys.stderr)
        for error in errors:
            print(f"  - {error}", file=sys.stderr)
        return 2

    mode = "APPLY" if args.apply else "DRY RUN"
    print(f"{mode}: {len(plan)} file(s) matched the exact standard banner.")
    for path, _ in plan:
        print(f"  {path.relative_to(args.root)}")
    if args.apply:
        for path, updated in plan:
            path.write_text(updated, encoding="utf-8", newline="")
        print(f"Updated {len(plan)} file(s). Review the diff before committing.")
    else:
        print("No files changed. Re-run with --apply to write the planned edits.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
