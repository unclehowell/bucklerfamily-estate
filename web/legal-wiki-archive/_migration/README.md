# Legal Wiki archive migration notes

The original Legal Wiki export is preserved at the parent paths under this directory. This subdirectory contains migration metadata, not source-export files.

- Full source manifest: ../source-manifest.json
- Available PDF and image file manifest: ../asset-manifest.json
- Preservation notice: ../archive-notice.html
- Source repository: unclehowell/cedwyn-wiki
- Pinned source commit: 9570d2177f33f593edeaf31baad2621f6b3d3e0e

The main project build copies all 1,146 pinned source entries byte-for-byte, verifies each Git blob ID, then makes the public archive available to the central catalogue build. Later public privacy processing and URL rewriting may alter rendered HTML; the original Git repository and pinned blobs remain the source of record.

Two PDF URLs were absent from the source export and are recorded as missing; neither is represented as recovered.
