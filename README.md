# mp-implement

**English** | [中文](./README.zh-CN.md) | [日本語](./README.ja.md)

**AFK implementation pipelines for coding agents** — hand the agent a spec, walk away, come back to merged PRs.

Built on [Matt Pocock's engineering skills](https://github.com/mattpocock/skills). We stand on the shoulders of giants — full credits below.

---

## What is this?

[Matt Pocock's skills](https://github.com/mattpocock/skills) teach a coding agent to work like a real engineer: grill the human before building, write a spec, break it into tracer-bullet tickets, TDD one slice at a time, diagnose bugs with tight feedback loops, review before merging. They are deliberately small, composable, and **human-driven** — you chain them by hand:

```
/grill-with-docs → /to-spec → /to-tickets → /implement → /code-review
```

**`mp-implement` is the AFK compression of that chain.** You give it a PRD or design doc; it canonicalizes the spec, decomposes it into vertical slices, then runs **waves of parallel subagents** — each slice implemented TDD-style in its own git worktree, spec-reviewed, quality-reviewed, verified against fresh command output, and merged — while you go do something else. It only stops at a small number of explicit human checkpoints.

Matt deliberately does *not* build this layer ("the user stays in control, not the agent"). This repo fills the gap for the moments you *want* to delegate a whole feature. The two layers compose: **this repo depends on Matt's skills and builds on their discipline throughout.**

## The skills

| Skill | Harness | Engine | Use it for |
|---|---|---|---|
| **`mp-implement`** | Claude Code | Workflow tool (structured-output agents; falls back to `subagent-driven-development`) | Full PRD → merged code, end-to-end AFK |
| **`kimi-mp-implement`** | Kimi Code CLI | `AgentSwarm` stage-swarms + report-block contracts | Same pipeline on Kimi Code |
| **`deepseek-mp-implement`** | Claude Code + Codex | Planning in-session, implementation delegated to Codex (`codex:rescue` + adversarial review) | When Codex is your preferred execution engine |
| **`mp-implement-issue`** | any | one subagent chain per slice | Driving a single pre-decomposed issue: "implement #42" |

All four run the same methodology and the same HITL checkpoints. Synced against upstream [mattpocock/skills](https://github.com/mattpocock/skills) **v1.1.0** (2026-07).

## When to use it — and when not

**Use it when:**

- You have a **written spec** (PRD, design doc, detailed issue) with real acceptance criteria, and you want it implemented end-to-end without babysitting.
- The work decomposes into **several mostly-independent slices** — parallel waves are the whole point of the engine.
- Your repo has **tests and fast feedback loops** — the verification gate stands on them.
- You're happy with either merge policy: **auto-merge** behind machine gates (solo repos), or **await-review** where PRs stack up for you to batch-review.

**Don't use it when:**

- The problem is still foggy — run Matt's [`/wayfinder`](https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md) or `/grill-with-docs` first, then come back with a spec. (The pipeline says so itself at checkpoint 2.)
- You want to eyeball every diff before it lands — walk Matt's chain by hand instead; that's exactly what it's for.
- The repo has no tests — the verify gate would have nothing to stand on.
- It's a one-line fix — just ask the agent directly.

## How it works

```
[Phase 0]   Setup check (issue tracker, labels, domain docs)
[Phase 0.5] Canonicalize input → spec on the tracker      ── HITL if foggy/sparse
[Phase 1]   Domain alignment (CONTEXT.md, ADRs)           ── HITL if vocabulary missing
[Phase 2]   Decompose into vertical slices + merge policy ── HITL: you approve the slices
[Phase 3]   Wave-based AFK implementation:
              per slice, in its own worktree:
                TDD implement → spec-compliance review ⇄ fix loop
                              → multi-lens quality review ⇄ fix loop
                              → verification gate (fresh, verbatim test output)
              then harvest → PR → merge per policy → next wave
[Phase 4]   Closing hygiene (architecture pass, ADRs, report)
```

The safety rails that make AFK survivable:

- **Run manifest** — every worktree, branch, agent, and PR is registered before dispatch; cleanup is manifest-scoped, so parallel sessions never stomp each other.
- **Two reviews before merge, in order** — spec compliance first, then code quality (with a Fowler smell baseline); different failure modes, neither substitutes for the other. Fixes resume the implementer (it keeps its context) and are always re-reviewed.
- **Verification gate** — no slice counts as done without fresh, verbatim command output. Claims without evidence are treated as invalid.
- **8 explicit HITL checkpoints** — setup missing, input too sparse, vocabulary missing, slice approval + merge policy, irresolvable ambiguity, load-bearing interface change, stalled agents, architecture candidates. Between checkpoints: no pauses.
- **Escalation over guessing** — subagents can't ask questions mid-run; they report `BLOCKED` with facts instead of inventing answers.

## Install

**1. Install the upstream skills (required dependency):**

```bash
# Claude Code (official plugin marketplace)
claude plugins install mattpocock-skills

# Codex / Kimi Code / other agents
npx skills@latest add mattpocock/skills
```

Make sure `setup-matt-pocock-skills` is among them.

**2. Install this repo's skills:**

Clone this repo and copy the folders under `skills/` into whatever skills directory your agent reads (e.g. `~/.claude/skills/`, `~/.agents/skills/`, or your project's `.claude/skills/`). The four `*-mp-implement*` skills are the entry points; the five others are bundled dependencies (see below).

**3. Once per repo you work on:** run `/setup-matt-pocock-skills` (from Matt's set) so the pipeline knows your issue tracker, triage labels, and domain-doc layout.

**4. Go AFK:**

```
/mp-implement path/to/prd.md        # Claude Code
/kimi-mp-implement path/to/prd.md   # Kimi Code CLI
/deepseek-mp-implement path/to/prd.md   # Codex as execution engine
/mp-implement-issue #42             # a single slice, by hand
```

## Bundled support skills

Matt's set intentionally doesn't cover worktree automation, verification gates, and review-action discipline, so this repo bundles five support skills that fill those gaps. Their disciplines originate in [Superpowers](https://github.com/obra/superpowers) by Jesse Vincent (MIT), but each has been **rewritten from scratch in mattpocock-skills style** — leading words and key rules, no red-flag tables, no hooks, no plugin machinery; just plain markdown the agent reads on demand:

- `using-git-worktrees` — isolated workspace per slice
- `verification-before-completion` — the evidence-before-claims honesty gate
- `requesting-code-review` / `receiving-code-review` — dispatching reviewers and acting on feedback without performative agreement
- `subagent-driven-development` — the fallback Phase-3 engine when the Workflow tool is unavailable

## Relationship to upstream

This repo tracks [mattpocock/skills](https://github.com/mattpocock/skills) and periodically syncs (currently at **v1.1.0**). The sync policy, informed by how upstream itself evolves as models get stronger:

- **Absorb** upstream's sharpening: the `to-spec`/`to-tickets`/`diagnosing-bugs` vocabulary, seam-first testing, tautological-test anti-patterns, the Fowler smell baseline, facts-vs-decisions grilling, native blocking edges, wide-refactor expand–contract.
- **Drop** harness tricks that stronger models have internalized: step-by-step TDD narration, pinned model tiers, unverifiable ceremony.
- **Keep** what only an AFK pipeline needs and upstream deliberately omits: waves, worktrees, the run manifest, sequential dual review gates, the verification gate, and the HITL checkpoint system.

## Credits

- **[Matt Pocock](https://github.com/mattpocock)** — the entire methodology (grilling, specs, tickets, TDD at seams, diagnosing bugs, code review, deep modules) comes from his [skills repo](https://github.com/mattpocock/skills) (MIT). He writes about the thinking behind it at [aihero.dev](https://www.aihero.dev/). If you take one thing from this repo, take his skills — this project is an automation layer *on top of* them, not a replacement.
- **[Jesse Vincent](https://github.com/obra)** — the five bundled support skills are adapted from [Superpowers](https://github.com/obra/superpowers) (MIT).

We stand on the shoulders of giants. Errors in the orchestration layer are ours.

## License

[MIT](./LICENSE) © skywalkercyt. Upstream attributions in [NOTICE.md](./NOTICE.md).
