# 配置文件详解

3mcode 的配置是 JSONC（JSON 加注释、允许尾随逗号）。保存即生效，不用重启；想强制重载用 `/reload`。

## 文件在哪、谁覆盖谁

| 范围 | 路径 | 用途 |
|---|---|---|
| 全局 | `~/.config/3mcode/opencode.json`（或 `.jsonc`） | 模型、provider、MCP、权限等个人设置 |
| 项目 | 项目目录下的 `opencode.json` / `opencode.jsonc` | 跟项目一起提交，团队共用 |
| 项目（隐藏目录） | `.opencode/opencode.json` | 同上，优先级最高 |

合并顺序：全局 < 项目 `opencode.json` < 项目 `.opencode/opencode.json`。项目级文件和 OpenCode 生态通用。

在文件开头加一行 `"$schema": "https://opencode.ai/config.json"`，编辑器就有补全和校验。`3mcode doctor` 会检查这些文件能否解析。

## 常用字段

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  // 默认模型，格式 provider/model
  "model": "zhipuai-coding-plan/glm-5.4",
  // 主题：name 见 `3mcode theme list`；mode 可选 dark / light / system
  "theme": { "name": "3mcode-amber", "mode": "dark" },
  // 权限规则：按顺序匹配，后面的覆盖前面的
  "permissions": [
    { "action": "edit", "resource": "*", "effect": "allow" },      // 改文件不再询问
    { "action": "shell", "resource": "git *", "effect": "allow" },  // git 命令免确认
    { "action": "read", "resource": "*.env", "effect": "deny" }     // 禁止读 .env
  ],
  // 给单个 agent 指定模型：让起标题、写摘要的轻任务用便宜的小模型
  "agents": { "title": { "model": "zhipuai-coding-plan/glm-4.5-air" } },
  // MCP 服务器，见 /guide mcp
  "mcp": { "servers": {} }
}
```

- `action` 是工具名：`edit`、`write`、`read`、`shell`、`grep`、`glob`、`webfetch`、`question`、`todowrite`、`external_directory`（访问项目目录之外的文件）等。
- `effect`：`allow` 直接放行，`ask` 每次询问，`deny` 禁止。
- `resource` 是 glob；`shell` 的 resource 匹配命令文本，比如 `git *`、`npm test*`。
- 旧版 OpenCode 的 `"small_model": "..."` 仍然可用，等价于 `agents.title.model`。
- `default_agent` 设启动时的默认 agent（例如 `"plan"`）。

## 自定义 agent、命令和 skill（Markdown）

不用写插件，放 Markdown 文件就行：

| 类型 | 项目级 | 全局 |
|---|---|---|
| agent | `.opencode/agent/<名字>.md` | `~/.config/3mcode/agent/<名字>.md` |
| 命令 | `.opencode/command/<名字>.md` | `~/.config/3mcode/command/<名字>.md` |
| skill | `.opencode/skills/<名字>/SKILL.md` | `~/.config/3mcode/skills/<名字>/SKILL.md` |

agent 文件的 frontmatter 和上面 `agents` 的字段一样（`description`、`mode`、`model`、`permissions`…），正文就是它的指令：

```markdown
---
description: 只写提交信息
mode: all
permissions:
  - { action: "edit", resource: "*", effect: "deny" }
---
你只负责根据 `git diff` 写提交信息……
```

命令文件的 frontmatter 可以写 `description`、`agent`（发送前切到这个 agent）、`model`、`subagent: true`（作为子 agent 在后台跑，结果回传）。正文就是发给 agent 的提示词：

- `$ARGUMENTS` 替换成 `/命令` 后面的全部参数，`$1`、`$2`… 替换成第 N 个
- `` !`命令` `` 在发送前执行，输出填进提示词，例如 `` !`git status` ``
- `@文件路径` 把文件内容附在提示词里

## 自定义 provider

内置的 provider 列表来自 models.dev，70 多家都可用 `3mcode setup` 或 `3mcode auth login` 连接。要接一个列表里没有的 OpenAI 兼容接口，在 `providers` 里按 `$schema` 定义一个（字段以 schema 为准），API key 用 `{env:变量名}` 引用环境变量，不要把 key 明文写进文件。

## 小提示

- 改配置前不用关 3mcode；agents、commands、skills、MCP、plugins 都会在保存时热加载。
- 文件要是 **UTF-8 无 BOM**：用记事本「UTF-8」保存会带 BOM，解析会失败，`3mcode doctor` 会直接指出来。
- `3mcode debug config` 列出当前生效的所有配置来源。