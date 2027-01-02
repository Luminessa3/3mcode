<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/logo.png" alt="3M OIcoder (3mcode)" width="360">
  </a>
</p>
<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/screenshot.png" alt="3mcode terminal UI" width="920">
  </a>
</p>

**3M OIcoder** は [OpenCode](https://github.com/anomalyco/opencode)（MIT）のフォークです — ターミナルで動く AI コーディングエージェントです。`3mcode` コマンドには OpenCode の TUI、サーバー、プラグインシステム、プロバイダーエコシステムがすべて含まれ、中国の開発者向けの独立したディストリビューションとしてリブランド・調整されています。GitHub Actions のワークフローが毎日アップストリームをマージし、すべてのチェックに合格したときだけ npm にリリースされます。

<p align="center">
  <a href="https://www.npmjs.com/package/@sam03/3mcode"><img alt="npm" src="https://img.shields.io/npm/v/@sam03/3mcode?style=flat-square"></a>
  <a href="https://github.com/Luminessa3/3mcode/actions/workflows/3mcode-sync.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/Luminessa3/3mcode/3mcode-sync.yml?style=flat-square&branch=main"></a>
  <a href="https://github.com/Luminessa3/3mcode/blob/main/LICENSE"><img alt="License" src="https://img.shields.io/github/license/Luminessa3/3mcode?style=flat-square"></a>
  <a href="https://github.com/Luminessa3/3mcode/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/Luminessa3/3mcode?style=flat-square"></a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <a href="README.zh.md">简体中文</a> |
  <a href="README.zht.md">繁體中文</a> |
  <a href="README.ko.md">한국어</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.de.md">Deutsch</a> |
  <a href="README.es.md">Español</a> |
  <a href="README.fr.md">Français</a> |
  <a href="README.it.md">Italiano</a> |
  <a href="README.br.md">Português (Brasil)</a> |
  <a href="README.ru.md">Русский</a> |
  <a href="README.uk.md">Українська</a> |
  <a href="README.pl.md">Polski</a> |
  <a href="README.tr.md">Türkçe</a> |
  <a href="README.ar.md">العربية</a> |
  <a href="README.th.md">ไทย</a> |
  <a href="README.vi.md">Tiếng Việt</a> |
  <a href="README.da.md">Dansk</a> |
  <a href="README.no.md">Norsk</a> |
  <a href="README.bs.md">Bosanski</a> |
  <a href="README.bn.md">বাংলা</a> |
  <a href="README.gr.md">Ελληνικά</a>
</p>

---

## インストール

```bash
npm install -g @sam03/3mcode
3mcode
```

プラットフォームパッケージ：`windows-x64`、`linux-x64`、`linux-arm64`、`macos-x64`、`macos-arm64`。ラッパーがお使いのマシンに合うものを選びます。`pnpm add -g @sam03/3mcode`、`bun install -g @sam03/3mcode`、`yarn global add @sam03/3mcode` も利用できます。パッケージにスコープが付いているのは、npm の名前審査でスコープなしの `3mcode` が `code` に近すぎるとして却下されたためです。入力するコマンドは引き続き `3mcode` です。npm 11 と pnpm 10 はバイナリをリンクする postinstall を実行する前に確認を求めます — どちらでもコマンドは動作し、リンクは Node の起動を 1 回省くだけです。

初めての方は？ `3mcode guide start` が内蔵マニュアルを読み上げ、キーワードでトピックを探すこともでき（`3mcode guide 部署`）、TUI では `/guide <topic>` でエージェントがトピックごとに案内し、`/guide <question>` で使い方の質問に直接答えます。

```bash
3mcode guide                 # すべてのトピックを一覧表示
3mcode guide trae-deploy
```

| トピック | 内容 |
| --- | --- |
| `start` | インストール、モデルの選択、基本操作、よく使うコマンド |
| `config` | `opencode.json`：ファイルの置き場所と優先順位、権限ルール、Markdown で書くカスタムエージェントとコマンド |
| `mcp` | MCP サーバーの追加、`{env:VAR}` でのキー渡し、トラブルシューティング |
| `trae-deploy` | TRAE ワンクリックデプロイ：ランタイムコンテキストの取得、デプロイ、よくあるエラー |
| `agents` | Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI の使い方 |
| `commands` | CLI コマンド、TUI のスラッシュコマンド、すぐ貼り付けられる設定スニペット |
| `themes` | 4 つの組み込みテーマ、ダーク/ライトモード、カスタムテーマ |
| `ssh` | SSH 経由でリモートマシン上で作業：`3mcode ssh user@host --dir ~/app`、TUI は手元に、エージェントはリモートに |
| `faq` | ポート競合、更新、npm のステージング期間、アンインストール |

## OpenCode との違い

| 項目 | OpenCode | 3mcode |
| --- | --- | --- |
| コマンド | `opencode` | `3mcode` |
| グローバルディレクトリ | `~/.config/opencode`、`~/.local/share/opencode`、… | `~/.config/3mcode`、`~/.local/share/3mcode`、… |
| 更新チャネル | opencode.ai release API、Homebrew / WinGet / curl | `3mcode` npm パッケージ（`OPENCODE_UPDATE_REGISTRY` で任意のレジストリを指定可能） |
| Doctor | — | `3mcode doctor` がパス、設定、サービス、プロバイダー、ネットワークを検査 |
| Guide | — | `3mcode guide` と TUI の `/guide` に中国語の内蔵マニュアルを収録 |
| テーマ | OpenCode のカタログ | カタログに加えて 4 つの 3mcode アクセントテーマ（既定はアンバー） |
| プロバイダー設定 | — | `3mcode setup` で中国で使いやすいプロバイダー（智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow）をワンステップで設定 |
| セッションのエクスポート | JSON のみ | JSON **および** Markdown（`3mcode session export --format markdown`） |
| リモート開発 | リモート側のマシンで `serve`、`ssh -L` は手動、`OPENCODE_PASSWORD` も手渡し | `3mcode ssh user@host` でトンネルを開き、リモートのサーバーを起動して TUI をつなぐまでを 1 コマンドで |

両方のツールは同時にインストールできます。3mcode は独自のデータベース、サービス登録、認証情報、設定を保持し、実行中の OpenCode サービスとは通信しません。

## エージェント

Tab キーでプライマリエージェントを切り替え、`@name` で任意のエージェントをサブエージェントとして呼び出せます。また、`/plan <request>` は現在のエージェントで計画フローを実行し、あなたが承認してはじめて実装します。

| エージェント | 役割 |
| --- | --- |
| **Build** | 既定。あなたの権限の下でツールを実行します。 |
| **Plan** | 読み取り専用。コードを調査し、あなたにしか決められないことを質問したうえで、何かが変わる前に手順、対象ファイル、リスク、各手順の検証方法を一覧にします。 |
| **Deploy** | 組み込みの `trae-deploy` MCP を通じて TRAE ワンクリックホスティングにデプロイし、初めてのユーザーをセットアップへ案内します。 |
| **Commit** | 論理的な変更ごとに 1 コミット、メッセージはリポジトリ自身のスタイルに従います。決してプッシュしません。 |
| **Review** | diff、ファイル、PR の読み取り専用レビュー：`file:line` と修正案付きの優先度順の指摘。 |
| **Security** | 読み取り専用のセキュリティレビュー：実際に悪用可能な問題（インジェクション、認可、秘密情報、SSRF、依存関係）だけを取り上げ、それぞれに攻撃経路と修正案を示します。 |
| **Debug** | バグを再現し、仮説を検証し、根本原因を修正し、修正を証明します。 |
| **Test** | リポジトリのテストランナーと慣習に従ってテストを書き、壊れたテストを隠さずに直します。 |
| **Docs** | コードとリポジトリの言語に合わせた README、JSDoc、CHANGELOG の内容。 |
| **OI** | 競技プログラミング：制約条件、計算量付きのアルゴリズム、C++ の解答、愚直解とのランダム比較（対拍）。 |
| **Translate** | ドキュメント、コメント、UI 文字列、メッセージの中国語↔英語翻訳。コード、識別子、書式は変更しません。 |
| **Explain** | コード、diff、エラー、アーキテクチャの読み取り専用の解説：`file:line` 参照を付けて、あなたの言語で説明します。 |
| **Refactor** | 挙動を変えないリファクタリング：先にテストで挙動を固定してから、小さくテスト済みのステップで進めます。 |
| **Perf** | まず計測し、プロファイリングし、支配的なコストを変更し、変更前後の結果を報告します。 |
| **Release** | リポジトリ独自の形式で CHANGELOG の項目とリリースノートを書きます。タグ付けや公開は決して行いません。 |

`todowrite` のタスクリストは既定で有効です。

## TRAE ワンクリックデプロイ

`trae-deploy` MCP サーバーは組み込みです（25 ツール）。ローカルにインストールされた TRAE IDE のログインを再利用するため、キーやトークンは不要です。デプロイ CLI には Trae のチャットセッションが提供する `TRAE_*` ランタイムコンテキストが必要なので、一度取得してください：

```bash
3mcode trae context          # TRAE を開き、ツールを使ったチャットがある状態で実行
3mcode trae context --status
```

何も見つからない場合は、TRAE を開いてその AI に「请确认部署功能已登录可用」と言い、コマンドをもう一度実行してください。エージェントは組み込みの `trae-deploy` スキルに従って初回の案内を行い、一時停止/再開/削除/ロールバックを破壊的操作として扱います。

## テーマ

3mcode には 4 つのアクセントテーマがあり、それぞれダーク版とライト版があります。さらに OpenCode のすべてのテーマも保持しています：

| テーマ | アクセント | 備考 |
| --- | --- | --- |
| `3mcode-amber` | ウォームアンバー | **既定。** 警告が黄色に移り、両者が区別される |
| `3mcode-sky` | スカイブルー | `info` にも色を付け、成功/警告/エラー色と重ならない |
| `3mcode-sakura` | サクラピンク | エラーの赤から離した色 |
| `3mcode-spring` | スプリンググリーン | 成功の緑ではなくミント |

```bash
3mcode theme list                 # 全テーマを一覧表示（現在のテーマに印）
3mcode theme 3mcode-sky           # 切り替え
3mcode theme 3mcode-amber --mode dark
```

TUI では同じ一覧が `Ctrl+P` → **Theme** にあります。カスタムテーマは引き続き `~/.config/3mcode/themes/*.json` と `.opencode/themes/` から読み込まれます。

## コマンド

```
3mcode [directory]            ターミナル UI を起動
3mcode run "message"          メッセージ付きで実行して終了
3mcode setup [provider]       プロバイダーに接続し既定のモデルを選択
3mcode doctor                 環境を検査：パス、設定、サービス、プロバイダー、ネットワーク
3mcode guide [topic]          内蔵マニュアルを読む
3mcode ssh [user@host]        SSH 経由でリモートマシンで作業：TUI は手元のまま、エージェントはリモートで実行
3mcode theme <name>           テーマを切り替え；3mcode theme list で全テーマを表示
3mcode trae context           TRAE デプロイコンテキストを取得（Windows）
3mcode session export --format markdown <session>
3mcode auth login             OpenCode が対応する 75 以上のプロバイダーのいずれかに接続
3mcode mcp add …              MCP サーバーを追加
3mcode upgrade                最新の 3mcode にアップグレード
3mcode --help                 その他すべて
```

その他は [OpenCode docs](https://opencode.ai/docs/) に記載のとおりに動作します：`opencode.json` のプロジェクト設定とグローバル設定、エージェント、コマンド、スキル、プラグイン、MCP サーバー、テーマ、キーバインド。

## プロバイダー

`3mcode setup` は厳選されたプリセットを提示し、API キーと適切な既定モデルを書き込みます：

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

引数なしで `3mcode setup` を実行して一覧から選ぶか、`3mcode auth login` でプロバイダーの全カタログを利用できます。

## アップデート

`3mcode upgrade` はインストールに使ったパッケージマネージャーで npm から最新の `3mcode` をインストールします。ミラーを使うには `OPENCODE_UPDATE_REGISTRY` を設定します：

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

自動アップデート確認は OpenCode と同じ `update` ポリシー（`opencode.json` の `disable` / `notify` / `auto`）に従い、`OPENCODE_DISABLE_AUTOUPDATE=1` を尊重します。

## 環境変数

`OPENCODE_*` 変数はすべて、既存のスクリプト、CI、ドキュメントが引き続き動作するよう名前を保っています。3mcode は次を追加します：

| 変数 | 用途 |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | アップデート確認に使う npm レジストリ（既定 `https://registry.npmjs.org`） |
| `OPENCODE_BIN_PATH` | ランチャーから特定の 3mcode バイナリを実行 |

## プロジェクトリンク

- リポジトリ: <https://github.com/Luminessa3/3mcode>
- リリース: <https://github.com/Luminessa3/3mcode/releases>
- 変更履歴: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- アップストリーム: <https://github.com/anomalyco/opencode>

## ライセンス

MIT、OpenCode と同じです。3M OIcoder は独立したフォークであり、Anomaly（OpenCode チーム）とは提携していません。
