#!/usr/bin/env python3
"""Rebuild data/slice.json — this webapp's federated slice of the central catalogue.
Inputs (never hand-edit the output): data.json (81 institutions),
data/catalogue-records.json (FA-0001..FA-0064 full payloads),
data/central.json (synced by tools/sync_central.py from the centre).
The slice holds full payloads + sha256 so the union of all webapp slices
can rebuild the centre. Run after every sync_central.py run."""
import json, hashlib, pathlib, datetime
ROOT = pathlib.Path(__file__).resolve().parent.parent
data = json.loads((ROOT/"data.json").read_text()); inst = data["institutions"]
central = json.loads((ROOT/"data/central.json").read_text())
register = json.loads((ROOT/"data/catalogue-records.json").read_text())
assessed = [i for i in inst if i["kind"]=="assessed"]; un=[i for i in inst if i["kind"]!="assessed"]
today = datetime.date.today().isoformat()
p = {"schema":"cedwyn-forensic-slice/1","webapp":"forensic",
 "canonical":"https://bucklerfamily.estate/forensic/","mirror":"https://unclehowell.github.io/cedwyn-forensic/",
 "as_at":today,"data_through":max((i.get("last_contact") or "") for i in inst),
 "central_source":central.get("source"),"central_synced_utc":central.get("synced_utc"),
 "central_records_matched":central.get("count"),
 "counts":{"institutions":len(inst),"assessed":len(assessed),"not_yet_assessed":len(un),
  "catalogue_records":len(register["records"]),
  "new_since_assessment":sum(i.get("new_since_assessment") or 0 for i in inst),
  "status_changes":sum(1 for i in inst if i.get("status_before") and i["status_before"]!=i.get("status")),
  "next_dates_passed_at_review":sum(1 for i in inst if i.get("next_date") and i["next_date"]<today)},
 "rebuild_note":"Full FA catalogue payloads plus the institution directory; union of slices rebuilds these central records. Not-yet-assessed institutions have no FA record yet.",
 "institutions":inst,"catalogue_records":register["records"],
 "missing_catalogue_records":[i["slug"] for i in un]}
p["sha256"]=hashlib.sha256(json.dumps(p,sort_keys=True).encode()).hexdigest()
(ROOT/"data/slice.json").write_text(json.dumps(p,indent=1,ensure_ascii=False))
print(p["counts"], p["sha256"][:12])
