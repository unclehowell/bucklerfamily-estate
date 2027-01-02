#!/usr/bin/env python3
"""Validate the additive 30 Dec 2026–1 Jan 2027 email-catalogue append without network access."""
import json
import re
from pathlib import Path

D = Path(__file__).resolve().parents[1] / "data/core/records/emails"
index = json.loads((D / "index.json").read_text(encoding="utf-8"))
append = json.loads((D / "index-append-34.json").read_text(encoding="utf-8"))
part = json.loads((D / "emails-34.json").read_text(encoding="utf-8"))

assert index["count"] == len(index["records"]), "master index count mismatch"
assert index["parts"] == 34 and append["parts"] == 34 and part["part"] == 34
assert append["append_count"] == len(append["records"]) == 84
assert len(part["records"]) == 84

ids = [r[0] for r in append["records"]]
message_ids = [r[10] for r in append["records"]]
assert len(ids) == len(set(ids)), "duplicate EV ids"
assert len(message_ids) == len(set(message_ids)), "duplicate Gmail message ids"
assert ids[0] == "EV-3086" and ids[-1] == "EV-3169"
assert all(append["records"][i - 1][1] <= append["records"][i][1] for i in range(1, len(ids))), "append is not chronological"

master = {r[0]: r for r in index["records"]}
assert all(master.get(r[0]) == r for r in append["records"]), "append rows not present exactly in master index"

records = {r["id"]: r for r in part["records"]}
assert set(records) == set(ids), "expanded part IDs do not match append"
dedupe_keys = []
for row in append["records"]:
    eid, dt, direction, institutions, sender, subject, thread, transcript_public, part_no, attachments, gm, ev, redactions, headers_only = row
    assert part_no == 34 and transcript_public == 0 and headers_only == 0
    rec = records[eid]
    assert rec["email"]["datetime"] == dt
    assert rec["email"]["direction"] == ("sent" if direction == "s" else "received")
    assert rec["email"]["institutions"] == [{"id": None, "name": n} for n in institutions]
    assert rec["email"]["from"] == sender
    assert rec["email"]["subject"] == subject
    assert rec["email"]["thread_id"] == thread
    assert rec["email"]["message_id"] == gm
    assert rec["email"]["attachments"] == attachments
    assert rec["email"]["transcript_public"] is False
    assert rec["aliases"] == [gm, thread]
    assert rec["date"]["sort"] == dt[:10]
    dedupe_keys.append(rec["email"]["dedupe_key"])

assert len(dedupe_keys) == len(set(dedupe_keys)), "duplicate email dedupe keys"
sent = sum(1 for r in append["records"] if r[2] == "s")
received = sum(1 for r in append["records"] if r[2] == "r")
assert (sent, received) == (30, 54), (sent, received)
ico = [r for r in append["records"] if r[3] == ["Information Commissioner's Office"]]
assert sum("ICO Case Reference " in r[5] for r in ico) == 17
assert sum("We have received your email" in r[5] for r in ico) == 17
assert sum("complaint-receipt" in records[r[0]]["scope"]["tags"] for r in ico) == 2
assert sum("auto-reply" in records[r[0]]["scope"]["tags"] and "legal-advice-enquiry" in records[r[0]]["scope"]["tags"] for r in append["records"]) == 6
assert sum("petition" in records[r[0]]["scope"]["tags"] for r in append["records"]) == 3
assert sum("attachment-unread" in records[r[0]]["scope"]["tags"] for r in append["records"]) == 2
assert sum("oversight-correspondence" in records[r[0]]["scope"]["tags"] for r in append["records"]) == 4
assert sum("sponsor-invitation" in records[r[0]]["scope"]["tags"] for r in append["records"]) == 1
assert sum("request-status-reminder" in records[r[0]]["scope"]["tags"] for r in append["records"]) == 1

public_text = json.dumps(part, ensure_ascii=False)
assert not re.search(r"[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}", public_text, re.I), "email address leaked into public part"
assert "sponsors/new?token=" not in public_text, "Senedd sponsor token leaked into public part"
print("PASS: 84 records; 30 sent / 54 received; ICO acknowledgements, clinic replies, dedupe and privacy checks verified.")
