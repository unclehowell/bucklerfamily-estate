#!/usr/bin/env python3
"""Validate the additive 30 Nov 2026–1 Jan 2027 email-catalogue append without network access."""
import json
import re
from pathlib import Path

D = Path(__file__).resolve().parents[1] / "data/core/records/emails"
index = json.loads((D / "index.json").read_text(encoding="utf-8"))
append = json.loads((D / "index-append-34.json").read_text(encoding="utf-8"))
part = json.loads((D / "emails-34.json").read_text(encoding="utf-8"))
append35 = json.loads((D / "index-append-35.json").read_text(encoding="utf-8"))
part35 = json.loads((D / "emails-35.json").read_text(encoding="utf-8"))
append36 = json.loads((D / "index-append-36.json").read_text(encoding="utf-8"))
part36 = json.loads((D / "emails-36.json").read_text(encoding="utf-8"))

assert index["count"] == len(index["records"]) == 2253, "master index count mismatch"
assert index["parts"] == 36 and append["parts"] == 34 and part["part"] == 34
assert append["append_count"] == len(append["records"]) == 84
assert len(part["records"]) == 84
assert append35["parts"] == 35 and append35["part"] == 35 and append35["append_count"] == len(append35["records"]) == 1
assert part35["part"] == 35 and len(part35["records"]) == 1
assert append35["records"][0][0] == "EV-3170" and part35["records"][0]["id"] == "EV-3170"
assert append36["parts"] == 36 and append36["part"] == 36 and append36["append_count"] == len(append36["records"]) == 4
assert part36["part"] == 36 and len(part36["records"]) == 4
assert all(r[8] == 34 for r in append["records"]), "part 34 row has wrong part number"
assert all(r[8] == 35 for r in append35["records"]), "part 35 row has wrong part number"
assert all(r[8] == 36 for r in append36["records"]), "part 36 row has wrong part number"

ids = [r[0] for r in append["records"] + append35["records"] + append36["records"]]
message_ids = [r[10] for r in append["records"] + append35["records"] + append36["records"]]
assert len(ids) == len(set(ids)), "duplicate EV ids"
assert len(message_ids) == len(set(message_ids)), "duplicate Gmail message ids"
assert set(ids) == set([r[0] for r in append["records"]] + ["EV-3170"] + [r[0] for r in append36["records"]])
assert all(append["records"][i - 1][1] <= append["records"][i][1] for i in range(1, len(append["records"]))), "part 34 append is not chronological"
assert all(append36["records"][i - 1][1] <= append36["records"][i][1] for i in range(1, len(append36["records"]))), "part 36 append is not chronological"

master = {r[0]: r for r in index["records"]}
assert all(master.get(r[0]) == r for r in append["records"] + append35["records"] + append36["records"]), "append rows not present exactly in master index"
assert all(int(index["records"][i - 1][0].split("-")[1]) < int(index["records"][i][0].split("-")[1]) for i in range(1, len(index["records"]))), "master index EV IDs are not strictly ascending"

records = {r["id"]: r for r in part["records"] + part35["records"] + part36["records"]}
assert set(records) == set(ids), "expanded part IDs do not match append parts"
dedupe_keys = []
for row in append["records"] + append35["records"] + append36["records"]:
    eid, dt, direction, institutions, sender, subject, thread, transcript_public, part_no, attachments, gm, ev, redactions, headers_only = row
    assert part_no in (34, 35, 36) and transcript_public == 0 and headers_only == 0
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
sent = sum(1 for r in append["records"] + append35["records"] + append36["records"] if r[2] == "s")
received = sum(1 for r in append["records"] + append35["records"] + append36["records"] if r[2] == "r")
assert (sent, received) == (32, 57), (sent, received)
assert [r[0] for r in append36["records"]] == ["EV-3171", "EV-3172", "EV-3173", "EV-3174"]
assert append36["records"][0][1] == "2027-01-02T17:30:25Z"
assert append36["records"][2][1] == "2027-01-02T18:56:10Z"
assert "response-content-unread" in records["EV-3171"]["scope"]["tags"]
assert "response-content-unread" in records["EV-3172"]["scope"]["tags"]
assert "not-statutory" in records["EV-3173"]["scope"]["tags"]
assert "no-search-or-hold-confirmed" in records["EV-3174"]["scope"]["tags"]
ico = [r for r in append["records"] if r[3] == ["Information Commissioner's Office"]]
assert sum("ICO Case Reference " in r[5] for r in ico) == 17
assert sum("We have received your email" in r[5] for r in ico) == 17
assert sum("complaint-receipt" in records[r[0]]["scope"]["tags"] for r in ico) == 2
assert sum("auto-reply" in records[r[0]]["scope"]["tags"] and "legal-advice-enquiry" in records[r[0]]["scope"]["tags"] for r in append["records"]) == 6
assert sum("petition" in records[r[0]]["scope"]["tags"] for r in append["records"]) == 3
assert "preservation" in records["EV-3170"]["scope"]["tags"]
assert records["EV-3170"]["email"]["datetime"] == "2026-11-30T09:05:22Z"
assert sum("attachment-unread" in records[r[0]]["scope"]["tags"] for r in append["records"]) == 2
assert sum("oversight-correspondence" in records[r[0]]["scope"]["tags"] for r in append["records"]) == 4
assert sum("sponsor-invitation" in records[r[0]]["scope"]["tags"] for r in append["records"]) == 1
assert sum("request-status-reminder" in records[r[0]]["scope"]["tags"] for r in append["records"]) == 1

public_text = json.dumps([part, part35, part36], ensure_ascii=False)
assert not re.search(r"[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}", public_text, re.I), "email address leaked into public part"
assert "sponsors/new?token=" not in public_text, "Senedd sponsor token leaked into public part"
print("PASS: 89 records; 32 sent / 57 received; ICO acknowledgements, clinic replies, 2 Jan follow-ups, dedupe and privacy checks verified.")
