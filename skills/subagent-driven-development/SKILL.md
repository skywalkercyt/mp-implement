---
name: subagent-driven-development
description: Execute a decomposed plan in-session — fresh subagent per task, fixed spec-then-quality review loops. /mp-implement's Phase 3 fallback engine when the Workflow tool is unavailable.
---

# Subagent-Driven Development

> **Adapted skill** — discipline originating in Superpowers v5.1.0 (MIT, Jesse Vincent), rewritten in mattpocock-skills style. `/mp-implement`'s Phase 3 execution engine when the Workflow tool is unavailable; may dispatch `/mp-implement-issue` as an implementer for a slice.

You are the controller. You never implement — every task goes to a fresh subagent with isolated context, keeping your own context free for coordination.

## Setup

Read the agreed plan, linked parent spec, exclusions, domain glossary and tracker pointers. Extract every task's full text, and note the scene-setting each needs: where it fits, what it depends on, the modules and callers it touches. Track all tasks in your todo list.

## Dispatch

One implementer subagent per task, briefed from `implementer-prompt.md`. The brief is self-contained — the subagent never reads the plan file and cannot see your session:

- the task's full text, pasted in;
- the scene-setting you noted at setup — for unfamiliar areas, a map of the relevant modules and callers.

Record the starting commit and a snapshot of existing edits before each task. Include parent constraints, non-goals, applicable standards, workspace ownership and current permissions in each dispatch, fix or recovery. Without commit authority, run dependent tasks sequentially in one assigned checkout. Preserve earlier pending changes and distinguish each task's delta from cumulative review.

Run one implementer at a time. Answer its questions — before it starts or mid-work — before letting it proceed.

## Per-task chain (order fixed)

1. **Implement** — builds, tests, commits only within authority, and self-reviews. Share the first working smoke path before unrelated tasks. Self-review precedes review; it never replaces it.
2. **Spec-compliance review loop** — fresh reviewer from `spec-reviewer-prompt.md`; every finding quotes the spec line it violates.
3. **Code-quality review loop** — use a fresh reviewer from `code-quality-reviewer-prompt.md` after spec approval. Include all relevant commits, staged, unstaged and new files from the recorded starting state.

Spec before quality: spec fixes rewrite the code a quality review would judge. A finding goes back to the SAME implementer — its context holds the code — and the fix is always re-reviewed. After a quality edit recheck cumulative scope and affected findings. Require evidence for each blocking defect. Defer optional optimizations. If two attempts produce no new evidence, narrow the reproduction before trying a different hypothesis. A task completes only when both reviews pass.

## Implementer statuses

- **DONE** → proceed to spec review.
- **DONE_WITH_CONCERNS** → read the concerns first; correctness or scope concerns get addressed before review, observations get noted and ride along.
- **NEEDS_CONTEXT** → supply what's missing and re-dispatch.
- **BLOCKED** → diagnose: missing context → repair the brief; reasoning beyond the implementer → sharper brief or stronger model; task too large → split it; plan wrong → escalate to the human.

A BLOCKED or NEEDS_CONTEXT means something must change — re-dispatching the identical brief is not a response.

## Continuous execution

Run the plan to completion without checking in with the user between tasks. Stop only for an unresolvable BLOCKED, genuine ambiguity, or completion.

## Close-out

1. Coordinate one integration review with the parent workflow across all relevant commits and pending files. Reuse an identical review of the final state.
2. Follow the authorized delivery mode. For local work, report the verified checkout. The controller handles any permitted PR or tracker updates once.
3. Work happens on a branch or worktree — the main branch only with explicit user consent. The parent spec issue stays untouched: never modified, never closed.

## Model selection

Preserve the selected model and reasoning effort using the host’s supported inheritance or explicit settings. Use a different model only when the user requests it.

## MP integration

The plan is the canonical spec decomposed by `/to-tickets`; each task is one AFK slice/issue. Required companions:

- **using-git-worktrees** — isolation per writer. Serial tasks can share the same assigned checkout.
- **verification-before-completion** — evidence gate before any slice counts as done.
- **requesting-code-review** — dispatch discipline and the reviewer brief for the review subagents.
- **receiving-code-review** — how fixes treat reviewer feedback: verify first, push back with technical reasoning when it's wrong.
