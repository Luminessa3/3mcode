# 命令速查

## 终端（CLI）

```bash
3mcode [目录]                   启动 TUI
3mcode run "消息"               跑一条消息就退出（--format json 可接脚本）
3mcode -c / -s <会话id>         继续上次 / 指定会话
3mcode setup [provider]         一条命令配置 provider（--list 看全部）
3mcode theme list | <名字>      查看或切换主题（--mode dark|light|system）
3mcode doctor [--json]          环境体检
3mcode guide [主题]             这份说明（start / trae-deploy / agents / commands / themes / faq）
3mcode trae context [--status|--clear]   抓取 TRAE 部署上下文
3mcode models                   可用模型
3mcode auth list | login | logout
3mcode mcp list | add | auth | logout
3mcode plugin list | add | update | remove
3mcode session list | export | import | delete
3mcode service status | restart | stop | set port <端口>
3mcode upgrade [版本]            升级 3mcode
```

## TUI 里的斜杠命令

| 命令 | 作用 |
|---|---|
| `/guide <主题>` | 把这份说明的相关章节带进对话，让 agent 带你做 |
| `/init` | 引导生成 AGENTS.md |
| `/review` | 审查改动（可跟 commit / branch / pr） |
| `/reload` | 重载配置（改了 opencode.json、主题、MCP 后） |
| `/undo` `/redo` | 撤销 / 重做 agent 的文件改动 |
| `/share` | 分享会话 |
| `/export` | 导出会话为 JSON 或 Markdown |
| `/compact` | 压缩上下文 |
| `/help` | 全部命令 |

`Ctrl+P` 打开命令面板可以不记命令名直接搜。

## 常用配置片段（`~/.config/3mcode/opencode.json`）

```jsonc
{
  "model": "zhipuai-coding-plan/glm-5.4",   // 默认模型
  "small_model": "zhipuai-coding-plan/glm-4.5-air",  // 标题、摘要等轻任务用的小模型
  "theme": { "name": "3mcode-amber" },
  "mcp": { "servers": { /* ... */ } }
}
```

改完保存即生效，不用重启；主题、MCP、插件都能热加载。
