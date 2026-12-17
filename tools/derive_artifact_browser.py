#!/usr/bin/env python3
"""Derive artifact-browser/_db/view.json from the central catalogue API.

ADR-002: one catalogue -> area database (_db/view.json plain file) -> page.
Zero hard-coded records: every row comes from the API projection
(D1 core_items WHERE public=1) or, for offline tests, an input JSON file
in the same shape ({"total": N, "items": [...]}).

Usage:
  derive_artifact_browser.py --api https://bucklerfamily.estate/api/catalogue --out _db/view.json
  derive_artifact_browser.py --input fixture.json --out _db/view.json --report build-report.json
"""
import argparse, json, re, sys, urllib.request
from collections import Counter
from datetime import datetime, timezone

RECORD_KINDS = {"artifact", "evidence", "media", "missing_record",
                "catalogue_candidate", "forensic_assessment", "person"}
EMAIL_KINDS = {"email"}

# Status is uncontrolled free text mixing holding/workflow/access/publication.
# Map by whole-token / token-phrase match ONLY, most specific first.
# Substring matching misclassifies UNREAD/REOPENED/WITHHELD/UNCATALOGUED as
# held (Claude review, PR #236, 17 Dec 2026). Unmatched -> unknown + report.
HELD_RULES = [
    ("held_not_extracted", ("HELD IN GMAIL", "NOT YET EXTRACTED", "LOCKED")),
    ("catalogued_not_viewed", ("CATALOGUED, NOT YET VIEWED", "NOT YET VIEWED")),
    ("located_not_obtained", ("LOCATED, NOT YET OBTAINED", "NOT YET OBTAINED")),
    ("should_exist", ("SHOULD EXIST",)),
    ("not_found", ("NOT YET FOUND", "NOT FOUND")),
    ("not_held", ("NOT HELD",)),
    ("held", ("HELD", "CATALOGUED", "PUBLISHED", "READ", "VERBATIM", "OPEN", "PAYWALLED")),
]

def _tokens(text):
    return re.findall(r"[A-Z0-9]+", (text or "").upper())

def _phrase_in(phrase, tokens):
    needle = _tokens(phrase)
    return any(tokens[i:i+len(needle)] == needle
               for i in range(len(tokens) - len(needle) + 1))

def held_class(item):
    tokens = _tokens(item.get("status"))
    for cls, needles in HELD_RULES:
        if any(_phrase_in(n, tokens) for n in needles):
            # A missing_record is by definition not held, whatever its
            # free-text status says (review point 9).
            if item.get("kind") == "missing_record" and cls == "held":
                return "unknown"
            return cls
    return "unknown"

def transcript_state(item):
    data = item.get("data") or {}
    email = data.get("email") or {}
    if item.get("kind") == "email":
        if email.get("headers_only"):
            return "pending"
        if email.get("transcript_public") is True:
            return "redacted" if (email.get("redactions") or 0) > 0 else "public"
        if email.get("transcript_public") is False:
            return "pending"
        s = (item.get("status") or "").lower()
        if "redacted" in s:
            return "redacted"
        if "verbatim" in s:
            return "public"
        return "unknown"
    # Non-email: body presence is NOT a transcript (for catalogue_candidate
    # it holds an institution name), and absence is not "pending" (a
    # photograph needs no transcript). Until the API exposes
    # transcript_status (U4, #235), report unknown, never pending/public.
    ts = data.get("transcript_status") or item.get("transcript_status")
    if ts:
        return str(ts).lower()
    if item.get("kind") in ("artifact", "media", "person", "missing_record"):
        return "not_applicable"
    return "unknown"

def interpretation_state(item):
    data = item.get("data") or {}
    if data.get("interpretation") or item.get("interpretation"):
        return "authored"
    # The API projection does not yet expose interpretation (U4, #235):
    # field absent != pending. Only an exposed-but-empty field is pending.
    if "interpretation" in data or "interpretation" in item:
        if item.get("kind") in ("evidence", "artifact", "media", "forensic_assessment"):
            return "pending"
        return "not_applicable"
    if item.get("kind") in ("evidence", "artifact", "media", "forensic_assessment"):
        return "unknown"
    return "not_applicable"

def decade(date_sort):
    if date_sort in (None, ""):
        return None
    m = re.search(r"(\d{4})", str(date_sort))
    if not m:
        return None
    y = int(m.group(1))
    return f"{y // 10 * 10}s"

def project(item):
    data = item.get("data") or {}
    page = item.get("page")
    link = page if isinstance(page, str) and page.startswith("/") else f"/catalogue/?id={item['id']}"
    return {
        "id": item["id"], "kind": item.get("kind"), "alias": item.get("alias"),
        "title": item.get("title"), "date_display": item.get("date_display"),
        "date_sort": item.get("date_sort") or None, "decade": decade(item.get("date_sort")),
        "status_raw": item.get("status"), "holder": item.get("holder"),
        "reference": data.get("reference"),
        "type": data.get("type") or data.get("label") or data.get("medium"),
        "scope_tags": data.get("scope_tags") or (data.get("scope") or {}).get("tags") or [],
        "summary": item.get("summary"), "link": link,
        "held_class": held_class(item),
        "transcript_state": transcript_state(item),
        "interpretation_state": interpretation_state(item),
        "public": True, "updated": item.get("updated"), "rev": item.get("rev"),
    }

def gap_classes(r):
    # Split artifact gaps (we do not hold / have not transcribed it) from
    # metadata gaps (record lacks summary/holder/date) — review point 6.
    classes = []
    if (r["kind"] == "missing_record"
            or r["held_class"] in ("not_found", "should_exist", "located_not_obtained",
                                   "catalogued_not_viewed", "held_not_extracted", "not_held")
            or r["transcript_state"] == "pending"
            or r["interpretation_state"] == "pending"):
        classes.append("artifact_gap")
    if not r["summary"] or not r["holder"] or not r["date_sort"]:
        classes.append("metadata_gap")
    return classes

def is_gap(r):
    return bool(gap_classes(r))

def fetch_api(base):
    items, offset, total = [], 0, None
    while total is None or offset < total:
        url = f"{base}?limit=500&offset={offset}"
        # Cloudflare 403s the default Python-urllib user-agent (verified
        # 2026-12-17); identify the derivation tool explicitly.
        req = urllib.request.Request(url, headers={
            "User-Agent": "Mozilla/5.0 (compatible; cedwyn-artifact-browser/1.0; "
                          "+https://bucklerfamily.estate/catalogue/)"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            page = json.load(resp)
        total = page["total"]
        items.extend(page["items"])
        if not page["items"]:
            break
        offset += len(page["items"])
    return items, total

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--api")
    ap.add_argument("--input")
    ap.add_argument("--out", required=True)
    ap.add_argument("--report")
    a = ap.parse_args()
    if a.input:
        raw = json.load(open(a.input))
        items, total = raw["items"], raw.get("total", len(raw["items"]))
        source = f"input:{a.input}"
    elif a.api:
        items, total = fetch_api(a.api)
        source = a.api
    else:
        ap.error("one of --api or --input is required")
    records = [project(i) for i in items if i.get("kind") in RECORD_KINDS]
    emails = [project(i) for i in items if i.get("kind") in EMAIL_KINDS]
    key = lambda r: (r["date_sort"] is None, str(r["date_sort"] or ""), r["id"])
    records.sort(key=key); emails.sort(key=key)
    allrows = records + emails
    for r in allrows:
        r["gap_classes"] = gap_classes(r)
    facets = {f: dict(Counter(str(r[f]) for r in allrows if r.get(f)))
              for f in ("kind", "type", "held_class", "transcript_state",
                        "interpretation_state", "holder", "decade")}
    view = {
        "app": "artifact-browser", "schema": "cedwyn-view/0.1.0", "version": "0.1.0",
        "generated": datetime.now(timezone.utc).isoformat(), "source": source,
        "source_total": total, "counts": {"records": len(records), "emails": len(emails),
                                          "gaps": sum(1 for r in allrows if is_gap(r)),
                                          "artifact_gaps": sum(1 for r in allrows if "artifact_gap" in r["gap_classes"]),
                                          "metadata_gaps": sum(1 for r in allrows if "metadata_gap" in r["gap_classes"])},
        "facets": facets,
        "collections": {"records": records, "emails": emails,
                        "gaps": [r for r in allrows if is_gap(r)]},
    }
    with open(a.out, "w") as f:
        json.dump(view, f, ensure_ascii=False)
    unknown = [r["id"] for r in allrows if r["held_class"] == "unknown"]
    report = {"source_total": total, "derived": len(allrows),
              "records": len(records), "emails": len(emails),
              "gaps": view["counts"]["gaps"],
              "artifact_gaps": view["counts"]["artifact_gaps"],
              "metadata_gaps": view["counts"]["metadata_gaps"],
              "held_unknown": unknown,
              "missing_summary": sum(1 for r in allrows if not r["summary"]),
              "missing_holder": sum(1 for r in allrows if not r["holder"]),
              "missing_date_sort": sum(1 for r in allrows if not r["date_sort"])}
    if a.report:
        with open(a.report, "w") as f:
            json.dump(report, f, indent=1)
    print(json.dumps(report))
    return 0

if __name__ == "__main__":
    sys.exit(main())
