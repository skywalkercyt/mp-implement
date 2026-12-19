# December 2026 upstream review

本次对照覆盖 9 月基线到 12 月 19 日的 161 个上游提交，其中 70 个在 v1.3.2 发布之后。仓库选择性吸收了与实现、评审和交付相关的变化。Codex 4.1 保持独立安装，沿用当前模型和推理强度。首条主路径可运行时就给出入口和观察结果，然后继续完成约定的验收项。质量修复引入了额外功能时，Claude 工作流会拦下这次交付。下方 6 项是规则对照，未进行真实的多小时压力测试。

## Scope and sources

The [upstream comparison](https://github.com/mattpocock/skills/compare/3cca18b368ae95cdbdebbff572ccafa662551015...6634aff3416b6cd9cc6ac825ab68349096ff35eb) spans the last snapshot available for our September review (`3cca18b3`, September 4) through `6634aff3` on December 19. The 161 commits include merges and unrelated skills. We used the [v1.3.0 release](https://github.com/mattpocock/skills/releases/tag/v1.3.0), [v1.3.2 release](https://github.com/mattpocock/skills/releases/tag/v1.3.2) and the 70 commits after v1.3.2. The links below pin the later snapshot. **4.1** is our Codex package version.

| Upstream change | Choice in this repository |
| --- | --- |
| [implement-spec](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/implement-spec/SKILL.md) coordinates ready tickets in isolated worktrees on an integration branch. | Use actual open blockers. Start with the shortest path to a working example. Share it before unrelated slow work. For a shared branch, check its tip and verify the combined result. Codex may keep a cohesive change in its main session. |
| [implement](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/implement/SKILL.md) fetches a ticket and its spec. [to-tickets](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/to-tickets/SKILL.md) uses real parent and dependency links. | Keep parent constraints and exclusions while limiting a single ticket to its own behavior. Resolve project and owner before any authorized remote write. Support local Markdown trackers. |
| [domain-modeling](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/domain-modeling/SKILL.md) and [repository setup](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/setup-matt-pocock-skills/SKILL.md) use GLOSSARY.md and GLOSSARY-MAP.md. | Follow the project's configured pointers. Read old CONTEXT files only for genuine domain definitions. Preserve unrelated notes. |
| [TDD](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/tdd/SKILL.md) checks simulated responses against an independent source. | Verify errors, status codes and side effects at the public boundary. Explain what remains untested. A simulation cannot satisfy a real integration requirement. |
| [code-review](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/code-review/SKILL.md) uses project standards and covers uncommitted changes. | Include the full session change and relevant new files. Review against both requirements and standards. Recheck cumulative scope after fixes. Keep existing user edits separate. |
| [pr](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/pr/SKILL.md), [retro](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/engineering/retro/SKILL.md) and [handoff](https://github.com/mattpocock/skills/blob/6634aff3416b6cd9cc6ac825ab68349096ff35eb/skills/productivity/handoff/SKILL.md) separate delivery, learning and resumption. | Include evidence and impact in authorized PRs. Keep retrospectives optional. Date recovery notes and check the current branch and working state when resuming. |

## Local decisions

- The [Codex entry](../skills/codex-mp-implement/SKILL.md) works with its four runtime files. It retains the user's model choice and the host's available tools. An independent review can use a fresh context. There is no mandatory second orchestration layer.
- The [Claude Workflow](../skills/mp-implement/phase3-workflow.md) route requires permission for local commits. Its serial fallback can work without commits. [Kimi](../skills/kimi-mp-implement/phase3-swarm.md) has its own execution and reporting rules. The [bridge](../skills/deepseek-mp-implement/SKILL.md) leaves authorized publication to its Claude controller.
- We kept repository policy on explicit commits, pushes and merges. We do not automatically reset worktrees, close the parent spec, change installed skills, or run an architecture pass after delivery. Upstream plugin installation, the setup wizard and unrelated productivity skills stay outside this package.

## Six decision checks

Two fresh readers assessed the same six situations against the 4.0 snapshot (`4608c02`) and the updated instructions. These were qualitative decisions. They measure which actions the files direct, with no model score or elapsed-time claim.

| Scenario | Earlier reading | Updated decision |
| --- | --- | --- |
| A ticket omits a parent data-retention rule. CONTEXT.md contains agent notes. | A reader had to infer which constraints and vocabulary applied. | Keep the parent's zero-retention constraint. Follow the glossary map. Leave the notes alone. |
| A mock returns 200 when the service contract says 409. | The instructions covered boundaries and expected values. The mock itself could still drift. | Correct the mismatch before relying on the test. Report any missing real integration check. |
| Two commits plus staged, unstaged, new and unrelated pre-existing files. | Separate rules covered committed or local work. | Review both commits and every related pending change against the spec and CONTRIBUTING.md. Exclude unrelated edits. |
| A quality fix introduces an unrequested compatibility layer. | The Claude template could return READY after only another quality pass. | Recheck the original scope. A reported extra returns SPEC_STUCK before verification. |
| A demo works while slow optional work remains. | Codex already prioritized the demo. A Claude wave could delay it. | Smoke and show the working path before independent slow work. Finish agreed criteria and defer unsupported refactors. |
| The tracker is local, with no request to publish. | Some routes still required a PR or architecture review. | Retain a usable local result, report evidence and gaps, and leave PRs, retrospectives and architecture changes out. |

The [4.1 discovery check](./compatibility.md) used the packaged files with an isolated Codex CLI user directory. The Claude template tests include a nonzero command exit under a successful summary and an exhausted allowance shared across review stages. The controller checks the underlying results for contradictions.

The [workflow tests](../test/workflow.test.mjs) execute the actual JavaScript template with simulated host and agent responses. The [package tests](../test/skills.test.mjs) use temporary repositories. Neither suite invokes a paid model or demonstrates multi-hour reliability. The [September Astra audit](../evals/codex-mp-implement/README.md) applies to 4.0 only.
