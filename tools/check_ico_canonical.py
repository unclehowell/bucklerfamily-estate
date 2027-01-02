#!/usr/bin/env python3
"""Fail a central-site build if /ico/ stops naming the public apex as its canonical address."""
from pathlib import Path
import re
import sys

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
page = ROOT / "ico" / "index.html"
if not page.is_file():
    raise SystemExit(f"ICO page missing from assembled site: {page}")

html = page.read_text(encoding="utf-8")
CANONICAL = "https://bucklerfamily.estate/ico/"
checks = (
    ("canonical", r'<link\b[^>]*\brel=["\']canonical["\'][^>]*>', r'\bhref=["\']([^"\']*)["\']'),
    ("og:url", r'<meta\b[^>]*\bproperty=["\']og:url["\'][^>]*>', r'\bcontent=["\']([^"\']*)["\']'),
)
for name, tag_re, value_re in checks:
    tags = re.findall(tag_re, html, re.I)
    if len(tags) != 1:
        raise SystemExit(f"ICO canonical guard failed: expected one {name} tag, found {len(tags)}")
    m = re.search(value_re, tags[0], re.I)
    value = m.group(1) if m else None
    if value != CANONICAL:
        raise SystemExit(f"ICO canonical guard failed: {name} is {value!r}, expected {CANONICAL!r}")
    print(f"{name}: {value}")

print("ICO canonical guard verified in assembled site.")
