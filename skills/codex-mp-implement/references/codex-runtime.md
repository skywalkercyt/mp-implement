# Codex execution and recovery

Consult this for delegation, workspace isolation, and long-run recovery. The live tool schema is authoritative.

## Delegation and models

Keep cohesive work in the main session. Delegate bounded independent exploration or review alongside useful local work. Missing tools mean local execution with an honest review limitation, not RUNTIME_BLOCKED or a foreign agent CLI.

For a self-contained worker or independent reviewer, prefer clean context: fork_turns set to none when supported, with task/source pointers, constraints, workspace, and expected output. This does not isolate files.

Preserve the user's selected model and effort, including Astra or a later selection, and explicit per-role choices. For isolated dispatches, forward the effective selection when supported. Omit parameters only when the runtime confirms intended inheritance. Never silently route reasoning work to an older/cheaper model. If a requested model is unavailable, explain the limitation and continue useful local work.

Use available spawn/followup/message/list/interrupt tools according to their descriptions. Reuse the original implementer for fixes where practical. Do not duplicate active writers. Workers ask the controller for additional delegation instead of creating duplicate review seats.

## Workspace ownership

Inspect repository/worktree identity, instructions, and existing changes. Reuse current isolation and established policy; honor prior consent. A sandbox denial calls for the normal approval mechanism, not a move into another session's checkout.

Assign one writer per mutable checkout or shared artifact. Concurrent implementation needs independent workspaces, stable interfaces, and an integration owner. Respect live capacity instead of forcing maximum parallelism or a fixed worker count.

Without commits, reviews include staged, unstaged, and new files. Use snapshots or host diff facilities to identify cumulative and fix-only changes; HEAD alone cannot identify an uncommitted state. Integrate branches only under existing authorization. Sequential work in one isolated checkout is sufficient when commits are unauthorized.

## Durable progress

Reuse the existing progress file. For work needing recovery, keep one checkpoint in the project's established scratch/run location. Avoid redundant report trees and configuration or hook edits.

Record source/constraints/authorization, workspace, model, completed criteria/evidence, current action and agent owner, unresolved findings, next action, and runnable entry. Keep bulky evidence in files.

Register delegated actions before dispatch, record returned identities, and include final review/integration actions. On resume, reconcile the checkpoint with live agents, files/diffs, and evidence. Continue the first unfinished action; do not replay completed work or force clear/compaction.

NEEDS_CONTEXT names missing information. Look up facts; route product decisions to the user and continue independent work. A repeated context request alone is not a blocker. Current user steering remains authoritative.

## Waiting and recovery

Work while asynchronous tools run. When idle, use event-driven waits within host communication limits, at most 60 seconds here. Avoid tight polling. A wait timeout is not a process deadline.

Enforce command deadlines suited to expected duration. Inspect process/agent status and real outputs before interrupting: silence, elapsed time, or pending approval alone does not prove a stall.

After repeated failure without evidence, stop repeating that action, diagnose, and choose a different authorized approach. Reconcile files and confirm the old writer stopped before replacing it.

Local checkpoint labels never set native goal status. Preserve uncommitted, unmerged, and user-visible demo work. Remove only owned disposable resources once useful work exists elsewhere.
