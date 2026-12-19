# mp-implement

[English](./README.md) | **中文** | [日本語](./README.ja.md)

面向 Claude Code、Kimi Code CLI 和 Codex 的实现工作流，基于 [Matt Pocock 的工程技能集](https://github.com/mattpocock/skills)。把已批准的需求交给 agent，尽早交付可用结果，并在授权范围内推进到验证完成。

## 选择入口

本仓库包含 **10 个技能：5 个入口、5 个支持技能**。按负责控制任务的运行环境选择。

| 入口 | 从哪里启动 | 执行方式 | 适用场景 |
|---|---|---|---|
| [`codex-mp-implement`](./skills/codex-mp-implement/SKILL.md) | **Codex** | 主会话推进，需要时使用有明确边界的原生子代理 | 在 Codex 内直接实现已批准的 spec 或多步任务；独立的本地 v4.1 |
| [`mp-implement`](./skills/mp-implement/SKILL.md) | Claude Code | 允许提交时可用 Workflow，否则按顺序执行 | 从已确认的需求到可验证的本地结果，获授权后可交付 PR |
| [`kimi-mp-implement`](./skills/kimi-mp-implement/SKILL.md) | Kimi Code CLI | `Agent` / `AgentSwarm` | 现有 Kimi 流水线 |
| [`deepseek-mp-implement`](./skills/deepseek-mp-implement/SKILL.md) | **Claude Code**，调用 Codex | Claude 协调，通过 `codex:rescue` 和对抗性评审委托 Codex | 现有桥接路线；不是直接在 Codex 中启动的入口 |
| [`mp-implement-issue`](./skills/mp-implement-issue/SKILL.md) | 满足旧技能要求的宿主 | 单 issue 回路，依赖 worktree 和评审能力 | 已拆解的单个 issue；尚未确认兼容所有运行环境 |

5 个入口分别维护自己的运行文件。[12 月升级对照](./docs/upstream-2026-12.md)说明了如何继承父需求、尽早交付可用结果，以及修复后怎样复核范围。各运行环境的要求见[兼容性说明](./docs/compatibility.md)。

## Codex 入口如何工作

`codex-mp-implement` 记录验收标准、非目标、首个可运行切片和验证命令。它自行查明仓库事实、处理常规实现选择，沿用已有授权，只对实质影响产品、风险或权限的缺失决策提问。commit 和 push 需要明确授权。

紧密相关的实现留在主会话，保持用户选择的模型与推理强度。独立探索和有意义的评审可以使用边界明确的子代理。委派以当前工具 schema 为准；工具不可用时继续本地实现，并说明独立评审缺口。

技能会尽早展示可用切片，再继续完成其余验收标准。评审与测试根据风险安排：修复有证据的缺陷，暂缓没有依据的增强，复用同一未变代码状态下的有效证据。模拟 demo 不能满足真实集成要求；时间检查点用于复盘进度，不自动结束任务。

这个入口不要求 Workflow、固定双审、收尾架构巡检或安装其他技能。旧路线仍遵守各自的阶段、评审、依赖和人工检查点；单 issue 技能保留自己的集中双轴评审。

适合使用流水线的是已批准、具有可观察验收标准的工作。产品决策尚未明确时先对齐；很小的修改可以直接交给 agent。

## 按环境安装

安装前请选定已经审阅的版本。普通克隆会取默认分支。要使用 4.1 预览版，可在分支仍可用时，在下方 `git clone` 后加上 `--branch feat/codex-native-skill`。

```sh
git clone https://github.com/skywalkercyt/mp-implement.git
cd mp-implement
```

复制前先确认目标是否存在。更新已有安装前先比较、备份，保留本地修改。不要把整个 `skills/` 树复制到每套 CLI，也不要让多套 CLI 链接到同一份运行文件。

### 直接在 Codex 中运行

按[独立安装指南](./docs/install-codex.md)中的 PowerShell 或 POSIX 命令操作。从 clone 中只复制 `skills/codex-mp-implement/`；从解压后的独立包中只复制 `codex-mp-implement/`。

本说明采用 `$CODEX_HOME/skills` 作为独立安装约定，未设置时使用当前用户的 `.codex/skills`。当前 Codex 公共文档也描述了 `.agents/skills` 发现路径；指南解释了两者差异和必须进行的发现检查。只在当前宿主实际读取的位置安装一份独立副本。这个入口不要求上游技能、CLI 变更、hooks、模型配置或 `config.toml` 修改。

在 Codex CLI 或 IDE 扩展中通过 `/skills` 选择，或在提示词里明确提及：

```text
$codex-mp-implement path/to/approved-prd.md
```

### Claude Code

选择 `skills/mp-implement/` 或 `skills/deepseek-mp-implement/`，阅读其 `SKILL.md`、引擎参考和依赖清单。将所选入口连同附带文件，以及它需要的支持技能目录，复制到 Claude Code 的技能目录，例如 `~/.claude/skills/` 或项目内的 `.claude/skills/`。

按 [Matt 的安装说明](https://github.com/mattpocock/skills)安装所需上游技能；所选路线要求仓库 setup 时，运行 `setup-matt-pocock-skills`。deepseek 路线还需要原有 `codex:rescue` / `codex:adversarial-review` 桥接能力和该桥接要求的旧 worker 文件；各环境分别保留独立安装副本。本仓库不负责安装这套桥接。

```text
/mp-implement path/to/prd.md
/deepseek-mp-implement path/to/prd.md
```

以上两条命令都从 Claude Code 启动。直接在 Codex 中工作时，选择 `codex-mp-implement`。

### Kimi Code CLI

阅读 `skills/kimi-mp-implement/SKILL.md` 和其 `phase3-swarm.md`。将该目录、它声明的上游依赖，以及它需要的支持技能目录安装到当前 Kimi 环境能发现的位置。完成该路线要求的仓库 setup，并确认预期的 `Agent` / `AgentSwarm` 工具可用。

```text
/kimi-mp-implement path/to/prd.md
```

### 单个旧版 issue

使用 `mp-implement-issue` 时，按其自己的依赖清单安装，并先确认目标宿主满足 worktree 和 reviewer 约定。尚未完成所有运行环境的移植验证。在已配置好的旧环境中调用：

```text
/mp-implement-issue #42
```

## 捆绑的支持技能

以下 5 个现有支持技能按旧路线各自的约定使用，不是 `codex-mp-implement` 的依赖。

- `using-git-worktrees`：隔离工作区。
- `verification-before-completion`：完成声明之前先提供证据。
- `requesting-code-review` 和 `receiving-code-review`：独立评审，以及依据证据处理发现。
- `subagent-driven-development` 在 Workflow 不可用或没有提交授权时提供串行执行流程。

它们改编自 Jesse Vincent 的 [Superpowers](https://github.com/obra/superpowers)，采用 mattpocock-skills 风格的纯 Markdown，并保留归属说明。

## 版本与验证

**Codex 4.1** 是本仓库维护的版本。这次选择性吸收了 Matt 的 **v1.3.2** 和之后截至 `6634aff3` 的改动。Codex 入口仍可独立安装，沿用你选择的模型和推理强度。

[9 月审计](./evals/codex-mp-implement/README.md)覆盖 4.0 的 8 个 Astra/high 模拟场景和 1 个专项检查。[12 月对照](./docs/upstream-2026-12.md)和工作流测试验证了具体决策和失败场景。尚未跑过真实的多小时端到端任务。

使用 Node.js 22 或更新版本执行仓库检查与打包：

```sh
npm ci --ignore-scripts
npm run validate
npm test
npm run pack:codex
```

CI 只运行静态验证、打包和 Node 单元测试，不调用 LLM API。打包输出 `dist/codex-mp-implement-4.1/`，其中包含由 4 个文件组成的运行目录、`LICENSE`、`NOTICE.md` 和可独立阅读的 `INSTALL.md`。该命令不会上传或发布 release。

## 致谢与许可证

工程方法论来自 [Matt Pocock](https://github.com/mattpocock/skills)，他的文章见 [aihero.dev](https://www.aihero.dev/)。5 个支持技能的思想源自 [Jesse Vincent](https://github.com/obra/superpowers)。两个上游项目都采用 MIT 许可证；编排层和 Codex 改编由本项目维护。

[MIT](./LICENSE) © skywalkercyt。归属说明见 [NOTICE.md](./NOTICE.md)。
