---
name: requesting-code-review
description: Dispatch an independent reviewer subagent over a diff. Use when completing a task or feature, or before merging.
---

# Requesting Code Review

> **Adapted skill** — discipline originating in Superpowers v5.1.0 (MIT, Jesse Vincent), rewritten in mattpocock-skills style. Drives the independent review in `/mp-implement-issue` step 8 and the code-quality reviewer in `/mp-implement` Phase 3 (via `subagent-driven-development`).

Request independent review for a meaningful change. Reuse an existing review covering the same final state and scope.

The reviewer is a subagent with fresh context, so it gets a crafted brief, not your session history. Fresh eyes on the work product are what make the review independent; your reasoning so far is noise to it.

## Fix the range first

Pin the starting commit and record existing edits before work. For a branch review, resolve the merge base with the intended target. Verify the SHA and include every relevant session commit plus pending changes.

```bash
# Set BASE_SHA to the recorded start or the resolved merge base.
git rev-parse --verify "${BASE_SHA}^{commit}"
git log --oneline "${BASE_SHA}..HEAD"
git diff "$BASE_SHA"
git diff --cached "$BASE_SHA"
git diff
git ls-files --others --exclude-standard
```

Read relevant new files and separate prior unrelated edits using the initial snapshot. A clean committed range can still contain a pending implementation. If the entire scope is empty, check the base and verify whether the requested behavior already exists.

Resolve tracker settings through the project's pointers. Include the ticket, linked spec, explicit exclusions and applicable standards, especially CODING_STANDARDS.md and CONTRIBUTING.md.

## Dispatch the reviewer

Spawn a subagent with this brief filled in:

```
You are reviewing a change before merge. Work from this brief and the repo only.

## What was built
{DESCRIPTION}
## Requirements
{PLAN_OR_REQUIREMENTS — issue body, acceptance criteria, or plan file}
## Diff under review
{Starting SHA, full commit list, tracked and pending changes, relevant new files, pre-existing exclusions}

Report findings as Critical (must fix) / Important (fix before proceeding) /
Minor (later), each with file:line, why it matters, and the fix. Tie blockers to a demonstrated failure or binding rule. Keep design preferences advisory. End with a verdict: ready to merge, or what changes first.
```

## Split big reviews into axes

A review can split into independent axes (e.g. Standards vs Spec) as parallel subagents, so neither axis pollutes the other. `/mp-implement-issue` step 8 does exactly this and carries its own inlined briefs — there, follow step 8 instead of the template above.

## Act on the findings

What to do with the Critical / Important / Minor findings — evaluate each technically, fix, or push back with evidence — is governed by `receiving-code-review`.
