---
name: kimi-mp-implement
description: Use when the user provides any kind of feature spec (rough notes / system design / partial spec / canonical PRD) and wants it implemented end-to-end autonomously on the Kimi Code CLI (AgentSwarm-engined), or invokes /kimi-mp-implement.
---

# Matt Pocock Implementation Pipeline (Kimi Code edition — AgentSwarm-engined)

Port of `mp-implement` (v2, Workflow-engined) to the Kimi Code harness. Same methodology, same phases, same HITL checkpoints — the Phase 3 execution engine is rebuilt on Kimi's `Agent` / `AgentSwarm` subagents instead of the Claude Code Workflow tool. Running on Claude Code or Codex? Use `mp-implement` instead — this edition exists because Kimi has no Workflow tool and no schema-enforced structured output.

You are running the full Matt Pocock engineering methodology against a user-provided PRD or design doc: input → canonical PRD → vertical slices → merged code. Stop ONLY at the numbered HITL checkpoints — everything else proceeds AFK.

## Relationship to upstream mattpocock/skills

This pipeline is the AFK compression of Matt's human-driven chain (`grill-with-docs` → `to-spec` → `to-tickets` → `implement` → `code-review`). Upstream deliberately stays small, composable, and human-driven; this edition keeps the same disciplines but inlines them into prompts and controller steps, and hands user-invoked skills back to the human at HITL checkpoints rather than invoking them mid-run. Synced against upstream v1.1.0 (2026-07).

## Input

One argument: a file path (`path/to/feature.md`), an issue tracker reference (`#42`, a GitHub/GitLab URL), or `.scratch/<feature>/PRD.md`. If no argument, ask which PRD/design to operate on, then read it fully.

## Persistence (goal-like harness)

You do NOT stop at the end of each phase. You stop only at HITL checkpoints; once a checkpoint resolves, resume without asking. The pipeline runs until all AFK slices are merged or you hit a blocker you cannot resolve. Loops are expected (diagnose → fix → re-verify). Drive forward.

**HITL checkpoints at a glance** (defined inline at each phase): **1** setup missing · **2** input too sparse · **3** CONTEXT.md sparse · **4** slice approval + merge policy · **5** ambiguity / ADR conflict / test red after 2 honest attempts · **6** load-bearing interface change · **7** stalled agent that won't resume, or cleanup resistance · **8** architecture candidates. Between these: drive forward without asking.

**Asking:** use `AskUserQuestion` when the harness allows it. In auto permission mode (AskUserQuestion suppressed), post the checkpoint as plain text and end the turn — the user's reply resolves it. Never silently self-approve a checkpoint; an auto-approved plan mode prompt is NOT the user's answer to a HITL checkpoint.

## Pipeline

```
[Phase 0]   Setup verification          ──→ HITL 1 if repo not configured
[Phase 0.5] Canonicalize input → PRD    ──→ HITL 2 only if input too sparse
[Phase 1]   Domain alignment             ──→ HITL 3 if CONTEXT.md sparse
[Phase 2]   Decomposition + merge policy ──→ HITL 4 on slice approval
[Phase 3]   Wave-based implementation    ──→ AFK loop until all slices merged
   │  engine = AgentSwarm stage-swarms, one swarm per stage per wave
   │  (see ./phase3-swarm.md for call shapes, report formats, prompts)
   ├─ 3.0 pre-flight: baseline check, run manifest, worktrees, waves
   ├─ 3.1 dispatch stage-swarms → implement (TDD) → spec review loop
   │                             → multi-lens quality review loop → verify gate
   ├─ 3.2 harvest reports → push / PR / merge per policy; handle BLOCKED
   ├─ 3.3 per-wave cleanup → next wave
   └─ 3.F final sweep (manifest closed out, 0 orphaned worktrees)
[Phase 4]   Closing hygiene              ──→ HITL 8 on arch candidates
```

After Phase 0.5, every later phase operates on the **canonical PRD on the issue tracker** — the original input file becomes a reference, not the source of truth.

---

### Phase 0 — Setup verification (one-time per repo)

Check whether `setup-matt-pocock-skills` has been run — look for the `## Agent skills` block in `CLAUDE.md` / `AGENTS.md`:

```bash
grep -l "## Agent skills" CLAUDE.md AGENTS.md 2>/dev/null
```

**If missing** → **HITL CHECKPOINT 1**: "Setup hasn't been run in this repo. Running `setup-matt-pocock-skills` first — needs your input on issue tracker / triage labels / domain doc layout. Proceed?" Wait, then invoke it.

**If present** → resolve locations through the block's pointers, never by hardcoding paths (the tracker doc may live somewhere other than `docs/agents/`): read the tracker doc named by the `### Issue tracker` pointer, the domain doc behind `### Domain docs`, and — if the `### Triage labels` pointer exists — the labels doc behind it. Confirm tracker, label vocabulary, domain layout. `triage-labels.md` may legitimately be absent (setup skips it when `triage` isn't installed) — fall back to the five canonical roles (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). The tracker may be GitLab — then the doc drives `glab`, not `gh`. Proceed.

### Phase 0.5 — Canonicalize input into a PRD

Read the input fully. Classify:

1. **Already canonical** (Problem Statement, Solution, numbered User Stories, Implementation Decisions, Testing Decisions, Out of Scope — AND lives on the tracker) → skip to Phase 1.
2. **Canonical but local-only** → publish to tracker as-is with `ready-for-agent` label. Phase 1.
3. **Substantive but non-canonical** (design doc, feature brief, meeting notes with clear intent) → synthesize with `to-spec` discipline: explore the relevant code, then write the canonical PRD. Do NOT interview the user. Sketch the test seams FIRST: prefer existing seams over new ones, test at the highest seam possible, add new seams only at the highest point you can — the fewer seams, the better, and the ideal number is one. The acceptance criteria you write define those seams; Phase 3 implementers will test only at them.
4. **Too sparse or foggy** → **HITL CHECKPOINT 2**. Two branches:
   - **Foggy AND too big for one session** (the way to the destination isn't visible yet) → offer `/wayfinder` first: it charts the work as a shared map of decision tickets on the tracker, resolved with the human one at a time (HITL planning layer). When the fog clears and the destination is a spec, it hands back here to case 3. If scoping it up surfaces no fog — the way is already clear — wayfinder exits early; skip it and continue.
   - **Merely sparse** (vague intent, no concrete stories) → offer `grill-with-docs` (~10-20 min interview, also updates CONTEXT.md/ADRs) or let the user expand the doc themselves. After grilling, fall through to case 3.
   Grilling rule for either branch: the agent looks up facts itself (explore the repo; never ask what's findable) — only DECISIONS go to the human, one at a time — and nothing is acted on until the human confirms shared understanding.

**Publish** (cases 2-4): per the tracker doc resolved in Phase 0, `ready-for-agent` label, title in CONTEXT.md vocabulary. If the original was a tracker issue, link it as "Supersedes" — never modify or close the original. If the original was a local file, leave it as-is but add a one-line pointer at its top to where the canonical PRD now lives. Then show the user the link + 3-line summary (title, # stories, # out-of-scope), name the test seams, and ask to proceed — a **light confirmation** to catch mis-synthesis (and mis-seamed tests) before code gets written, not a full grilling.

### Phase 1 — Domain alignment

Read `CONTEXT.md` (or `CONTEXT-MAP.md` + per-context files). **If sparse for this PRD's area** → **HITL CHECKPOINT 3**: offer `grill-with-docs` to build the shared language (same grilling rule: the agent finds the facts, the human makes the decisions, one at a time). **If adequate** → silent pass; note the terms you'll use everywhere. Read `docs/adr/` for decisions constraining the approach. **If the PRD contradicts an ADR, surface it explicitly before Phase 2** — don't silently comply, don't silently deviate; mark it as "Contradicts ADR-0007 <title> — but worth reopening because…" and let the human rule on it.

### Phase 2 — Decomposition + merge policy

Apply `to-tickets` discipline: break the PRD into vertical-slice tracer-bullet issues in dependency order. Prefactor first — look for the change that makes the change easy ("make the change easy, then make the easy change"); any prefactoring lands as its own leading ticket. Per slice: **Title** (CONTEXT.md vocabulary), **Type** (HITL or AFK — prefer AFK), **Blocked by**, **User stories covered**, **Acceptance criteria**. Keep specific file paths and code snippets OUT of the tickets — they go stale fast (exception: a prototype-produced snippet that encodes a decision more precisely than prose can — state machine, schema, type shape — inlined and noted as from a prototype).

**HITL/AFK Type test** (wayfinder's): a slice is HITL only if it resolves through a live exchange with the human — the agent never stands in for the human's side (a grilling agent answering its own questions has broken HITL). Everything else is AFK, and AFK is preferred.

**Wide refactors are the exception to vertical slicing.** One mechanical change (rename a column, retype a shared symbol) whose blast radius fans across the repo breaks thousands of call sites at once, so no slice can land green. Don't force it into a tracer bullet — sequence it **expand–contract**: expand (add the new form beside the old) blocks the migrate batches (call sites moved in blast-radius-sized batches, each its own slice), which block contract (delete the old form). When even the batches can't stay green alone, run them on a shared integration branch behind a final integrate-and-verify slice — green is promised only there. That variant pairs with merge policy (b); under (a), every batch must land green on its own.

**HITL CHECKPOINT 4** (mandatory): present the numbered breakdown and ask:
- Granularity right? **Does each slice only depend on slices that genuinely gate it?** — related ≠ blocking; inflated blocking edges are what silently narrows Phase 3 wave width. HITL/AFK markings right (apply the Type test above)? Merge or split any?
- **Merge policy** (one-time decision for Phase 3): **(a) auto-merge** — controller merges each PR once both reviews + verification pass; fully AFK across waves (default for solo repos), or **(b) await human review** — PRs stack up, issues move to "awaiting human review", dependent waves branch off predecessor branches instead of main. Say explicitly when offering (a): it means no human sees any PR before it lands — the user must waive that knowingly, not by rubber-stamping the slice list.

Iterate until approved. Publish slices as tracker issues in dependency order (so "Blocked by" references real IDs); apply `ready-for-agent` to AFK slices. Where the tracker has native relationships, use them: sub-issues for slice → PRD parenting and native blocking edges for "Blocked by" (GitHub: issue dependencies via `gh api`; GitLab: `/blocked_by`) — `## Parent` / `## Blocked by` body sections are the fallback. Local-markdown trackers keep one file per slice as before.

### Phase 3 — Wave-based implementation (AFK loop)

**You are the controller; you never implement in your own context.** Implementation, reviews, and verification run as Kimi subagents with isolated context. Kimi has no structured-output enforcement, so every agent contract is a **report block** (fixed YAML in a fenced block at the end of the agent's final message, plus a full report file on disk). Call shapes, report formats, prompt templates, and fix-loop mechanics live in `./phase3-swarm.md` — use them; do not improvise the orchestration from memory.

#### 3.0 Pre-flight (controller, once)

1. **Baseline gate** — run the project's test/lint/typecheck on the base branch *now*. Never start a wave from a broken baseline; fix or HITL first.
2. **Run manifest** — create `.kimi/mp-run-<YYYYMMDD-HHMM>.md`, the authoritative registry of everything this run creates (full report files go in `.kimi/mp-run-<YYYYMMDD-HHMM>-reports/`; add `.kimi/` and `.worktrees/` to `.git/info/exclude`):

```markdown
# MP Run Manifest (kimi)
Repo: <path> · Base: <branch> · PRD: <tracker link> · Created: <iso>
Merge policy: auto-merge | await-review

| Slice | Wave | Branch | Worktree | Status | PR | Agents (impl/fix/spec/qual/verify) | Cleaned |
|-------|------|--------|----------|--------|----|------------------------------------|---------|
| #42   | 1    | feat/x | .worktrees/feat-x | ready | #51 | agent-3, agent-7, … | ✓ |
```

Status flow: `registered → dispatched → READY|BLOCKED|SPEC_STUCK|QUALITY_STUCK|VERIFY_FAILED → merged|deferred → cleaned`. (`READY` = verify gate passed; any carried concerns are then resolved at harvest, 3.2, before merge.)

3. **Slice briefs** — for each AFK slice, assemble a **self-contained brief**: full issue body + comments verbatim, relevant CONTEXT.md terms, constraining ADRs, test commands, scene-setting (where it fits). Subagents cannot reach back into this session or be asked questions mid-run — anything missing becomes a BLOCKED result, so front-load everything.
4. **Waves (maximize width — this is the whole point of the engine)** — topologically sort slices by "Blocked by"; every slice whose dependencies are satisfied goes into the next wave and runs in parallel. **Default to the WIDEST wave: dependency-independent slices belong in the same wave even when they touch overlapping files.** The bar for serializing two same-wave slices is a **real edit collision at region granularity**, NOT mere file overlap:
   - **Collision (serialize):** both slices would edit the *same region* of a file — same function, same block, adjacent lines.
   - **No collision (keep parallel):** different regions of a shared hub file — different event types in one watcher, different exports in a barrel, append-only additions to an allowlist/test file. These resolve as a **union** at harvest (3.2).

   File-level disjointness is the old, too-strict heuristic; in mature codebases almost every slice grazes a few hub files, so file-level checking collapses every wave to one slice and wastes the parallel engine entirely. When genuinely uncertain, prefer the wider wave and let the integration review (3.F) catch cross-slice drift. Only a true same-region collision, or a real "Blocked by" dependency, justifies a separate wave.
5. **Worktrees (register before dispatch)** — for each slice in the wave: `git worktree add .worktrees/<branch> -b <branch> <base>` (if the repo already has a worktree convention via `using-git-worktrees`, follow it). Then run project setup inside the worktree and confirm the test suite runs green there: never hand an agent an unbuildable workspace, or its first failure surfaces as a misleading BLOCKED. Record path + branch in the manifest BEFORE the wave launches. No manifest entry, no dispatch.

#### 3.1 Dispatch the wave (stage-swarms)

Run one `AgentSwarm` call **per stage** — IMPLEMENT → SPEC → QUALITY → VERIFY — with the templates from `./phase3-swarm.md`. Slices within a stage run fully parallel; stages barrier per wave (the chain-parallel execution of the Workflow edition has no AgentSwarm equivalent — see phase3-swarm.md for why the barrier is accepted, not worked around).

- **AgentSwarm discipline:** the swarm call must be the only tool call in its response — do manifest bookkeeping in the turn before or after. Needs ≥2 items with distinct prompts; a single-slice (re)dispatch uses a plain `Agent` call. Run swarms in the foreground: the stage's results come back together, and your next step depends on them.
- **Record agent IDs** in the manifest as each swarm/Agent call returns — they are your resume handles. Subagents have a fixed 30-minute timeout: a timed-out agent is **resumed** (same ID, "continue"), never restarted fresh.
- **Report blocks are the contract.** A slice result without its closing ```yaml report block is not a result: resume the agent once to produce it; still missing → `AGENT_LOST`. Evidence fields must be verbatim command output — a claim is invalid even if well-formed.
- **Fix loops resume the implementer** (same agent ID — it keeps context of the code it wrote), never a fresh agent that must re-discover the slice. Every fix is re-reviewed by a new reviewer; never dispatch a fix nobody checks. Max fix rounds (default 3) → `SPEC_STUCK` / `QUALITY_STUCK`.
- **`DONE_WITH_CONCERNS` rides through the stages.** Such slices enter SPEC/QUALITY/VERIFY like any other (spec compliance is orthogonal to the implementer's own doubts); concerns are carried in the manifest — sticky, never laundered by a clean fix round — and resolved at harvest (3.2) before merge. Architectural concerns go straight to the Phase 4 queue.

**Interrupted run?** The manifest is the resume handle — read it and continue from the first non-terminal entry; timed-out or lost agents are resumed by ID. Never restart a wave from scratch while resume handles exist. **Stalled** (an agent that won't finish after resume, or no progress for ~30 min)? TaskStop the explicit task ID from the manifest, then resume or re-dispatch; if it won't stop or stalls again → **HITL CHECKPOINT 7**. Never stop a task that isn't in this run's manifest.

Harvest when the stage-swarm returns — not mid-run.

#### 3.2 Harvest results (controller)

Each agent's conclusion carries its report block; full reports are on disk under the run directory when you need the long evidence. When a wave ran wide and two READY slices touched **different regions of a shared hub file**, merge them **sequentially with union resolution**: merge the first PR, then resolve the second's conflict on the shared file as a union (keep both regions) before merging — re-run that slice's verify gate after resolution so the merged state is proven, not assumed. Apply `resolving-merge-conflicts` discipline to every resolution: read both slices' commit messages and brief intents BEFORE touching hunks; preserve both intents hunk by hunk; never invent new behavior to make the merge compile; never `--abort` a merge in progress. This is routine, not a failure.

| Outcome | Action |
|---------|--------|
| `READY` | NOT auto-mergeable yet. First read `status` + `concerns`: correctness/scope concerns (`DONE_WITH_CONCERNS`) get a fix dispatch (resume the implementer; the fix is re-reviewed by a new spec reviewer and re-verified by a new verify agent) or HITL 5 before merge — never merge concerns unread. Non-empty `lensGaps` → a review dimension never ran; judge or re-run it. Then `verification-before-completion` the `outputTail` (verbatim output, not a claim), push branch, open PR referencing the issue (apply ADR labels if any were created). Policy (a): merge (squash), move issue per tracker config. Policy (b): move issue to "awaiting human review" — do not close. |
| `BLOCKED` / `NEEDS_CONTEXT` | Read the agent's specifics. Context problem → repair the brief, re-dispatch that slice (plain `Agent`). Needs more reasoning → re-dispatch with a sharper brief. Too large → split. Plan wrong / matches a HITL-5/6 condition → user. |
| `SPEC_STUCK` / `QUALITY_STUCK` | Fix loop hit max rounds — almost always an ambiguous brief or contradictory acceptance criteria. Repair and re-dispatch, or HITL 5. |
| `VERIFY_FAILED` | Dispatch one `diagnosing-bugs`-discipline fix agent (see phase3-swarm.md). Still failing → HITL 5 ("test that should pass fails after 2+ honest attempts"). |
| `AGENT_LOST` / timed out | Resume the agent by ID — its context is preserved. Lost twice → re-dispatch fresh and note it in the manifest. |

Apply `receiving-code-review` when acting on review findings: technical evaluation, fix Critical + Important, no performative agreement. Architectural candidates flow to the Phase 4 queue from two channels — reviewer findings whose root cause is architectural, and implementer `concerns` answering "what would have prevented this bug?" architecturally. Queue both; never refactor inside the slice.

#### 3.3 Per-wave cleanup → next wave

1. Every manifest entry for the wave must be terminal; mark merged slices' worktrees removed: `git worktree remove .worktrees/<branch>` (then `git worktree prune`), delete merged local branches, tick `Cleaned ✓`.
2. A worktree with uncommitted changes that resists removal → **HITL CHECKPOINT 7** — never force-remove without surfacing.
3. Deferred/blocked slices keep their worktrees, noted in the manifest.
4. **Re-baseline after merges** — re-run test/lint/typecheck on the updated base branch: a wave of individually-green, file-disjoint slices can still break main semantically. Broken → diagnose/fix (or HITL 5) before any new worktree is cut.
5. Recompute waves: dependencies satisfied by merged slices unlock the next wave; slices depending on deferred ones are marked `deferred (blocked-by #N)` in the manifest — never silently dropped. A dependent slice unlocks when ITS blockers are merged **and** the post-merge re-baseline (step 4) is green — it does not wait for unrelated slices still in flight from the previous wave. Wave-level cleanup (steps 1-3) is still owed for every slice before the run closes.
6. Dispatch the next wave. **Do not pause between waves** unless a HITL condition fired.

#### 3.F Final sweep (after the last wave, before Phase 4)

1. **Integration review** — one reviewer subagent (`explore` type, read-only) over the cumulative diff (run-start base → final main): cross-slice integration bugs, contract drift between slices, duplicated helpers that parallel implementers each invented. Critical/Important findings → fix as a follow-up slice dispatch before closing. Individually-reviewed slices are not a reviewed whole — parallel waves raise integration risk.
2. `git worktree list` + `git branch --merged` — every path/branch **in this run's manifest** must be cleaned; remove stragglers one at a time by explicit path.
3. **Scope rule (CRITICAL):** never remove a worktree or branch that is not in this run's manifest — other sessions may own it. No bulk removal, ever.
4. Stop only task IDs recorded in this run's manifest — one at a time, by explicit ID via TaskStop; never stop a task you didn't dispatch.
5. Close the manifest with a summary line: "N slices across M waves, K agents — 0 orphaned worktrees, 0 orphaned branches." Deferred slices are listed with reasons.

#### HITL CHECKPOINT 5/6 — pauses inside the AFK loop

Controller-level pauses (agents report BLOCKED instead of guessing; you own the human interaction):
- **5:** acceptance criteria ambiguous and unresolvable from PRD + CONTEXT.md + ADRs; a test that should pass keeps failing after 2+ honest fix attempts; a slice contradicts an existing ADR.
- **6:** a public interface that is load-bearing for downstream slices must change (1-sentence confirmation, not a grilling).

Otherwise: drive forward.

### Phase 4 — Closing hygiene (AFK)

1. Run `improve-codebase-architecture` against the touched area (deletion test, depth, leverage, locality). Candidates exist → **HITL CHECKPOINT 8**: numbered candidates, user picks, grill per pick. None → silent pass. Include anything queued during Phase 3.
2. Update CONTEXT.md inline with terms that emerged during implementation.
3. Offer ADRs only when all three criteria hold (hard to reverse + surprising without context + real tradeoff).
4. **Report:** PRD link, merged PRs, manifest summary (slices/waves/agents, cleanup confirmation), deferred items, proposed ADRs, any setup rules needing adjustment.

## Model selection

Kimi subagents inherit the session model — there is no per-agent model override. The Claude edition's cheap-model verify gate does not apply here; the verify gate's discipline (verbatim evidence, no fixes) lives entirely in the prompt.

## Hard rules

- **CONTEXT.md vocabulary in EVERY artifact** (issue titles, branch names, test names, commit messages, PR bodies, ADR titles).
- **Tracer bullets, never horizontal slices** — at every level (PRD→slices, slice→tests).
- **Prefer AFK over HITL.** Resolvable from PRD + CONTEXT + ADRs? Don't ask.
- **Never implement a slice in the controller's context.** That is the context pollution the wave engine exists to prevent.
- **Slice briefs are self-contained.** Subagents can't ask you anything mid-run.
- **Register before dispatch.** No manifest entry → no worktree → no agent.
- **No report block, no result.** Missing/malformed block → one resume to produce it → then AGENT_LOST. Verbatim evidence or it didn't happen.
- **Fix = resume the implementer, never a fresh agent. Every fix is re-reviewed.**
- **Two reviews before merge, in order:** spec compliance ✅ first, then code quality. Different failure modes; neither substitutes for the other.
- **Don't refactor while RED.** GREEN first.
- **Cleanup is manifest-scoped.** Only remove what this run created.
- **Don't create ADRs casually** (three criteria). **Never modify or close the parent PRD issue.**

## Failure modes to actively avoid

- Writing multiple tests before any implementation (horizontal TDD).
- Skipping `diagnosing-bugs`' feedback-loop step and just staring at code.
- Inventing terminology not in CONTEXT.md ("Customer" vs "User" matters).
- Pausing at every phase or between waves for approval — AFK by design between checkpoints.
- Expecting a subagent to do HITL — it can't; BLOCKED is **data returned to you**, and you own the human loop.
- **Collapsing a wave to one slice on file-overlap alone** — the dominant failure in practice. Two slices touching *different regions* of a shared hub file belong in the SAME wave; only same-region collisions (or real dependencies) serialize.
- Putting two slices that edit the **same region** of a file (same function/block) into one wave — that is a real collision and must serialize.
- Accepting a prose conclusion without the ```yaml report block, or accepting "tests pass" as evidence.
- Re-dispatching a fresh agent where a `resume` of the timed-out/fixing agent exists — you lose its context and double the cost.
- Letting implementer subagents dispatch their own reviewers to dodge the stage barrier — review independence and the controller-side state machine matter more than tail latency.
- Claiming a slice done, or opening its PR, without a fresh verification-gate output (`verification-before-completion`).
- Merging a READY slice without reading its `concerns` — `DONE_WITH_CONCERNS` is not `DONE`.
- Skipping a review stage because a slice "looks simple", or quality-reviewing before spec passes.
- Leaving worktrees/branches behind because "the run ended" — the final sweep is part of the run.
- Treating `improve-codebase-architecture` as optional. It's the entropy brake.

## Inter-skill composition

Terminology: this file's "PRD" / "slices" are upstream's "spec" / "tickets" — same artifacts, local names kept.

- `setup-matt-pocock-skills` — Phase 0 · `to-spec` — Phase 0.5 · `grill-with-docs` — Phase 0.5/1 · `to-tickets` — Phase 2
- `wayfinder` — optional pre-pipeline on-ramp for foggy, too-big briefs (Phase 0.5 case 4) · `research` — optional background legwork for foggy briefs
- **Agent / AgentSwarm** — Phase 3 engine (protocol in `./phase3-swarm.md`)
- `using-git-worktrees` — worktree conventions + baseline discipline · `tdd` / `diagnosing-bugs` / `prototype` — inlined into agent prompts (the prompts in phase3-swarm.md carry the discipline; do not rely on subagents loading skills)
- `resolving-merge-conflicts` — 3.2 union-merge resolutions · `domain-modeling` / `codebase-design` — the vocabulary sources behind `grill-with-docs` and `improve-codebase-architecture`
- `verification-before-completion` — controller's honesty gate on READY results
- `requesting-code-review` / `receiving-code-review` — review discipline · `improve-codebase-architecture` — Phase 4
- `mp-implement-issue` — companion for driving a single issue by hand (its loop can run as one plain `Agent` dispatch per slice)

When invoking a skill, follow its full discipline — they are deep modules; respect their interfaces.

## Integration with goal mode

If the user wrapped this run in a goal (`CreateGoal`), treat the goal harness as the outer fence and this skill as the inner playbook — never weaken the goal to escape the pipeline early. Without a goal, the Persistence section above plays the same role.
