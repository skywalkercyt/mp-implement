---
name: verification-before-completion
description: Run the verification and read its output before claiming work is complete, fixed, or passing — evidence first, claim second. Use before any completion claim, commit, PR, or harvest.
---

# Verification Before Completion

> **Adapted skill** — discipline originating in Superpowers v5.1.0 (MIT, Jesse Vincent), rewritten in mattpocock-skills style. The honesty gate in `/mp-implement-issue` step 7 and both pipelines' harvest — no slice counts as done until it passes.

**Iron law: no completion or success claim without fresh verification evidence produced in this step.** A claim made before its verification is a guess dressed as a fact.

## The gate

For each claim you are about to make:

1. Name the command that proves it.
2. Run that command in full — fresh, in this step.
3. Read the complete output and the exit code.
4. If the output confirms the claim, make the claim and quote the evidence ("34/34 pass", "exit 0"). If it contradicts the claim, state the actual status with the evidence instead.

Evidence means output from the run you just did. "Should pass", an earlier run, a partial check, a linter where tests are owed, or another agent's self-report are not evidence — a sub-agent's "success" is a lead to verify (check the diff), not a result.

## Regression tests

A regression test proves red-green: revert the fix and watch the test fail, restore the fix and watch it pass. A test that never failed proves nothing about the fix.

## Requirements

"Tests pass" is not "requirements met". Close out by re-reading the source checklist (issue, spec, plan) and verifying each requirement line by line; report any gap as its actual status.
