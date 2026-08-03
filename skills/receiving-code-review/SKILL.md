---
name: receiving-code-review
description: Use when receiving code review feedback, before implementing suggestions — verify each finding against the codebase, clarify unclear items first, act by severity, push back with evidence when the reviewer is wrong.
---

# Receiving Code Review

> **Adapted skill** — discipline originating in Superpowers v5.1.0 (MIT, Jesse Vincent), rewritten in mattpocock-skills style. Governs how reviewer feedback is acted on in `/mp-implement-issue` step 8 and both pipelines' harvest.

Review feedback is data to evaluate, not orders to follow.

## Process

1. **Verify each finding against the codebase before acting on it.** Check it is technically correct for this code, doesn't break existing behavior, and isn't based on missing context.
2. **Clarify all unclear items before implementing any.** Findings may be related; partial understanding produces wrong fixes.
3. **Act by severity.** Fix Critical and Important before proceeding. Minor goes in the PR description or a follow-up issue.
4. Implement one item at a time; test each fix and check for regressions.

## Pushback

When the reviewer is wrong, push back with technical reasoning and evidence — working tests, the code itself, platform constraints. When a finding conflicts with a prior decision of the user's, put it to the user rather than silently following either side.

When your pushback was wrong, state the correction plainly and fix it. No apology, no defending the original position.

## YAGNI check

Before accepting a "do it properly" suggestion, grep for actual usage of the thing being improved. If nothing uses it, propose deleting it instead.

## Responding

Respond with the technical action — what you changed, what you verified, or why the finding is wrong. Agreement and gratitude carry no information; the code is the reply.

## GitHub threads

Reply to inline review comments in the comment thread, not as a top-level PR comment:

```
gh api repos/{owner}/{repo}/pulls/{pr}/comments/{id}/replies
```
