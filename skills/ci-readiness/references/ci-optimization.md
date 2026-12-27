# CI Optimization

First list the safeguards each path must preserve, then identify work that can be skipped or consolidated. When no comparable runs exist, provide a measurement plan—never claim a percentage savings.

## Establish a Baseline

- Sample passing and failing runs with the same event type, similar change size, and identical runner specs. Separate queue time, install time, execution time, human wait, reruns, time to first actionable signal, and time to all required checks completing.
- Use the slowest dependency path for feedback latency, and sum job durations for runner usage—never mix the two. Note sample count, cold vs. warm cache, outliers, and missing data.

## Choose by Bottleneck

| Symptom | Verify first | Options and constraints |
| --- | --- | --- |
| Push and PR run identical work | Whether SHA, merge base, permissions, and artifact purpose match | Remove only equivalent work; keep main-branch or release-specific checks. |
| Rapid successive pushes | Whether older runs still have consumers | Group concurrency by workflow and PR to cancel superseded runs; never accidentally cancel releases or other PRs. |
| Repeated installs or builds | Whether work crosses isolated runners, trust boundaries, or runtimes | Compare cache restore/transfer cost. Key by platform, tool version, and lockfile; never reuse untrusted outputs across trust boundaries. |
| Slow tests | Slow-suite distribution, fixed startup cost, and full coverage | Eliminate duplicate full-test + coverage runs first, then consider changed-only or sharding. Fall back to full suite on shared config or unknown diffs. Fail on missing shards and apply global/per-area thresholds after merge. |
| Fragmented workflows | Trigger conditions, permissions, rerun units, and owners | Share scripts or reusable workflows for identical responsibilities; keep isolation when permissions, approvals, or release lifecycles differ. |

For each proposal, state current behavior, expected improvement, non-negotiable cases that must not regress, comparison method, and rollback condition. Before renaming or merging jobs, document the transition order for required checks. If total cost increases for only a minor latency gain, explain the trade-off and keep the status-quo option.
