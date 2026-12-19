# Codex execution and recovery

Consult this for delegation, workspace isolation, and long-run recovery. The live tool schema is authoritative.

## Delegation and models

Keep cohesive work in the main session. Delegate bounded independent exploration or review alongside useful local work. Missing tools mean local execution with an honest review limitation, not RUNTIME_BLOCKED or a foreign agent CLI.

Give each independent task or review a fresh context when available (fork_turns set to none). Pass the approved request or spec, any applicable ticket and parent constraints, accessible source pointers, working directory, allowed actions, remaining limits and expected evidence. Resume the same worker for targeted fixes when useful. Context isolation does not isolate files.

Preserve the user's selected model and effort, including Astra or a later selection, and explicit per-role choices. For isolated dispatches, forward the effective selection when supported. Omit parameters only when the runtime confirms intended inheritance. Never silently route reasoning work to an older/cheaper model. If a requested model is unavailable, explain the limitation and continue useful local work.

Use the host's available agent controls. Record each assignment before dispatch and its returned identity. Reuse the original implementer for fixes where practical. The controller owns delegation and prevents duplicate writers.

## Workspace ownership

Inspect repository/worktree identity, instructions, and existing changes. Reuse assigned isolation and follow project policy. When a worktree preference is missing, obtain consent before creating one. A sandbox denial calls for the normal approval mechanism, not a move into another session's checkout.

Assign one writer per mutable checkout or shared artifact. Concurrent implementation needs independent workspaces, stable interfaces, and an integration owner. Respect live capacity instead of forcing maximum parallelism or a fixed worker count.

Record a start SHA and pre-existing changes before edits. In Git inspect the commit list from that SHA, git diff <start-sha>, git diff --cached <start-sha>, git diff and git ls-files --others --exclude-standard. Read relevant new files. For branch comparisons first resolve the intended merge base. For a non-Git workspace compare against the available pre-edit snapshot. Report missing evidence instead of treating an empty committed diff as a pass.

For parallel delivery, identify one integration owner and a common integration tip. Verify a new checkout starts at that exact SHA. Reconcile pre-existing work without resetting it. Reconcile newer changes before integration. Verify the combined behavior before unblocking dependents. Sequential work in one isolated checkout suffices without commit authorization.

## Durable progress

When a handoff, blocker or stop limit requires recovery, reuse the project's progress file. If none exists, keep one checkpoint in its usual scratch location. If writing is disallowed, give the handoff in chat. Redact secrets.

Include these details in the handoff.

- Timestamp, approved request or spec, any applicable ticket, non-goals, workspace, starting state and current owner.
- Selected model and reasoning effort, including any role overrides. Distinguish the requested settings from what the host confirms. Record unobservable values as unknown.
- Current action, its status and any pending worker or request IDs. Record the latest authorization, its source and scope, and what is paused or prohibited.
- For each applicable limit (attempts, time or cost), record the amount used and the amount remaining separately, plus any deadline. Keep zero explicit. Mark missing values unknown, preserve known values and never assume an unknown balance is available. Do not invent limits.
- Completed criteria, runnable entry, verified version, commands, exit codes and results. Name each open blocker, the exact condition for resuming and the next permitted action.

On resume, read the latest user decisions, project rules and source requirements before acting. Reconcile the checkpoint with the live model settings, agents, logs, workspace, inputs and any relevant tracker state. A checkpoint cannot grant authority. If permission narrows, pause affected work and relay the restriction to active workers within your authority. Confirm their state before resuming or replacing them.

Count a dispatched attempt even if its receipt is missing. Check permitted evidence before retrying an uncertain operation. Never repeat a side effect while its outcome is unknown or its allowance is exhausted. A new allowance requires explicit authorization. Never reset spent attempts on handoff. Continue independent authorized work and resume the first unfinished item whose conditions are met. Preserve valid evidence for unchanged work.

NEEDS_CONTEXT names missing information. Look up facts; route product decisions to the user and continue independent work. A repeated context request alone is not a blocker. Current user steering remains authoritative.

## Waiting and recovery

Work while asynchronous tools run. When idle, use event-driven waits within the host communication limits. Avoid tight polling. A wait timeout is not a process deadline.

Enforce command deadlines suited to expected duration. Inspect process/agent status and real outputs before interrupting: silence, elapsed time, or pending approval alone does not prove a stall.

After repeated failure without evidence, stop repeating that action, diagnose, and choose a different authorized approach. Reconcile files and confirm the old writer stopped before replacing it.

Local checkpoint labels never set native goal status. Preserve uncommitted, unmerged, and user-visible demo work. Remove only owned disposable resources once useful work exists elsewhere.
