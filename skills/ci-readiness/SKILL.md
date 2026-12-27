---
name: ci-readiness
description: Use when the user explicitly invokes $ci-readiness for a repository CI audit, new CI setup, pipeline optimization, PR title checks, or release-please readiness. Not for routine development or troubleshooting a single failing run.
license: MIT
metadata:
  author: cow chan
  version: "1.0.0"
  category: development
  repository: https://github.com/cowcfj/workhorse-ai-skills
---

# CI Readiness

Evaluate which failures should block merging or delivery, and verify whether the current repository pipeline can enforce them. Ground every finding in project conventions and actual risk—not adopting a specific tool is not a defect.

**Output language:** Always respond in the user's language, including reports, tables, and explanations.

## When to Use

- Only when the user explicitly invokes `$ci-readiness`:

| Invocation | Deliverable |
| --- | --- |
| `$ci-readiness` or `audit` | Existing safeguards, gaps, redundant work, and open questions. Can be narrowed (e.g., PR title checks only). |
| `$ci-readiness bootstrap` | Minimal CI proposal built from existing repo commands: files, events, jobs, permissions, merge conditions, and acceptance criteria. List incremental changes if CI already exists. |
| `$ci-readiness optimize` | Evidence-backed bottlenecks, proposed improvements that preserve existing safeguards, and rollback conditions. |

- **When NOT to Use:** Routine feature/bug development, or troubleshooting a single failing CI run (follow the repository's normal debugging workflow first).

All three modes are **read-only by default**. Present a concrete plan first and edit files only after explicit approval. Installing dependencies, changing remote settings, triggering workflows, merging, tagging, publishing, and deploying are outside default authorization. Never read or print credentials.

## Evidence Gathering and Routing

1. Confirm the target repo, revision, CI platform, deliverables, and protected branches. Read local instructions, actual scripts, lockfiles, workflows, invoked scripts, and contract tests. For an empty repo missing a tech stack or delivery target, ask the minimal questions that change the proposal—do not invent commands.
2. For a full audit or bootstrap, read [CI Baseline](references/ci-baseline.md) first. Load only the references relevant to the scope:
   - PRs, required checks, merge strategies, or commit-message-driven releases: [PR Governance](references/pr-governance.md).
   - Versioned releases or existing `release-please` usage: [Release Please](references/release-please.md). If another release tool is already in place, preserve its contract.
   - Cost, queueing, duplicate runs, or fragmented workflows: [CI Optimization](references/ci-optimization.md).
3. Verify applicable cases with the [Verification Checklist](references/verification-checklist.md), keeping local config, effective remote rules, and run results for the target revision separate. When remote evidence is unavailable, continue local analysis and mark remote-only items `UNKNOWN`.

## Reporting

Lead with the scope, project tier, and most important conclusion. Prioritize `P0` (can silently pass bad merges or bad releases), then `P1` (missing necessary verification), then `P2` (efficiency or maintenance cost).

- **New repo or unimplemented design:** Use `Proposal | Prerequisites | Minimal flow | Acceptance criteria` — do not rate as `PASS`.
- **Existing pipeline:** Use `Status | Evidence (file:line or run/SHA) | Impact | Minimal recommendation & verification`.

Status definitions:

- `PASS`: Supported directly by evidence for the stated scope.
- `GAP`: Has a concrete failure scenario.
- `UNKNOWN`: Specifies which evidence is missing and how to inspect it.
- `REDUNDANT`: Names what provides equivalent protection.
- `OPTIONAL`: States when adopting it is worthwhile.
- `N/A`: Explains why it does not apply.

Example: `GAP P1 | ruleset requires Title, but workflow does not subscribe to synchronize | new pushes may stay pending forever | include new SHAs in the required check, then verify title edit and follow-up push.` If only the workflow is visible, mark whether the check is required as `UNKNOWN`.
