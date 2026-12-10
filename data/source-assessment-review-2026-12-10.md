# Initial item-by-item source assessment audit — 10 December 2026

## Scope and method

All 90 entries in `data/evidence-grades.json` now carry a provisional record-level source assessment. The screen uses the available entry ID, path, legacy grade, note and source-origin ID. It does **not** claim that all 90 underlying originals were re-read during this audit. A statement-level grade must still identify the precise proposition and inspect the source's creator, access, context, integrity and contrary material.

The original `evidence_grade` has not been overwritten. It remains the older catalogue record/inspection category; it is not the A-F / 1-6 score.

The new assessment deliberately separates:
1. **Source kind** — official record, private record, oral testimony, press, diary, institutional catalogue, OCR/transcription, image, research note, etc.
2. **Source relationship** — first-hand contemporaneous, official record of its own action, first-hand retrospective testimony, second-hand account, secondary narrative, tertiary catalogue description, research inference or unknown.
3. **Source reliability A-F** — reliability/provenance/access of the source.
4. **Information credibility 1-6** — credibility of the precise information, with 1 reserved for editor-verified independent corroboration.

The letter and number are never added or averaged. Grade 6 means cannot be judged, not false.

## Current distribution

| Existing legacy grade | Count | New screening rule |
|---|---:|---|
| 1 | 17 | B2 for contemporaneous primary record content, with record-specific directness notes; EV-0199 is reduced to C3/unknown because image dating/provenance are unresolved |
| 2 | 27 | Mostly B3 for later recitals/register descriptions; EV-0023 is first-hand contemporaneous for the held tenancy plan but partial; EV-0019 is derivative of EV-0216 |
| 3 | 8 | C3 for later official records/catalogues; EV-0038 Hansard is separately B2 for the parliamentary record itself |
| 4 | 25 | C3 for contemporaneous press reporting; C6 for OCR-only pages; EV-0256 diary separately B2/first-hand contemporaneous; EV-0009 remains F6 |
| 5 | 8 | F6 where family/testimony provenance and speaker access are not identified; EV-0006 is explicitly second-hand, the others remain unknown; photo EV-0902 is also F6 |
| 6 | 1 | F6 research inference/source pending |
| Ungraded | 4 | F6 uninspected, unmatched or retrieval-only entries |

No A, B, C, D or E source grades are assigned to untraceable family/testimony accounts; the current distribution is B45/C31/F14. No A, D or E grades and no information-credibility grade 1 have been assigned. No independently corroborating origins have been editor-verified from this register alone.

## Important source-chain findings

- **EV-0019 is not a separate corroborating source for EV-0216.** The current EV-0019 description of the 25 December 1938 conveyance is derived from the 1965 contract recital at EV-0216. The two now share `ORIG-EV-0216`, and EV-0019 links `derived_from: [EV-0216]`. The 1938 deed and plan remain unexamined. The contract recital is evidence that the 1965 contract recites the 1938 conveyance, not proof of the missing instrument's full terms or exact parcel schedule.
- **EV-0014, EV-0025, EV-0032, EV-0034, EV-0041, EV-0049, EV-0050, EV-0052 and EV-0074** are recitals from the 1987 Court of Appeal judgment. Their origin ID is shared with EV-0080. They are not independent confirmations of the earlier tenancy, order, writ or letters. Each is marked as a secondary judicial recital and linked to EV-0080.
- **EV-0215 and EV-0908** share `ORIG-TITHE-LLANDOUGH-C1841`. EV-0908 is a parallel parish-copy route to the same statutory tithe survey, not a separate independent survey. The original map/schedule and exact archival production still need checking.
- **Press records EV-0011, EV-0022, EV-0035–EV-0037, EV-0075, EV-0088–EV-0107, EV-0227 and EV-0248** are classed as press/second-hand for underlying property claims unless a reporter's direct observation is established. OCR-only entries are C6 until checked against the original page image. Several articles may repeat the same interview, agency copy or family account; separate article IDs are not proof of independent reporting.
- **EV-0038 Hansard** is distinguished from press: it is an official record of what Parliament said/did, direct for the parliamentary proceeding, but not necessarily for the truth of statements made there.
- **EV-0256 Kemp diary** is distinguished from press: it is a contemporaneous diary and potentially first-hand for the diarist's own observations. The entry, author and access to each event still require proposition-level checking.
- **EV-0220 Leckwith Woods** is a retrospective Cardiff Parks account, not the 1940–42 deed or plan. It cannot establish that the 109-acre gift overlaps land in the 1955 WGR possession proceedings.
- **EV-0901, EV-0904, EV-0906 and EV-0908** remain F6 where the attachment, will locator, NLW volume or parish-copy item is not yet fully matched/inspected. F6 is not an adverse finding.

## Examples of how the new model reads

| Record | Source kind / relationship | Provisional score | What the score is for |
|---|---|---|---|
| EV-0080, Court of Appeal judgment | Official record / official record of its own action | B2 | The court's decision and text; not independent proof of each earlier recital |
| EV-0019, 1938 conveyance summary | Private record / secondary narrative | B3 | The 1965 contract's recital; EV-0216 is the originating item |
| EV-0023, 1939 WGR plan | Private record / first-hand contemporaneous | B3 | Only the held plan and visible terms; missing page and parcel boundary remain open |
| EV-0037, 1958 Crichel Down press report | Press / second-hand account | C6 | OCR transcription only; check the original page before grading the text |
| EV-0038, Hansard | Official record / official record of its own action | B2 | What was recorded in Parliament, not the truth of every statement made |
| EV-0220, Leckwith Woods history | Institutional catalogue / tertiary summary | C3 | What the later Cardiff Parks account says, not the missing transfer deed/plan |
| EV-0256, Kemp diary | Diary / first-hand contemporaneous | B2 | What the diarist recorded/observed in the inspected entry |
| EV-0006, 1877 arrangement | Oral/family account / second-hand account | F6 | Inherited account; original agreement not located |
| EV-0902, inscription photograph | Image / unknown | F6 | Photographer, date, object and provenance unverified |

## Editorial rules now enforced

- Every assessment must include **source_relationship_basis**: who created or said the account, whether the person directly witnessed/participated in the event or is relaying someone else's account, and how that classification is known. A dropdown selection alone is insufficient.
- Every A–F and 1–6 grade must have its own written rationale. Even F and 6 require an explanation of why the source or proposition cannot be judged.
- A judgment is a primary record of its decision, but can be a secondary narrative of older transactions.
- A newspaper is a primary record that a report was published; it is not automatically a first-hand record of the event it reports.
- An institutional catalogue is a primary record of the catalogue's description, not of the underlying deed or archaeological deposit.
- A family's retrospective statement may be first-hand for the speaker's own experience or second-hand for an inherited event. The catalogue must say which; if unknown, classify it as unknown and explain why.
- Same-origin documents, extracts, reprints and recitals do not create independent corroboration. Grade 1 is editor-only.
- Record authenticity, completeness and access separately from the truth of a statement. Do not infer concealment from non-production or destruction alone.

## Next decisive reviews

1. Read the 1938 conveyance and plan, then reconcile EV-0019/EV-0216 and the full deed-wallet schedule.
2. Inspect the complete DBDT/123/7 tenancy instrument and georeference its plan; keep its scope separate from the farmhouse.
3. Obtain the 1955 order, warrant and execution return; only then assess the ground physically possessed.
4. Recover the original 1958 newspaper page for EV-0037 and image-check every OCR-only press entry.
5. Inspect the 1961 WGR / South Western Brick & Tile / Cardiff City Corporation deed and plan.
6. Compare all 1988 press reports for shared authors, wire copy, repeated interviews and quoted sources.
7. Convert record-level screens into proposition-level assessments; include contrary evidence and the best alternative explanation.

## Standard basis

This is a cautious adaptation of the NATO / UK JDP 2-00 two-axis intelligence grading, not a legal standard or land-title test. ISO 15489-1 supports record trust and management principles, not numerical credibility scoring.
