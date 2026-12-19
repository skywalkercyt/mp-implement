# mp-implement

**English** | [中文](./README.zh-CN.md) | [日本語](./README.ja.md)

Implementation workflows for Claude Code, Kimi Code CLI, and Codex, built on [Matt Pocock's engineering skills](https://github.com/mattpocock/skills). Give the agent approved requirements, expose a usable result early, and continue through verification within the authority you grant.

## Choose an entry point

This repository contains **10 skills: 5 entry points and 5 support skills**. Choose by the environment controlling the work.

| Entry point | Start in | Execution model | Use it for |
|---|---|---|---|
| [`codex-mp-implement`](./skills/codex-mp-implement/SKILL.md) | **Codex** | Main session plus bounded native agents when useful | Approved requests, PRDs or tickets in Codex. Standalone version 4.2 |
| [`mp-implement`](./skills/mp-implement/SKILL.md) | Claude Code | Workflow for authorized commits, serial fallback otherwise | From approved requirements to a verified local result or authorized PR |
| [`kimi-mp-implement`](./skills/kimi-mp-implement/SKILL.md) | Kimi Code CLI | `Agent` / `AgentSwarm` | The existing Kimi pipeline |
| [`deepseek-mp-implement`](./skills/deepseek-mp-implement/SKILL.md) | **Claude Code**, calling Codex | Claude coordinates; `codex:rescue` and adversarial review delegate to Codex | The existing bridge-based route; not the direct Codex entry |
| [`mp-implement-issue`](./skills/mp-implement-issue/SKILL.md) | A host meeting the legacy skill's requirements | Single-issue loop with worktree and review dependencies | One already decomposed issue; compatibility with every harness is not established |

The five entry points use separate runtime files. The [December comparison](./docs/upstream-2026-12.md) explains how parent requirements, early demos, and checks after fixes apply to each route. See [compatibility](./docs/compatibility.md) for engine requirements.

## How the Codex entry works

Start with an approved request or PRD. Resolve linked tickets and parent constraints when applicable. Follow explicit project tracker requirements. Give implementers and reviewers the same source. Commit and push require explicit authorization.

Cohesive work stays in the main session with the user's selected model and effort. Independent exploration and meaningful review may use bounded subagents. The live tool schema governs delegation; if those tools are unavailable, implementation continues locally with an explicit review limitation.

The skill exposes a usable slice early and keeps working through the remaining criteria. Review and testing are proportionate to risk: fix demonstrated defects, defer unsupported enhancements, and reuse valid evidence for the same unchanged code state. A simulated demo cannot satisfy a required real integration. Time checkpoints prompt a progress review, not an automatic stop.

This entry does not require Workflow, fixed dual-review stages, a closing architecture pass, or another skill installation. The legacy routes continue to use their own phase, review, dependency, and human-checkpoint rules; the single-issue skill has its own consolidated two-axis review.

Use a pipeline for approved work with observable acceptance criteria. Resolve open product decisions first; a tiny edit can simply be a direct request to your agent.

## Install for your environment

Clone the repository and select the revision you reviewed before installing. For the 4.2 preview, add `--branch feat/codex-native-skill` after `git clone` while the branch is available. The default clone selects the default branch.

```sh
git clone https://github.com/skywalkercyt/mp-implement.git
cd mp-implement
```

Before copying, check whether the destination exists. Compare and back up an existing installation before updating it; preserve local edits. Do not copy the entire `skills/` tree into every CLI or link multiple CLI installations to the same runtime files.

### Codex directly

Follow the [standalone installation guide](./docs/install-codex.md) for PowerShell or POSIX commands. Copy only `skills/codex-mp-implement/` from a clone, or `codex-mp-implement/` from an extracted standalone package.

The independent installation convention here is `$CODEX_HOME/skills` (the user's `.codex/skills` when unset). Current public Codex documentation also describes `.agents/skills` discovery; the guide explains that distinction and the required discovery check. Install one independent copy into a directory your host actually discovers. No upstream skills, CLI changes, hooks, model configuration, or `config.toml` edits are required by this entry.

In Codex CLI or the IDE extension, select it through `/skills`, or mention it explicitly:

```text
$codex-mp-implement path/to/approved-prd.md
```

### Claude Code

Select `skills/mp-implement/` or `skills/deepseek-mp-implement/` and read its `SKILL.md`, engine references, and dependency list. Copy the selected entry, including companion files, and the bundled support directories it needs to a Claude Code skill directory such as `~/.claude/skills/` or the project's `.claude/skills/`.

Install the required upstream skills using [Matt's installation instructions](https://github.com/mattpocock/skills), and run `setup-matt-pocock-skills` where the selected route requires repository setup. The deepseek route additionally needs its existing `codex:rescue` / `codex:adversarial-review` bridge and the legacy worker files required by that bridge; arrange independent installed copies for each environment. This repository does not install the bridge.

```text
/mp-implement path/to/prd.md
/deepseek-mp-implement path/to/prd.md
```

Both commands above start in Claude Code. To start directly in Codex, use `codex-mp-implement`.

### Kimi Code CLI

Read `skills/kimi-mp-implement/SKILL.md` and its `phase3-swarm.md`. Install that directory, its declared upstream dependencies, and only the bundled support directories it needs into the skill location your Kimi environment discovers. Complete its repository setup and confirm the expected `Agent` / `AgentSwarm` tools are available.

```text
/kimi-mp-implement path/to/prd.md
```

### A single legacy issue

For `mp-implement-issue`, follow its own dependency list and confirm the target host supports its worktree and reviewer contracts before installing. Its portability has not been validated across all harnesses. In a configured legacy environment:

```text
/mp-implement-issue #42
```

## Bundled support skills

These five existing support skills are available to the legacy routes as their contracts require. They are not dependencies of `codex-mp-implement`.

- `using-git-worktrees` — isolated workspaces.
- `verification-before-completion` — evidence before completion claims.
- `requesting-code-review` and `receiving-code-review` — independent review and evidence-based handling of findings.
- `subagent-driven-development` — serial implementation when Workflow is unavailable or commits are outside the approved scope.

They were adapted from Jesse Vincent's [Superpowers](https://github.com/obra/superpowers) in mattpocock-skills style: plain Markdown, with attribution retained.

## Versions and validation

**Codex 4.2** keeps the standalone installation. The handoff records the model, reasoning effort, current action, remaining limits and resumption conditions. Check the latest permissions and evidence before continuing.

The [4.2 evaluation](./evals/codex-mp-implement/4.2.md) covers a direct PRD, handoffs and retry limits. See the [4.0 audit](./evals/codex-mp-implement/README.md) and [4.1 upstream review](./docs/upstream-2026-12.md) for earlier work. Multi-hour reliability remains unverified.

With Node.js 22 or newer, repository checks and packaging are:

```sh
npm ci --ignore-scripts
npm run validate
npm test
npm run pack:codex
```

CI runs static validation, packaging, and Node unit tests without LLM API calls. Packaging creates `dist/codex-mp-implement-4.2/`, containing the four-file runtime directory, `LICENSE`, `NOTICE.md`, and a standalone `INSTALL.md`. It does not upload or publish a release.

## Credits and license

[Matt Pocock](https://github.com/mattpocock/skills) supplies the engineering methodology; his writing is at [aihero.dev](https://www.aihero.dev/). [Jesse Vincent](https://github.com/obra/superpowers) supplies the origins of the five support skills. Both upstream projects are MIT-licensed. The orchestration and Codex adaptation are maintained here.

[MIT](./LICENSE) © skywalkercyt. See [NOTICE.md](./NOTICE.md) for attribution.
