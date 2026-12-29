# cedwyn-releases

**The Release Machine** (`/releases/`, webapp 40 of 71): infographic dashboard
of how many times each of the 71 webapps has been re-released on GitHub.

Landing shows total GitHub Releases, webapps ever released, never released,
GAP (no repo identified) and most re-released, plus a searchable/sortable grid
of all 71 webapps with re-release count, repo and branch count. Selecting a
webapp opens a modal with its title, repository, branch count, latest release
and a bar chart of GitHub Releases per branch (`target_commitish`; commit-SHA
targets are grouped honestly as "commit target — no branch recorded").
Selecting a branch opens that repo's GitHub Releases searched for the branch
name (`/releases?q=<branch>`; GitHub has no branch/target filter on Releases).

Data is static (`data.json`, embedded in `index.html`), generated 25 Dec 2026
from GitHub Releases per corresponding repo and `git ls-remote` branch lists.
No live GitHub API calls from the browser. CHANGELOG version bumps never
published as GitHub Releases are not counted.

This repository is the source of truth; the estate build reads `main`
directly for `/releases/` (split-repos.json: mode split-repo, deploy repo).


Queued improvement (prepared 27 Dec 2026, not live until deployed and the
rendered https://bucklerfamily.estate/releases/ page is checked): the five
totals are now controls — all / ever released / never released / GAP filter
the grid, most re-released opens Disclosure Dartboard; a live
"Showing N of 71" count; search also matches slot, path, branch names and
latest tag, word by word; sort by latest release; each card carries a
Released / Never released / GAP label and its path; the modal links to the
webapp itself, lists every GitHub Release with its date, says plainly when
there are none (and that this does not mean the webapp has not changed),
and notes a shared repository; the snapshot age is stated so a stale count
cannot pass as current; canonical/og URLs point at
https://bucklerfamily.estate/releases/ ; slot 10 title corrected from the
stale "Coming soon" to "Stealth / Secrecy". No counts changed.
Totals are computed from the data, never typed; the page fetches data.json,
caches the last good copy on the device, and re-renders if newer.
Federated architecture (owner 27 Dec 20:41): slice.json + sync_slice.py +
FLYWHEEL.md added in the same bundle; this webapp cites no catalogue (EV)
records, so its slice holds the full registry/release backend, hashed per
app. github.io mirror to publish from the same root files and verify.
