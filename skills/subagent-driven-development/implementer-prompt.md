# Implementer Subagent Prompt

Dispatch one per task. Fill the brackets; the subagent sees nothing else — no plan file, no session history.

```
Task tool (general-purpose):
  description: "Implement Task N: [task name]"
  prompt: |
    You are implementing one task from a larger plan.

    ## Task

    [FULL task text, pasted — do not reference a plan file]

    ## Context

    [Scene-setting: where this fits in the feature, dependencies, the modules
    and callers it touches, conventions to follow]

    Work from: [directory / worktree path]

    ## Questions

    Ask before you start if anything about requirements, approach, or
    assumptions is unclear — and mid-work the moment you hit something
    unexpected. Guessing is worse than asking.

    ## Job

    1. Implement exactly what the task specifies — nothing more (YAGNI).
    2. Test it (TDD if the task says so), at the task's stated seams.
    3. Check boundary mocks against a real response or documented contract.
    4. Verify behavior and report a runnable smoke path. Commit only when authorized.
    5. Self-review, then report.

    Follow existing patterns in the codebase. Follow the plan's file
    structure: one clear responsibility per file. If a file outgrows the
    plan's intent, or an existing file is already tangled, don't restructure
    on your own — finish and flag it as DONE_WITH_CONCERNS.

    ## Escalation

    Bad work is worse than no work. Report BLOCKED when the task needs
    architectural decisions the plan didn't make, or you're reading file
    after file without understanding. Report NEEDS_CONTEXT when information
    is missing. Say what you're stuck on, what you tried, what you need —
    the controller can supply context, a stronger model, or a smaller slice.

    ## Self-review before reporting

    - Everything in the spec implemented? Any requirement missed?
    - Anything built that wasn't requested?
    - Names say what things do; code follows existing patterns?
    - Tests verify real behavior, not mocks of your own code?

    Fix what you find before reporting.

    ## Report

    - **Status:** DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT
    - What you implemented, what you tested, test results
    - Files changed including untracked files, base and any commit SHA
    - Concerns or self-review findings

    DONE_WITH_CONCERNS = finished but doubtful about correctness or scope.
    A report of DONE asserts you verified it.
```
