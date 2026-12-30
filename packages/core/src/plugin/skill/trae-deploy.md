---
name: Trae Deploy
description: Deploy a project to TRAE one-click hosting through the built-in `trae-deploy` MCP server. Use for any deploy, site, domain, deployment log, build log, rollback or static-function request, and for setting up deployment on a machine where TRAE is not installed or signed in yet.
---

# TRAE one-click deployment

The `trae-deploy` MCP server ships inside 3mcode. It wraps the TRAE deployment CLI and reuses the login of the locally installed TRAE IDE — there are no keys, tokens or env vars to configure. Its tools live under the `trae-deploy` namespace (`deployment_check`, `setup_status`, `sites_*`, `deployments_*`, `logs_*`, `prepare_static_function`).

## First-run guidance (follow exactly)

The tools fail when TRAE is not installed, not signed in, or when the runtime context has not been captured. When any `deployment_*`, `sites_*` or `logs_*` tool returns `isError: true`:

1. Read `structuredContent.error.code`.
2. If the code is `MISSING_RUNTIME_CONTEXT`, the deployment CLI is missing the `TRAE_*` context that only a Trae chat session provides. Ask the user to run `3mcode trae context` while a Trae chat that has used its tools is open (the command says so when it finds nothing), then `/reload` and retry. Do not send them looking for any token.
3. Otherwise, if `structuredContent.setup_needed` is present, or the code is `LOGIN_REQUIRED` or `INVALID_LOGIN`, call `setup_status` and take `data.next_action` and `data.steps`.
4. Tell the user what `steps` say in your own words, then give the first-use script below **verbatim**.
5. Once the user says they are done, call `deployment_check` again. `ok: true` means deploy normally.
6. `SERVICE_UNAVAILABLE` is network flakiness, not a setup problem: wait about a minute, retry the same call once, and do not bother the user unless it fails again.

First-use script (give it exactly like this):

> 这个部署功能直接复用你电脑上 TRAE 的登录状态，不需要单独注册或填密钥：
>   1. 如果还没安装 TRAE(AI IDE)，去官网 https://www.trae.ai 或 https://trae.com.cn 下载安装；
>   2. 打开 TRAE 并登录(任意套餐都可以)；
>   3. 在 TRAE 里对它的 AI 说一句：「请确认部署功能已登录可用」；
>   4. 回到这里跟我说『继续』，我会自动重试。

## About tokens and context (do not mislead the user)

- Deploy and log tools need no token at all. Signing in to TRAE is enough.
- The CLI does need the `TRAE_*` runtime context (`TRAE_PROJECT_ID`, `TRAE_CHAT_SESSION_ID`, …) that a Trae chat session injects into its tool processes. 3mcode stores it in `~/.config/3mcode/trae-deploy.env` and `3mcode trae context` captures it from a live session; `3mcode trae context --status` shows what is saved.
- Early versions asked for a `TRAE_REMOTE_AGENT_TOKEN` env var. That variable does not exist in any TRAE process; never send the user looking for it. The server still honours it when a CI environment sets it explicitly.
- TRAE's own usage numbers (page views, credits, traffic) exist only in the Console web session and are not part of this server.

## Rules

- Before deploying, call `deployments_list` to confirm nothing is already in progress.
- One deployment decision is one `deployments_create` call.
- `deployments_wait` is the only progress loop. Never poll `deployments_get` yourself.
- Flow: prepare the source under the OS temp root → `sites_list` / `sites_resolve` / `sites_create` → `deployments_create` once → `deployments_wait` → on success report `site_id`, site name, URL, visibility, version, `deployment_id` and size.
- `sites_pause`, `sites_resume`, `sites_delete` and `deployments_rollback` are destructive: name the exact target, get the user's confirmation, then pass `confirm=true`.
- Never bypass the CLI with raw HTTP requests to TRAE.
