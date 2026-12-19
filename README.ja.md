# mp-implement

[English](./README.md) | [中文](./README.zh-CN.md) | **日本語**

Claude Code、Kimi Code CLI、Codex 向けの実装ワークフローです。[Matt Pocock のエンジニアリングスキル集](https://github.com/mattpocock/skills)を基に、承認済みの要件から早い段階で使える成果を示し、与えられた権限の範囲で検証まで進めます。

## エントリポイントを選ぶ

本リポジトリには **10 個のスキル：5 個の入口と 5 個のサポートスキル**があります。作業を制御する環境に合わせて選んでください。

| エントリポイント | 起動する環境 | 実行方式 | 用途 |
|---|---|---|---|
| [`codex-mp-implement`](./skills/codex-mp-implement/SKILL.md) | **Codex** | メインセッションを中心に、必要に応じて範囲を限定したネイティブエージェントを使用 | 承認済み spec や複数段階の実装を Codex 内で直接実行する、独立したローカル v4.1 |
| [`mp-implement`](./skills/mp-implement/SKILL.md) | Claude Code | コミットが許可されている場合は Workflow、その他の場合は逐次実行 | 承認済み要件から検証済みのローカル成果物または許可済み PR まで |
| [`kimi-mp-implement`](./skills/kimi-mp-implement/SKILL.md) | Kimi Code CLI | `Agent` / `AgentSwarm` | 既存の Kimi パイプライン |
| [`deepseek-mp-implement`](./skills/deepseek-mp-implement/SKILL.md) | **Claude Code** から Codex を呼び出す | Claude が制御し、`codex:rescue` とアドバーサリアルレビューで Codex に委任 | 既存のブリッジ経由のルート。Codex から直接起動する入口ではない |
| [`mp-implement-issue`](./skills/mp-implement-issue/SKILL.md) | 旧スキルの要件を満たすホスト | worktree とレビュー機能に依存する単一 issue のループ | 分解済みの 1 件の issue。すべての実行環境との互換性は未確認 |

5 個の入口はそれぞれ独立したファイルを使います。親仕様の継承、早期デモ、修正後の範囲の再確認については [12 月の変更点](./docs/upstream-2026-12.md)、各環境の要件については[互換性](./docs/compatibility.md)をご覧ください。

## Codex 入口の動作

`codex-mp-implement` は受け入れ基準、対象外の事項、最初の実行可能なスライス、検証コマンドを記録します。リポジトリの事実や通常の実装判断は自ら解決し、既存の許可を引き継ぎます。質問するのは、製品、リスク、権限に実質的な影響を与える未決定事項がある場合です。commit と push には明示的な許可が必要です。

密接に関連する実装は、ユーザーが選んだモデルと推論強度を保ってメインセッションで進めます。独立した調査や有意義なレビューには、範囲を限定したサブエージェントを利用できます。委任には現在のツール schema が優先されます。ツールが使えなくてもローカルで実装を続け、独立レビューの不足を明示します。

早い段階で使えるスライスを提示し、残りの受け入れ基準を満たすまで進めます。レビューとテストはリスクに応じて行い、証拠のある欠陥を直し、根拠のない機能追加は保留し、変更されていないコード状態の有効な検証証拠を再利用します。模擬デモでは実サービスとの統合要件を満たせません。時間のチェックポイントは進捗を見直す機会であり、自動停止の期限ではありません。

この入口は Workflow、固定の二段階レビュー、終了時のアーキテクチャ巡回、他のスキルのインストールを必須にしません。旧ルートには引き続き、それぞれのフェーズ、レビュー、依存関係、人間のチェックポイントが適用されます。単一 issue スキルには独自の統合された二軸レビューがあります。

パイプラインは、観察可能な受け入れ基準を持つ承認済みの作業に適しています。製品の未決定事項は先に解決してください。小さな編集なら、エージェントに直接依頼できます。

## 環境別のインストール

インストール前にレビュー済みのリビジョンを選びます。通常のクローンでは既定のブランチが選ばれます。4.1 のプレビューを試す場合、ブランチが利用できる間は下の `git clone` の直後に `--branch feat/codex-native-skill` を追加してください。

```sh
git clone https://github.com/skywalkercyt/mp-implement.git
cd mp-implement
```

コピー前に保存先が存在するか確認してください。既存のインストールを更新する場合は比較とバックアップを行い、ローカルの変更を保存します。`skills/` 全体を各 CLI にコピーしたり、複数の CLI を同じ実行ファイルへリンクしたりしないでください。

### Codex で直接実行する

[独立インストールガイド](./docs/install-codex.md)の PowerShell または POSIX コマンドを使います。クローンからは `skills/codex-mp-implement/` のみ、展開済みの単独パッケージからは `codex-mp-implement/` のみをコピーします。

この説明では、独立した保存先として `$CODEX_HOME/skills` を使用します。未設定の場合は現在のユーザーの `.codex/skills` です。現在の Codex 公開ドキュメントには `.agents/skills` の探索場所も記載されています。ガイドでこの違いと必要な検出確認を説明しています。利用するホストが実際に読み込む場所へ、独立したコピーを 1 個だけインストールしてください。この入口には、上流スキル、CLI の変更、hooks、モデル設定、`config.toml` の編集は不要です。

Codex CLI または IDE 拡張で `/skills` から選ぶか、プロンプトで明示的に指定します。

```text
$codex-mp-implement path/to/approved-prd.md
```

### Claude Code

`skills/mp-implement/` または `skills/deepseek-mp-implement/` を選び、`SKILL.md`、エンジンの参照文書、依存関係の一覧を読んでください。付属ファイルを含む入口のディレクトリと、それが必要とするサポートスキルだけを、`~/.claude/skills/` やプロジェクトの `.claude/skills/` など Claude Code のスキルディレクトリへコピーします。

必要な上流スキルは [Matt のインストール説明](https://github.com/mattpocock/skills)に従って導入し、選んだルートが要求する場合は `setup-matt-pocock-skills` でリポジトリを設定します。deepseek ルートには既存の `codex:rescue` / `codex:adversarial-review` ブリッジと、そのブリッジが必要とする旧 worker ファイルも必要です。各環境に独立したコピーを用意してください。本リポジトリはこのブリッジをインストールしません。

```text
/mp-implement path/to/prd.md
/deepseek-mp-implement path/to/prd.md
```

上の 2 コマンドはどちらも Claude Code から起動します。Codex で直接作業する場合は `codex-mp-implement` を選びます。

### Kimi Code CLI

`skills/kimi-mp-implement/SKILL.md` と付属の `phase3-swarm.md` を読んでください。そのディレクトリ、宣言された上流の依存関係、必要なサポートスキルだけを、現在の Kimi 環境が検出する場所へインストールします。このルートのリポジトリ設定を完了し、想定する `Agent` / `AgentSwarm` ツールが利用可能か確認してください。

```text
/kimi-mp-implement path/to/prd.md
```

### 旧ルートの単一 issue

`mp-implement-issue` は自身の依存関係の一覧に従って導入し、対象ホストが worktree と reviewer の契約を満たすことを先に確認してください。すべての実行環境への移植検証は完了していません。設定済みの旧環境では次のように呼び出します。

```text
/mp-implement-issue #42
```

## 同梱のサポートスキル

次の既存の 5 個は、各旧ルートの契約に応じて利用します。`codex-mp-implement` の依存関係ではありません。

- `using-git-worktrees`：隔離された作業領域。
- `verification-before-completion`：完了の主張より先に証拠を確認。
- `requesting-code-review` と `receiving-code-review`：独立レビューと、証拠に基づく指摘への対応。
- `subagent-driven-development` は Workflow が使えない場合やコミットの許可がない場合の逐次実行用です。

Jesse Vincent の [Superpowers](https://github.com/obra/superpowers)を mattpocock-skills スタイルのプレーンな Markdown に翻案したもので、帰属表示を保持しています。

## バージョンと検証

**Codex 4.1** はこのプロジェクト独自のバージョンです。Matt の **v1.3.2** とその後の `6634aff3` までの変更を選択的に取り込みました。Codex 用の入口は単独で導入でき、選択したモデルを引き続き使います。

[9 月の評価](./evals/codex-mp-implement/README.md)は 4.0 向けの Astra/high の模擬シナリオ 8 件と追加確認 1 件です。[12 月の比較](./docs/upstream-2026-12.md)とワークフローテストでは個別の判断と障害時の挙動を調べました。実際に数時間かかるタスクの一貫した動作は未検証です。

Node.js 22 以降で、リポジトリの検証とパッケージ作成を実行できます。

```sh
npm ci --ignore-scripts
npm run validate
npm test
npm run pack:codex
```

CI は静的検証、パッケージ作成、Node の単体テストを実行し、LLM API は呼び出しません。生成先は `dist/codex-mp-implement-4.1/` で、4 ファイルの実行ディレクトリ、`LICENSE`、`NOTICE.md`、単独で読める `INSTALL.md` が含まれます。このコマンドは release をアップロードしたり公開したりしません。

## クレジットとライセンス

エンジニアリングの方法論は [Matt Pocock](https://github.com/mattpocock/skills)に由来し、彼の記事は [aihero.dev](https://www.aihero.dev/) で読めます。5 個のサポートスキルの規律は [Jesse Vincent](https://github.com/obra/superpowers)に由来します。両方の上流プロジェクトは MIT ライセンスです。オーケストレーションと Codex 向け翻案は本プロジェクトで保守します。

[MIT](./LICENSE) © skywalkercyt。帰属表示は [NOTICE.md](./NOTICE.md) を参照してください。
