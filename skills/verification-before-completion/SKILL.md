---
name: verification-before-completion
description: Run the verification and read its output before claiming work is complete, fixed, or passing — evidence first, claim second. Use before any completion claim, commit, PR, or harvest.
---

# Verification Before Completion

> **Adapted skill** — discipline originating in Superpowers v5.1.0 (MIT, Jesse Vincent), rewritten in mattpocock-skills style. The honesty gate in `/mp-implement-issue` step 7 and both pipelines' harvest — no slice counts as done until it passes.

**Every success claim needs inspectable evidence for the current result.** Record the code state, command, exit code and relevant output.

## The gate

For each claim you are about to make, check the following.

1. Name the command that proves it.
2. Reuse an existing full run only when the relevant files, inputs, dependencies, environment and check scope still match. Run the command again for changed conditions, missing evidence, new failures or explicit project requirements.
3. Read the complete output and the exit code.
4. If the output confirms the claim, make the claim and quote the evidence ("34/34 pass", "exit 0"). If it contradicts the claim, state the actual status with the evidence instead.

Inspect the underlying results for delegated work. An agent summary alone cannot establish success. A partial check only supports the behavior it exercised. If evidence conflicts, investigate and report the gap.

## Regression tests

For a regression, reproduce the failure on the old behavior and show the fix passes the same check. Use the original failing run when available. If a mutation is needed, use an isolated copy and verify the intended change took effect. Preserve the active checkout.

## Requirements

Check the issue, parent constraints, spec and user decisions against observable results. Report each unmet requirement and distinguish local verification, pending review, merge and deployment.
