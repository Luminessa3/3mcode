<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/logo.png" alt="3M OIcoder (3mcode)" width="360">
  </a>
</p>
<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/screenshot.png" alt="3mcode 终端界面" width="920">
  </a>
</p>

**3M OIcoder**（`3mcode`）是基于 [OpenCode](https://github.com/anomalyco/opencode)（MIT）的独立发行版：住在终端里的 AI 编程 Agent。`3mcode` 命令完整包含 OpenCode 的 TUI、服务端、插件系统与模型生态，并针对中文开发者重新命名和调优。GitHub Actions 每天自动合并上游，所有检查通过后才发布到 npm。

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

## 安装

```bash
npm install -g @sam03/3mcode
3mcode
```

平台包覆盖 `windows-x64`、`linux-x64`、`linux-arm64`、`macos-x64`、`macos-arm64`，安装器会自动选择当前平台；`pnpm add -g @sam03/3mcode`、`bun install -g @sam03/3mcode`、`yarn global add @sam03/3mcode` 同样可用。包名带 `@sam03/` 是因为 npm 审核认为未加范围的 `3mcode` 与 `code` 过于接近；你要输入的命令仍然是 `3mcode`。npm 11 和 pnpm 10 会询问是否执行 postinstall 来链接二进制文件——不执行也能用，链接只是省去一次 Node 启动。

新手？`3mcode guide start` 阅读内置手册，写关键词也能找到主题（`3mcode guide 部署`）；在 TUI 里用 `/guide <主题>` 让 agent 带你过一遍，`/guide <问题>` 则直接回答怎么用的问题。

```bash
3mcode guide                 # 列出所有主题
3mcode guide trae-deploy
```

| 主题 | 内容 |
| --- | --- |
| `start` | 安装、选择模型、基本操作与常用命令 |
| `config` | `opencode.json`：文件在哪、谁覆盖谁、权限规则、用 Markdown 自定义 agent 和命令 |
| `mcp` | 添加 MCP 服务器、用 `{env:VAR}` 传密钥、连不上怎么排错 |
| `trae-deploy` | TRAE 一键部署：抓取运行时上下文、部署、常见报错 |
| `agents` | Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI 怎么用 |
| `commands` | CLI 命令、TUI 斜杠命令、可直接复制的配置片段 |
| `themes` | 四套内置主题、深浅模式、自定义主题 |
| `ssh` | 通过 SSH 在远程机器上工作：`3mcode ssh user@host --dir ~/app`，TUI 在本机，agent 在远端；也可以直接给 Bitvise 的 `.tlp` 配置文件代替 `user@host` |
| `faq` | 端口冲突、更新、npm 同步延迟、卸载 |

## 与 OpenCode 的区别

| 方面 | OpenCode | 3mcode |
| --- | --- | --- |
| 命令 | `opencode` | `3mcode` |
| 全局目录 | `~/.config/opencode`、`~/.local/share/opencode` 等 | `~/.config/3mcode`、`~/.local/share/3mcode` 等 |
| 更新渠道 | opencode.ai 发布接口、Homebrew / WinGet / curl | `3mcode` npm 包（可用 `OPENCODE_UPDATE_REGISTRY` 换镜像） |
| 体检 | — | `3mcode doctor` 检查路径、配置、服务、模型商与网络 |
| 内置手册 | — | `3mcode guide` 与 TUI 的 `/guide` 自带中文说明 |
| 主题 | OpenCode 自带主题 | 在其之上增加四套 3mcode 强调色主题（默认暖橘） |
| 模型商引导 | — | `3mcode setup` 一步配置国内常用模型商（智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow） |
| 会话导出 | 仅 JSON | JSON **和** Markdown（`3mcode session export --format markdown`） |
| 远程开发 | 在对方机器上 `serve`，手动 `ssh -L`，再手动传 `OPENCODE_PASSWORD` | `3mcode ssh user@host` 一条命令建隧道、启动远端服务、附着 TUI |
| 终端编辑器 | 无，靠 `$EDITOR`（Windows 上通常没有） | 内置 `3mcode edit`：主题、语法高亮、搜索替换、命令面板，编码和换行符原样保留 |

两者可以同时安装：3mcode 使用独立的数据库、服务注册、凭据和配置，绝不与运行中的 OpenCode 服务通信。

## Agents

`Tab` 在主 Agent 之间切换；`@名字` 可以把任意 Agent 当作子 Agent 调用；`/plan <需求>` 在当前 agent 里先走一遍规划，你确认后才动手。

| Agent | 作用 |
| --- | --- |
| **Build** | 默认。在你的权限范围内执行工具。 |
| **Plan** | 只读。先调研代码、只把拿不准的问题留给你决定，再列出步骤、涉及的文件、风险和每一步的验证方式；批准前不改任何东西。 |
| **Deploy** | 通过内置 `trae-deploy` MCP 部署到 TRAE 一键托管，并引导首次使用的用户完成配置。 |
| **Commit** | 每个逻辑改动一次提交，提交信息遵循仓库风格。从不推送。 |
| **Review** | 只读审查 diff、文件或 PR：按严重程度列出问题，给出 `file:line` 与修复方案。 |
| **Security** | 只读安全审查：只报真正可利用的问题（注入、越权、密钥泄露、SSRF、依赖漏洞），每条带利用路径和修法。 |
| **Debug** | 复现问题、验证假设、修复根因并证明修复有效。 |
| **Test** | 按仓库的测试框架与惯例编写测试；修复坏测试而不是隐藏它们。 |
| **Docs** | 让 README、JSDoc、CHANGELOG 与代码及仓库语言保持一致。 |
| **OI** | 算法竞赛：约束分析、带复杂度的算法、C++ 实现、与暴力对拍。 |
| **Translate** | 中英互译：文档、注释、界面文案、提交信息；代码与格式不变。 |
| **Explain** | 只读讲解：读源码后用你的语言按 `file:line` 讲清代码、diff、报错或架构。 |
| **Refactor** | 不改变行为的重构：先用测试固定行为，小步迁移、每步跑测试。 |
| **Perf** | 先测量再优化：剖析热点、改主要开销，给出前后数据。 |
| **Release** | 按仓库格式写更新日志和发布说明；从不打 tag 或发布。 |

`todowrite` 任务清单默认开启。

## TRAE 一键部署

内置 `trae-deploy` MCP 服务（25 个工具），复用本机已安装的 TRAE IDE 登录状态——不需要单独的密钥或 token。部署 CLI 需要 Trae 聊天会话提供的 `TRAE_*` 运行时上下文，抓取一次即可：

```bash
3mcode trae context          # 在 TRAE 打开且聊天中用过它的工具时执行
3mcode trae context --status
```

如果找不到，打开 TRAE，对其 AI 说「请确认部署功能已登录可用」，再执行一次命令。Agent 会按照内置 `trae-deploy` 技能引导首次使用，并把暂停、恢复、删除、回滚视为危险操作。

## 主题

3mcode 提供四套强调色主题（各含深色与浅色版本），并保留全部 OpenCode 主题：

| 主题 | 强调色 | 说明 |
| --- | --- | --- |
| `3mcode-amber` | 暖橘 | **默认。** 警告色改为黄色，与强调色区分 |
| `3mcode-sky` | 天蓝 | 同时用于 `info`；避开成功/警告/错误色 |
| `3mcode-sakura` | 樱花粉 | 与错误红拉开距离 |
| `3mcode-spring` | 青春绿 | 薄荷绿，区别于成功绿 |

```bash
3mcode theme list                 # 列出全部主题并标出当前主题
3mcode theme 3mcode-sky           # 切换主题
3mcode theme 3mcode-amber --mode dark
```

在 TUI 里也可以按 `Ctrl+P` → **Theme** 切换。自定义主题仍从 `~/.config/3mcode/themes/*.json` 和 `.opencode/themes/` 加载。

## 命令

```
3mcode [目录]                启动终端界面
3mcode run "消息"            带一条消息运行后退出
3mcode setup [模型商]        连接模型商并选择默认模型
3mcode doctor                检查环境：路径、配置、服务、模型商、网络
3mcode guide [主题]          阅读内置手册
3mcode ssh [user@host|.tlp]  通过 SSH 在远程机器上工作（也可直接给 Bitvise 的 .tlp 配置文件）：TUI 留在本机，agent 在远端运行
3mcode theme <名字>          切换主题；3mcode theme list 查看全部
3mcode trae context          抓取 TRAE 部署上下文（Windows）
3mcode session export --format markdown <会话>
3mcode auth login            连接 OpenCode 支持的 75+ 家模型商
3mcode mcp add …             添加 MCP 服务
3mcode upgrade               升级到最新 3mcode
3mcode --help                查看其余命令
```

其余功能与 [OpenCode 文档](https://opencode.ai/docs/) 一致：`opencode.json` 项目与全局配置、Agent、命令、技能、插件、MCP 服务、主题与快捷键。

## 模型商

`3mcode setup` 提供精选预设，一步写入 API Key 与合适的默认模型：

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

不带参数运行 `3mcode setup` 可从列表选择，或用 `3mcode auth login` 打开完整模型商目录。

## 更新

`3mcode upgrade` 会用当初安装它的包管理器从 npm 安装最新版 `3mcode`。想用镜像可设置 `OPENCODE_UPDATE_REGISTRY`：

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

自动更新检查沿用 OpenCode 的 `update` 策略（`opencode.json` 中的 `disable` / `notify` / `auto`），并支持 `OPENCODE_DISABLE_AUTOUPDATE=1`。

## 环境变量

所有 `OPENCODE_*` 变量保持原名，已有脚本、CI 和文档无需修改。3mcode 新增：

| 变量 | 用途 |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | 更新检查使用的 npm 镜像（默认 `https://registry.npmjs.org`） |
| `OPENCODE_BIN_PATH` | 让启动器运行指定的 3mcode 二进制 |

## 项目链接

- 仓库：<https://github.com/Luminessa3/3mcode>
- 发布页：<https://github.com/Luminessa3/3mcode/releases>
- 更新日志：[CHANGELOG.md](./CHANGELOG.md)
- npm：<https://www.npmjs.com/package/@sam03/3mcode>
- 上游：<https://github.com/anomalyco/opencode>

## 许可证

MIT，与 OpenCode 一致。3M OIcoder 是独立分支，与 Anomaly 及 OpenCode 团队无关。
