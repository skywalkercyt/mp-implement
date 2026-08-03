# mp-implement

[English](./README.md) | **中文** | [日本語](./README.ja.md)

**面向编码智能体的 AFK 实现流水线**——把 spec 交给 agent，你去忙别的，回来时 PR 已合并。

基于 [Matt Pocock 的工程技能集](https://github.com/mattpocock/skills)构建。我们站在巨人的肩膀上——完整致谢见文末。

---

## 这是什么

[Matt Pocock 的技能集](https://github.com/mattpocock/skills)教编码智能体像真正的工程师一样工作：动手之前先通过追问对齐需求（grilling）、写出 spec、拆成 tracer-bullet 式的 ticket、以 TDD 一次实现一片、用紧凑的反馈回路诊断 bug、合并前先评审。这些技能刻意保持小巧、可组合、**由人驱动**——由你亲手把它们串成一条链：

```
/grill-with-docs → /to-spec → /to-tickets → /implement → /code-review
```

**`mp-implement` 是这条链的 AFK 压缩版。** 你给它一份 PRD 或设计文档；它把输入规范化为 canonical spec、拆解成垂直切片，然后驱动**一波接一波的并行子代理**——每个切片在独立的 git worktree 里以 TDD 方式实现，经过 spec 合规评审、多透镜质量评审、以及要求新鲜命令输出作为证据的验证闸门，然后合并——整个过程你可以完全离开。它只在少数几个显式的人类检查点（HITL checkpoint）停下来。

Matt 刻意*不做*这一层（他的立场是"用户保持控制权，而不是 agent"）。本仓库填补的正是那些你*就想*把整个 feature 委托出去的时刻。两层是组合关系：**本仓库依赖 Matt 的技能集，并全面建立在其纪律之上。**

## 包含的技能

| 技能 | 运行环境 | 引擎 | 适用场景 |
|---|---|---|---|
| **`mp-implement`** | Claude Code | Workflow 工具（结构化输出子代理；不可用时回退到 `subagent-driven-development`） | 完整 PRD → 合并的代码，全程 AFK |
| **`kimi-mp-implement`** | Kimi Code CLI | `AgentSwarm` 分阶段 swarm + report-block 契约 | 同一条流水线，跑在 Kimi Code 上 |
| **`deepseek-mp-implement`** | Claude Code + Codex | 规划留在会话内，实现委托给 Codex（`codex:rescue` + 对抗性评审） | 当你更想用 Codex 做执行引擎 |
| **`mp-implement-issue`** | 任意 | 每个切片一条子代理链 | 手动驱动单个已拆好的 issue："implement #42" |

四个技能跑的是同一套方法论和同一组 HITL 检查点。已同步至上游 [mattpocock/skills](https://github.com/mattpocock/skills) **v1.1.0**（2026-07）。

## 什么时候用——什么时候不要用

**适合用：**

- 你有一份**成文的 spec**（PRD、设计文档、详细的 issue），里面有真正的验收标准，你希望它被端到端实现，不需要你守着。
- 工作能拆成**若干基本独立的切片**——并行 wave 正是这个引擎的意义所在。
- 你的仓库有**测试和快速的反馈回路**——验证闸门要站在它们之上。
- 两种合并策略你都能接受其一：**auto-merge**（机器闸门把关，适合个人仓库），或 **await-review**（PR 攒起来等你批量审）。

**不适合用：**

- 问题还在雾里——先跑 Matt 的 [`/wayfinder`](https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md) 或 `/grill-with-docs`，拿着 spec 再回来。（流水线自己在检查点 2 也会这么告诉你。）
- 你想在落地前亲眼看到每一个 diff——那就手动走 Matt 的链，那正是它的设计场景。
- 仓库没有测试——验证闸门将无处立足。
- 只是一行修复——直接让 agent 改就好。

## 工作原理

```
[Phase 0]   检查 setup（issue tracker、标签、领域文档）
[Phase 0.5] 输入规范化 → tracker 上的 spec          ── 太模糊/太稀疏时 HITL
[Phase 1]   领域对齐（CONTEXT.md、ADR）             ── 缺词汇表时 HITL
[Phase 2]   拆成垂直切片 + 合并策略                  ── HITL：你批准切片方案
[Phase 3]   按 wave 做 AFK 实现：
              每个切片在独立 worktree 中：
                TDD 实现 → spec 合规评审 ⇄ 修复回路
                         → 多透镜质量评审 ⇄ 修复回路
                         → 验证闸门（新鲜、逐字的测试输出）
              然后收割 → PR → 按策略合并 → 下一个 wave
[Phase 4]   收尾卫生（架构巡检、ADR、报告）
```

让 AFK 不出事的安全栏：

- **运行清单（run manifest）**——每个 worktree、分支、agent、PR 在派发前先登记；清理严格限定在清单范围内，并行会话互不踩踏。
- **合并前两轮评审，顺序固定**——先 spec 合规，后代码质量（带 Fowler 坏味基线）；两者是不同的失效模式，不能互相替代。修复会回到原实现者（保住它的上下文），且每次修复必被重审。
- **验证闸门**——没有新鲜的逐字命令输出，任何切片都不算完成。没有证据的主张一律视为无效。
- **8 个显式 HITL 检查点**——缺 setup、输入太稀疏、缺词汇表、切片批准 + 合并策略、无法消解的歧义、承重接口变更、卡死的 agent、架构候选项。检查点之间：不停顿。
- **升级优于猜测**——子代理中途不能提问；它们报告 `BLOCKED` 并附上事实，而不是编造答案。

## 安装

**1. 安装上游技能集（必需依赖）：**

```bash
# Claude Code（官方插件市场）
claude plugins install mattpocock-skills

# Codex / Kimi Code / 其他 agent
npx skills@latest add mattpocock/skills
```

确保其中包含 `setup-matt-pocock-skills`。

**2. 安装本仓库的技能：**

克隆本仓库，把 `skills/` 下的目录复制到你的 agent 所读取的技能目录（例如 `~/.claude/skills/`、`~/.agents/skills/`，或项目的 `.claude/skills/`）。四个 `*-mp-implement*` 技能是入口；其余五个是捆绑的依赖（见下文）。

**3. 每个工作仓库跑一次：** `/setup-matt-pocock-skills`（来自 Matt 的技能集），让流水线知道你的 issue tracker、triage 标签和领域文档布局。

**4. 开始 AFK：**

```
/mp-implement path/to/prd.md        # Claude Code
/kimi-mp-implement path/to/prd.md   # Kimi Code CLI
/deepseek-mp-implement path/to/prd.md   # 以 Codex 为执行引擎
/mp-implement-issue #42             # 手动驱动单个切片
```

## 捆绑的支持技能

Matt 的技能集刻意不覆盖 worktree 自动化、验证闸门和评审反馈处置，因此本仓库捆绑了五个填补这些空缺的支持技能。其纪律思想源自 Jesse Vincent 的 [Superpowers](https://github.com/obra/superpowers)（MIT），但每一个都已**用 mattpocock-skills 风格从头重写**——leading words 加关键规则，没有红旗表、没有 hooks、没有插件机械，只是 agent 按需阅读的纯 markdown：

- `using-git-worktrees` —— 每个切片的独立工作区
- `verification-before-completion` —— "先证据、后主张"的诚实闸门
- `requesting-code-review` / `receiving-code-review` —— 派发评审者、以及不做表演式认同地处理反馈
- `subagent-driven-development` —— Workflow 工具不可用时的回退 Phase 3 引擎

## 与上游的关系

本仓库跟踪 [mattpocock/skills](https://github.com/mattpocock/skills) 并定期同步（当前为 **v1.1.0**）。同步策略——参考上游自身随模型变强的演进方式：

- **吸收**上游的锐化：`to-spec`/`to-tickets`/`diagnosing-bugs` 词汇、seam 优先的测试、反同义反复测试（tautological test）、Fowler 坏味基线、facts-vs-decisions 的 grilling 分离、原生阻塞边（native blocking edges）、wide-refactor 的 expand–contract。
- **丢弃**已被更强模型内化的 harness 技巧：逐步复述的 TDD 解说、钉死的模型层级、不可验证的仪式。
- **保留**只有 AFK 流水线需要、上游刻意不提供的东西：wave、worktree、运行清单、顺序固定的双评审闸门、验证闸门、HITL 检查点体系。

## 致谢

- **[Matt Pocock](https://github.com/mattpocock)**——整套方法论（grilling、spec、ticket、seam 上的 TDD、bug 诊断、代码评审、深模块）全部来自他的 [skills 仓库](https://github.com/mattpocock/skills)（MIT）。他在 [aihero.dev](https://www.aihero.dev/) 上持续阐述背后的思考。如果你只从本仓库拿走一样东西，请拿走他的技能集——本项目是叠加其上的自动化层，而不是替代品。
- **[Jesse Vincent](https://github.com/obra)**——五个捆绑的支持技能改写自 [Superpowers](https://github.com/obra/superpowers)（MIT）。

我们站在巨人的肩膀上。编排层如有错误，责任在我们。

## 许可证

[MIT](./LICENSE) © skywalkercyt。上游归属见 [NOTICE.md](./NOTICE.md)。
