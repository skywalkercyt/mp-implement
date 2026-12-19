# Phase 3 Swarm — call shapes, report formats, prompt templates

Reference for `kimi-mp-implement` Phase 3. The controller runs one `AgentSwarm` per stage per wave (IMPLEMENT → SPEC → QUALITY → VERIFY). Adapt prompts/paths, keep the structure. Do not improvise the orchestration from memory — start from this file.

## Report blocks (the structured-output substitute)

Kimi has no schema enforcement on subagent output, so every agent contract is a fenced `yaml` **report block** as the LAST thing in the agent's final message, with a report stored by the controller. The controller parses the block; the prose above it is context, not state.

Controller parsing rules:

- **Missing or malformed block** → resume the agent once: "Your final message must end with the fenced yaml report block exactly as specified. Produce it now." Still missing → record `AGENT_LOST`.
- **Evidence must be inspectable.** Return the actual command output with secrets redacted. A bare success claim requires recovery once. If evidence is still missing, record `AGENT_LOST` in the manifest.
- **Every block carries its slice id** (and `lens` for quality). Do not rely on swarm result ordering alone to map conclusions to slices.
- The controller stores redacted evidence at a unique absolute path per stage, ticket, lens and fix round in the run's reports directory. Read-only reviewers return findings in their report blocks. The controller persists them on their behalf. Include the code state and command exit codes.

### impl report (implementer, fixer)

```yaml
slice: "#42"
status: DONE | DONE_WITH_CONCERNS | NEEDS_CONTEXT | BLOCKED
summary: what was implemented, or what was attempted if blocked
commits: ["SHA: message"]        # one per behavior
testResults: |                    # redacted command output tail, not a claim
  ...
filesChanged: [path, ...]
concerns: [...]                   # doubts about correctness/scope; architectural "what would have prevented this" answers
blockedOn: ...                    # REQUIRED when status is BLOCKED/NEEDS_CONTEXT: what's missing, what was tried, what would unblock
reportFile: <absolute path assigned by controller>
```

### spec report (spec-compliance reviewer)

```yaml
slice: "#42"
compliant: true | false           # true ONLY when nothing missing, nothing extra, nothing misread
missing: [...]                    # requested but not implemented — file:line evidence
extra: [...]                      # built but never requested
misread: [...]                    # right feature, wrong interpretation
reportFile: <absolute path assigned by controller>
```

### quality report (one per lens)

```yaml
slice: "#42"
lens: correctness | test-honesty | simplicity | robustness
approved: true | false            # true only if NO critical and NO important through THIS lens
critical: [...]                   # must fix — bugs, data loss, broken behavior; file:line
important: [...]                  # should fix before merge
minor: [...]                      # nice to have
reportFile: <absolute path assigned by controller>
```

### verify report (verification gate)

```yaml
slice: "#42"
pass: true | false                # true ONLY if every command exited 0 AND no [DEBUG-<id>] leftovers
commandsRun: ["npm test", "npm run lint"]
exitCodes: [0, 0]
outputTail: |                     # redacted output per command, in order
  ...
failingOutput: |                  # redacted output on failure
  ...
debugLeftovers: true | false
reportFile: <absolute path assigned by controller>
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
id: "#42"
title: <verified ticket title using the domain glossary>
repo: E:/projects/<repo>
baseSha: <recorded starting SHA>
commitAllowed: <true only when authorized>
branch: feat/<kebab>
worktree: E:/projects/<repo>/.worktrees/feat-<kebab>   (pre-created, deps installed, tests green)
testCommands: ["npm test", "npm run lint", "npm run typecheck"]
reportFile: E:/projects/<repo>/.kimi/mp-run-<ts>-reports/impl-42.md
brief: |
  <ticket, parent constraints, non-goals, applicable standards, glossary, ADRs, smoke path and permitted actions>
```

IMPL TEMPLATE:

````
Implement one vertical slice inside its isolated worktree. Verify the starting SHA against the assigned integration tip. Commit only when commitAllowed is true. Keep all remote actions with the controller.

{{item}}

## Discipline (non-negotiable)
- TDD tracer bullets: one criterion, failing test and minimal implementation at a time.
- SEAM — the acceptance criteria in your brief are the pre-agreed seams. Test only at those public interfaces; never test internals; never verify through a side channel (querying the DB directly instead of going through the interface).
- TAUTOLOGICAL TESTS — expected values must come from an independent source of truth: a known-good literal, a worked example, the spec text. Never recompute them the way the code computes them — such a test passes by construction and can never disagree with the code.
- Mock only system boundaries. Check the mock's success and failure behavior against an independent response, contract, documentation or types. State any unverified behavior.
- When committing is allowed, use small scoped commits. Otherwise leave the local changes and report the changed files.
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
Return a fenced YAML report block. The controller stores it at the assigned path.

```yaml
slice: "<id>"
status: DONE | DONE_WITH_CONCERNS | NEEDS_CONTEXT | BLOCKED
summary: ...
commits: ["SHA: message"]
testResults: |
  <redacted pasted output tail — a claim is not acceptable>
filesChanged: [...]
concerns: [...]
blockedOn: ...
reportFile: "<assigned path>"
```

Doubts about correctness or scope go in concerns with status DONE_WITH_CONCERNS — never silently produce work you're unsure about.
````

### Stage SPEC (per surviving slice; fix loop inside the stage)

SPEC TEMPLATE (items = slices whose impl status is DONE or DONE_WITH_CONCERNS — concerns ride through the stages and are resolved at harvest; spec review still runs on them, since compliance against the brief is orthogonal to the implementer's own doubts; `explore` subagents):

````
You are a spec-compliance reviewer. You are read-only: do not modify, commit, or fix anything.

SLICE DATA
<same block as IMPLEMENT, plus:>
implementerClaims: |
  summary: <impl.summary>
  commits: <impl.commits>
  concerns: <impl.concerns>

## Do not trust the report
In the assigned worktree inspect git log <baseSha>..HEAD --oneline, git diff <baseSha>, git diff --cached <baseSha>, git diff and git ls-files --others --exclude-standard. Read relevant new files and exclude unrelated prior edits. Compare against both the ticket and the approved parent constraints.
- MISSING: requested but not implemented (or claimed but absent) — cite file:line evidence
- EXTRA: built but never requested (over-engineering, "nice to haves")
- MISREAD: right feature, wrong interpretation

Every finding gets a DUAL anchor: quote the spec/brief line it comes from AND give the code location (file:line). The implementer fixing this works from your quoted spec sentence, not from the tracker — a finding with only one anchor is not actionable.

compliant=true ONLY when nothing is missing, nothing extra, nothing misread.

## Reporting (mandatory)
Return your findings in a fenced YAML block. The controller will store them at the report path.

```yaml
slice: "<id>"
compliant: true | false
missing: [...]
extra: [...]
misread: [...]
reportFile: "<assigned path>"
```
````

**Spec fix loop (controller):** recover missing or conflicting reports. For a demonstrated gap, resume the implementer with the findings and obtain a fresh report and independent spec review. Count each dispatched fix against one shared per-slice allowance (default 3). Return SPEC_STUCK with the unresolved evidence at the limit.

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

````
You are an adversarial code-quality reviewer. You are read-only. Your single lens is named in the review data below — judge ONLY through that lens.

REVIEW DATA
slice: <id>   lens: <lens-name>
worktree: <path>   baseSha: <recorded starting SHA>
lensFocus: <focus text from the LENSES list>
reportFile: <absolute path>
brief: |
  <ticket, parent spec constraints, exclusions, standards, domain vocabulary and verification evidence>

Inspect all relevant commits since baseSha and the cumulative working tree, including staged, unstaged and untracked files. Use the same commands as SPEC. Check the applicable CODING_STANDARDS.md and CONTRIBUTING.md when present.

Only concrete defects or binding rule violations may be critical or important. Cite file, location, mechanism and requirement. Defer speculative quality work. Set approved=true only with no remaining blockers.

## Reporting (mandatory)
Return your findings in a fenced YAML block. The controller will store them at the report path.

```yaml
slice: "<id>"
lens: "<lens-name>"
approved: true | false
critical: [...]
important: [...]
minor: [...]
reportFile: "<assigned path>"
```
````

**Lens gaps:** retry only the missing lens once. If it is still missing, report AGENT_LOST with lensGaps. Block READY until the missing coverage has been recovered for the current state.

**Quality fix loop:** require all four reports and no unresolved blockers. Resume the implementer with the consolidated verified blockers. Recheck the fix against the original spec and exclusions before repeating quality review. A new EXTRA blocks delivery. Carry the original round count through recovery. When exhausted return QUALITY_STUCK with the remaining evidence.

FIX PROMPT (via `Agent({resume: <implementer agent id>, prompt: ...})`):

```
Findings were raised on your slice (source: <spec review | quality review | implementer self-concern | verify failure>):
<the report block(s) or the implementer's own concern text, verbatim>

Reconcile with the original scope. Fix proven blockers only, remove newly introduced extras and preserve pre-existing work. Test affected behavior and return the updated report. Honor commitAllowed and leave remote actions to the controller. If a product decision blocks work, describe it in blockedOn.
```

**DONE_WITH_CONCERNS is sticky:** the controller carries `concerns` forward across fix rounds (append in the manifest) — a clean fix round must not launder earlier doubts.

### Stage VERIFY (per quality-approved slice; `coder`)

VERIFY TEMPLATE:

````
Verification gate. You verify; you do NOT fix anything.

VERIFY DATA
slice: <id>   worktree: <path>
testCommands: ["cmd1", "cmd2", ...]
debugTag: [DEBUG-<slice-id>]
reportFile: <absolute path>

Run each declared command in the worktree. Record exact commands, numeric exit codes and redacted output. Fail on missing evidence, failures or leftover debug instrumentation. Before READY the controller checks command order, one zero exit code per command, matching output and a clean debug scan. Resolve conflicting reports first.

## Reporting (mandatory)
Return the redacted output tail for each command in outputTail. End with exactly one fenced YAML block.

```yaml
slice: "<id>"
pass: true | false
commandsRun: [...]
exitCodes: [...]
outputTail: |
  <redacted tails in command order>
failingOutput: |
  <redacted output on failure>
debugLeftovers: true | false
reportFile: "<assigned path>"
```
````

**VERIFY_FAILED recovery:** reproduce the failure, fix only the demonstrated issue and recheck spec, affected quality and verification against the new state. An unchanged failure calls for diagnosis rather than another identical dispatch.

## Timeout and loss mechanics

- Check the current host timeout and inspect real progress, process state and pending approvals. Resume a timed-out agent by ID when possible. Confirm the old writer has stopped before replacing it. Record attempts and preserve the remaining allowance. Escalate unresolved recovery at checkpoint 7.
- For `task.lost` or `task.failed`, reconcile the actual worktree and returned reports. Resume only missing work, with the current brief and permissions.
- Never `TaskStop` a task that isn't in this run's manifest.

## Notes for the controller

- **Why stage barriers:** the Claude Workflow edition runs each slice's full chain in parallel with no cross-slice barriers. AgentSwarm fans out one stage per call, so stages barrier per wave — a fast slice waits at the stage boundary. Accept this. Do NOT recover chain-parallelism by letting implementer subagents dispatch their own reviewers: review independence, the controller-side state machine, and the manifest's agent registry all depend on the controller owning every dispatch. The stage ORDER matters too — SPEC before QUALITY because spec fixes rewrite the very code a quality review would have judged.
- For wave membership, first delivery and conflicts follow SKILL.md steps 3.0 and 3.2. Prioritize a verified runnable path. Serialize conflicting edits.
- Check concerns and all required reports before release. Defer speculative architecture work.
- **Re-dispatching one slice** after repairing its brief: plain `Agent` call with the IMPL TEMPLATE for that slice only. Don't re-run untouched slices.
- **Fallback:** if `AgentSwarm` is unavailable in the current harness, run each stage as sequential plain `Agent` dispatches per slice — every other rule in this file still applies.
- **Budget-aware scaling (optional):** when the user set a token target, estimate a stage-swarm at roughly 100k tokens × items before dispatching; dispatch partial waves and note deferrals in the manifest rather than starving a wave mid-flight.
