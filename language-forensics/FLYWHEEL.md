# Language Forensics flywheel

Weekly, and whenever a cited record changes:
1. Re-sync the central catalogue copy; rerun `tools/build_slice.py` (never hand-edit `data/slice.json`).
2. Check every EV id cited in `index.html` is in the slice; list any missing, never invent fields.
3. Add new dated uses only with exact wording, speaker, date and catalogue id; keep "where it may be wrong".
4. Verify rendered https://bucklerfamily.estate/language-forensics/ and the mirror https://unclehowell.github.io/coming-soon-57/ before calling anything live.
5. Lodge the run and any unknown (to the holder's existing HubSpot draft, gate applies) — chat-only is forgotten.
