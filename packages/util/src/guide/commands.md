# 命令速查

## 终端（CLI）

```bash
3mcode [目录]                   启动 TUI
3mcode run "消息"               跑一条消息就退出（--format json 可接脚本）
3mcode -c / -s <会话id>         继续上次 / 指定会话
3mcode setup [provider]         一条命令配置 provider（--list 看全部）
3mcode theme list | <名字>      查看或切换主题（--mode dark|light|system）
3mcode edit [文件[:行[:列]]]   内置终端编辑器（见 /guide editor）
3mcode doctor [--json]          环境体检
3mcode guide [主题]             这份说明（start / config / mcp / trae-deploy / agents / commands / themes / ssh / editor / faq），主题可以只写关键词
3mcode trae context [--status|--clear]   抓取 TRAE 部署上下文
3mcode ssh [user@host] [--dir 目录]        在远程机器上工作，TUI 留在本机（见 /guide ssh）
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
| `/guide <主题>` | 把这份说明的相关章节带进对话，让 agent 带你做；主题可以只写关键词，也可以直接问问题 |
| `/plan <需求>` | 先出方案再动手：调研、列步骤和风险，等你确认 |
| `/explain <文件|函数|报错>` | 读源码后按 `文件:行号` 逐步讲解，用你的语言回答 |
| `/translate <文件|目录|文本>` | 中英互译：文档、注释、界面文案、提交信息；代码与格式不变 |
| `/refactor <文件|函数|需求>` | 不改变行为地重构：先固定行为，小步迁移，每步跑测试 |
| `/perf <文件|命令|需求>` | 先测量再优化：复现、剖析热点、改主要开销，给出前后数据 |
| `/release [范围]` | 按仓库格式写更新日志和发布说明；不发布 |
| `/init` | 引导生成 AGENTS.md |
| `/review` | 审查改动（可跟 commit / branch / pr） |
| `/compact` | 压缩上下文 |
| `/undo` `/redo` | 撤销 / 重做 agent 的文件改动 |
| `/share` | 分享会话 |
| `/export` | 导出会话为 JSON 或 Markdown |
| `/sessions`（`/resume`） | 切换到其它会话 |
| `/new` | 新建会话 |
| `/models` | 切换模型 |
| `/agents` | 切换 agent |
| `/variants`（`/thinking`、`/effort`） | 调推理强度 / 变体 |
| `/usage` | 用量和额度 |
| `/mcps` | MCP 服务器状态和登录 |
| `/connect`（`/login`） | 连接 provider |
| `/themes` | 切换主题 |
| `/settings` | 终端设置 |
| `/status` | 服务和版本状态 |
| `/reload` | 重载配置（改了 opencode.json、主题、MCP 后） |
| `/diff` | 看本次会话的文件改动 |
| `/stats` | 使用统计 |
| `/open` | 切换项目 |
| `/help` | 全部命令 |
| `/exit` | 退出 |

`Ctrl+P` 打开命令面板可以不记命令名直接搜。

## 常用配置片段（`~/.config/3mcode/opencode.json`）

```jsonc
{
  "model": "zhipuai-coding-plan/glm-5.4",   // 默认模型
  "agents": { "title": { "model": "zhipuai-coding-plan/glm-4.5-air" } },  // 标题、摘要等轻任务用的小模型
  "theme": { "name": "3mcode-amber" },
  "mcp": { "servers": { /* ... */ } }
}
```

改完保存即生效，不用重启；主题、MCP、插件都能热加载。完整字段说明见 `/guide config`。

## 导出会话

`3mcode session export --format markdown -o out.md <会话id>`。在 Windows PowerShell 5.1 里别用 `>` 重定向（会按 GBK 重新编码，中文乱码），用 `-o` 直接写文件。