# Codex execution and recovery

Consult this for delegation, workspace isolation, and long-run recovery. The live tool schema is authoritative.

## Delegation and models

Keep cohesive work in the main session. Delegate bounded independent exploration or review alongside useful local work. Missing tools mean local execution with an honest review limitation, not RUNTIME_BLOCKED or a foreign agent CLI.

Give each independent ticket or review a fresh context when available (fork_turns set to none). Pass the ticket and parent constraints, accessible source pointers, working directory, allowed actions and expected evidence. Resume the same worker for targeted fixes when useful. Context isolation does not isolate files.

Preserve the user's selected model and effort, including Astra or a later selection, and explicit per-role choices. For isolated dispatches, forward the effective selection when supported. Omit parameters only when the runtime confirms intended inheritance. Never silently route reasoning work to an older/cheaper model. If a requested model is unavailable, explain the limitation and continue useful local work.

Use available spawn/followup/message/list/interrupt tools according to their descriptions. Reuse the original implementer for fixes where practical. Do not duplicate active writers. Workers ask the controller for additional delegation instead of creating duplicate review seats.

## Workspace ownership

Inspect repository/worktree identity, instructions, and existing changes. Reuse assigned isolation and follow project policy. When a worktree preference is missing, obtain consent before creating one. A sandbox denial calls for the normal approval mechanism, not a move into another session's checkout.

Assign one writer per mutable checkout or shared artifact. Concurrent implementation needs independent workspaces, stable interfaces, and an integration owner. Respect live capacity instead of forcing maximum parallelism or a fixed worker count.

Record a start SHA and pre-existing changes before edits. In Git inspect the commit list from that SHA, git diff <start-sha>, git diff --cached <start-sha>, git diff and git ls-files --others --exclude-standard. Read relevant new files. For branch comparisons first resolve the intended merge base. For a non-Git workspace compare against the available pre-edit snapshot. Report missing evidence instead of treating an empty committed diff as a pass.

For parallel delivery, identify one integration owner and a common integration tip. Verify a new checkout starts at that exact SHA. Reconcile pre-existing work without resetting it. Reconcile newer changes before integration. Verify the combined behavior before unblocking dependents. Sequential work in one isolated checkout suffices without commit authorization.

## Durable progress

Reuse the existing progress file. For work needing recovery, keep one checkpoint in the project's established scratch/run location. Avoid redundant report trees and configuration or hook edits.

Record timestamp, spec and ticket pointers, authorization, workspace/base, completed criteria and evidence, current owner, unresolved findings, next action and runnable entry. Redact secrets. On resume re-read changed specs and verify branch, issue and PR state before relying on old claims.

Register delegated actions before dispatch, record returned identities, and include final review/integration actions. On resume, reconcile the checkpoint with live agents, files/diffs, and evidence. Carry forward the latest approval scope and remaining retry budget. Resume the first unfinished action. Never replay a completed action or force context clearing.

NEEDS_CONTEXT names missing information. Look up facts; route product decisions to the user and continue independent work. A repeated context request alone is not a blocker. Current user steering remains authoritative.

## Waiting and recovery

Work while asynchronous tools run. When idle, use event-driven waits within the host communication limits. Avoid tight polling. A wait timeout is not a process deadline.

Enforce command deadlines suited to expected duration. Inspect process/agent status and real outputs before interrupting: silence, elapsed time, or pending approval alone does not prove a stall.

After repeated failure without evidence, stop repeating that action, diagnose, and choose a different authorized approach. Reconcile files and confirm the old writer stopped before replacing it.

Local checkpoint labels never set native goal status. Preserve uncommitted, unmerged, and user-visible demo work. Remove only owned disposable resources once useful work exists elsewhere.
