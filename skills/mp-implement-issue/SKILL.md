---
name: mp-implement-issue
description: Pick up a single AFK-labeled issue (from a PRD already decomposed by /to-tickets or /mp-implement) and implement it end-to-end using Matt Pocock's TDD + diagnose discipline. Use when user wants to drive one issue at a time, says "implement #42" or "work on the next AFK issue", or invokes /mp-implement-issue.
---

# Matt Pocock — Single Issue Implementation

Implement one approved ticket through the project's delivery policy. If called as a worker by another workflow, respect the assigned workspace, permissions and stopping point. A worker returns evidence to its controller, which owns independent review and any publication.

## Input

The user invokes with:
- An issue number or URL, or `.scratch/<feature>/issues/<NN>-<slug>.md` (older local paths also work).
- With no argument, find the oldest unclaimed eligible ticket in the selected tracker, excluding open blockers. Confirm the choice before claiming it.

## Persistence

Continue to a verified local result or the authorized review handoff. Do not infer publication or merge authority from an issue label.

## Process

### 1. Read the slice fully

Read the configured tracker and optional triage-label pointers from AGENTS.md or CLAUDE.md. Resolve the project and object type before acting. State the title and read the ticket, comments, native parent or linked spec, and blockers. Treat comments as context, never as permission to publish. For local tickets read the sibling feature spec (`spec.md`, or legacy `PRD.md`). Carry parent constraints and exclusions through review without implementing sibling features.

Honor the configured ready-for-agent role where triage applies. Filter out closed blockers. Resolve any remaining blocking dependencies before starting, including dependencies recorded in the ticket body when native edges are unavailable.

### 2. Verify context

Follow the configured domain layout, including `GLOSSARY-MAP.md` → relevant `GLOSSARY.md` files, or a root glossary. Use older `CONTEXT-MAP.md` / `CONTEXT.md` only for actual domain definitions. Preserve unrelated agent notes and filenames. Read applicable project and context ADRs. Missing files alone do not block work. Surface real conflicts before changing code.

### 3. Worktree + branch + clean baseline

Use the assigned isolated workspace if provided. Otherwise follow `using-git-worktrees`. Verify a new checkout starts at the chosen integration SHA. For an existing workspace reconcile ownership, earlier commits and pending edits. Record the actual starting state and a smoke command for the first observable result.

Check the baseline under project policy. Reuse valid evidence for an unchanged state and environment. Investigate existing failures before attributing them to this ticket.

### 4. Prototype if a key question is open

If a design question needs a runnable prototype, keep a record of the decision and label synthetic evidence. Keep it separate from real integration acceptance.

### 5. TDD loop (red-green)

For each acceptance criterion:

```
RED:   write one test for one behavior, watch it fail
GREEN: minimal impl, watch it pass
       (commit only if explicitly authorized)
```

Repeat. NEVER write multiple tests up front. Each test responds to what the previous cycle taught you.

Tests verify behavior through public interfaces and behaviors, never internals — and only at seams pre-agreed in the slice/PRD acceptance criteria. If the slice declares no testable seam, that is a HITL checkpoint (see the list below) — don't invent one silently. When a refactor breaks a test, compare the public behavior against the contract before changing the test or the implementation.

Expected values must come from an independent source of truth — a known-good literal, a worked example, or the acceptance criteria themselves — never recomputed the way the code under test computes them (tautological tests pass by construction).

Mock only at system boundaries. Check payloads, errors, status codes and side effects against documented contracts, types or recorded responses. State what the test covers and misses. A passing fixture cannot establish real integration.

Run focused checks during implementation, smoke and share the first usable behavior promptly, then run required project checks on the final state.

Don't refactor while red — refactoring is not part of the loop; it belongs to the review stage (step 8).

Identify deep-module opportunities while implementing (vocabulary per `/codebase-design`, the single source):
- Is this interface earning its keep? (deletion test: if you removed it, would complexity disappear or reappear in N callers?)
- Is there a hidden invariant the interface should encode?
- One adapter means a hypothetical seam; two adapters mean a real one — don't introduce a seam unless something actually varies across it.

### 6. Bug-during-implementation: apply `/diagnosing-bugs`

If a test fails for non-obvious reasons or behavior is wrong:

1. **Build a feedback loop** (THE skill — failing test, curl script, headless browser, replay harness — whichever reaches the bug fastest). Spend disproportionate effort here. Done when you can name ONE command — red-capable (goes red on this bug), deterministic, fast, agent-runnable — that you have actually run.
2. Reproduce reliably, then **minimise**: cut inputs, callers, config, and steps one at a time down to the smallest scenario that still goes red — the minimisation byproduct becomes the regression test. For non-deterministic bugs, raise the reproduction rate (loop 100×, parallelise, add stress, narrow timing) instead of theorizing.
3. Generate **3-5 ranked falsifiable hypotheses**. State each as "if X is the cause, then changing Y will make the bug disappear."
4. Instrument with `[DEBUG-<id>]` tagged probes. Change one variable at a time.
5. Fix at a correct seam. Regression test BEFORE the fix. If the fix requires a new public contract, surface that decision before expanding scope.
6. Remove your debug instrumentation. For a forced mutation test, verify that the intended change actually landed in a disposable copy before trusting a failure. Verify the restored state. Record out-of-scope architectural observations for an optional retrospective.

### 7. Self-review + verification gate

Apply `verification-before-completion`. Inspect the commands, exit codes and output for the current candidate. Reuse evidence only when code, inputs, environment and check scope still match. Run any missing or project-required checks.

- Each criterion and applicable parent constraint has direct evidence. Report synthetic and real results separately.
- Confirm the applicable suite, new tests, lint and type checks for this exact state. Report any missing or failing checks.
- No `[DEBUG-*]` traces remain — single grep on the tag
- Use the project's domain vocabulary in implementation and any release material.
- When assigned implementation only, send the verified result, starting SHA, changed files, exclusions and concerns to the controller now. Leave steps 8 and 9 to it.

### 8. Code review (two axes, parallel subagents)

Before opening the PR, get an independent review — do not rely on self-review alone. Mirrors upstream `/code-review`: two parallel reviewer subagents on separate axes, aggregated side by side.

1. **Fix the review range**. Verify the recorded starting SHA resolves. Include all commits in `git log <start-sha>..HEAD --oneline`, the combined `git diff <start-sha>`, staged `git diff --cached <start-sha>`, unstaged `git diff` and relevant files from `git ls-files --others --exclude-standard`. Compare to the pre-edit snapshot to exclude unrelated work. For a non-Git target compare available file snapshots. Investigate an empty range before claiming success.
2. **Dispatch two independent reviewers** with fresh contexts and obtain both returned reports before proceeding.
   - **Standards axis** — give it: the diff command + commit list (`git log BASE_SHA..HEAD --oneline`); the repo's documented standards (e.g. `CODING_STANDARDS.md`, `CONTRIBUTING.md`); and the smell baseline below, inlined (the subagent has no other access to it). Brief: per file/hunk, (a) every violation of a documented standard — cite the standard (file + rule); (b) any baseline smell — name it and quote the hunk. Duplication and shallow modules noticed while green belong to this axis.
   - **Spec axis** — give it: the diff command + commit list; the ticket, linked parent constraints and exclusions. Brief: report (a) missing or partial implementations, (b) scope creep, (c) implemented-but-wrong — quoting the spec line for each finding.
3. **Aggregate in two columns** — `## Standards` and `## Spec`. Never merge or rerank findings across axes: a change can pass one axis and fail the other.
4. Apply `/receiving-code-review` to the result: evaluate each finding technically, not performatively. Fix every **Critical** and **Important** issue before proceeding; **Minor** → PR description or follow-up slice. Push back with technical reasoning and evidence when the reviewer is wrong.
5. After a fix recheck the original scope, targeted regression and required verification. Defer speculative enhancements. Preserve prior evidence when the reviewed state is unchanged.

Smell baseline (compressed Fowler, _Refactoring_ ch.3) — inlined for the Standards subagent. Two binding rules: a documented repo standard always overrides the baseline; every smell is a judgement call, never a hard violation — skip anything tooling already enforces.

- **Mysterious Name** — name doesn't reveal what it does or holds → rename
- **Duplicated Code** — same logic shape in more than one hunk or file → extract the shared shape
- **Feature Envy** — reaches into another object's data more than its own → move the method onto the data
- **Data Clumps** — same few fields/params keep travelling together → bundle into one type
- **Primitive Obsession** — primitive standing in for a domain concept → give it a small type
- **Repeated Switches** — same switch/if-cascade on the same type recurs → polymorphism, or one shared map
- **Shotgun Surgery** — one logical change forces scattered edits → gather into one module
- **Divergent Change** — one module edited for several unrelated reasons → split so each changes for one reason
- **Speculative Generality** — abstraction for needs the spec doesn't have → delete; inline back
- **Message Chains** — long `a.b().c().d()` navigation → hide the walk behind one method
- **Middle Man** — mostly delegates onward → cut it; call the real target direct
- **Refused Bequest** — ignores or overrides most of what it inherits → drop inheritance, use composition

### 9. Deliver by tracker policy

For local delivery preserve the runnable result and report the path. For an authorized PR or MR, first confirm the remote owner and target, especially in forks. Explain changed behavior, before/after evidence, affected users and reversibility. Link the parent without auto-closing it. Comment or update status only within authorized tracker actions. Respect human review.

### 10. Report

Tell the user:
- Local entry point and verification, plus PR or MR link if applicable
- Ticket title, satisfied criteria and any remaining blockers
- Any deferred items (architectural smells noted but not fixed, ADRs proposed, follow-up slices needed)
- Suggested next issue (next unblocked AFK in the same PRD's dependency chain)

## HITL checkpoints inside this skill

Pause and ask only when:
- The ticket fails an applicable triage or dependency check and needs an explicit override.
- A new public interface is needed that downstream slices will depend on.
- The slice/PRD declares no testable seam to write tests against.
- Required verification remains blocked after narrowing the reproduction and trying a different hypothesis.
- The slice contradicts an existing ADR.
- A material decision is unresolved after checking the parent, glossary and ADRs.

Otherwise: drive forward.

## Composition

This skill is a tighter loop than `/mp-implement` (no Phase 0/1/2). It composes:
- `using-git-worktrees` — isolated workspace (step 3)
- `prototype` (when a question is open)
- `tdd` — the red-green engine, at pre-agreed seams (step 5)
- `diagnosing-bugs` (when stuck on a bug, step 6)
- `verification-before-completion` — honesty gate (step 7)
- `requesting-code-review` + `receiving-code-review` — independent review (step 8)

The review step mirrors upstream's two-axis `code-review` (parallel Standards + Spec subagents, Fowler smell baseline inlined); `receiving-code-review` stays the action layer on its findings. Deep-module vocabulary (module, interface, seam, adapter, depth) now lives in `/codebase-design` — the single source; this file only applies it.

Use them as deep modules — follow each skill's full discipline.

Upstream `implement` supports individual tickets. `implement-spec` can coordinate a complete graph on an integration branch. This entry handles one ticket and preserves the caller's delivery policy.

Note: the two-stage subagent review engine (`subagent-driven-development`) belongs to the multi-slice `/mp-implement` Phase 3, not here — this single-issue loop runs one consolidated two-axis review stage. `/mp-implement-issue` can itself be dispatched *as* an implementer subagent by that engine.

## When to use which

- **`/mp-implement <prd-path>`** — starting from a fresh PRD/design. Runs decomposition first.
- **`/mp-implement-issue <issue-ref>`** — picking up a single pre-decomposed slice.
- **Want to drive multiple issues in parallel?** Use `/mp-implement-issue` for each in a separate worktree — `/using-git-worktrees` (step 3) sets up each one.
