# CI Baseline

Start by mapping **change type / deliverable that can break / command that catches it / event that blocks it**. Begin at the minimum sufficient tier and adjust per risk. Never score CI by job count.

| Tier | Typical context | Starting point |
| --- | --- | --- |
| Minimal | Small tools, prototypes | Reproducible environment plus existing lint and tests; add build only when compiling or packaging exists. Mark release `N/A` if unversioned. |
| Standard | Team collaboration, continuous delivery | Add applicable typecheck, integration tests, coverage, dependency checks, and merge gates. Recommend PR Title Check when using Conventional Commits. |
| Advanced | Multiple artifacts, compatibility guarantees, or high failure cost | Verify real deliverables, critical E2E, compatibility matrix, and release protection. Shard only when measurements justify it. |

## Nine Dimensions

| Dimension | What to verify |
| --- | --- |
| Reproducibility | Compare local, CI, and release runtime versions, package manager, lockfile, and clean-install behavior. Cold cache must still build. |
| Code quality | Expand scripts to verify lint, format check, and typecheck cover delivered directories and exit non-zero on failure; CI must not auto-rewrite files to hide errors. |
| Testing | Check discovery scope, zero-test behavior, fallback when changed-only misses files, full-suite timing, coverage source, and actual thresholds. Uploading a report is not a gate. |
| Build | Verify production config and packaged contents, version, and required files. Confirm checks inspect the current build, not stale artifacts. |
| Security | Scope permissions per job; verify third-party Actions come from trusted sources, pin full commit SHAs, and define an update mechanism. Forks and untrusted code must not receive write permissions or secrets; carefully check checkouts in privileged events. |
| Governance | Match events, path filters, conditions, and effective rulesets. List checks that actually block merges, human approvals, and exemptions. |
| Efficiency | Separate feedback latency, total runner usage, and failure-rerun cost. |
| Maintainability | Track reusable workflows, duplicated commands, runtime drift, unused workflows, and tests covering protection policies. |
| Release engineering | Only when versioned: track main-branch history, version, tag, artifact, release, and deployment, and who owns each stage. |

## Bootstrapping

Reuse the existing platform and commands first. A small tool with only lint and tests can start with one PR workflow and one read-only job: pinned environment, install, lint, test. If a command does not exist, record it as a prerequisite gap. Note whether main-branch push serves a distinct purpose. Observe real check names and both passing and failing runs before recommending remote branch protection.
