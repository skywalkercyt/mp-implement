# Code-Quality Reviewer Prompt

Dispatch only after spec-compliance review passes — spec fixes would rewrite the code this review judges.

```
Task tool (general-purpose):
  Use the reviewer brief inlined in requesting-code-review/SKILL.md with:

  DESCRIPTION: [task summary, from the implementer's report]
  PLAN_OR_REQUIREMENTS: Task N: [full task text]
  BASE_SHA: [commit before the task]
  HEAD_SHA: [implementer's final commit]
```

Beyond the template's standard checks, have the reviewer judge:

- One clear responsibility per file, following the plan's file structure.
- Units decomposed so they can be understood and tested independently.
- File growth this change contributed (new files already large, existing files grown a lot) — pre-existing size is not this task's fault.

The reviewer returns Strengths, Issues (Critical/Important/Minor), Assessment. Any Critical or Important issue goes back to the same implementer as a fix brief, then this review repeats.
