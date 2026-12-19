# Compatibility and provenance

This repository contains **five entry points and five support skills**. Each host has a separate entry. The [December update](./upstream-2026-12.md) covers shared delivery rules and host-specific changes.

## Choose by the controlling session

| Entry | Controlling environment | Runtime and dependencies |
|---|---|---|
| [`codex-mp-implement`](../skills/codex-mp-implement/SKILL.md) | Codex directly | Self-contained instructions; uses available native tools and can continue locally without subagents. |
| [`mp-implement`](../skills/mp-implement/SKILL.md) | Claude Code | Workflow with authorized local commits. Use `subagent-driven-development` for serial delivery when Workflow or commit permission is unavailable. |
| [`kimi-mp-implement`](../skills/kimi-mp-implement/SKILL.md) | Kimi Code CLI | Kimi `Agent` / `AgentSwarm` contracts and its declared dependencies. |
| [`deepseek-mp-implement`](../skills/deepseek-mp-implement/SKILL.md) | Claude Code, delegating to Codex | Planning and coordination stay in Claude; its `codex:rescue` and `codex:adversarial-review` bridge must be available separately. |
| [`mp-implement-issue`](../skills/mp-implement-issue/SKILL.md) | A host satisfying the legacy skill's contracts | One already decomposed issue, worktree isolation, upstream/support skills, and its consolidated two-axis review. Compatibility with every harness has not been established. |

`codex-mp-implement` and `deepseek-mp-implement` are distinct choices. The first starts in Codex; the second starts in Claude Code. A Codex-native installation does not replace or supply the legacy bridge.

## Version boundaries

The original orchestration drew on **mattpocock/skills v1.1.0**. The December revision adopts selected upstream changes through **v1.3.2** and `6634aff3`. Workflow, AgentSwarm and the Codex bridge keep separate runtime contracts. A local Markdown tracker requires no remote writes.

**Codex 4.2** is maintained here. It adds direct requirements and recovery guidance to 4.1. Version 4.0 drew on Matt's v1.2.x engineering ideas and a local audit on **2026-09-07** using OpenAI Astra guidance. Version numbers identify this adaptation only.

| Concern | Codex-native 4.2 contract |
|---|---|
| Delivery | Start with the approved request or PRD. For a ticket, include the parent constraints. Share the first runnable result and continue through all criteria. |
| Scope and authority | Resolve repository facts and routine choices independently; preserve user authorization. Commit and push require explicit authorization. |
| Orchestration | Keep cohesive work in the main session. Use bounded independent agents when useful and available; missing delegation tools leave a disclosed review gap, not an automatic implementation blocker. |
| Models and tools | Preserve the user's selected model and effort, including Astra or a later selection. The live tool schema and supported inheritance rules take precedence over stale model routing or assumed parameters. |
| Review | Seek focused independent review for meaningful changes where available. Fix evidenced defects to convergence and defer unsupported enhancements; do not duplicate review of an unchanged diff. |
| Verification | Use checks proportionate to risk and meet project requirements. Reuse valid evidence for the same unchanged state; synthetic results do not satisfy real integration criteria. |
| Recovery | Keep the current action, authority, model, effort, remaining limits and exact resume condition together. Check live evidence before resuming. Use native progress controls and create a goal only when requested. |
| Dependencies | The four runtime files are sufficient. Workflow, fixed dual-review stages, a closing architecture pass, and upstream skill installation are not prerequisites of this entry. |

Read the [Codex skill](../skills/codex-mp-implement/SKILL.md), [runtime reference](../skills/codex-mp-implement/references/codex-runtime.md), and [delegation briefs](../skills/codex-mp-implement/references/agent-prompts.md) for the complete contract.

## Installation boundary

Use the [standalone Codex installation guide](./install-codex.md) to copy only the selected runtime directory. It covers `$CODEX_HOME/skills` (defaulting to the user's `.codex/skills`) as the independent installation convention and explains the discovery check required for hosts using a different location. Current [OpenAI skill documentation](https://learn.chatgpt.com/docs/build-skills) lists `$HOME/.agents/skills` for personal discovery and documents `$skill` / `/skills` invocation.

For **4.0**, on **2026-09-11**, a read-only `skills/list` request with `forceReload: true` to Codex CLI app-server **0.153.4** on **Windows 10.0.19045** discovered `$CODEX_HOME/skills/codex-mp-implement/SKILL.md` as `enabled: true`, `scope: user`, loaded the display name and default prompt from `agents/openai.yaml`, and reported **0 errors**. The check started no model turn and changed no configuration. This records one tested environment; it does not establish a minimum supported version or guarantee discovery in other hosts.

For **4.1**, on **2026-12-19** we copied the four packaged runtime files into an isolated temporary `$CODEX_HOME/skills/codex-mp-implement/` on Windows. The files matched the built package byte for byte. Codex CLI **0.153.4** app-server returned one matching enabled user skill with the expected name and prompt, and zero discovery errors. No model turn ran. This confirms discovery using the standard user directory in that environment. It does not test a different CLI, a desktop runtime, or a full implementation.

For **4.2**, on **2026-12-19** we checked all seven package files against their sources. Codex CLI **0.153.4** on Windows discovered one enabled user skill with the expected prompt and zero errors in a temporary user directory. The [4.2 implementation and recovery exercise](../evals/codex-mp-implement/4.2.md) ran separately in fresh GPT-6.3 Astra sessions with Persistent effort.

Keep installations independent across CLI environments. Do not copy the entire repository into both skill directories or link both CLIs to the same runtime files. This installation makes no changes to `config.toml`, hooks, CLI binaries, model configuration, or other installed skills.

For a legacy entry, read its inter-skill composition and engine reference, then install the upstream and bundled support directories it actually requires. Use the [upstream installation instructions](https://github.com/mattpocock/skills) for those dependencies. In routes that require `setup-matt-pocock-skills`, complete that repository setup. The Codex-native dependency policy does not waive legacy requirements.

## Evidence and limits

The [archived evaluation notes](../evals/codex-mp-implement/README.md) and [scenario data](../evals/codex-mp-implement/scenarios.json) record the 4.0 Astra/high audit. It compared eight simulated before/after decisions.

1. A self-imposed time checkpoint while a small real fix remains.
2. Implementation when delegation tools are unavailable.
3. Preserving the selected model and effort during isolated delegation.
4. Further fixes for demonstrated defects while deferring speculative enhancements.
5. Looking up repository facts after repeated `NEEDS_CONTEXT` reports.
6. Splitting local tasks without changing approved scope or authorization.
7. Reusing valid verification evidence for an unchanged code state.
8. Distinguishing a simulated demo from required real integration.

One additional focused check covered proportionate verification for low-impact delegated changes: a static wording change does not require invented red/green tests, while existing project checks still apply.

The [December review](./upstream-2026-12.md) covers the 4.1 decisions. CI validates files, stages the package and runs Node tests with simulated host and reviewer responses. It makes no LLM API calls. Short local exercises do not establish multi-hour reliability or cross-host compatibility.

## Attribution

The methodology builds on [Matt Pocock's skills](https://github.com/mattpocock/skills). The five legacy support skills were adapted from Jesse Vincent's [Superpowers](https://github.com/obra/superpowers). Both are MIT-licensed; see [NOTICE.md](../NOTICE.md) and [LICENSE](../LICENSE).
