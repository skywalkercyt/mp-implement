# mp-implement

[English](./README.md) | [中文](./README.zh-CN.md) | **日本語**

**コーディングエージェントのための AFK 実装パイプライン**——spec をエージェントに渡して席を外し、戻る頃には PR がマージされている、そんな使い方のためのスキル群です。

[Matt Pocock のエンジニアリングスキル集](https://github.com/mattpocock/skills) の上に構築しています。巨人の肩の上に立つものです——クレジットは末尾に記載しています。

---

## これは何？

[Matt Pocock のスキル集](https://github.com/mattpocock/skills)は、コーディングエージェントに本物のエンジニアのように働かせます。実装前に人間をグリル（質問責め）して要件を詰め、spec を書き、tracer-bullet 型の ticket に分解し、TDD で一枚ずつ実装し、タイトなフィードバックループでバグを診断し、マージ前にレビューする。これらは意図的に小さく、組み合わせ可能で、**人間が駆動する**設計です——スキルをチェーンとしてつなぐのはあなた自身です：

```
/grill-with-docs → /to-spec → /to-tickets → /implement → /code-review
```

**`mp-implement` はこのチェーンの AFK 圧縮版です。** PRD や設計ドキュメントを渡すと、入力を canonical spec に正規化し、垂直スライスへ分解し、**並列サブエージェントの wave** を駆動します。各スライスは独立した git worktree で TDD 実装され、spec 適合レビュー、多レンズ品質レビュー、新鮮なコマンド出力を証拠として要求する検証ゲートを経て、マージされます——あなたが席を外している間に。停止するのは、明示的な人間チェックポイント（HITL checkpoint）の上だけです。

Matt は意図的にこの層を作ってい*ません*（彼のスタンスは「エージェントではなくユーザーがコントロールする」）。本リポジトリは、feature 全体をまるごと委任*したい*場面のギャップを埋めます。両者は補完関係にあります——**本リポジトリは Matt のスキル集に依存し、その規律の上に全面的に乗っています。**

## 含まれるスキル

| スキル | ハーネス | エンジン | 用途 |
|---|---|---|---|
| **`mp-implement`** | Claude Code | Workflow ツール（構造化出力エージェント。利用不可時は `subagent-driven-development` にフォールバック） | PRD 全体 → マージ済みコード、完全 AFK |
| **`kimi-mp-implement`** | Kimi Code CLI | `AgentSwarm` ステージ swarm + report-block 契約 | 同じパイプラインを Kimi Code で |
| **`deepseek-mp-implement`** | Claude Code + Codex | 計画はセッション内、実装は Codex へ委任（`codex:rescue` + アドバーサリアルレビュー） | Codex を実行エンジンにしたい場合 |
| **`mp-implement-issue`** | 任意 | スライスごとに 1 本のサブエージェントチェーン | 分解済みの単一 issue を手動駆動：「implement #42」 |

4 つすべてが同じ方法論と同じ HITL チェックポイントで動きます。上流 [mattpocock/skills](https://github.com/mattpocock/skills) **v1.1.0**（2026-07）に同期済みです。

## 使うべき場面——使うべきでない場面

**使うべきとき：**

- **書面化された spec**（PRD、設計ドキュメント、詳細な issue）があり、本物の受け入れ基準が含まれている——見守りなしでエンドツーエンドに実装させたい。
- 作業が**ほぼ独立した複数のスライス**に分解できる——並列 wave こそ、このエンジンの存在意義です。
- リポジトリに**テストと高速なフィードバックループ**がある——検証ゲートはその上に立ちます。
- マージポリシーとして **auto-merge**（機械ゲート任せ、ソロリポ向け）か **await-review**（PR を貯めて一括レビュー）のどちらかを受け入れられる。

**使うべきでないとき：**

- 問題がまだ霧の中にある——先に Matt の [`/wayfinder`](https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md) や `/grill-with-docs` を実行し、spec を持って戻ってきてください（パイプライン自身もチェックポイント 2 でそう告げます）。
- マージ前にすべての diff を目視したい——Matt のチェーンを手動でたどるのが、そのための設計です。
- リポジトリにテストがない——検証ゲートの足場がありません。
- 一行だけの修正——直接エージェントに頼めば済みます。

## 仕組み

```
[Phase 0]   セットアップ確認（issue tracker、ラベル、ドメインドキュメント）
[Phase 0.5] 入力の正規化 → tracker 上の spec          ── 曖昧/希薄なら HITL
[Phase 1]   ドメイン整合（CONTEXT.md、ADR）           ── 語彙不足なら HITL
[Phase 2]   垂直スライスへの分解 + マージポリシー      ── HITL：スライスを承認
[Phase 3]   wave ベースの AFK 実装：
              各スライスは独立した worktree で：
                TDD 実装 → spec 適合レビュー ⇄ 修正ループ
                         → 多レンズ品質レビュー ⇄ 修正ループ
                         → 検証ゲート（新鮮で逐語的なテスト出力）
              その後 収穫 → PR → ポリシーに従いマージ → 次の wave
[Phase 4]   クロージング衛生（アーキテクチャパス、ADR、レポート）
```

AFK を成立させる安全レール：

- **ラン manifest**——すべての worktree、ブランチ、エージェント、PR を派遣前に登録。クリーンアップは manifest のスコープに限定され、並列セッション同士が踏み合うことはありません。
- **マージ前の二重レビュー、順序固定**——まず spec 適合、次にコード品質（Fowler スメル基線付き）。異なる失敗モードであり、相互代替はできません。修正は実装者に戻り（コンテキストが保持されます）、必ず再レビューされます。
- **検証ゲート**——新鮮で逐語的なコマンド出力なしに、どのスライスも完了とみなしません。証拠のない主張は無効です。
- **8 つの明示的 HITL チェックポイント**——セットアップ未実施、入力が希薄、語彙不足、スライス承認 + マージポリシー、解消不能な曖昧さ、重要インターフェースの変更、停滞したエージェント、アーキテクチャ候補。チェックポイントの間は停止しません。
- **推測よりエスカレーション**——サブエージェントは途中で質問できません。答えを捏造する代わりに、事実を添えて `BLOCKED` を報告します。

## インストール

**1. 上流スキル集をインストール（必須の依存）：**

```bash
# Claude Code（公式プラグインマーケットプレイス）
claude plugins install mattpocock-skills

# Codex / Kimi Code / その他のエージェント
npx skills@latest add mattpocock/skills
```

`setup-matt-pocock-skills` を必ず含めてください。

**2. 本リポジトリのスキルをインストール：**

リポジトリをクローンし、`skills/` 以下のフォルダを、エージェントが読むスキルディレクトリ（例：`~/.claude/skills/`、`~/.agents/skills/`、プロジェクトの `.claude/skills/`）にコピーします。4 つの `*-mp-implement*` スキルがエントリポイント、残りの 5 つはバンドルされた依存（後述）です。

**3. 作業するリポジトリごとに一度だけ：** `/setup-matt-pocock-skills`（Matt のスキル集）を実行し、issue tracker、triage ラベル、ドメインドキュメントの配置をパイプラインに教えます。

**4. AFK へ：**

```
/mp-implement path/to/prd.md        # Claude Code
/kimi-mp-implement path/to/prd.md   # Kimi Code CLI
/deepseek-mp-implement path/to/prd.md   # Codex を実行エンジンに
/mp-implement-issue #42             # 単一スライスを手動で
```

## バンドルされているサポートスキル

Matt のセットは意図的に worktree 自動化・検証ゲート・レビュー対応の規律をカバーしていないため、本リポジトリはその隙間を埋める 5 つのサポートスキルを同梱しています。規律の起源は Jesse Vincent の [Superpowers](https://github.com/obra/superpowers)（MIT）ですが、各ファイルは **mattpocock-skills スタイルでゼロから書き直されています**——leading words と主要ルールのみ。red-flag 表なし、hooks なし、プラグイン機構なし。エージェントが必要なときに読むだけの、プレーンな markdown です：

- `using-git-worktrees` —— スライスごとの隔離ワークスペース
- `verification-before-completion` —— 「証拠が先、主張は後」の誠実ゲート
- `requesting-code-review` / `receiving-code-review` —— レビュアーの派遣と、パフォーマティブな同意なしにフィードバックへ対処する規律
- `subagent-driven-development` —— Workflow ツールが使えない場合のフォールバック Phase 3 エンジン

## 上流との関係

本リポジトリは [mattpocock/skills](https://github.com/mattpocock/skills) を追跡し、定期的に同期します（現在 **v1.1.0**）。同期ポリシーは、モデルが強くなるにつれて上流自身が進化してきたやり方に倣っています：

- **吸収する**（上流のシャープ化）：`to-spec`/`to-tickets`/`diagnosing-bugs` の語彙、seam ファーストのテスト、トートロジカルテスト（tautological test）のアンチパターン、Fowler スメル基線、facts-vs-decisions のグリル分離、ネイティブ blocking edge、wide リファクタの expand–contract。
- **捨てる**（強いモデルが内部化したハーネス技）：段階的な TDD の復唱、固定されたモデル階層、検証不能な儀式。
- **保持する**（AFK パイプラインだけが必要とし、上流が意図的に提供しないもの）：wave、worktree、ラン manifest、順序固定の二重レビューゲート、検証ゲート、HITL チェックポイント体系。

## クレジット

- **[Matt Pocock](https://github.com/mattpocock)**——方法論全体（グリル、spec、ticket、seam 上の TDD、バグ診断、コードレビュー、深いモジュール）は、彼の [skills リポジトリ](https://github.com/mattpocock/skills)（MIT）に由来します。背景にある思考は [aihero.dev](https://www.aihero.dev/) で発信されています。本リポジトリから一つだけ持ち帰るなら、彼のスキル集をどうぞ——本プロジェクトはその上の自動化レイヤーであり、代替品ではありません。
- **[Jesse Vincent](https://github.com/obra)**——5 つのバンドルスキルは [Superpowers](https://github.com/obra/superpowers)（MIT）からの翻案です。

巨人の肩の上に立つものです。オーケストレーション層の誤りがあれば、それは私たちのものです。

## ライセンス

[MIT](./LICENSE) © skywalkercyt。上流の帰属は [NOTICE.md](./NOTICE.md) を参照してください。
