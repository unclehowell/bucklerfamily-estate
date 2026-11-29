# GitHub repository protection and merge controls

**Source:** GitHub REST repository metadata and the active workflow definitions, retrieved 29 November 2026: https://api.github.com/repos/unclehowell/bucklerfamily-estate and https://github.com/unclehowell/bucklerfamily-estate/tree/main/.github/workflows

**Repository:** `unclehowell/bucklerfamily-estate`  
**Default branch:** `main`  
**Production output branch:** `site`  
**Last repository-settings check:** 29 November 2026

## Observed state

The GitHub repository REST metadata confirms `main` is the default branch and `delete_branch_on_merge` is false. The connected integration can read repository metadata and operate normal branches and pull requests, but does not expose a branch-protection or repository-settings write operation. The protection state itself must be checked in GitHub Settings by an owner with Administration permission.

## Protect `main`

In GitHub, open **Settings → Branches** (or **Rules → Rulesets**) and create a rule targeting exactly `main`.

Recommended controls:
1. Require a pull request before merging and disallow ordinary direct pushes.
2. Require the stable checks below to pass.
3. Require conversation resolution; dismiss stale approvals after new commits if approvals are used.
4. Keep any bypass list empty or limited to a documented emergency owner/bot process.

The required PR validation workflow now emits its classifier and workflow-contract checks for every PR, including documentation-only PRs. The full generated-site check runs only when a site/build input changes; it is skipped for non-content changes.

### Stable check contexts

| Check context | Purpose |
|---|---|
| `lint` | Changed-file editorial / agent lint |
| `scope-main` | Requires the `site-wide` label for site-wide changes |
| `Detect whether site content requires a full build` | Classifies PR paths; emitted for every PR |
| `Validate workflow syntax and privilege separation` | Validates workflow syntax and the read-only generator / privileged publisher split |
| `Full generated-site build (no publish)` | Runs the complete generator for site content and build inputs; skipped for non-content changes |

Do not require `pin-section`: it is intentionally skipped for ordinary PRs into `main`. Do not require the path-filtered `validate` check from evidence-hierarchy CI as a global required context until it emits a stable result on every PR.

## Automatically delete merged topic branches

GitHub's **Settings → General → Pull Requests → Automatically delete head branches** is currently reported as disabled. Enable it when convenient. The repository's interim cleanup workflow only deletes same-repository branches whose PR is confirmed merged, whose current SHA still equals the merged PR head, and which are not used by an open PR. It preserves protected/long-lived branch names.

## Keep production publication isolated

- Keep `main` as source and `site` as generated Cloudflare Pages output.
- Do not edit the generated `site` branch by hand.
- The full site generator runs read-only; only the separate post-success publisher has `contents: write`.
- Do not give the PR generator Cloudflare secrets or publish permissions.
- The production build is serialized and publishes only after the shared generator completes successfully.

## Owner verification checklist

An owner with repository Administration access should record:
- the active ruleset/protection rule and target branch;
- exact required check contexts;
- any administrator/bot bypass and its reason;
- whether automatic merged-branch deletion is enabled;
- the documentation-only and content/data PRs used to test the required checks;
- date and responsible owner.

Do not close the repository-hardening task until the active settings have been verified in GitHub itself.
