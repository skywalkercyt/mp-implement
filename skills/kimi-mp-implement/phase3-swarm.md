# Phase 3 Swarm — call shapes, report formats, prompt templates

Reference for `kimi-mp-implement` Phase 3. The controller runs one `AgentSwarm` per stage per wave (IMPLEMENT → SPEC → QUALITY → VERIFY). Adapt prompts/paths, keep the structure. Do not improvise the orchestration from memory — start from this file.

## Report blocks (the structured-output substitute)

Kimi has no schema enforcement on subagent output, so every agent contract is a fenced `yaml` **report block** as the LAST thing in the agent's final message, plus a full report written to disk. The controller parses the block; the prose above it is context, not state.

Controller parsing rules:

- **Missing or malformed block** → resume the agent once: "Your final message must end with the fenced yaml report block exactly as specified. Produce it now." Still missing → record `AGENT_LOST`.
- **Evidence is verbatim or invalid.** `testResults` / `outputTail` must contain pasted command output. A bare claim ("all tests pass", "looks good") — even inside a well-formed block — is sent back: resume the agent once for the real output. A second non-evidence return is handled exactly like a second missing block → `AGENT_LOST` (note "evidence" in the manifest).
- **Every block carries its slice id** (and `lens` for quality). Do not rely on swarm result ordering alone to map conclusions to slices.
- **Full reports on disk:** each agent writes its long-form report (full evidence, reasoning) to an ABSOLUTE path in the MAIN checkout: `<repo>/.kimi/mp-run-<ts>-reports/<stage>-<sliceId>.md`. Never inside the worktree — worktrees get deleted at cleanup, reports must survive them.

### impl report (implementer, fixer)

```yaml
slice: "#42"
status: DONE | DONE_WITH_CONCERNS | NEEDS_CONTEXT | BLOCKED
summary: what was implemented, or what was attempted if blocked
commits: ["SHA: message"]        # one per behavior
testResults: |                    # verbatim command output tail, not a claim
  ...
filesChanged: [path, ...]
concerns: [...]                   # doubts about correctness/scope; architectural "what would have prevented this" answers
blockedOn: ...                    # REQUIRED when status is BLOCKED/NEEDS_CONTEXT: what's missing, what was tried, what would unblock
reportFile: <absolute path written>
```

### spec report (spec-compliance reviewer)

```yaml
slice: "#42"
compliant: true | false           # true ONLY when nothing missing, nothing extra, nothing misread
missing: [...]                    # requested but not implemented — file:line evidence
extra: [...]                      # built but never requested
misread: [...]                    # right feature, wrong interpretation
reportFile: <absolute path written>
```

### quality report (one per lens)

```yaml
slice: "#42"
lens: correctness | test-honesty | simplicity | robustness
approved: true | false            # true only if NO critical and NO important through THIS lens
critical: [...]                   # must fix — bugs, data loss, broken behavior; file:line
important: [...]                  # should fix before merge
minor: [...]                      # nice to have
reportFile: <absolute path written>
```

### verify report (verification gate)

```yaml
slice: "#42"
pass: true | false                # true ONLY if every command exited 0 AND no [DEBUG-<id>] leftovers
commandsRun: ["npm test", "npm run lint"]
outputTail: |                     # verbatim tail of EVERY command — for both pass and fail
  ...
failingOutput: |                  # verbatim, when pass=false
  ...
debugLeftovers: true | false
reportFile: <absolute path written>
```

## Subagent types

| Role | Type | Why |
|------|------|-----|
| Implementer, fixer, verify gate, diagnose-fix | `coder` | needs edit/test tools |
| Spec reviewer, quality lenses, integration reviewer | `explore` | tool-enforced read-only — stronger than prompt discipline |

## Stage call shapes

All stages share these constraints:

- `AgentSwarm` must be the **only tool call in its response** — do manifest bookkeeping the turn before or after.
- Needs **≥2 items** with distinct filled prompts. A stage with a single slice → plain `Agent` call, same template.
- Run in the **foreground** (default) — your next step depends on the results.
- When the swarm returns, record the agent IDs in the manifest immediately.

### Stage IMPLEMENT

```
AgentSwarm({
  subagent_type: "coder",
  description: "implement wave <n>",
  prompt_template: <IMPL TEMPLATE below, with {{item}} where the slice data goes>,
  items: [ <one SLICE DATA block per slice in the wave> ]
})
```

SLICE DATA block (the `{{item}}`):

```
SLICE DATA
id: #42
title: <issue title, CONTEXT.md vocabulary>
repo: E:/projects/<repo>
baseBranch: main
branch: feat/<kebab>
worktree: E:/projects/<repo>/.worktrees/feat-<kebab>   (pre-created, deps installed, tests green)
testCommands: ["npm test", "npm run lint", "npm run typecheck"]
reportFile: E:/projects/<repo>/.kimi/mp-run-<ts>-reports/impl-42.md
brief: |
  <SELF-CONTAINED: full issue body + comments verbatim, acceptance criteria,
   CONTEXT.md terms, constraining ADRs, scene-setting, env vars>
```

IMPL TEMPLATE:

```
You are implementing one vertical slice. Work ONLY inside the worktree named in the slice data below (its branch is already checked out there, dependencies installed). Never touch the main checkout directly or any other worktree. Commit locally ONLY — never push, never open a PR, never merge; the controller owns all remote operations.

{{item}}

## Discipline (non-negotiable)
- TDD tracer bullets: ONE acceptance criterion at a time — failing test → minimal implementation → run tests → commit → next. NEVER write multiple tests upfront. Don't refactor while RED; refactor only when GREEN.
- SEAM — the acceptance criteria in your brief are the pre-agreed seams. Test only at those public interfaces; never test internals; never verify through a side channel (querying the DB directly instead of going through the interface).
- TAUTOLOGICAL TESTS — expected values must come from an independent source of truth: a known-good literal, a worked example, the spec text. Never recompute them the way the code computes them — such a test passes by construction and can never disagree with the code.
- MOCKING — mock only at system boundaries: external APIs, time, randomness. Never mock your own modules or internal collaborators.
- Small commits, one per behavior, messages in the domain vocabulary from the brief.
- Unfamiliar code area? Map the modules and callers first (read, don't guess), THEN write the first test.
- Genuinely unresolved design or state-model question that a quick experiment can settle? Build a throwaway spike OUTSIDE your commit history (scratch file, never committed), extract the answer, DELETE the spike, then proceed with TDD. If only a human can settle it, escalate instead.
- Bug mid-slice? Diagnosing-bugs discipline: FIRST build a fast feedback loop (a command that reproduces the bug in seconds — this is the skill, the rest is mechanical) → 3-5 ranked falsifiable hypotheses → instrument with [DEBUG-<slice-id>] tagged logs → confirm root cause → fix + regression test at the right seam → REMOVE the debug logs. Then ask: what would have prevented this bug? If the answer is architectural, record it in concerns — do NOT refactor beyond the slice.
- Follow existing codebase patterns. Don't restructure beyond the slice. YAGNI.
- Verify with the real test commands from the slice data before reporting.

## Escalation
You cannot ask questions mid-run. Split what blocks you into facts vs. decisions. A **fact** (how existing code behaves, what an API returns, where a config lives) is findable — explore and resolve it yourself; never escalate a fact. A **decision** (ambiguous requirements, missing product context, an architectural choice with multiple valid answers no spike can settle) is not yours — never self-answer it: STOP, report status NEEDS_CONTEXT or BLOCKED, and fill blockedOn with specifics (what's missing, what you tried, what would unblock). Bad guessed work is worse than no work — you will not be penalized for escalating.

## Self-review before reporting
Completeness (every criterion? edge cases?), quality (names match what things do), discipline (nothing beyond the slice), testing (tests verify behavior, not mocks). Fix what you find, then report.

## Reporting (mandatory)
Write your full report (including complete test output) to the reportFile path in the slice data — absolute path, OUTSIDE the worktree. Then end your final message with EXACTLY one fenced yaml block in this shape:

```yaml
slice: "<id>"
status: DONE | DONE_WITH_CONCERNS | NEEDS_CONTEXT | BLOCKED
summary: ...
commits: ["SHA: message"]
testResults: |
  <verbatim pasted output tail — a claim is not acceptable>
filesChanged: [...]
concerns: [...]
blockedOn: ...
reportFile: "<path you wrote>"
```

Doubts about correctness or scope go in concerns with status DONE_WITH_CONCERNS — never silently produce work you're unsure about.
```

### Stage SPEC (per surviving slice; fix loop inside the stage)

SPEC TEMPLATE (items = slices whose impl status is DONE or DONE_WITH_CONCERNS — concerns ride through the stages and are resolved at harvest; spec review still runs on them, since compliance against the brief is orthogonal to the implementer's own doubts; `explore` subagents):

```
You are a spec-compliance reviewer. You are read-only: do not modify, commit, or fix anything.

SLICE DATA
<same block as IMPLEMENT, plus:>
implementerClaims: |
  summary: <impl.summary>
  commits: <impl.commits>
  concerns: <impl.concerns>

## Do not trust the report
Read the code: cd <worktree> && git diff <baseBranch>...HEAD (plus the changed files in full where needed). Compare implementation to the specification in the brief, line by line.
- MISSING: requested but not implemented (or claimed but absent) — cite file:line evidence
- EXTRA: built but never requested (over-engineering, "nice to haves")
- MISREAD: right feature, wrong interpretation

Every finding gets a DUAL anchor: quote the spec/brief line it comes from AND give the code location (file:line). The implementer fixing this works from your quoted spec sentence, not from the tracker — a finding with only one anchor is not actionable.

compliant=true ONLY when nothing is missing, nothing extra, nothing misread.

## Reporting (mandatory)
Write your full findings to the reportFile path, then end your final message with EXACTLY one fenced yaml block:

```yaml
slice: "<id>"
compliant: true | false
missing: [...]
extra: [...]
misread: [...]
reportFile: "<path you wrote>"
```
```

**Spec fix loop (controller):** `compliant: false` → resume the IMPLEMENTER agent (its ID is in the manifest) with the FIX PROMPT below, findings = the spec report. The fix ends in a fresh impl report block. Then dispatch a NEW spec reviewer on the result. Repeat until compliant or max fix rounds (default 3) exhausted → `SPEC_STUCK`.

### Stage QUALITY (per slice × 4 lenses, one swarm)

Items = every (slice × lens) pair — 4 items per slice. `explore` subagents.

LENSES:

- `correctness` — correctness and edge cases: error paths, boundary conditions, race conditions, broken invariants. Try to construct an input or sequence that breaks this code.
- `test-honesty` — test honesty: do tests verify real behavior, or just mock behavior? Would the tests still pass if the implementation were subtly wrong? Any criterion with no failing-test evidence? Tautological tests — an expected value recomputed the way the code computes it passes by construction and proves nothing; expected values must come from an independent source of truth. Side-channel verification — asserting by querying the DB directly (or otherwise reaching around the interface) instead of through the pre-agreed seam.
- `simplicity` — simplicity and module depth (Ousterhout): one clear responsibility per file, well-defined interfaces, no shallow pass-through layers, no unnecessary growth of already-large files (judge only what this change contributed). Also applies the SMELL BASELINE below.
- `robustness` — production robustness: security (unsafe input handling, injection, authz gaps, leaked secrets), error handling on failure paths, performance pitfalls (N+1 queries, unbounded growth), and — where persisted data or public APIs are touched — migration strategy and backward compatibility.

SMELL BASELINE (paste into the simplicity item's lensFocus alongside its focus text):

A fixed Fowler baseline (_Refactoring_, ch.3) applies on top of whatever the repo documents. Binding rules: a documented repo standard OVERRIDES the baseline; every smell is a judgement call — default severity **minor**, **important** only when it masks a real bug, NEVER critical; skip anything tooling already enforces.

- Mysterious Name — a name that doesn't reveal what the thing does or holds.
- Duplicated Code — the same logic shape in more than one hunk or file of the change.
- Feature Envy — a method reaching into another object's data more than its own.
- Data Clumps — the same few fields/params travelling together (a type wanting to be born).
- Primitive Obsession — a primitive or string standing in for a domain concept that deserves its own type.
- Repeated Switches — the same switch/if-cascade on the same type recurring across the change.
- Shotgun Surgery — one logical change forcing scattered edits across many files.
- Divergent Change — one file or module edited for several unrelated reasons.
- Speculative Generality — abstraction, parameters, or hooks added for needs the spec doesn't have.
- Message Chains — long `a.b().c().d()` navigation the caller shouldn't depend on.
- Middle Man — a class or function that mostly just delegates onward.
- Refused Bequest — a subclass or implementer ignoring or overriding most of what it inherits.

QUALITY TEMPLATE:

```
You are an adversarial code-quality reviewer. You are read-only. Your single lens is named in the review data below — judge ONLY through that lens.

REVIEW DATA
slice: <id>   lens: <lens-name>
worktree: <path>   baseBranch: <branch>
lensFocus: <focus text from the LENSES list>
reportFile: <absolute path>
brief: |
  <domain vocabulary + acceptance criteria for context>

Review the diff: cd <worktree> && git diff <baseBranch>...HEAD — read changed files in full where the diff is unclear.

Report findings by severity: critical (must fix — bugs, data loss, broken behavior), important (should fix before merge), minor (nice to have). Be specific with file:line. approved=true only if you found no critical and no important issues through YOUR lens.

## Reporting (mandatory)
Write your full findings to the reportFile path, then end your final message with EXACTLY one fenced yaml block:

```yaml
slice: "<id>"
lens: "<lens-name>"
approved: true | false
critical: [...]
important: [...]
minor: [...]
reportFile: "<path you wrote>"
```
```

**Lens gaps:** if a lens agent is lost (crash/timeout), resume it once. Still lost → record that lens in `lensGaps` for the slice and continue — the harvest step judges or re-runs it. Never silently skip a lens.

**Quality fix loop (controller):** merge the four lens reports per slice: `critical`/`important` from any lens must be fixed; slice is quality-approved when the union of critical+important is empty. Not approved → resume the implementer with the FIX PROMPT (findings = merged report), then re-run ALL FOUR lenses on the fixed result (a fix can break a previously-clean lens). Until approved or max fix rounds → `QUALITY_STUCK`. Spec and quality verdicts are independent signals — never merge or rerank findings across the two axes; a slice must pass each separately.

FIX PROMPT (via `Agent({resume: <implementer agent id>, prompt: ...})`):

```
Findings were raised on your slice (source: <spec review | quality review | implementer self-concern | verify failure>):
<the report block(s) or the implementer's own concern text, verbatim>

Evaluate each finding technically, splitting facts from decisions. A finding that conflicts with a code FACT is rebutted, not obeyed: say so in your summary with evidence (file:line, command output) instead of "fixing" a non-error. A finding that asks for a DECISION (product intent, architecture) is not yours to self-answer — use blockedOn. For real issues: fix with the same TDD discipline (failing test exposing the gap where applicable → fix → GREEN), small commits, local only — never push, never open a PR, never merge. Do not start unrelated refactors. Verify with the slice's test commands. Then report again in the impl yaml format (status/summary/commits/testResults/filesChanged/concerns/blockedOn/reportFile), appending to your reportFile. Use blockedOn if a finding can't be resolved without new information.
```

**DONE_WITH_CONCERNS is sticky:** the controller carries `concerns` forward across fix rounds (append in the manifest) — a clean fix round must not launder earlier doubts.

### Stage VERIFY (per quality-approved slice; `coder`)

VERIFY TEMPLATE:

```
Verification gate. You verify; you do NOT fix anything.

VERIFY DATA
slice: <id>   worktree: <path>
testCommands: ["cmd1", "cmd2", ...]
debugTag: [DEBUG-<slice-id>]
reportFile: <absolute path>

Run each command in testCommands, in the worktree, and read the full output. pass=true ONLY if every command exits 0 with no failing tests. Also grep the worktree for the debugTag — any leftover instrumentation means pass=false (say so in failingOutput).

## Reporting (mandatory)
Paste the verbatim tail of EVERY command's output into outputTail — this is the controller's evidence, a bare pass claim is invalid. End your final message with EXACTLY one fenced yaml block:

```yaml
slice: "<id>"
pass: true | false
commandsRun: [...]
outputTail: |
  <verbatim tails>
failingOutput: |
  <verbatim, when pass=false>
debugLeftovers: true | false
reportFile: "<path you wrote>"
```
```

**VERIFY_FAILED recovery:** resume the implementer with this diagnose prompt (default — it holds the context; a fresh `coder` dispatch only when the implementer is unresumable): build a fast feedback loop reproducing the failure → 3-5 ranked falsifiable hypotheses → `[DEBUG-<id>]` instrumentation → confirm root cause → fix + regression test → remove logs → re-run the verify gate (new verify agent). One honest attempt; still red → HITL 5.

## Timeout and loss mechanics

- Subagents have a fixed **30-minute timeout**. The ladder, in order: **timeout → resume** the same agent ID ("Continue from where you stopped"; record resume counts in the manifest) → **second timeout on the same slice → split or repair the brief, re-dispatch fresh** (the slice is too large or the brief is broken; note it in the manifest) → **stalled without timing out** (alive but no progress for ~30 min) → `TaskStop` the manifest's task ID, then one resume; won't stop or stalls again → **HITL 7**.
- `task.lost` / `task.failed` notifications: same rule — resume by agent ID; context survives session restarts. Only re-dispatch fresh when resume fails.
- Never `TaskStop` a task that isn't in this run's manifest.

## Notes for the controller

- **Why stage barriers:** the Claude Workflow edition runs each slice's full chain in parallel with no cross-slice barriers. AgentSwarm fans out one stage per call, so stages barrier per wave — a fast slice waits at the stage boundary. Accept this. Do NOT recover chain-parallelism by letting implementer subagents dispatch their own reviewers: review independence, the controller-side state machine, and the manifest's agent registry all depend on the controller owning every dispatch. The stage ORDER matters too — SPEC before QUALITY because spec fixes rewrite the very code a quality review would have judged.
- **Wave width is decided at region granularity, not file granularity** (SKILL.md 3.0 step 4). Pack dependency-independent slices into one swarm even when they graze the same hub file; only same-region edits (same function/block) belong in separate waves. A wave that keeps collapsing to a single slice in a mature codebase is almost always over-strict file-level disjointness checking, not a real constraint.
- **READY is not auto-mergeable.** Read `status`, `concerns`, and `lensGaps` on every READY result before push/merge — `DONE_WITH_CONCERNS` with correctness/scope concerns gets a fix dispatch or HITL first; architectural concerns go to the Phase 4 queue.
- **Re-dispatching one slice** after repairing its brief: plain `Agent` call with the IMPL TEMPLATE for that slice only. Don't re-run untouched slices.
- **Fallback:** if `AgentSwarm` is unavailable in the current harness, run each stage as sequential plain `Agent` dispatches per slice — every other rule in this file still applies.
- **Budget-aware scaling (optional):** when the user set a token target, estimate a stage-swarm at roughly 100k tokens × items before dispatching; dispatch partial waves and note deferrals in the manifest rather than starving a wave mid-flight.
