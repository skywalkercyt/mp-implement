---
name: using-git-worktrees
description: Use when starting feature work that needs isolation from the current workspace, or before executing implementation plans — ensures an isolated workspace exists via native worktree tools or git worktree fallback.
---

# Using Git Worktrees

> **Adapted skill** — discipline originating in Superpowers v5.1.0 (MIT, Jesse Vincent), rewritten in mattpocock-skills style. Used by `/mp-implement-issue` step 3 and both pipelines' Phase 3 to give each slice an isolated workspace.

Isolate the work before touching code: detect existing isolation first, use the harness's native worktree tool if one exists, fall back to `git worktree` only without one.

## 1. Detect existing isolation

Run detection before creating anything.

```bash
GIT_DIR=$(cd "$(git rev-parse --git-dir)" && pwd -P)
GIT_COMMON=$(cd "$(git rev-parse --git-common-dir)" && pwd -P)
git rev-parse --show-superproject-working-tree 2>/dev/null
```

- `GIT_DIR != GIT_COMMON` with no superproject means a linked worktree. Check its owner, contents and recorded base before reuse. An existing checkout alone is not consent to take it over.
- The superproject check prints a path → you're in a submodule; treat it as a normal repo.

Reuse an assigned, isolated checkout when appropriate. For a new worktree follow the stated preference or obtain consent if none is given. If the user declines, work in place only with authorization and safe ownership. A failed creation never grants that permission.

## 2. Create the worktree

Resolve the intended integration ref to a full commit SHA before creation. When available use the host's native worktree tool with that starting point. For the Git fallback use the agreed directory. If it is inside the project, check it with `git check-ignore` before creation. Prefer an already ignored or external location. Leave Git configuration and ignore rules alone.

With the approved path, new branch name and resolved SHA in shell variables, run:

```bash
git worktree add -b "$branch" "$worktree" "$base_sha"
git -C "$worktree" rev-parse HEAD
```

For either tool, require the new HEAD to equal the selected SHA before dispatch. If it differs, preserve the checkout and investigate. On resume, reconcile added commits and pending edits with the recorded owner and starting state. Never reset a shared checkout. On a permission error use the normal approval mechanism or an already approved isolated checkout.

## 3. Setup

Follow the repository's setup instructions and lockfile. Reuse an existing installation when it matches the intended environment. Run only the required, authorized setup steps.

## 4. Baseline

Record baseline checks and failures against the starting state. Honor a required green baseline. Isolate unrelated existing failures, explain their impact and continue independent work when safe.

## Report

Report the checkout path, branch, starting SHA, observed baseline counts and any blocker. State which work can proceed.
