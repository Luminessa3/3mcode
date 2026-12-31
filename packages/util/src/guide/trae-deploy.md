# TRAE 一键部署（内置 trae-deploy）

3mcode 内置了 TRAE 的一键部署能力：不用离开终端，就能把项目部署成一个线上站点。它复用你电脑上 **TRAE IDE 的登录态**，不需要单独注册、不需要 token。

## 第一次使用：抓取运行时上下文（只做一次）

部署 CLI 需要 Trae 聊天会话注入的 `TRAE_*` 上下文，它只存在于 Trae 派生的进程里。3mcode 提供一条命令自动抓取：

```bash
# 1. 打开 TRAE 并登录
# 2. 在 TRAE 里对它的 AI 说一句：「请确认部署功能已登录可用」（这会让它启动带上下文的进程）
# 3. 回到终端：
3mcode trae context
# 显示 "Captured 9 TRAE_* variables ... status complete" 就好了
3mcode trae context --status    # 随时查看当前状态
```

抓取结果保存在 `~/.config/3mcode/trae-deploy.env`，以后不用再做。换了 Trae 项目或登录失效时重跑一次即可。

## 怎么部署

进入项目目录启动 `3mcode`，按 `Tab` 切到 **Deploy** agent（或在 Build 里说"用 trae-deploy 帮我部署"），然后直接说：

> 把这个项目部署到 TRAE

agent 会自动：准备构建产物 → 解析/创建站点 → 确认没有进行中的部署 → 创建部署 → 等待完成 → 汇报站点名、URL、版本。

直接说需求也行："看看我的站点列表"、"上次的部署日志"、"把 xxx 回滚到上一个版本"。

## 常见情况

| 现象 | 原因 / 处理 |
|---|---|
| 提示 `MISSING_RUNTIME_CONTEXT` | 还没抓上下文，或 Trae 那边的会话已关。重跑 `3mcode trae context`，然后 `/reload` |
| 提示 `LOGIN_REQUIRED` | TRAE 没登录。打开 TRAE 登录后说「继续」 |
| `SERVICE_UNAVAILABLE` | 网络抖动，agent 会自动等一分钟重试一次 |
| 非 Windows 平台 | 内置的只有 Windows 版 CLI；其它平台需自备二进制并设置 `TRAE_DEPLOY_EXE` |

## 注意

- 暂停、恢复、删除站点、回滚属于高危操作，agent 一定会先向你确认再执行。
- 不要去找 `TRAE_REMOTE_AGENT_TOKEN` 之类的环境变量，不存在也不需要。
- 想关掉内置 MCP：在 `opencode.json` 里写 `"mcp": { "servers": { "trae-deploy": { "type": "local", "command": ["true"], "disabled": true } } }`。
