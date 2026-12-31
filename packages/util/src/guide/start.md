# 3mcode 快速开始

## 安装与启动

```bash
npm install -g @sam03/3mcode     # 安装（也可用 pnpm add -g / bun install -g）
3mcode                            # 在项目目录里启动
```

升级用 `npm update -g @sam03/3mcode`，或直接在 3mcode 里敲 `3mcode upgrade`。3mcode 和 OpenCode 可以同时安装，它们的数据目录互不影响（`~/.config/3mcode`、`~/.local/share/3mcode`）。

## 第一次用：配置模型

一条命令搞定国内常用的 provider，自动写入 API key 并设好默认模型：

```bash
3mcode setup zhipuai       # 智谱 GLM Coding Plan
3mcode setup deepseek      # DeepSeek
3mcode setup kimi          # Kimi（月之暗面）
3mcode setup qwen          # 通义千问
3mcode setup minimax       # MiniMax
3mcode setup volcengine    # 火山方舟
3mcode setup siliconflow   # 硅基流动
3mcode setup               # 不带参数：从列表里挑
```

key 会从命令行 `--key`、环境变量（如 `ZHIPU_API_KEY`）读取，没有就隐藏输入。其它 70 多家 provider 用 `3mcode auth login`。配置检查随时用 `3mcode doctor`。

## 基本操作

| 按键 | 作用 |
|---|---|
| `Enter` | 发送消息；`Shift+Enter` 换行 |
| `Tab` | 切换 agent（Build / Deploy / Commit …） |
| `Ctrl+P` | 命令面板：主题、设置、导出、会话 |
| `/` | 斜杠命令：`/guide`、`/init`、`/review`、`/reload` … |
| `@` | 引用文件；`@review`、`@test` 这样调用子 agent |
| `Esc` | 中断当前回答 |

退出后用 `3mcode -c` 继续上一个会话，`3mcode -s <id>` 指定会话。

## 实用命令

```bash
3mcode doctor                 # 环境体检：路径、配置、服务、provider、MCP
3mcode theme list             # 查看主题；3mcode theme <名字> 切换
3mcode models                 # 所有可用模型
3mcode mcp add <名字> -- <命令>   # 加 MCP 服务器
3mcode session export --format markdown -o out.md <会话id>
3mcode run "修一下测试"        # 不进 TUI，跑完就退出
```

## 目录在哪

- 配置：`~/.config/3mcode/opencode.json`（项目级仍用 `opencode.json` / `.opencode/`，与 OpenCode 生态通用）
- 数据、日志：`~/.local/share/3mcode/`
- 全部路径：`3mcode debug paths`

## 小提示

- 首次启动会在后台起一个服务，占用端口 29662；和 OpenCode 的 28894 不冲突。改端口：`3mcode service set port <端口>`。
- 更新后 `npm install` 偶尔会报找不到 `3mcode-xxx` 包——那是 npm 还在同步，等几分钟重试即可。
