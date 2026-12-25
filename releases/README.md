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
