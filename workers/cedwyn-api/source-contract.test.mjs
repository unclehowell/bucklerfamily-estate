import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("./index.js", import.meta.url), "utf8");
const mapMatch = source.match(/const MAP = (\{.*?\});\nconst PLATFORM_REPO/s);
assert.ok(mapMatch, "API source map must be a parseable JSON literal");
const map = JSON.parse(mapMatch[1]);

test("API has no dependency on the retired central repository", () => {
  assert.doesNotMatch(source, /unclehowell\/cedwyn(?:\/|["'\x60 ]|$)/);
  assert.doesNotMatch(source, /raw\.githubusercontent\.com\/unclehowell\/cedwyn\//);
  assert.match(source, /const PLATFORM_REPO = "unclehowell\/bucklerfamily-estate";/);
});

test("split application history resolves to its dedicated source repository", () => {
  assert.equal(map.themes.wiki.repo, "unclehowell/cedwyn-wiki");
  assert.equal(map.themes.projects.repo, "unclehowell/cedwyn-projects");
  assert.equal(map.themes.ebooks.repo, "unclehowell/cedwyn-ebooks");
  assert.equal(map.themes.movie.repo, "unclehowell/cedwyn-documentary");
  assert.equal(map.themes.catalogue.repo, "unclehowell/cedwyn-catalogue");
  for (const [id, theme] of Object.entries(map.themes)) {
    if (theme.repo) {
      assert.equal(theme.b, "main", id + " must resolve through its dedicated main branch");
    }
  }
});

test("app-owned pages do not fall back to the central generic web directory", () => {
  for (const id of Object.keys(map.themes)) {
    if (map.themes[id].repo) assert.ok(!map.web.includes(id), id + " is directly mapped to its app repo");
  }
});

test("history URLs and commit queries use the repository attached to each candidate", () => {
  assert.match(source, /function histUrl\(c\).*c\.repo \|\| PLATFORM_REPO/s);
  assert.match(source, /repos\/.*c\.repo \|\| PLATFORM_REPO.*\/commits\?/s);
  assert.match(source, /cacheMatchesRepo/);
});

test("shared journal and guestbook assets use the successor platform", () => {
  assert.match(source, /PLATFORM_REPO \+ "\/main\/data\/journal\/pages\.json"/);
  assert.match(source, /bucklerfamily-estate\/main\/web\/_cedwyn\/guestbook\/gb\.js/);
});

test("catalogue responses enrich public evidence rows with the shared source assessment register", () => {
  assert.match(source, /raw\.githubusercontent\.com\/unclehowell\/bucklerfamily-estate\/main\/data\/evidence-grades\.json/);
  assert.match(source, /function attachSourceAssessment\(r, map\)/);
  assert.match(source, /item\.source_assessments = list/);
  assert.doesNotMatch(source, /data\.source_assessments = list/);
  assert.match(source, /item: attachSourceAssessment\(r, assessmentMap\)/);
  assert.match(source, /items\.results\.map\(r => attachSourceAssessment\(r, assessmentMap\)\)/);
  assert.match(source, /cache-control": "public, max-age=300"/);
});

const evidenceRegister = JSON.parse(readFileSync(new URL("../../data/evidence-grades.json", import.meta.url), "utf8"));
const coreSchema = JSON.parse(readFileSync(new URL("../../data/core/schema/core-record.schema.json", import.meta.url), "utf8"));
const assessmentSchema = coreSchema.definitions.source_assessment;
const assessmentRequired = assessmentSchema.required;
const assessmentProperties = assessmentSchema.properties;

test("all existing evidence-grade entries have a complete, reasoned provisional assessment", () => {
  assert.equal(evidenceRegister.evidence.length, 90, "the current 90 evidence-register entries should be retained");
  for (const record of evidenceRegister.evidence) {
    const assessment = record.source_assessment;
    assert.ok(assessment, record.ev + " has a source assessment");
    for (const field of assessmentRequired) {
      assert.ok(assessment[field] !== undefined && assessment[field] !== null, record.ev + " has required " + field);
    }
    assert.equal(assessment.assessment_scope, "record_level_screen", record.ev + " is explicitly labelled record-level");
    assert.ok(assessment.source_relationship_basis.length >= 8, record.ev + " explains source directness");
    assert.ok(assessment.source_reliability_basis.length >= 8, record.ev + " explains source reliability");
    assert.ok(assessment.information_credibility_basis.length >= 8, record.ev + " explains information credibility");
    assert.ok(["A","B","C","D","E","F"].includes(assessment.source_reliability), record.ev + " has an A-F source grade");
    assert.ok(Number.isInteger(assessment.information_credibility) && assessment.information_credibility >= 1 && assessment.information_credibility <= 6, record.ev + " has a 1-6 information grade");
    for (const [field, value] of Object.entries(assessment)) {
      const definition = assessmentProperties[field];
      assert.ok(definition, record.ev + " schema defines " + field);
      if (definition.enum) assert.ok(definition.enum.includes(value), record.ev + " " + field + " is in schema enum");
    }
    assert.equal(assessment.assessment_status, "provisional_metadata_screen", record.ev + " remains provisional");
    assert.equal(assessment.review_status, "requires_statement_level_editor_review", record.ev + " awaits proposition-level review");
    assert.deepEqual(assessment.corroborating_origin_ids, [], record.ev + " has no unverified corroboration promoted as fact");
    assert.equal(assessment.information_credibility === 1, false, record.ev + " cannot receive grade 1 before independent-origin review");
  }
});

test("derivative and shared-origin entries are not counted as independent corroboration", () => {
  const byId = Object.fromEntries(evidenceRegister.evidence.map(x => [x.ev, x]));
  const conveyance = byId["EV-0019"].source_assessment;
  assert.equal(conveyance.independent_origin_id, byId["EV-0216"].independent_origin_id);
  assert.deepEqual(conveyance.derived_from, ["EV-0216"]);
  for (const id of ["EV-0014","EV-0025","EV-0032","EV-0034","EV-0041","EV-0049","EV-0050","EV-0052","EV-0074","EV-0080"]) {
    assert.equal(byId[id].source_assessment.independent_origin_id, "ORIG-EWCA-1987-CIV-2", id + " shares the judgment's origin");
  }
  assert.equal(byId["EV-0215"].source_assessment.independent_origin_id, byId["EV-0908"].source_assessment.independent_origin_id);
});

test("source assessment is a core-record root property and requires all three rationales", () => {
  assert.ok(coreSchema.properties.source_assessments);
  assert.ok(assessmentRequired.includes("source_relationship_basis"));
  assert.equal(assessmentProperties.source_relationship_basis.minLength, 8);
  assert.equal(assessmentProperties.source_reliability_basis.minLength, 8);
  assert.equal(assessmentProperties.information_credibility_basis.minLength, 8);
});

test("untraceable family accounts are not given an assumed C reliability grade", () => {
  const byId = Object.fromEntries(evidenceRegister.evidence.map(x => [x.ev, x]));
  for (const id of ["EV-0006","EV-0016","EV-0026","EV-0039","EV-0046","EV-0073","EV-0076","EV-0902"]) {
    assert.equal(byId[id].source_assessment.source_reliability, "F", id + " has insufficient traceable source provenance");
    assert.equal(byId[id].source_assessment.information_credibility, 6, id + " remains cannot judge at record level");
  }
  assert.equal(byId["EV-0006"].source_assessment.source_relationship, "second_hand_account");
  for (const id of ["EV-0016","EV-0026","EV-0039","EV-0046","EV-0073","EV-0076"]) {
    assert.equal(byId[id].source_assessment.source_relationship, "unknown", id + " directness has not been established");
  }
});
