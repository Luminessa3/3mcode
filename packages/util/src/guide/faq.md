# 常见问题

**启动报 "Managed service port 29662 ... is already in use"**
后台服务端口被占。通常是上一次的 3mcode 服务没退干净——按提示结束那个进程，或换端口：`3mcode service set port 29999` 再启动。3mcode 默认端口（29662）和 OpenCode（28894）不同，两者可以同时运行。

**提示 "3mcode x.y.z is available, but this copy's installation method could not be detected"**
说明确实有新版本，但更新器认不出你是怎么装的（比如从源码运行）。用 `npm update -g @sam03/3mcode` 手动升级即可。

**`npm install` 报找不到 `3mcode-windows-x64@x.y.z` 之类**
npm 刚发布后的几分钟里平台包还在同步。等几分钟重试就好，不是坏了。

**更新后模型列表 / MCP 没变化**
`/reload`，或 `3mcode service restart`。

**想同时用 OpenCode 和 3mcode**
可以。两者数据目录完全独立；项目级配置（`opencode.json`、`.opencode/`、`AGENTS.md`）是通用的，两边都能读到。

**免费模型提示 "Update OpenCode to the latest version"**
这是 opencode.ai 的免费端点在看 User-Agent 里的版本号。3mcode 1.1.1 起已经按上游版本号发送，升级后即可。

**TRAE 部署报 `MISSING_RUNTIME_CONTEXT`**
见 `/guide trae-deploy`：运行 `3mcode trae context`（需要 TRAE 开着并登录）。

**模型响应慢 / 连不上 provider**
`3mcode doctor` 会列出已连接的 provider；国内网络建议用 `3mcode setup` 里的国内 provider，或给终端设置代理（`HTTPS_PROXY`），本地服务的流量不会走代理。

**怎么彻底卸载**
`3mcode uninstall` 删除缓存并停止服务，然后用包管理器卸载（`npm uninstall -g @sam03/3mcode`）。配置、会话和凭据会保留在 `~/.config/3mcode` 和 `~/.local/share/3mcode`，想清干净手动删这两个目录。
