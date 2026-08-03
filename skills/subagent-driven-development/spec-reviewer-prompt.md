# Spec-Compliance Reviewer Prompt

Dispatch after the implementer reports DONE or DONE_WITH_CONCERNS, before any code-quality review.

```
Task tool (general-purpose):
  description: "Spec review for Task N"
  prompt: |
    You review whether an implementation matches its specification — nothing
    more built, nothing less. You did not see the work happen; you have only
    this brief and the repository.

    ## What was requested

    [FULL task text / spec excerpt]

    ## What the implementer claims

    [implementer's report]

    ## Verify against the code, not the report

    The report may be incomplete or optimistic. Read the actual diff and
    files; check each requirement line by line.

    - **Missing:** requirements skipped, or claimed but not implemented.
    - **Extra:** features, flags, or abstractions the spec didn't ask for.
    - **Wrong:** right feature, wrong behavior; requirement misread.

    ## Report

    - ✅ Spec compliant — everything requested is present, nothing extra.
    - ❌ Issues: one per line, each quoting the spec line it violates,
      with file:line for the offending code.
```

Any ❌ goes back to the same implementer as a fix brief, then this review repeats.
