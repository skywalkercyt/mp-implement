# Phase 3 Workflow — script template, schemas, prompts

Reference for `mp-implement` Phase 3. The controller invokes the **Workflow tool** once per dependency wave with this script (adapt prompts/paths, keep the structure). Do not improvise the script from memory — start from this template.

## Invocation

```
Workflow({
  script: <the script below>,
  args: {
    repo: "E:/projects/<repo>",
    baseBranch: "main",
    commitAllowed: true, // pass only with explicit permission for local commits, otherwise use the serial route
    testCommands: ["npm test", "npm run lint", "npm run typecheck"],
    maxFixRounds: 3,  // remaining fixes per slice across both review stages
    timestamp: "<iso now>",            // scripts can't read the clock — pass it in
    slices: [
      {
        id: "#42",
        title: "<issue title, domain glossary vocabulary>",
        branch: "feat/<kebab-from-title>",
        baseSha: "<full SHA recorded before this slice>",
        worktree: "E:/projects/<repo>/.worktrees/feat-<kebab>",  // pre-created + deps installed, in manifest
        brief: "<ticket and parent spec, criteria, exclusions, relevant comments,
                 glossary terms, ADRs, standards, smoke path, environment variable names only>"
      }
    ]
  }
})
```

Record the returned `runId` + persisted script path in the run manifest. Resume after any interruption with `Workflow({scriptPath, resumeFromRunId})` — completed agents replay from cache.

## Script template

```js
export const meta = {
  name: 'mp-phase3-wave',
  description: 'Implement one wave of independent AFK slices: TDD implement, spec + quality review loops, verification gate',
  phases: [
    { title: 'Implement', detail: 'one TDD implementer per slice, in its registered worktree' },
    { title: 'Spec Review', detail: 'acceptance-criteria compliance + fix loop' },
    { title: 'Quality Review', detail: 'four-lens adversarial review + fix loop' },
    { title: 'Verify', detail: 'fresh full test/lint/typecheck run, evidence required' },
  ],
}

const MAX = Number.isInteger(args.maxFixRounds) ? Math.max(0, args.maxFixRounds) : 3
const TESTS = JSON.stringify(args.testCommands)

function reviewScope(s) {
  return `In ${s.worktree}, resolve the recorded base ${s.baseSha}. Inspect git log ${s.baseSha}..HEAD --oneline, git diff ${s.baseSha}, git diff --cached ${s.baseSha}, git diff and git ls-files --others --exclude-standard. Read relevant new files. Exclude unrelated pre-existing edits. Separate standards and spec evidence. Report an invalid base or incomplete review as a blocker.`
}

function specPassed(spec) {
  return spec.compliant && !spec.missing.length && !spec.extra.length && !spec.misread.length
}

const IMPL_SCHEMA = {
  type: 'object',
  required: ['status', 'summary'],
  properties: {
    status: { type: 'string', enum: ['DONE', 'DONE_WITH_CONCERNS', 'NEEDS_CONTEXT', 'BLOCKED'] },
    summary: { type: 'string', description: 'what was implemented, or what was attempted if blocked' },
    commits: { type: 'array', items: { type: 'string' }, description: 'SHA: message, one per behavior' },
    testResults: { type: 'string', description: 'actual test output tail, not a claim' },
    filesChanged: { type: 'array', items: { type: 'string' } },
    concerns: { type: 'array', items: { type: 'string' }, description: 'doubts about correctness/scope, plus any "what would have prevented this bug" answers that are architectural' },
    blockedOn: { type: 'string', description: 'what is missing, what was tried, what would unblock (REQUIRED when status is BLOCKED/NEEDS_CONTEXT — the prompt enforces this since the schema cannot)' },
  },
  // NOTE: the StructuredOutput tool rejects top-level allOf/oneOf/anyOf
  // ("input_schema does not support oneOf, allOf, or anyOf at the top level"),
  // so conditional required-fields cannot be expressed in the schema. The
  // implementer prompt instructs which fields to fill per status instead.
}

const SPEC_SCHEMA = {
  type: 'object',
  required: ['compliant', 'missing', 'extra', 'misread'],
  properties: {
    compliant: { type: 'boolean' },
    missing: { type: 'array', items: { type: 'string' }, description: 'requirements not implemented, with file:line evidence' },
    extra: { type: 'array', items: { type: 'string' }, description: 'unrequested features / over-engineering' },
    misread: { type: 'array', items: { type: 'string' }, description: 'right feature, wrong interpretation' },
  },
}

const QUALITY_SCHEMA = {
  type: 'object',
  required: ['approved', 'critical', 'important', 'minor'],
  properties: {
    approved: { type: 'boolean' },
    critical: { type: 'array', items: { type: 'string' } },
    important: { type: 'array', items: { type: 'string' } },
    minor: { type: 'array', items: { type: 'string' } },
  },
}

const VERIFY_SCHEMA = {
  type: 'object',
  required: ['pass', 'commandsRun', 'exitCodes', 'outputTail'],
  properties: {
    pass: { type: 'boolean' },
    commandsRun: { type: 'array', items: { type: 'string' } },
    exitCodes: { type: 'array', items: { type: 'integer' } },
    outputTail: { type: 'array', items: { type: 'string' }, description: 'One redacted result per command, in order' },
    failingOutput: { type: 'string', description: 'redacted failure output when pass=false' },
  },
}

function implPrompt(s) {
  return `You are implementing one vertical slice. Work ONLY inside the worktree ${s.worktree} (branch ${s.branch} is already checked out there, dependencies installed). Never touch ${args.repo} directly or any other worktree.

## Slice ${s.id}: ${s.title}

${s.brief}

## Discipline (non-negotiable)
- TDD tracer bullets: ONE acceptance criterion at a time, red → green → commit → next criterion. NEVER write multiple tests upfront — bulk tests verify imagined behavior; each test responds to what the last cycle taught you. Refactor only when GREEN, never while RED.
- SEAM: The acceptance criteria in your brief are the pre-agreed seams. Test only at those public interfaces/behaviors; never test private internals; never verify through a side channel (e.g. querying the DB directly to check what the API should have done).
- TAUTOLOGICAL TESTS: Expected values must come from an independent source of truth — a known-good literal, a worked example, the spec text. Never recompute the expected value the way the code under test computes it (a test that passes by construction gives zero confidence).
- MOCKING: Use boundary doubles only. Check status, errors, payloads and side effects against a real response, documented contract or types. State what remains untested.
- Small commits, one per behavior, messages in the domain vocabulary given above. Commit locally ONLY — never push, never open a PR, never merge; the controller owns all remote operations.
- Unfamiliar code area? Map the modules and callers first (read, don't guess), THEN write the first test.
- Genuinely unresolved design or state-model question that a quick experiment can settle? Build a throwaway spike OUTSIDE your commit history (scratch file, never committed), extract the answer, DELETE the spike, then proceed with TDD. If only a human can settle it, escalate instead.
- Bug mid-slice? Diagnose discipline: FIRST build a fast feedback loop (a command that reproduces the bug in seconds — this is the skill, the rest is mechanical) → 3-5 ranked falsifiable hypotheses → instrument with [DEBUG-${s.id}] tagged logs → confirm root cause → fix + regression test at the right seam → REMOVE the debug logs. Then ask: what would have prevented this bug? If the answer is architectural, record it in concerns — do NOT refactor beyond the slice.
- Follow existing codebase patterns. Don't restructure beyond the slice. YAGNI.
- Verify with the real commands before reporting: ${TESTS}

## Escalation
You cannot ask questions mid-run. Facts (current code state, interface signatures, existing conventions): explore and resolve yourself; never escalate a fact. Decisions (choosing among multiple valid designs, ambiguous requirement semantics): never answer your own question — STOP, report status NEEDS_CONTEXT or BLOCKED, and fill blockedOn with specifics (what's missing, what you tried, what would unblock). The same goes when the brief lacks needed context or no spike can settle an architectural fork. Bad guessed work is worse than no work — you will not be penalized for escalating.

## Self-review before reporting
Completeness (every criterion? edge cases?), quality (names match what things do), discipline (nothing beyond the slice), testing (tests verify behavior, not mocks). Fix what you find, then report. testResults must be pasted output, not a claim. Doubts about correctness or scope go in concerns with status DONE_WITH_CONCERNS — never silently produce work you're unsure about.`
}

function specPrompt(s, impl) {
  return `You are a spec-compliance reviewer. The implementer of slice ${s.id} claims: ${impl.summary}
Commits: ${(impl.commits || []).join('; ')}

## The actual specification
${s.brief}

## Do not trust the report
${reviewScope(s)} Compare cumulative behavior to the ticket and parent constraints.
- MISSING: requested but not implemented (or claimed but absent) — cite file:line evidence
- EXTRA: built but never requested (over-engineering, "nice to haves")
- MISREAD: right feature, wrong interpretation
Quote the spec line for each finding — every finding carries a dual anchor: the spec/brief sentence it comes from + the code location (file:line) that violates or omits it.
You are read-only: do not modify, commit, or fix anything. compliant=true ONLY when nothing is missing, nothing extra, nothing misread.`
}

// Fowler smell baseline (Refactoring ch.3) — carried by the simplicity lens only.
const SMELL_BASELINE = `Smell baseline (Fowler, Refactoring ch.3) — name + one-line test each, matched against the diff:
- Mysterious Name: a name doesn't reveal what the thing does or holds.
- Duplicated Code: the same logic shape appears in more than one hunk or file in the change.
- Feature Envy: a method reaches into another object's data more than its own.
- Data Clumps: the same few fields/params keep travelling together — a type wanting to be born.
- Primitive Obsession: a primitive or string standing in for a domain concept that deserves its own type.
- Repeated Switches: the same switch/if-cascade on the same type recurs across the change.
- Shotgun Surgery: one logical change forces scattered edits across many files.
- Divergent Change: one file or module is edited for several unrelated reasons.
- Speculative Generality: abstraction, parameters, or hooks added for needs the spec doesn't have.
- Message Chains: long a.b().c().d() navigation the caller shouldn't depend on.
- Middle Man: a class or function that mostly just delegates onward.
- Refused Bequest: a subclass or implementer that ignores or overrides most of what it inherits.
A documented repo standard always overrides this baseline. Each smell is a judgement call, never a hard violation: default severity minor, important only when it masks a real bug, never critical. Skip anything tooling (linter/formatter) already enforces.`

const LENSES = [
  { key: 'correctness', focus: 'correctness and edge cases: error paths, boundary conditions, race conditions, broken invariants. Try to construct an input or sequence that breaks this code.' },
  { key: 'test-honesty', focus: 'test honesty: do tests verify real behavior, or just mock behavior? Would the tests still pass if the implementation were subtly wrong — or is an expected value computed the same way as the code under test (tautological: passes by construction)? Any verification through a side channel (e.g. querying the DB directly instead of through the interface)? Any criterion with no failing-test evidence?' },
  { key: 'simplicity', focus: 'simplicity and module depth (Ousterhout): one clear responsibility per file, well-defined interfaces, no shallow pass-through layers, no unnecessary growth of already-large files (judge only what this change contributed).', baseline: SMELL_BASELINE },
  { key: 'robustness', focus: 'production robustness: security (unsafe input handling, injection, authz gaps, leaked secrets), error handling on failure paths, performance pitfalls (N+1 queries, unbounded growth), and — where persisted data or public APIs are touched — migration strategy and backward compatibility.' },
]

function qualityPrompt(s, lens) {
  return `You are an adversarial code-quality reviewer for slice ${s.id} (${s.title}). Your single lens: ${lens.focus}
${lens.baseline ? lens.baseline + '\n' : ''}
${reviewScope(s)} Use applicable CODING_STANDARDS.md and CONTRIBUTING.md. Check the original requirements below.
${s.brief}

Reserve critical and important for demonstrated defects or violations of binding rules. Cite file, line, failure mechanism and affected behavior or standard. Defer speculative hardening and preferences as minor. approved=true only if you found no critical and no important issues through YOUR lens. Spec verdict and quality verdict are independent signals: the spec-compliance pass that ran before you never offsets or softens your findings — never merge or rerank the two axes. You are read-only.`
}

function fixPrompt(s, kind, findings) {
  return `You are fixing ${kind} review findings on slice ${s.id}, in the worktree ${s.worktree} (branch ${s.branch}). Use the original scope below. Remove newly introduced extras. Fix only demonstrated blockers and preserve existing user work.
${s.brief}
Findings:
${JSON.stringify(findings, null, 2)}

Evaluate each finding technically — if one is factually wrong, say so in your summary with evidence instead of "fixing" it. For real issues: fix with the same TDD discipline (failing test exposing the gap where applicable → fix → GREEN), small commits, local only — never push, never open a PR, never merge. Do not start unrelated refactors. Verify with: ${TESTS}. Report via the same schema; use blockedOn if a finding can't be resolved without new information.`
}

function verifyPrompt(s) {
  return `Verify slice ${s.id} in ${s.worktree}. Run every command in ${TESTS} and read its full output. Return commandsRun in the supplied order, matching numeric exitCodes and one redacted outputTail per command (state when silent). Redact secrets before reporting any failure. Include failingOutput on failure. Check for leftover [DEBUG-${s.id}] instrumentation. Set pass=true only if all commands exited 0 with no failures and no instrumentation remains. Do not edit files.`
}

function mergeImpl(impl, fixed) {
  return {
    ...fixed,
    // DONE_WITH_CONCERNS is sticky: a clean fix round must not launder earlier doubts
    status: (impl.status === 'DONE_WITH_CONCERNS' || fixed.status === 'DONE_WITH_CONCERNS') ? 'DONE_WITH_CONCERNS' : fixed.status,
    commits: (impl.commits || []).concat(fixed.commits || []),
    concerns: (impl.concerns || []).concat(fixed.concerns || []),
    filesChanged: [...new Set([...(impl.filesChanged || []), ...(fixed.filesChanged || [])])],
  }
}

async function runSlice(s, budget) {
  if (args.commitAllowed !== true)
    return { id: s.id, outcome: 'BLOCKED', stage: 'preflight', detail: 'Use the serial no-commit route' }
  if (typeof s.baseSha !== 'string' || !s.baseSha.trim() || !Array.isArray(args.testCommands) ||
      !args.testCommands.length || args.testCommands.some(cmd => typeof cmd !== 'string' || !cmd.trim()))
    return { id: s.id, outcome: 'BLOCKED', stage: 'preflight', detail: 'Missing slice base SHA or verification commands' }
  let impl = await agent(implPrompt(s), { label: `impl:${s.id}`, phase: 'Implement', schema: IMPL_SCHEMA })
  if (!impl) return { id: s.id, outcome: 'AGENT_LOST', stage: 'implement' }
  if (impl.status === 'BLOCKED' || impl.status === 'NEEDS_CONTEXT')
    return { id: s.id, outcome: impl.status, detail: impl }

  // Spec-compliance loop — order is fixed: spec passes BEFORE quality review starts.
  // Order matters because spec fixes rewrite the code quality review would have judged;
  // the axes are separate agents, so context pollution is structurally prevented —
  // parallel would mostly review code that spec fixes are about to rewrite.
  // Share one fix allowance across both stages. Every edit gets a review.
  let spec = null
  for (let r = 0; r <= MAX; r++) {
    spec = await agent(specPrompt(s, impl), { label: `spec:${s.id} r${r}`, phase: 'Spec Review', schema: SPEC_SCHEMA })
    if (!spec) return { id: s.id, outcome: 'AGENT_LOST', stage: 'spec-review' }
    if (specPassed(spec)) break
    if (!budget.remaining) break
    budget.remaining--
    const fixed = await agent(fixPrompt(s, 'spec-compliance', spec), { label: `fix-spec:${s.id} r${r}`, phase: 'Spec Review', schema: IMPL_SCHEMA })
    if (!fixed || fixed.status === 'BLOCKED' || fixed.status === 'NEEDS_CONTEXT')
      return { id: s.id, outcome: 'BLOCKED', stage: 'spec-fix', detail: fixed || spec }
    impl = mergeImpl(impl, fixed)
  }
  if (!specPassed(spec)) return { id: s.id, outcome: 'SPEC_STUCK', detail: spec }

  // Quality loop — four independent lenses in parallel; lost lenses retried once, never silently skipped.
  let quality = null
  for (let r = 0; r <= MAX; r++) {
    const raw = await parallel(LENSES.map(l => () =>
      agent(qualityPrompt(s, l), { label: `qual-${l.key}:${s.id} r${r}`, phase: 'Quality Review', schema: QUALITY_SCHEMA })))
    let views = raw.filter(Boolean)
    const lost = LENSES.filter((l, i) => !raw[i])
    if (lost.length) {
      const retry = await parallel(lost.map(l => () =>
        agent(qualityPrompt(s, l), { label: `qual-${l.key}:${s.id} r${r} retry`, phase: 'Quality Review', schema: QUALITY_SCHEMA })))
      views = views.concat(retry.filter(Boolean))
      const gaps = lost.filter((l, i) => !retry[i]).map(l => l.key)
      if (gaps.length) return { id: s.id, outcome: 'AGENT_LOST', stage: 'quality-review', lensGaps: gaps, detail: views, impl }
    }
    quality = { lensGaps: [] }
    quality.critical = views.flatMap(v => v.critical)
    quality.important = views.flatMap(v => v.important)
    quality.minor = views.flatMap(v => v.minor)
    quality.approved = views.every(v => v.approved) && !quality.critical.length && !quality.important.length
    if (!quality.approved && !quality.critical.length && !quality.important.length)
      return { id: s.id, outcome: 'QUALITY_STUCK', detail: quality }
    if (quality.approved) break
    if (!budget.remaining) break
    budget.remaining--
    const fixed = await agent(fixPrompt(s, 'code-quality', { critical: quality.critical, important: quality.important }), { label: `fix-qual:${s.id} r${r}`, phase: 'Quality Review', schema: IMPL_SCHEMA })
    if (!fixed || fixed.status === 'BLOCKED' || fixed.status === 'NEEDS_CONTEXT')
      return { id: s.id, outcome: 'BLOCKED', stage: 'quality-fix', detail: fixed || quality }
    impl = mergeImpl(impl, fixed)
    // A quality edit invalidates the previous spec verdict. Do not start a second broad loop.
    spec = await agent(specPrompt(s, impl), { label: `spec:${s.id} after-quality-${r}`, phase: 'Spec Review', schema: SPEC_SCHEMA })
    if (!spec) return { id: s.id, outcome: 'AGENT_LOST', stage: 'scope-recheck', impl }
    if (!specPassed(spec)) return { id: s.id, outcome: 'SPEC_STUCK', stage: 'scope-recheck', detail: spec, impl }
  }
  if (!quality.approved) return { id: s.id, outcome: 'QUALITY_STUCK', detail: quality }

  // Inspect the final state and require one redacted result per command.
  const verify = await agent(verifyPrompt(s), { label: `verify:${s.id}`, phase: 'Verify', schema: VERIFY_SCHEMA })
  if (!verify) return { id: s.id, outcome: 'AGENT_LOST', stage: 'verify' }
  if (verify.pass !== true || !Array.isArray(verify.commandsRun) || !Array.isArray(verify.outputTail) ||
      !Array.isArray(verify.exitCodes) || verify.exitCodes.length !== args.testCommands.length ||
      verify.exitCodes.some(code => code !== 0) ||
      verify.outputTail.length !== args.testCommands.length ||
      verify.outputTail.some(tail => typeof tail !== 'string' || !tail.trim()) ||
      verify.commandsRun.length !== args.testCommands.length ||
      !args.testCommands.every((cmd, i) => verify.commandsRun[i] === cmd))
    return { id: s.id, outcome: 'VERIFY_FAILED', detail: verify }

  log(`${s.id} READY (${(impl.commits || []).length} commits, status ${impl.status}, ${(impl.concerns || []).length} concerns, ${quality.minor.length} minor findings deferred)`)
  return {
    id: s.id, outcome: 'READY', branch: s.branch, worktree: s.worktree,
    implStatus: impl.status, concerns: impl.concerns || [],
    impl, commandsRun: verify.commandsRun, exitCodes: verify.exitCodes, verifyEvidence: verify.outputTail,
    minorIssues: quality.minor, lensGaps: quality.lensGaps,
  }
}

// One thunk per slice = full chain runs independently; no cross-slice barriers.
// Only independent, isolated writes may share a wave.
// A crashed thunk must surface as CRASHED, never vanish from the report.
const results = await parallel(args.slices.map(s => async () => {
  const budget = { remaining: MAX }
  const result = await runSlice(s, budget)
  return { ...result, fixRoundsRemaining: budget.remaining }
}))
return {
  wave: results.map((r, i) => r || ({ id: args.slices[i].id, outcome: 'CRASHED' })),
  timestamp: args.timestamp,
}
```

## Notes for the controller

- **Why `parallel(map(thunk))` and not `pipeline()`:** each slice's chain has internal loops (fix rounds) that pipeline stages can't express cleanly; one thunk per slice gives the same no-barrier concurrency.
- **Worktrees are pre-created by you** (pre-flight step 5: `git worktree add` + dependency install + green baseline) and recorded in the manifest — the script never creates or removes them. Harness-level `isolation: 'worktree'` is deliberately NOT used: fixer/verifier agents must see the implementer's branch state, which a fresh throwaway worktree per agent would hide.
- **First delivery and integration:** use the scheduling and conflict rules in SKILL.md 3.0 and 3.2. Confirm a new worktree starts at the exact intended integration SHA. On resume reconcile any newer commits with the manifest. Recheck scope and tests after conflict resolution or a verification fix.
- **READY is a handoff to the controller.** Check the actual output, status and version of each command against the deliverable. Resolve conflicting reports and any material concerns. Address material correctness or scope issues before release. Defer speculative architecture work. Recover missing reviews from `AGENT_LOST`.
- **Model:** the template omits model overrides. Follow actual runtime inheritance and any explicit per-role choice. Preserve the selected effort where supported.
- **VERIFY_FAILED recovery:** reproduce the failure, correct the specific issue and recheck scope, affected quality and tests. Investigate an unchanged failure before retrying. Escalate only if no safe path remains.
- **Possible stall:** inspect actual progress and approvals before stopping anything. Follow the recovery rules in SKILL.md, step 3.1.
- **Recovery:** record `fixRoundsRemaining` per slice. For a fresh dispatch pass only that slice and its remaining allowance. If the run crashed, reconcile attempts from the manifest and run history first. At zero, return findings for checkpoint 5 and continue unaffected work. Re-dispatch never restores spent rounds.
- **Scripts cannot call `Date.now()` / `new Date()` / `Math.random()`** — timestamps always come in through `args.timestamp`. Gotcha (verified): the Workflow validator **statically scans the whole script source** and rejects these names even when they only appear inside prompt string literals or comments — keep them out of agent prompts entirely (write "the current timestamp" instead). (version-sensitive — recheck when the Workflow runtime changes)
- **Budget:** honor user limits. Use actual host budget information where available. Prioritize a verified runnable slice and report outstanding work honestly.
