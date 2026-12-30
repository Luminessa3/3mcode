# 3M OIcoder (`3mcode`)

**3M OIcoder** is a fork of [OpenCode](https://github.com/anomalyco/opencode) (v2.6.7, MIT) — an AI coding agent that lives in your terminal. The `3mcode` command ships the full OpenCode TUI, server, plugin system and provider ecosystem, rebranded and tuned as an independent distribution.

```bash
npm install -g @sam03/3mcode
3mcode
```

Platform packages: `windows-x64`, `linux-x64`, `linux-arm64`, `darwin-x64`, `darwin-arm64`. The wrapper picks the one matching your machine; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` and `yarn global add @sam03/3mcode` work too. The package is scoped because npm's name review rejected an unscoped `3mcode` as too close to `code`; the command you type is still `3mcode`. npm 11 and pnpm 10 ask before running the postinstall that links the binary — the command works either way, the link only saves a Node start.

## What is different from OpenCode

| Area | OpenCode | 3mcode |
| --- | --- | --- |
| Command | `opencode` | `3mcode` |
| Global directories | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Update channel | opencode.ai release API, Homebrew / WinGet / curl | the `3mcode` npm package (any registry via `OPENCODE_UPDATE_REGISTRY`) |
| Doctor | — | `3mcode doctor` checks paths, config, service, providers and network |
| Provider setup | — | `3mcode setup` configures China-friendly providers (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) in one step |
| Session export | JSON only | JSON **and** Markdown (`3mcode session export --format markdown`) |

Both tools can be installed side by side: 3mcode keeps its own database, service registration, credentials and configuration, and never talks to a running OpenCode service.

## Themes

3mcode ships four accent themes, each in a dark and a light variant, and keeps every OpenCode theme:

| Theme | Accent | Notes |
| --- | --- | --- |
| `3mcode-sky` | 天蓝 sky blue | **Default.** Also tints `info`; stays clear of success/warning/error |
| `3mcode-sakura` | 樱花粉 sakura pink | Shifted away from error red |
| `3mcode-spring` | 青春绿 spring green | Mint rather than the success green |
| `3mcode-amber` | 暖橙黄 amber | Warning moves to yellow so the two stay distinct |

```bash
3mcode theme list                 # every theme, the current one marked
3mcode theme 3mcode-sakura        # switch
3mcode theme 3mcode-sky --mode dark
```

Inside the TUI the same list is under `Ctrl+P` → **Theme**. Custom themes still load from `~/.config/3mcode/themes/*.json` and `.opencode/themes/`.

## Commands

```
3mcode [directory]            Start the terminal UI
3mcode run "message"         Run with a message and exit
3mcode setup [provider]      Connect a provider and pick a default model
3mcode doctor                Check the environment: paths, config, service, providers, network
3mcode session export --format markdown <session>
3mcode auth login            Connect any of the 75+ providers OpenCode supports
3mcode mcp add …             Add MCP servers
3mcode upgrade               Upgrade to the latest 3mcode
3mcode --help                Everything else
```

Everything else works as documented in the [OpenCode docs](https://opencode.ai/docs/): `opencode.json` project and global config, agents, commands, skills, plugins, MCP servers, themes and keybindings.

## Providers

`3mcode setup` offers curated presets and writes the API key plus a sensible default model:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Run `3mcode setup` without arguments to pick from a list, or `3mcode auth login` for the complete provider catalogue.

## Updating

`3mcode upgrade` installs the newest `3mcode` from npm with the package manager that installed it. Set `OPENCODE_UPDATE_REGISTRY` to use a mirror:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

Automatic update checks follow the same `update` policy as OpenCode (`disable` / `notify` / `auto` in `opencode.json`) and honour `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Environment variables

All `OPENCODE_*` variables keep their names so existing scripts, CI and documentation keep working. 3mcode adds:

| Variable | Purpose |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | npm registry used for update checks (default `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Run a specific 3mcode binary from the launcher |

## License

MIT, as OpenCode. 3M OIcoder is an independent fork and is not affiliated with Anomaly, the OpenCode team.
