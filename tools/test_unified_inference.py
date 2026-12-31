#!/usr/bin/env python3
"""Contract tests for the BP v Buckler unified-inference case specification."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
spec = json.loads((ROOT / "data/bp-v-buckler-unified-inference.json").read_text(encoding="utf-8"))\nclaims = json.loads((ROOT / "data/bp-v-buckler-owner-claims.json").read_text(encoding="utf-8"))

assert spec["schema"] == "bucklerfamily_unified_inference_case/v1"
assert spec["case_id"] == "BP-V-BUCKLER-1987"
assert spec["owner_attributed_working_hypothesis"]["status"] == "serious testable working hypothesis; unproven"
assert spec["candidate_domain"]["status"] == "open and non-exhaustive"
assert "evidence_bundle_hash" in spec["assessment_event_required_fields"]
assert "source_locators_actually_inspected" in spec["assessment_event_required_fields"]
assert "supported_answer_set" in spec["assessment_event_required_fields"]
assert "contrary_grounds" in spec["assessment_event_required_fields"]
assert spec["comparison_protocol"]["agreement_is_not_truth"]
assert "No case-wide probabilities" in spec["probability_and_alignment"]["probabilities"]
assert "not historical evidence" in spec["probability_and_alignment"]["dpo_rlhf"]
assert "1982/1983 registrations" in spec["research_scope"]["proceeding_rule"]
assert spec["non_claims"]\nassert claims["schema"] == "bucklerfamily_owner_submissions/v1"\nassert claims["integrated_working_theory"]["status"] == "serious owner-attributed working hypothesis; unproven as a criminal conspiracy"\nassert len(claims["submissions"]) >= 9\nassert any(x["id"] == "OC-1955-01" for x in claims["submissions"])\nassert any(x["id"] == "OC-1971-1983-01" for x in claims["submissions"])\nassert any(x["id"] == "OC-1955-02" for x in claims["submissions"])\nassert "has never been finally heard" in next(x for x in claims["submissions"] if x["id"] == "OC-1974-01")["court_account"]
print("unified inference contract: OK")
