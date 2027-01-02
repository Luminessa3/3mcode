import { Effect, Layer, Option } from "effect"
import { CliOutput, TerminalCapabilities, type HelpDoc } from "effect/cli"

// Bilingual `--help`: every description in commands.ts and Effect's built-in flags gets a Chinese translation
// appended, e.g. "Continue the last session / 继续上一个会话". Effect still lays out the translated HelpDoc, so
// wrapping, column widths and colors stay upstream's. Text without an entry stays English, so a new upstream command
// or flag works unchanged until it is translated here; test/help-zh.test.ts lists what is missing or stale.
export const ZH: Record<string, string> = {
  "3M OIcoder (3mcode) command line interface, an OpenCode fork": "3M OIcoder（3mcode）命令行工具，OpenCode 的分支",
  "Open a file in the built-in terminal editor, like nano but with themes, search and a palette":
    "在内置终端编辑器里打开文件：像 nano，但有主题、搜索和命令面板",
  "File to open, as path, path:line or path:line:column; omit to pick one":
    "要打开的文件：路径、路径:行 或 路径:行:列；省略则从列表里选",
  "Encoding to read the file with, such as utf-8, gbk or utf-16le (default: detected)":
    "读取文件用的编码，如 utf-8、gbk、utf-16le（默认自动检测）",
  "Open without saving": "只读打开，不保存",
  "Wrap long lines at the edge of the screen (default: on)": "长行在屏幕边缘自动换行（默认开启）",
  "3mcode command on the remote host, when it is not on the PATH ssh sessions get":
    "远端主机上的 3mcode 命令（当 ssh 会话的 PATH 里找不到它时）",
  "API key (reads from the environment variable or prompts when omitted)": "API 密钥（省略时读取环境变量或交互式询问）",
  "Accept exposing the server to the internet when --remote enables remote access for the first time (required without an interactive terminal)":
    "首次用 --remote 开启远程访问时，同意将服务器暴露到互联网（非交互终端下必须指定）",
  "Add a worker device with this name and print only its one-time code":
    "用这个名字添加一台工作设备，并且只打印它的一次性配对码",
  "Add an MCP server to your configuration": "向配置中添加 MCP 服务器",
  "Additional allowed CORS origin (repeat for multiple origins)": "额外允许的 CORS 来源（多个来源可重复指定）",
  "Agent to use": "要使用的 agent",
  "Also pin the light/dark mode, or return it to the terminal": "同时固定亮/暗模式，或交还给终端决定",
  'Arguments for the attached 3mcode after --, such as run "git status"':
    '-- 之后传给附着端 3mcode 的参数，例如 run "git status"',
  "Authenticate with an OAuth-capable remote MCP server": "向支持 OAuth 的远程 MCP 服务器进行认证",
  "Authentication method ID": "认证方式 ID",
  "Auto-approve permissions that are not explicitly denied": "自动批准未被明确拒绝的权限",
  "Built-in TRAE one-click deployment: capture the runtime context the deployment CLI needs":
    "内置 TRAE 一键部署：抓取部署 CLI 所需的运行时上下文",
  "Capture the TRAE_* runtime context from a running Trae chat session into the config directory":
    "从正在运行的 Trae 对话抓取 TRAE_* 运行时上下文，保存到配置目录",
  "Check package plugins for updates": "检查插件包是否有更新",
  "Check paths, configuration, background service, providers, MCP servers, and tools":
    "检查路径、配置、后台服务、模型提供商、MCP 服务器和工具",
  "Command and arguments for a local server, passed after --": "本地服务器的命令与参数，写在 -- 之后",
  "Configured package target": "已配置的包目标",
  "Configured package target; omit to update all outdated plugins": "已配置的包目标；省略则更新所有过期的插件",
  "Connect a provider and choose a default model in one step": "一步完成：连接模型提供商并选择默认模型",
  "Connect an integration": "连接一个集成",
  "Connect an integration (alias for auth login)": "连接一个集成（auth login 的别名）",
  "Connect through this jump host": "通过此跳板机连接",
  "Connect to a server URL instead of the background service": "连接指定的服务器 URL，而不是后台服务",
  "Continue the last session": "继续上一个会话",
  "Create the session archived so it stays out of session lists (useful for scripted or CI runs)":
    "以归档状态创建会话，使其不出现在会话列表中（适合脚本或 CI 运行）",
  "Credential ID or label (opens an account picker when omitted)": "凭据 ID 或标签（省略时打开账号选择器）",
  "Debugging and troubleshooting tools": "调试与排障工具",
  "Default model in provider/model form (uses the preset default when omitted)":
    "默认模型，格式为 provider/model（省略时使用预设的默认值）",
  "Delete a session and its child sessions": "删除一个会话及其子会话",
  "Directory in which to import the session": "导入会话的目录",
  "Directory on the remote host to work in (default: the SSH home directory)":
    "远端主机上要工作的目录（默认：SSH 的家目录）",
  "Directory to start 3mcode in": "启动 3mcode 的目录",
  "Directory to write the snapshot into instead of the server's log directory":
    "快照写入的目录（默认为服务器的日志目录）",
  "Environment variable for a local server, as name=value": "本地服务器的环境变量，格式为 name=value",
  "Environment variable name": "环境变量名",
  "Environment variable value": "环境变量值",
  "Export session data as JSON or Markdown": "将会话数据导出为 JSON 或 Markdown",
  "Extra -o option for ssh, as key=value": "传给 ssh 的额外 -o 选项，格式为 key=value",
  "File to attach to the message": "随消息附带的文件",
  'Filter by project ID, or use "." for the current project': '按项目 ID 过滤，用 "." 表示当前项目',
  "Fork the session before continuing": "继续之前先分叉会话",
  "Fork the session when continuing": "继续时先分叉会话",
  "Get service configuration": "查看服务配置",
  "HTTP header for a remote server, as name=value": "远程服务器的 HTTP 请求头，格式为 name=value",
  "ID of the device to remove": "要移除的设备 ID",
  "Import credentials exported by auth export": "导入 auth export 导出的凭据",
  "Import session data from a JSON file or URL": "从 JSON 文件或 URL 导入会话数据",
  "Include built-in server plugins": "包含服务器内置插件",
  "Install a plugin and add it to the global configuration": "安装插件并加入全局配置",
  "Installation method to use": "要使用的安装方式",
  "Integration ID or name": "集成 ID 或名称",
  "Integration ID or name (exports every integration when omitted)": "集成 ID 或名称（省略时导出全部集成）",
  "Integration ID, name, or well-known provider URL": "集成 ID、名称或常用提供商 URL",
  "JSON file or URL to import": "要导入的 JSON 文件或 URL",
  "JSON file to import (reads stdin when omitted)": "要导入的 JSON 文件（省略时读取标准输入）",
  "Limit replay to the newest N messages (default: 200)": "只回放最新的 N 条消息（默认：200）",
  "Limit to N most recent sessions (default: 100)": "只显示最近的 N 个会话（默认：100）",
  "Link a device or manage linked devices": "连接一台设备，或管理已连接的设备",
  "Link a device (deprecated alias for link)": "连接一台设备（link 的旧名，已弃用）",
  "List all agents": "列出所有 agent",
  "List all available models": "列出所有可用模型",
  "List configuration sources": "列出配置来源",
  "List configured MCP servers and their status": "列出已配置的 MCP 服务器及其状态",
  "List integrations and credentials": "列出集成与凭据",
  "List linked devices": "列出已连接的设备",
  "Remove a linked device": "移除一台已连接的设备",
  "Link through the OpenTunnel remote address, enabling remote access if needed (exposes the server to the internet)":
    "通过 OpenTunnel 远程地址连接，必要时开启远程访问（会把服务器暴露到互联网）",
  "Use an external HTTP(S) server URL in pairing URLs": "在配对链接里使用外部 HTTP(S) 服务器地址",
  "List plugins": "列出插件",
  "List presets without changing anything": "列出预设，不做任何更改",
  "List top-level sessions in the current project, newest first": "列出当前项目的顶层会话，最新的在前",
  "Log out of a saved account": "退出已保存的账号",
  "Make a request to the running server": "向正在运行的服务器发起请求",
  "Manage MCP (Model Context Protocol) servers": "管理 MCP（Model Context Protocol）服务器",
  "Manage integrations and credentials": "管理集成与凭据",
  "Manage plugins": "管理插件",
  "Manage sessions": "管理会话",
  "Manage the background server": "管理后台服务器",
  "Message to send": "要发送的消息",
  "Model to use in the format provider/model": "要使用的模型，格式为 provider/model",
  "Model to use in the format provider/model#variant": "要使用的模型，格式为 provider/model#variant",
  "Name of the MCP server": "MCP 服务器名称",
  "Number of rows in detailed sections": "明细部分的行数",
  "OpenAPI operation ID, or an HTTP method followed by a path": "OpenAPI 操作 ID，或一个 HTTP 方法加路径",
  "OpenAPI path or query parameter": "OpenAPI 路径或查询参数",
  "Output format": "输出格式",
  "Output statistics as JSON": "以 JSON 输出统计信息",
  "Output the report as JSON": "以 JSON 输出报告",
  "Print logs to stderr (server logs require --standalone)": "将日志打印到 stderr（服务器日志需要 --standalone）",
  "Print only one path: db, home, data, config, cache, state, tmp, bin, log, repos":
    "只打印一个路径：db、home、data、config、cache、state、tmp、bin、log、repos",
  "Print stored credentials, including secrets, as JSON": "以 JSON 打印已保存的凭据（含密钥）",
  "Prompt to use": "要使用的提示词",
  "Provider ID or preset name, such as zhipuai, deepseek, or kimi": "提供商 ID 或预设名，如 zhipuai、deepseek、kimi",
  "Provider form answer (key=value; repeat for multiple fields)": "提供商表单的答案（key=value；多个字段可重复指定）",
  "Read the built-in 3mcode guide (start, config, mcp, trae-deploy, agents, commands, themes, ssh, editor, faq)":
    "阅读内置的 3mcode 使用手册（start、config、mcp、trae-deploy、agents、commands、themes、ssh、editor、faq）",
  "Redact sensitive transcript and file data": "对敏感的对话记录和文件数据做脱敏",
  "Reload configuration": "重新加载配置",
  "Remove a plugin from global configuration": "从全局配置中移除插件",
  "Remove stored OAuth credentials for an MCP server": "删除为某个 MCP 服务器保存的 OAuth 凭据",
  "Remove the saved context": "删除已保存的上下文",
  "Request body": "请求体",
  "Request header in name:value form": "请求头，格式为 name:value",
  "Restart the background server": "重启后台服务器",
  "Restore session history on resume and resize (disable with --no-replay)":
    "恢复会话及窗口尺寸变化时回放历史记录（用 --no-replay 关闭）",
  "Run 3mcode with a message": "带着一条消息运行 3mcode",
  "Run auth login instead of starting the server": "执行 auth login 而不是启动服务器",
  "Run with a private server instead of the background service": "使用私有服务器，而不是后台服务",
  "SSH identity file": "SSH 私钥文件",
  "SSH port": "SSH 端口",
  "Seconds to wait for the remote server": "等待远程服务器的秒数",
  "Service setting or env": "服务设置项或 env",
  "Session ID to continue, or to create if it does not exist": "要继续的会话 ID，不存在时新建",
  "Session ID to delete": "要删除的会话 ID",
  "Session ID to export": "要导出的会话 ID",
  "Session title": "会话标题",
  "Set service configuration": "设置服务配置",
  "Setting value or environment variable name": "设置值或环境变量名",
  "Show a calendar year": "显示某个自然年",
  "Show background server status": "显示后台服务器状态",
  "Show cost and token details": "显示费用与 token 明细",
  "Show every detailed section": "显示所有明细部分",
  "Show global paths (data, config, cache, state)": "显示全局路径（data、config、cache、state）",
  "Show lifetime statistics": "显示累计统计",
  "Show model usage": "显示模型使用情况",
  "Show or change the color theme (3mcode-amber is the default; see `theme list`)":
    "查看或切换配色主题（默认为 3mcode-amber；见 `theme list`）",
  "Show shareable usage statistics": "显示可分享的使用统计",
  "Show the last N days; 0 means today": "显示最近 N 天；0 表示今天",
  "Show the saved context's variable names without capturing": "只显示已保存上下文的变量名，不抓取",
  "Show thinking blocks": "显示思考块",
  "Show tool reliability": "显示工具可靠性",
  "Show what would be removed without removing": "只显示将被删除的内容，不实际删除",
  "Skip confirmation prompts": "跳过确认提示",
  "Skip the confirmation prompt": "跳过确认提示",
  "Start a new session in a new git worktree, optionally with this name":
    "在新的 git worktree 中开始新会话，可指定名称",
  "Start an Agent Client Protocol server": "启动 Agent Client Protocol 服务器",
  "Start the background server": "启动后台服务器",
  "Start the minimal interactive interface": "启动精简交互界面",
  "Start the v2 API and web server": "启动 v2 API 与 Web 服务器",
  "Stop the background server": "停止后台服务器",
  "Switch the active account for an integration": "切换某个集成当前使用的账号",
  "Theme to switch to, or `list`; omit to show the current theme": "要切换到的主题，或 `list`；省略时显示当前主题",
  "Topic id, title or keyword such as 部署; omit to list every topic":
    "主题 id、标题或关键词（如 部署）；省略时列出全部主题",
  "URL for a remote MCP server": "远程 MCP 服务器的 URL",
  "Uninstall 3mcode, keeping session data, configuration, and state": "卸载 3mcode，保留会话数据、配置和状态",
  "Unset service configuration": "取消服务配置",
  "Update package plugins": "更新插件包",
  "Upgrade 3mcode to the latest or a specific version": "将 3mcode 升级到最新或指定版本",
  "Keep the server on the remote host after this terminal disconnects, so work in progress continues there":
    "断开后让服务器留在远程主机上继续运行，进行中的任务不中断",
  "Port the remote server listens on when it stays (default: chosen from the directory)":
    "常驻远程服务器监听的端口（默认由目录推算）",
  "Use the model and MCP configuration on the remote host instead of this machine's":
    "使用远程主机上的模型和 MCP 配置，而不是本机的",
  "Version to upgrade to (with or without a leading v)": "要升级到的版本（带不带前导 v 均可）",
  "Work on a remote machine over SSH: start the agent there and attach this terminal to it":
    "通过 SSH 在远程机器上工作：在那里启动 agent，并把本终端附着上去",
  "Write a heap snapshot of the running server and print its path": "为正在运行的服务器生成堆快照并打印其路径",
  "Write to the global config instead of the project config": "写入全局配置而不是项目配置",
  "Write to this file instead of stdout": "写入此文件而不是标准输出",
  "[user@]host or a Bitvise profile (.tlp); omit to pick a recent host":
    "[user@]host 或 Bitvise 配置文件（.tlp）；省略时从最近的主机中选择",
  "configured package specifier": "已配置的包说明符",
  "npm registry or Git package specifier": "npm registry 或 Git 包说明符",
  // Effect's built-in global flags.
  "Show help information": "显示帮助信息",
  "Show version information": "显示版本信息",
  "Start wizard mode for a command": "进入命令向导模式",
  "Print shell completion script": "打印 shell 补全脚本",
  "Sets the minimum log level": "设置最低日志级别",
}

const SECTIONS: Record<string, string> = {
  DESCRIPTION: "DESCRIPTION 说明",
  USAGE: "USAGE 用法",
  ARGUMENTS: "ARGUMENTS 参数",
  FLAGS: "FLAGS 选项",
  "INHERITED FLAGS": "INHERITED FLAGS 继承选项",
  "GLOBAL FLAGS": "GLOBAL FLAGS 全局选项",
  SUBCOMMANDS: "SUBCOMMANDS 子命令",
  EXAMPLES: "EXAMPLES 示例",
}

export function bilingual(text: string) {
  // Choice flags read "Output format (choices: default, json)"; the suffix is Effect's, so translate the parts separately.
  const choices = text.match(/^(.*) \(choices: (.*)\)$/s)
  const base = choices ? choices[1] : text
  const zh = ZH[base]
  if (!zh) return text
  return choices ? `${base} / ${zh} (可选值: ${choices[2]})` : `${base} / ${zh}`
}

function translate(doc: HelpDoc.HelpDoc): HelpDoc.HelpDoc {
  const flag = (flag: HelpDoc.FlagDoc): HelpDoc.FlagDoc => ({
    ...flag,
    description: Option.map(flag.description, bilingual),
  })
  const arg = (arg: HelpDoc.ArgDoc): HelpDoc.ArgDoc => ({
    ...arg,
    description: Option.map(arg.description, bilingual),
  })
  const sub = (sub: HelpDoc.SubcommandDoc): HelpDoc.SubcommandDoc => ({
    ...sub,
    description: bilingual(sub.description),
    shortDescription: sub.shortDescription === undefined ? undefined : bilingual(sub.shortDescription),
  })
  return {
    ...doc,
    description: bilingual(doc.description),
    flags: doc.flags.map(flag),
    ...(doc.inheritedFlags ? { inheritedFlags: doc.inheritedFlags.map(flag) } : {}),
    ...(doc.globalFlags ? { globalFlags: doc.globalFlags.map(flag) } : {}),
    ...(doc.args ? { args: doc.args.map(arg) } : {}),
    ...(doc.subcommands
      ? {
          subcommands: doc.subcommands.map((group) => ({
            ...group,
            // A group is non-empty; keep the head explicit so the mapped value keeps that type.
            commands: [sub(group.commands[0]), ...group.commands.slice(1).map(sub)],
          })),
        }
      : {}),
  }
}

// Section titles and the "(optional)" argument suffix come from Effect's renderer, which is not parameterized.
function localize(text: string) {
  return text
    .replace(
      /^(\x1b\[1m)?(DESCRIPTION|USAGE|ARGUMENTS|FLAGS|INHERITED FLAGS|GLOBAL FLAGS|SUBCOMMANDS|EXAMPLES)(\x1b\[0m)?$/gm,
      (_, open: string | undefined, name: string, close: string | undefined) =>
        `${open ?? ""}${SECTIONS[name]}${close ?? ""}`,
    )
    .replaceAll(" (optional)", " (可选)")
}

function formatter(colors: boolean): CliOutput.Formatter {
  const base = CliOutput.defaultFormatter({ colors })
  return { ...base, formatHelpDoc: (doc) => localize(base.formatHelpDoc(translate(doc))) }
}

// The default presenter colors help by terminal capabilities; read the same value so only the wording changes.
export const layer = Layer.effect(
  CliOutput.Formatter,
  Effect.map(TerminalCapabilities.TerminalCapabilities, (caps) => formatter(caps.canColor)),
)

export * as HelpZh from "./help-zh.js"
