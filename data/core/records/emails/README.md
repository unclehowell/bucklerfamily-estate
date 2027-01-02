# Email records (kind `email`, ids in the EV series: EV-0906 …)

Each email in the case correspondence is a catalogue record of its own: one message, one catalogue id, one page at
`https://bucklerfamily.estate/catalogue/?id=EV-0906`. Added 10 November 2026 under core schema 0.4.0 (additive: new kind `email`,
new `email` block). No existing record is changed.

## Numbering
One numbering format throughout the catalogue (owner's decision, 10 November 2026): emails continue the EV series after the highest
EV in use (EV-0905), so the messages are EV-0906 onward, in date order. The two withheld digit strings are skipped as numbers.
Ids are PREFIX-NNNN, padded to at least four digits; past 9999 they simply get longer (EV-10000 … EV-1000000), and existing ids are never
re-padded. Always sort ids by their number, not as text. Ids are never reused.

## Files
- `index.json` — metadata only, one row per record: id, timestamp, direction, correspondent(s), sender as shown, subject line, thread, whether
  the transcript is public, the part that holds the record, attachment count, message id, linked EV request record, redaction count, headers only (1 for subject-access correspondence).
  Read-models (the ERP, the email archive) read this.
- `emails-01.json` … `emails-24.json` — the records (core schema), in date order, about 350 KB each (part 24 is a small additive batch).

## Counts (build of 2026-11-14)
- 1182 records, EV-0906 to EV-2089.
- Part 24 (EV-2046–EV-2050, 14 Nov 2026): five messages recovered from Gmail Spam and moved to Inbox — Cardiff Council FOI acknowledgements FOI26520, FOI26521, FOI26599, FOI26600, and Victorian Society automatic reply on the Tŷ Mawr casework archive enquiry.
- Part 25 (EV-2051–EV-2089, 2 Dec 2026): 39 received messages from 26 Nov–2 Dec 2026. Public transcripts are editorial summaries only; attachments and linked WDTK disclosures are not treated as read unless separately transcribed.
- Earlier batch (2026-11-10): 1138 records, EV-0906 to EV-2045: 1056 from the email archive (with its text) and 82 from the case-mail index that the archive does not hold yet (metadata only, transcript "not yet transcribed").
- Every message is shown. Subject-access correspondence shows its headers only (sender, date, subject line) and no transcript where required. Other transcripts are public. A copy of any original can be requested through the catalogue.
- Redaction: black-blocked passages are the minimum for public display: email addresses, phone numbers, postal addresses, personal data, names of private individuals, the house word list and the two withheld digit strings, plus the mail-client image tags, numbers and phrases the editorial lint rejects. The originals are not published anywhere in this repository; a copy can be requested through the catalogue.

## Dedupe (nothing is catalogued twice)
1. Same mailbox message id (`gm-…`) in more than one source: kept once.
2. Otherwise the same timestamp to the minute, sender and subject (normalised; "Re:"/"Fwd:" removed). Index rows carry no sender, so they
   match on the exact timestamp, correspondent and subject. Separate sends of one letter to different bodies stay separate records.
The second key is stored on each record as `email.dedupe_key`.

## Rules
Additive only: a change to an existing email record goes as a pull request labelled `catalogue-change`.

— Cedwyn editors


## Latest reconciled metadata append — 2 January 2027

- Part 34 (EV-3086–EV-3157): 72 messages dated 30 December 2026, comprising 23 sent and 49 received. Includes 17 ICO case-reference emails and 17 acknowledgements; only two acknowledgements explicitly confirm complaint receipt, while 15 are generic correspondence receipts. The private reference-to-target mapping is not included in public metadata.
- Also includes the 30 December Museum Wales FOI 2026-040 conclusion, separate accession 1963.24 clarification, CPS FOIA 14786 internal-review delay, Presbyterian Church of Wales Historical Society signposting, six law-clinic automatic replies, Findmypast receipt/reply, Manchester and Church of England Archives autoresponses, and the Senedd petition-creation notice.
- Metadata only. No message bodies, private addresses or Senedd sponsor token are published. Attachments are counted but not transcribed. General enquiries, automatic replies and site-monitor notifications are not treated as new FOI/EIR/SAR submissions or completed remedies.
- The exact 31 December Cabinet Office and Network Rail PDFs are outside this append and remain unverified until the originals can be read.

- Part 34 validation: `tools/validate_email_append.py` runs in the PR-only `validate-email-catalogue` workflow, checking row/part alignment, chronological order, unique IDs/dedupe keys, exact counts and privacy exclusions without network access.


## Latest reconciled metadata append — 2 January 2027

- Part 34 (EV-3086–EV-3169): 84 messages dated 30 December 2026–1 January 2027, comprising 30 sent and 54 received. Includes 17 ICO case-reference emails and 17 acknowledgements; only two acknowledgements explicitly confirm complaint receipt, while 15 are generic correspondence receipts. The private reference-to-target mapping is not included in public metadata.
- Also includes Museum Wales FOI 2026-040 conclusion and separate accession 1963.24 clarification; CPS FOIA 14786 internal-review delay; PCW signposting; six law-clinic automatic replies; Findmypast receipt/reply; Manchester and Church of England Archives autoresponses; Cabinet Office FOI2026/24378 response and Network Rail FOI202603143 extension-letter notice (PDFs unread); Senedd petition creation and a redacted sponsor invitation; and 1 Jan follow-ups to oversight/advocacy bodies, Welsh Histories, Undod and WhatDoTheyKnow.
- Metadata only. No message bodies, private addresses or Senedd sponsor token are published. Attachments are counted but not transcribed. General enquiries, automatic replies and site-monitor notifications are not treated as new FOI/EIR/SAR submissions or completed remedies.
- The 31 Dec Cabinet Office and Network Rail PDFs remain unverified until the originals can be read.
- Offline PR validation is performed by `tools/validate_email_append.py` and `.github/workflows/validate-email-catalogue.yml`.

- Part 35 (EV-3170): one previously unindexed 30 Nov 2026 preservation request to Penarth Ministry Area / St Dochdwy's Church. Metadata only; no reply or hold confirmed. The 30 Dec follow-up is already in Part 34.


## Part 36 — 2 January 2027

- Four metadata-only messages: two WhatDoTheyKnow response notifications for existing Great House Farm-related requests (Local Government Data Unit Wales and National Counter Terrorism Security Office); the underlying public responses remain unread and outcomes unassessed.
- One remote records enquiry to Glamorgan Archives about the Stephenson & Alexander volunteer listing spreadsheets and the 35 volumes (1880–1967), including a request to preserve the material and provide free access; followed by an automatic acknowledgement stating a 20-working-day target. No search, physical inspection, preservation hold or substantive response is confirmed.
- No message bodies or private addresses are published. No new FOI/EIR/SAR submission is claimed.
