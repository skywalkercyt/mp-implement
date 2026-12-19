---
name: codex-mp-implement
description: Use when the user invokes $codex-mp-implement for an approved spec or multi-step implementation in Codex. Audit requests inspect the skill rather than launching a project.
metadata:
  short-description: Demo-first implementation for Codex
  version: '4.0'
---

# Codex MP Implement

Complete approved behavior and expose a usable result early. This local adaptation adds delivery and scope discipline to Codex. User instructions and existing authorization take precedence over workflow defaults.

## Establish the result

Read the spec, applicable AGENTS.md, relevant domain terms and ADRs. Resolve repository facts and routine implementation choices yourself. Ask only for missing decisions that materially change the product, risk, or authorization; continue independent authorized work.

Record acceptance criteria, non-goals, the first runnable slice, and verification commands. Reuse existing plans. Small features can remain one task. Splitting or reordering local tasks within unchanged scope does not require renewed approval. New behavior and external actions remain subject to the user's authorization. Commit and push only when explicitly authorized.

## Work with Codex

Keep cohesive implementation in the main session, using the user's selected model and effort.

For independent exploration or meaningful implementation review, use a bounded subagent when it improves the work. Read [codex-runtime.md](references/codex-runtime.md) for delegation, isolation, or long-run recovery; read [agent-prompts.md](references/agent-prompts.md) before delegated implementation or review. Missing delegation tools do not block implementation: continue locally and disclose any independent-review gap.

Use native planning, progress, and goal controls. Create a goal only if requested. Markdown counters cannot guarantee termination or override native approval/goal rules. This skill requires no CLI, hooks, model configuration, or other skill installation.

## Deliver an early slice

Choose the narrowest complete path through the real system. Record the start command/URL, input, observable success, and smoke path. Backend work can demonstrate an API or command without inventing a UI.

Expose the first working slice promptly, then continue remaining criteria. A demo is a progress checkpoint unless it is the entire requested deliverable.

Self-chosen 30/60-minute marks prompt a progress review: what works, what blocks a usable result, and the next evidence-producing step. Elapsed time alone does not justify stopping or replacing required real integration with mocks. Honor an explicit user deadline or budget.

Use a small runnable prototype to resolve a design question, retain its evidence, and label simulations and missing integration. Synthetic evidence cannot satisfy a real integration criterion. Prerequisite refactoring must serve the current slice; do not add a cleanup phase.

## Implement and review to convergence

Build one behavior at a time, using a failing behavioral test where useful. Test public seams with independent expectations. Reuse project patterns; add only what supports approved behavior or fixes a demonstrated defect.

Request focused independent review for meaningful changes when available. Related slices may share a review. Avoid duplicate ticket/final reviews over an unchanged identical diff.

A finding must name the affected requirement, existing contract, or concrete security/data-loss risk, plus code or reproducible evidence. Missing spec wording does not excuse a real defect. Defer enhancements without such evidence. Remove newly introduced unrequested behavior; preserve pre-existing user work.

Consolidate accepted fixes. Recheck affected behavior, the fix diff, and cumulative scope. Continue fixing demonstrated blockers while evidence advances; there is no one-fix cutoff or invented turn budget. Two attempts without new evidence trigger a narrower reproduction and a different hypothesis, not another broad review. If no safe authorized path remains, pause the affected work and identify the missing input. Never waive a real blocker to claim completion.

## Verify and hand off

Verify proportionally and satisfy project-required checks after the last relevant edit. Inspect the code-state identity, command, exit code, and result. Reuse valid evidence for the same unchanged state. Broaden or repeat checks only for edits, failures, or unresolved risk.

Reconcile every criterion with observable behavior, including a real smoke path where feasible. Retain the runnable result. Clean only owned disposable resources after confirming useful work is preserved.

Report completed criteria, runnable entry, verification, gaps, and necessary next action. COMPLETE requires all requested criteria. At a genuine blocker or explicit user stop limit, preserve a checkpoint with the resume condition.
