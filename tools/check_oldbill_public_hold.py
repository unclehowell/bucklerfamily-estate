#!/usr/bin/env python3
"""Fail a central-site build if the public Old Bill hold is accidentally reversed."""
from pathlib import Path
import sys

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
page = ROOT / "oldbill" / "index.html"
if not page.is_file():
    raise SystemExit(f"Old Bill route missing from assembled site: {page}")

html = page.read_text(encoding="utf-8").lower()
required = (
    'name="robots" content="noindex, nofollow"',
    "old bill is temporarily unavailable",
)
for token in required:
    if token not in html:
        raise SystemExit(f"Old Bill public-hold guard failed: missing {token!r}")
for token in ("draft damages", "negotiation schedule", "damages.json", "ledger.json"):
    if token in html:
        raise SystemExit(f"Old Bill public-hold guard failed: forbidden text {token!r}")

for relative in (
    "data/damages.json",
    "data/ledger.json",
    "ledger/main.beancount",
):
    target = ROOT / "oldbill" / relative
    if target.exists():
        raise SystemExit(f"Old Bill public-hold guard failed: public working artifact exists: {target}")

print("Old Bill public hold verified in assembled site.")
