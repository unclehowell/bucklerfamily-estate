#!/usr/bin/env python3
"""expand_email_append.py — turn a metadata-only email index append into its record part.

data/core/records/emails/index-append-NN.json holds one index row per message (the index.json row format). For rows whose
part NN has no emails-NN.json yet, this writes emails-NN.json: one core-schema `email` record per row, metadata only
(transcript "not yet transcribed"; subject-access rows headers only). Additive: an existing emails-NN.json is never
rewritten, and ids already present in index.json are skipped. Usage: python3 tools/expand_email_append.py [NN ...]
— Claude (Opus 5.5), 1 Dec 2026
"""
import json, pathlib, sys

D = pathlib.Path(__file__).resolve().parents[1] / "data/core/records/emails"
MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
TAGS = [("auto-reply", ("automatic reply", "auto response", "automated response")),
        ("withdrawal", ("withdraw", "year-end closure", "no further response", "no call needed", "fyi only")),
        ("resume", ("resume", "please continue")), ("internal-review", ("internal review", "i/r ")),
        ("complaint", ("complaint",)), ("preservation", ("preserv",)),
        ("foi", ("foi", "freedom of information", "eir", "environmental information", "atisn", "request for information")),
        ("sar", ("subject access",)), ("acknowledgement", ("acknowledg", "received"))]


def record(r, updated):
    eid, dt, d, insts, frm, subj, thread, _tp, part, att, gm, ev, red, ho = r
    sent = d == "s"
    day = f"{int(dt[8:10])} {MON[int(dt[5:7]) - 1]} {dt[:4]}"
    who = " / ".join(insts) or "(correspondent not identified)"
    title = f"Email {'to' if sent else 'from'} {who} ({day})"
    low = subj.lower()
    tags = ["email", "sent" if sent else "received"] + [k for k, words in TAGS if any(w in low for w in words)]
    return {
        "id": eid, "kind": "email", "slug": eid.lower(), "title": title[:200], "aliases": [gm, thread],
        "date": {"display": day, "sort": dt[:10], "precision": "email timestamp (UTC, from the mailbox message id)"},
        "description": (f"{'Sent' if sent else 'Received'} email {'to' if sent else 'from'} {who}, {day}. Catalogued from mailbox "
                        "metadata (date, direction, correspondent body, subject line); the message text is not yet transcribed into "
                        "the catalogue. A copy can be requested through the catalogue."),
        "transcript_status": "headers only (subject-access correspondence)" if ho else "not yet transcribed",
        "provenance": {"holder": "Family mailbox (Gmail); metadata capture", "reference": gm, "date": dt[:10]},
        "scope": {"disposition": "in_scope", "label": "Correspondence", "tags": tags},
        "detail": [{"heading": "Subject line", "text": subj, "form": "term"},
                   {"heading": "Direction", "text": "sent" if sent else "received", "form": "term"},
                   {"heading": "Correspondent", "text": who, "form": "term"}],
        "sources": [],
        "email": {"message_id": gm, "thread_id": thread, "thread_slug": None, "conversation": None,
                  "direction": "sent" if sent else "received", "datetime": dt, "from": frm,
                  "institutions": [{"id": None, "name": n} for n in insts], "subject": subj, "attachments": att,
                  "dedupe_key": f"{dt[:16]}|{who}|{low[:80]}", "origin": "gmail_metadata_capture",
                  "transcript_public": False, "redactions": red, "ev": ev, "headers_only": bool(ho)},
        "public": True, "updated": updated, "rev": 1,
    }


def main(parts):
    have = {r[0] for r in json.loads((D / "index.json").read_text())["records"]}
    files = sorted(D.glob("index-append-*.json"))
    if parts:
        files = [f for f in files if f.stem.rsplit("-", 1)[1] in parts]
    for f in files:
        a = json.loads(f.read_text())
        by_part = {}
        for r in a.get("records", []):
            if r[0] not in have:
                by_part.setdefault(r[8], []).append(r)
        for part, rows in sorted(by_part.items()):
            out = D / f"emails-{part:02d}.json"
            if out.exists():
                print(f"{out.name} exists; left unchanged")
                continue
            recs = [record(r, a.get("updated")) for r in sorted(rows, key=lambda r: r[1])]
            doc = {"schema": "cedwyn-core/0.4.0", "collection": "emails", "part": part, "parts": part, "updated": a.get("updated"),
                   "note": a.get("note", "") + f" Generated from {f.name} by tools/expand_email_append.py. Additive only.", "records": recs}
            out.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n")
            print(f"wrote {out.name}: {len(recs)} records {recs[0]['id']} … {recs[-1]['id']}")


if __name__ == "__main__":
    main(sys.argv[1:])
