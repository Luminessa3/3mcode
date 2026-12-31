# 主题与配色

3mcode 自带四套主题，每套都有深色和浅色两种模式；OpenCode 原有的 30 多套主题也全部保留。

| 主题 | 强调色 | 说明 |
|---|---|---|
| `3mcode-amber` | 暖橘 | **默认**。警告色向黄色偏移以免混淆 |
| `3mcode-sky` | 天蓝 | 不与成功/警告/错误色冲突，长时间编码舒适 |
| `3mcode-sakura` | 樱花粉 | 偏开错误红 |
| `3mcode-spring` | 青春绿 | 薄荷调，和"成功"绿拉开差距 |

强调色会用在：焦点框、选中态、链接、Markdown 标题、以及启动 logo 的左半边——切主题时 logo 也跟着变色。

## 切换

```bash
3mcode theme list                      # 列出全部主题，标出当前
3mcode theme 3mcode-sakura             # 切换
3mcode theme 3mcode-sky --mode dark    # 同时固定深色模式
```

TUI 里：`Ctrl+P` → 输入 theme → 回车，移动光标实时预览。

## 深色 / 浅色

默认跟随终端（`system`）。`--mode dark` 或 `--mode light` 固定；`--mode system` 改回跟随。

## 自定义

把 JSON 放进 `~/.config/3mcode/themes/<名字>.json`（全局）或项目的 `.opencode/themes/`，就会出现在列表里。格式参考 https://opencode.ai/docs/themes —— 3mcode 的四套主题文件在源码 `packages/tui/src/theme/assets/v2/` 下，可以直接复制一份改颜色。

主题用「语义色」定义（`accent`、`interactive`、`neutral` 三个别名指向具体色阶），改 `hue` 里的色阶即可，不要直接改组件颜色。
