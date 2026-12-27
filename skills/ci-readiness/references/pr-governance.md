# PR Governance and Title Checks

Confirm the platform and merge strategy first. The guidance below targets GitHub Actions decisions; map other platforms to their actual events and merge policies instead of copying event names verbatim.

## Decide Whether the Check Blocks Merging

| Purpose | Events and logic |
| --- | --- |
| Advisory title format check | `pull_request` events: `opened`, `reopened`, `edited`. On `edited`, inspect `changes.title` or `changes.base` and skip description-only edits. Do not mark it required when `synchronize` is omitted. |
| Required title check | Subscribe to `opened`, `reopened`, `synchronize`, and every `edited` (title, base, or description) to re-run the cheap rule so every latest SHA has a result. Skip only unrelated expensive jobs to avoid a same-named `skipped` result overriding an earlier failure. |
| File-dependent allowed types | A new push can turn docs-only into production changes; recompute the full PR diff. Also recompute on base change. Never treat missing, truncated, or failed file classification as "no production changes." |

- If the title check is the only required check, explicitly note that it cannot block failing tests, and inspect code-quality merge gates separately. Cross-check effective rulesets, branch protection, required check names, and source App on protected branches. Confirm required workflows are not suppressed by path filters—especially for docs-only, fork, and bot-generated PRs.
- If a merge queue is enabled, check whether required work covers `merge_group`, and define how queued groups are validated; do not assume a single PR title exists. Confirm each PR in the group already satisfies the title policy.
- PR title checks need metadata read access only. Explicitly define handling for Dependabot, `release-please`, and regular PRs; prefer keeping bot titles compliant. Verify bot identity directly—do not rely solely on forgeable branch prefixes, and do not exempt required code tests.

## Align Merged Commits With Release Rules

1. Cross-check the PR template, validator, and release configuration. For Conventional Commits, validate lowercase `type`, optional `(scope)`, optional `!`, colon, and non-empty description (e.g., `feat(api)!: update response format`). List repo-allowed types; do not mislabel changes as `fix` just to trigger a release. If footers are required, validate the final commit body separately.
2. Distinguish **format validity** from **whether production changes must trigger a release**. The latter depends on actual delivery paths, test exemptions, mixed changes, and versioning policy—never impose a generic type list on every repo.
3. When PRs are the release unit, recommend Squash merge with default commit title set to the PR title. Verify single- and multi-commit merge results and manual overrides; if rebase or merge commits are allowed, validate the messages actually landing on the target branch. A green PR does not prove the final commit complies.

References: [GitHub required checks](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks), [Squash merge](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/configuring-commit-squashing-for-pull-requests), [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).
