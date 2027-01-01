# MCP 服务器

MCP（Model Context Protocol）让 agent 用上外部工具：搜索、读网页、数据库、浏览器……3mcode 内置了 `trae-deploy`（TRAE 一键部署），其它的自己加。

## 加一个服务器

最省事的是命令行，它会写进配置文件并保留你已有的其它设置：

```bash
3mcode mcp add <名字> --global -- <命令> [参数…]           # 本地进程型，例如：npx -y 某个 server
3mcode mcp add <名字> --global --url <地址>                 # 远程 HTTP 型
3mcode mcp add <名字> --global --env KEY=value -- <命令>    # 顺带传环境变量
```

不带 `--global` 就写到项目配置里。`3mcode mcp list` 看状态；改完 `/reload`，不行就 `3mcode service restart`。

也可以直接写 `opencode.json`：

```jsonc
{
  "mcp": {
    "servers": {
      "web-reader": {
        "type": "remote",
        "url": "https://example.com/mcp",
        "headers": { "Authorization": "Bearer {env:MCP_TOKEN}" }
      },
      "my-tool": {
        "type": "local",
        "command": ["npx", "-y", "my-mcp-server"],
        "environment": { "MY_API_KEY": "{env:MY_API_KEY}" },
        "disabled": false
      }
    }
  }
}
```

- key 一律用 `{env:变量名}` 引用，别明文写进文件。
- 远程服务器支持 OAuth 时，`3mcode mcp list` 会显示 `needs_auth`：在 TUI 里 `/mcps` 选中它登录即可。不要让 agent 替你跑 `3mcode mcp auth`，它的认证链接在 shell 里会被吞掉。
- 本地型服务器默认用 `npx` 拉包；国内网络先换镜像：`npm config set registry https://registry.npmmirror.com`。

## 排错

| 现象 | 怎么办 |
|---|---|
| `failed` 带报错 | `3mcode mcp list` 看错误文本；本地型先在终端手动跑一遍那条命令，确认能启动 |
| `needs_auth` | TUI 里 `/mcps` 登录，或自己运行 `3mcode mcp auth <名字>` |
| 一直 `pending` | 多半是拉包慢或连不上：换 npm 镜像，或给终端设代理（本地服务的流量不走代理） |
| 改了配置没变化 | `/reload`，再不行 `3mcode service restart` |
| 工具调不了、直接被拒 | 看 `permissions` 里有没有 deny 掉这个服务器的规则，或之前在弹窗里选过拒绝 |
| 想临时停用 | 配置里加 `"disabled": true`，不用删 |