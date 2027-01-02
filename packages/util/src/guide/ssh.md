# 远程开发（SSH）

想在另一台机器（服务器、工作站、WSL）上让 agent 干活，但终端还在本机：`3mcode ssh` 一条命令搞定。

## 怎么用

```bash
3mcode ssh user@host                       # 在远端的 home 目录工作
3mcode ssh user@host --dir ~/projects/app  # 指定远端目录
3mcode ssh                                 # 不写主机：从最近连过的主机里选，或输入新的
3mcode ssh -p 2222 -i ~/.ssh/id_ed25519 user@host   # 端口、密钥、跳板（-J）照 ssh 的写法传
3mcode ssh user@host -- run "git status"   # -- 后面的参数给附着的 3mcode，比如不进 TUI 跑一条命令
3mcode ssh "D:\Bitvise\server.tlp"        # 直接用 Bitvise SSH Client 保存的 .tlp 配置文件
```

TUI 在本机显示；agent 的文件读写、shell、会话都发生在远端。退出 TUI，远端的服务随即退出。

## 它做了什么

一条 SSH 连接完成三件事：

1. 把本机的一个回环端口转发到远端的 `127.0.0.1:<随机端口>`；
2. 在远端执行 `3mcode serve --stdio --hostname 127.0.0.1`，只监听远端的回环地址，所以只能通过隧道访问；
3. 服务端密码随机生成，经 SSH 的 stdin 送到远端，不进远端的进程列表；SSH 会话断开，服务自动退出。

本机的 TUI 以 `--server http://127.0.0.1:<本机端口>` 附着上去，和 `3mcode --server` 走同一条路径。

## 用 Bitvise 的 .tlp 配置

一直用 Bitvise SSH Client 的话，保存的每个连接都是一个 `.tlp` 文件，`3mcode ssh` 可以直接读：路径写在参数里，或者不带主机运行后在列表里选「Bitvise profile」再填路径。读出来的是服务器地址、端口、用户名，以及配置里指定的密钥文件（仅限 OpenSSH 格式）；命令行上的 `-p`、`-i`、`--dir` 等参数仍然有效，会覆盖配置里的值。

用**公钥**登录的配置也行：密钥放在 Bitvise 的 Client Key Manager 里（「Global N」）时，`3mcode ssh` 会从注册表取出这把密钥，用当前 Windows 用户的身份解开，临时写成 OpenSSH 格式交给 ssh，连接建立后即删除——和 Bitvise 自己登录一样，不用再输密码。条件：Windows、创建这把密钥的同一个用户、ssh-ed25519 密钥。密钥嵌在配置文件里（「Profile」位置）或不满足条件时，会提示一句并改用 ssh 自己的密钥。

配置里保存的密码如果是 Bitvise 默认的静态密钥加密，`3mcode ssh` 会自动解密并通过本机回环的 askpass 通道交给 ssh 填入，不再询问；密码不会出现在命令行参数或日志里。遇到暂不支持的加密方式（全局密钥、Windows DPAPI、旧版加密）或解密校验失败时，仍会照常问一次密码；想完全免输，也可以在服务器上放好公钥。用 `-J` 经跳板机连接时，保存的密码只填给目标机，跳板机的密码照常手动输入。

## 用哪边的模型和 MCP

`3mcode ssh` 默认让远端的 agent 用**本机的配置**：本机配置里的 providers（连同 API Key）、默认模型、小模型和 MCP 服务器，会在连接时经 SSH 送到远端，所以模型列表和本机一样，不用在远端再配一遍。

- baseURL 指向本机回环地址的 provider（Ollama、LM Studio、本机的代理等），会自动加一条**同端口的反向端口转发**，远端照原地址访问，模型仍在本机运行。这类模型只在连着的时候可用；断开后还要继续跑的任务，用的模型必须是远端自己就能访问的：云端 API，或部署在远端（地址远端可达）的模型服务。如果远端自己在那个端口上跑着服务（比如远端也装了 Ollama），就以远端的为准，连接时会在终端提示。
- 想用远端自己的配置，加 `--remote-config`。
- 只带配置文件里的 provider、Key 和 MCP；用 `3mcode auth login` 登录的 OAuth 凭据、agent 等其他配置不带过去，本机项目目录里的 `opencode.json` 也不带（那是本机项目的配置）。MCP 里依赖本机才有的命令的服务器，在远端会启动失败，但不影响其他功能。

## 断开之后

默认远端服务器是常驻的：关掉终端、本机断网甚至关机，远端正在执行的任务照常进行；下次 `3mcode ssh` 到同一个目录会接回原来的服务器和会话。

- 服务器的端口、密码和本机带过去的配置保存在远端的 `~/.local/share/3mcode/ssh/<目录哈希>/`（权限 0600）：`setup.json` 是它的配置文件，本机配置变了下次连接会更新，服务器自动热加载；`log` 是服务器日志。远端 agent 启动的命令以同一用户身份运行，读得到这个文件里的 Key，所以只对信得过的主机使用。
- 要停掉远端服务器：`ssh user@host 'kill "$(cat ~/.local/share/3mcode/ssh/<目录哈希>/pid)"'`。
- 不想要常驻服务器时加 `--no-detach`，服务器随连接结束退出（v1.1.9 到 v1.1.15 的旧行为）；`--server-port` 指定常驻服务器的端口。
## 远端需要什么

- 能 ssh 登录，默认 shell 是 POSIX 风格（bash / zsh / sh；Linux、macOS、WSL 都可以）。Windows 作远端时要装 Git Bash 并把 OpenSSH 的默认 shell 设成 bash。
- 本机的 ssh 程序默认取 PATH 上的 `ssh`；要指定别的 OpenSSH 兼容程序，设 `OPENCODE_SSH=<路径>`。
- 装了 `3mcode`（`npm install -g @sam03/3mcode`）或 `opencode`。ssh 登录拿到的 PATH 往往和交互登录时不一样，nvm / fnm 这类装在 shell 配置文件里的常常找不到——`3mcode ssh` 会再用登录 shell 找一遍，还会加载 `~/.nvm/nvm.sh` 找一遍（Debian、Ubuntu 默认的 `.bashrc` 对非交互 shell 会直接返回，登录 shell 也找不到 nvm），还不行就用 `--command` 指定路径，例如 `--command ~/.bun/bin/3mcode`。
- 远端和本机的 3mcode 版本不同时只提示一句，不会阻止。

## 小提示

- 主机别名直接用 `~/.ssh/config` 里的（`Host gpu`），端口、密钥、跳板都在那边配好，`3mcode ssh gpu` 就行。
- 要输密码或两步验证，照常弹出来；`-o BatchMode=yes` 可以禁止交互。
- 第一次连接会问是否信任服务器的指纹，服务器一般只给 30–120 秒回答（`LoginGraceTime`），超时就被断开；`3mcode ssh` 会自动重连，已确认过的指纹不再询问。OpenSSH 9.8 及以上的服务器在这种超时后还会拒连几十秒，这时会等 25 秒再试。
- 最近连过的主机记在 `~/.local/share/3mcode/ssh-hosts.json`，最多 20 个。
- 远端目录以 `--dir` 为准；本机的工作目录在远端不存在时，TUI 自动落到它。
- 和 `3mcode pair`、`service set remote true` 的区别：那两个是把本机的服务暴露给别的设备；`3mcode ssh` 反过来——在本机操作远端。