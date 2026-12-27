# Versioning and release-please

When versions and Release PRs must be derived from Conventional Commits and no tool exists yet, recommend evaluating `release-please`. If another tool is already adopted, verify equivalent responsibilities—never add a second version writer. Publishing is not deployment.

## Setup Order

1. **Define the release unit.** List target branch, package paths, `release-type`, tag format, whether components are included, and whether monorepo packages release independently. Verify against the schema of the exact action version in use.
2. **Establish the baseline.** In manifest mode, align `packages` in `release-please-config.json` with paths in `.release-please-manifest.json`. Compare the last official tag, version files, and GitHub Releases; for existing repos, confirm the historical starting point, and for greenfield repos declare the initial version explicitly—never guess. Use `extra-files` to sync unmanaged version files and check formats/fields to avoid duplicate writes.
3. **Test the versioning policy.** Separately document allowed PR types, `changelog-sections` visibility, and whether the policy creates a Release PR and bumps versions. Verify one example each of `fix`, `feat`, `!` or `BREAKING CHANGE:`, and maintenance types; stable SemVer typically maps to patch, minor, and major, while `0.x` needs explicit pre-major checks. `hidden` does not prove a type cannot trigger a release.
4. **Check paths and events.** Evaluate workflow push branches and path filters, package `exclude-paths`, and final commits separately. Compare docs-only, runtime-only, mixed changes, and build scripts affecting deliverables. Never treat one excluded file as excluding the entire change.
5. **Check the Release PR.** Verify target-branch push trigger, pinned action version, config/manifest paths, PR title format, approvals, and merge gates. Confirm minimal permissions (`contents`, `pull-requests`, etc.) and effective policy allowing Actions to open PRs. Verify bot-opened/updated PRs actually trigger required checks—do not assume `GITHUB_TOKEN` events chain into downstream workflows.
6. **Trace artifacts.** After merging a Release PR, verify the tag and GitHub Release. If the same workflow builds or deploys, gate on `release_created`, `tag_name`, or per-package outputs so no-op runs do not publish. Confirm the checked-out SHA matches the tag, verify versions inside built artifacts, and confirm upload targets. Separate workflows require real event and run evidence.
7. **Separate retry from rollback.** When only asset upload fails, inspect the existing tag, artifact source, and overwrite policy first—do not re-bump. When deployment fails, document the previous known-good version, environment approvals, and post-rollback version verification. Never retry, re-tag, or deploy without explicit authorization.

## When an Expected Version Does Not Appear

Start from the actual commit merged into the target branch and the last release range, then check paths, policy, run results, existing Release PRs, and pending state in order. `git --no-optional-locks tag --contains <sha>` only proves a locally visible tag contains that commit; missing local tags do not prove nothing was released. Also check remote Releases, artifacts, deployment records, and running environment versions. Mark any stage lacking evidence `UNKNOWN`.

References: [Release Please](https://github.com/googleapis/release-please), [Manifest configuration](https://github.com/googleapis/release-please/blob/main/docs/manifest-releaser.md), [Action permissions and outputs](https://github.com/googleapis/release-please-action).
