# Implementation and review briefs

Use only the brief needed for the delegated task. These do not prescribe separate agents for every phase.

## Implementer

Supply the resolved ticket title, parent spec, criteria, non-goals, workspace and ownership, relevant interfaces, authorized actions, verification commands, and expected output.

Use proportionate behavioral checks with independent expectations. Compare any boundary mock with a documented error case, recorded response, type or contract test. For instance, an HTTP 200 fixture cannot establish that the real 409 conflict is handled. Label simulated coverage. Keep changes scoped to the requested behavior.

Work only in the assigned workspace and within existing authorization. Do not spawn your own reviewers or helpers; the controller owns delegation.

Discover repository facts directly. For unresolved product decisions, tell the controller what changes depending on the answer and continue independent work. Preserve completed work when receiving new information.

Return criteria covered, files/diff identity including uncommitted/new files, commands/results, runnable entry, and concerns. Put lengthy evidence in a file when needed. DONE is a claim to verify.

## Reviewer

Inspect every relevant commit from the recorded base plus staged, unstaged and new files. Read the ticket and its parent. Find applicable repository rules including CONTRIBUTING.md and CODING_STANDARDS.md when present. Exclude unrelated prior edits.

Report separately:
- Spec: missing, misread, or newly unrequested behavior, including parent constraints.
- Standards: cite the applicable file and rule. Keep style preferences advisory.
- Correctness: concrete regression, security, data loss, or broken existing contract.

Each blocker needs the affected behavior/contract and code location plus failure mechanism or reproduction. The spec need not say that data must not be lost before you flag demonstrated data loss. A new-code failure can be blocking without a pre-existing baseline test.

Defer unmeasured performance work, optional abstractions, generic retries, caches, and compatibility layers. An explicit non-goal can prove new behavior is EXTRA; it cannot justify adding it. Preserve pre-existing user work.

Inspect code-state identity and command evidence. Reuse valid same-state results; do not rerun a suite for reassurance. Run/request targeted checks only for real evidence gaps, using scratch isolation if they mutate files. Remain read-only otherwise and do not delegate.

Return actionable blockers, deferred observations, and evidence limitations. A clean pass ends review.

## Fix and scoped recheck

Send the current owner the accepted blockers together with the original criteria, exclusions, workspace, remaining attempts and latest permissions. Evaluate them technically and reject false positives with evidence. Fix approved-behavior failures, remove only newly introduced EXTRA, and leave enhancements deferred.

Verify covering behavior after edits. Inspect the fix diff and interactions with the cumulative change; recheck both correctness and scope. Resolve new defects introduced by a fix. Further targeted fixes are allowed, without another audit of unrelated unchanged code.

If two attempts produce no new evidence, narrow the reproduction and change the hypothesis before editing again. Do not disguise repetition by renaming a task or deferring a known blocker.

## Integration

For multiple slices, review the combined result for contract failures and missing criteria. Reuse earlier findings/evidence still valid for the current state; avoid duplicate review of an identical final diff.

Consolidate integration fixes under one owner, verify their effects and check all criteria before handing off. Only the controller may update a requested PR summary or mark it ready, within the authorized policy. Preserve the approved issue references. A demo or review pass cannot substitute for required real integration.
