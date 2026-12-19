---
name: deepseek-mp-implement
description: Use when the user requests the Claude Code bridge to Codex for an implementation, or invokes /deepseek-mp-implement. For work started directly in Codex use $codex-mp-implement.
---

# Deepseek MP Implement

Matt Pocock methodology, but Phase 3 (implementation + quality review) runs on Codex instead of Claude Code subagents. This session stays lean — you plan, coordinate, and do spec-compliance verification. Codex does the heavy lifting.

## Why this variant

| Phase | mp-implement (original) | deepseek-mp-implement |
|---|---|---|
| Plan (0-2) | This session | This session (unchanged) |
| Implement | Claude Code subagent in worktree | **`/codex:rescue` → Codex `mp-implement-issue`** |
| Code-quality review | Claude Code subagent | **`/codex:adversarial-review --wait`** |
| Spec-compliance review | Claude Code subagent | Claude Code subagent (unchanged — needs issue body) |
| Delivery (4) | This session | This session (unchanged) |

## Relationship to upstream mattpocock/skills

The bridge keeps its original v1.1.0 planning lineage and adopts selected updates through mattpocock/skills `6634aff3`. Upstream also offers `implement-spec` for an integration branch. This variant keeps Claude Code in charge of the Codex bridge.

Terminology: local "PRD"/"slices" ≈ upstream "spec"/"tickets".

## Input

Same as `mp-implement`: a file path, an issue tracker reference, or a PRD description. If no argument, ask the user.

## Pipeline

```
[Phase 0]   Resolve the configured tracker and target
[Phase 0.5] Canonicalize input → PRD    ──→ HITL only if too sparse
[Phase 1]   Read domain glossary and applicable ADRs
[Phase 2]   Decomposition                ──→ HITL on slice approval
[Phase 3]   Implement each ready slice using the bridge
   │
   ├── dispatch one ticket to Codex and share the first smoke result
   ├── Codex adversarial review of pending changes
   ├── verify the actual delivery state
   ├── Claude spec review and focused fixes
   └── authorized delivery → next slice
[Phase 4]   Report evidence, remaining gaps and retained work
```

## Phase 0-2 — identical to mp-implement

Read `mp-implement` Phases 0 through 2 for planning and delivery policy. Use the project's configured tracker, native blockers and domain layout. Follow `GLOSSARY-MAP.md` to the relevant `GLOSSARY.md`, falling back to legacy CONTEXT files only when they are domain glossaries. Verify the intended owner and repository before any external write.

## Phase 3 — Codex-backed implementation loop

Prioritize the shortest path to the first runnable behavior. Assign one isolated checkout per writer. Verify a new checkout starts at the selected integration SHA. Record its branch and prior edits. Without commit authority, run dependent tickets sequentially in the same checkout and snapshot the pending changes before each. Use a fresh Codex thread per ticket and resume it only for related work.

### 3.1 Prepare the Codex prompt

Construct a single, self-contained prompt for Codex. It must include everything Codex needs — it cannot reach back into this session for context.

**Prompt template:**

```
In the assigned isolated worktree, implement the named ticket under the supplied parent spec and exclusions.

Before starting:
- Verify the repository, tracker, object type and title. For GitHub use gh issue view <N> --repo <owner>/<repo> --json number,title,body,labels,comments. For local or GitLab work follow the supplied tracker instructions.
- Read the parent spec, applicable glossary, project instructions, standards and ADRs. Use the recorded starting SHA.

Implementation:
- Use only the implementation steps of mp-implement-issue. The controller handles review and delivery.
- Implement one approved behavior at a time through the public API or UI. Check boundary mocks against independent contracts. Smoke the real path where feasible.

On completion:
- Leave changes in the working tree (do NOT commit/push/open a PR — the controller owns any authorized delivery)
- Report branch and base, tested behavior, commands, results, all changes including untracked files, and any unresolved decision. Redact secrets.
```

**Customize per slice:**
- Supply accessible ticket and parent pointers, criteria, non-goals, repository, worktree, approved actions, smoke steps and required commands. Pass environment variable names only.

### 3.2 Dispatch Codex

Use the `codex:codex-rescue` subagent (via the Agent tool) to forward the prompt to Codex:

```
Agent(
  subagent_type: "codex:codex-rescue",
  description: "implement slice #<N>",
  prompt: "<the constructed prompt from 3.1>"
)
```

Look up facts requested by the worker and supply them. If a product decision would change scope, surface it to the user. Reconcile any existing worker before dispatching a replacement.

Check the returned worktree and smoke the first usable path promptly. Share the observed result before proceeding with review.

### 3.3 Code-quality review (Codex adversarial)

On DONE or DONE_WITH_CONCERNS, inspect the changes and concerns. Use the installed bridge's adversarial review against the assigned checkout. Resolve the current invocation from the bridge's documentation and wait for its report. If coverage is missing, keep the work available and surface the gap before publishing.

Review all relevant session commits plus staged, unstaged and untracked changes in the assigned worktree. Require concrete defect evidence or a binding project rule. Defer speculative hardening. Send accepted findings to the original Codex worker. Recheck scope and affected behavior after fixes. If attempts repeat without new evidence, narrow the reproduction and change the hypothesis.

### 3.4 Verify the candidate

Run required checks on the actual candidate, including relevant uncommitted changes. Inspect the results. Retain the checkout and report incomplete evidence if a required check cannot run.

### 3.5 Spec-compliance review (Claude Code subagent)

Use an independent fresh Claude Code reviewer. Collect its actual findings before delivery.

Dispatch a `general-purpose` subagent (background OK):

```
Agent(
  subagent_type: "general-purpose",
  run_in_background: true,
  name: "spec-rev-#<N>",
  prompt: "<spec-compliance review prompt following mp-implement's spec-reviewer discipline>"
)
```

Give the reviewer the following evidence.

- Supply ticket and parent acceptance criteria, exclusions, evidence, and applicable standards.
- Include the recorded starting commit and all pending and newly added files in the worktree. Tie each finding to a requirement and a location.
- For a demonstrated gap, resume the worker with the original criteria, exclusions, workspace and latest permissions. Check the fix against the criteria and affected quality findings. Rerun the affected and required checks in 3.4 on the updated candidate before 3.6. A requested new feature stays outside the fix.

### 3.6 Deliver and unblock dependents

For local work, report the verified path and retain the result. For remote delivery, confirm the intended owner, repository and branch. Use configured Git authentication and stage only the intended files. Commit, push, open a PR or MR, update a tracker or merge only within explicit authorization. Never place tokens in commands. Include before/after evidence, affected behavior and rollback risk in any requested PR.

Unblock a dependent ticket only on a verified base containing its prerequisites. Preserve both intents when resolving conflicts, then recheck the combined scope and tests. Leave disputed changes for a human decision.

## HITL checkpoints (when to pause)

1. Missing setup for a requested external tracker.
2. Unresolved product scope or domain conflict after checking the spec and repository.
3. Unsettled slice or delivery decisions.
4. A blocker with no safe way forward or conflicts needing human judgment.

Between these: drive forward without asking.

## Hard rules

- Use the selected domain glossary throughout.
- **Tracer bullets, never horizontal slices.**
- Resolve facts from the spec and repository before asking.
- **Codex does implementation + quality review.** This session handles planning, spec review and authorized delivery.
- **NEVER implement a slice in this session's context.** That's what Codex is for.
- **Do not modify or close the parent PRD issue** — only slice issues.
- **Two reviews before merge** — adversarial (Codex) + spec-compliance (Claude subagent).

## Failure modes

- Letting Codex's output sit in the working tree without running adversarial review before commit.
- Skipping spec-compliance review because "the adversarial review was thorough" — they check different things.
- Implementing a slice in this session because "it's just a small fix" — the boundary erodes.
- Not including enough context in the Codex prompt (branch name, ticket pointer, environment variable names) — Codex can't ask you.

## Skills referenced

- `mp-implement` for orchestration in Claude and the implementation steps of `mp-implement-issue` in Codex.
- `to-tickets` — Phase 2 decomposition (this session)
- `grill-with-docs` — Phase 1 domain alignment
- `/retro` and architecture exploration only when separately requested.
- `codex:rescue` — Phase 3 dispatch to Codex
- `codex:adversarial-review` — Phase 3 code-quality review
- `to-spec` — Phase 0.5 canonicalization
- `wayfinder` — optional pre-pipeline on-ramp (input foggy and too big for one session)
- Apply the conflict and verification procedure in step 3.6.
