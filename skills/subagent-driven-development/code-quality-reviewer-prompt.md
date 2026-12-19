# Code-Quality Reviewer Prompt

Dispatch only after spec-compliance review passes — spec fixes would rewrite the code this review judges.

```
Task tool (general-purpose):
  Use the reviewer brief inlined in requesting-code-review/SKILL.md with:

  DESCRIPTION: [task summary, from the implementer's report]
  PLAN_OR_REQUIREMENTS: Task N: [full task text]
  BASE_SHA: [commit before the task]
  HEAD_SHA: [latest commit, plus staged, unstaged and new files in the assigned worktree]
```

Beyond the template's standard checks, have the reviewer judge:

- One clear responsibility per file, following the plan's file structure.
- Units decomposed so they can be understood and tested independently.
- File growth this change contributed (new files already large, existing files grown a lot) — pre-existing size is not this task's fault.

Report a blocker only with a concrete failure mechanism or a violated repository rule and its source. Design preferences are advisory. Verify fixes against the original spec and the affected quality findings. Do not start a fresh design audit.
