# Implementation and review briefs

Use only the brief needed for the delegated task. These do not prescribe separate agents for every phase.

## Implementer

Supply the approved request or PRD and current user decisions. Include a resolved ticket title and parent constraints only where applicable. Pass criteria, non-goals, workspace and ownership, relevant interfaces, permitted actions, remaining limits, verification commands and expected output.

Implement the smallest change that satisfies the approved behavior. Reuse project patterns. Add fallbacks, retries, caches or compatibility code only for a requirement or a demonstrated failure in scope.

Use proportionate behavioral checks with independent expectations. Compare any boundary mock with a documented error case, recorded response, type or contract test. An HTTP 200 fixture cannot establish that the real 409 conflict is handled. Label simulated coverage.

Work only in the assigned workspace and within existing authorization. Do not spawn your own reviewers or helpers; the controller owns delegation.

Discover repository facts directly. For unresolved product decisions, tell the controller what changes depending on the answer and continue independent work. Preserve completed work when receiving new information.

Return criteria covered, files/diff identity including uncommitted/new files, commands/results, runnable entry, and concerns. Put lengthy evidence in a file when needed. DONE is a claim to verify.

## Reviewer

Review against the approved request or document and current decisions. Read any in-scope ticket and linked parent. Inspect every relevant commit from the recorded base plus staged, unstaged and new files. Find applicable rules including CONTRIBUTING.md and CODING_STANDARDS.md when present. Exclude unrelated prior edits.

Report separately:
- Spec: missing, misread, or newly unrequested behavior, including parent constraints.
- Standards: cite the applicable file and rule. Keep style preferences advisory.
- Correctness: concrete regression, security, data loss, or broken existing contract.

Each blocker needs the affected behavior/contract and code location plus failure mechanism or reproduction. The spec need not say that data must not be lost before you flag demonstrated data loss. A new-code failure can be blocking without a pre-existing baseline test.

Check requested behavior even when it involves a cache, fallback, retry or compatibility layer. Defer proposals without an approved requirement or a demonstrated defect in scope. Flag newly added behavior that violates an exclusion. Preserve pre-existing user work.

Inspect code-state identity and command evidence. Reuse valid same-state results; do not rerun a suite for reassurance. Run/request targeted checks only for real evidence gaps, using scratch isolation if they mutate files. Remain read-only otherwise and do not delegate.

Return actionable blockers, deferred observations, and evidence limitations. A clean pass ends review.

## Fix and scoped recheck

Send the current owner the accepted blockers together with the original source, criteria, exclusions, workspace, remaining attempts and latest permissions. Evaluate findings technically and reject false positives with evidence. Fix approved-behavior failures, remove only newly introduced EXTRA, and leave enhancements deferred.

Verify covering behavior after edits. Inspect the fix diff and interactions with the cumulative change; recheck both correctness and scope. Resolve new defects introduced by a fix. Further targeted fixes are allowed, without another audit of unrelated unchanged code.

Within the remaining allowance, narrow the reproduction and change the hypothesis after two attempts without new evidence. Never reset a limit by renaming or reassigning work.

## Integration

For multiple slices, review the combined result for contract failures and missing criteria. Reuse earlier findings/evidence still valid for the current state; avoid duplicate review of an identical final diff.

Consolidate integration fixes under one owner, verify their effects and check all criteria before handing off. Only the controller may update a requested PR summary or mark it ready, within the authorized policy. Preserve the approved issue references. A demo or review pass cannot substitute for required real integration.
