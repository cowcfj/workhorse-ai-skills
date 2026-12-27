# Verification Checklist

Select only the rows relevant to the current request. In read-only mode, trace existing configuration, historical events, and supplied logs—do not open PRs, modify rules, or trigger releases just to test. Dry-run reasoning is not live execution.

| Case | What to verify |
| --- | --- |
| New repo or unversioned tool | Proposals reference only existing commands. Missing tests are listed as gaps—no fake green lights; unversioned repos are not penalized for lacking release automation. |
| Regular PR, docs-only, mixed changes | List which jobs should run and which may skip; required checks never stay pending forever and never turn green when required work fails. |
| Title valid -> invalid, description-only edit, retargeted base branch, new push | Verify events and outcomes separately for title, base, and new SHA; distinguish advisory from required checks. |
| Fork, bot, Release PR, merge queue | Verify event payloads, permissions, exemptions, and required outcomes; never treat skipped as verified. |
| Classifier error, test failure, missing shard, cancellation | Check conditionals, `needs`, error propagation, and aggregation. Failures or missing data in required checks must never pass silently. |
| Release or deployment | Trace PR title, target-branch commit, version calculation, Release PR, tag, GitHub Release, artifact, and running environment version; distinguish unreleased, released-not-deployed, and deployed-not-enabled. |
| Before vs. after optimization | Compare comparable samples for latency and runner usage; previously failing cases still fail, and no coverage or artifacts are lost. |

## Evidence Levels

- **Local:** Record revision, file:line, actual commands, and conditions. Valid YAML does not prove commands or branches behave correctly at runtime.
- **Remote policy:** When read access allows, inspect effective rules, required checks, merge methods, and environment approvals on the target branch. Never infer active protection from local workflows, setup scripts, or PR templates.
- **Live results:** Match event, target branch, evaluated SHA, run, job outcomes, and artifacts. Earlier green runs, other PRs, or local tests cannot substitute for the current revision.

After approved implementation, run repo-standard syntax/contract checks, positive and negative cases, and relevant commands. Report executed results, skipped checks with reasons, and items requiring remote verification. For design-only proposals, label expected outcomes as acceptance criteria—not `PASS`.
