<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/logo.png" alt="3M OIcoder (3mcode)" width="360">
  </a>
</p>
<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/screenshot.png" alt="3mcode terminal UI" width="920">
  </a>
</p>

**3M OIcoder** 是 [OpenCode](https://github.com/anomalyco/opencode)（MIT）的衍生分支——一款常駐於終端機的 AI 程式設計代理。`3mcode` 指令內含完整的 OpenCode TUI、伺服器、外掛系統與供應商生態系，並經過重新品牌化與調校，成為專為中文開發者打造的獨立發行版。GitHub Actions 工作流程每天合併上游，且僅在所有檢查通過後才會發佈至 npm。

<p align="center">
  <a href="https://www.npmjs.com/package/@sam03/3mcode"><img alt="npm" src="https://img.shields.io/npm/v/@sam03/3mcode?style=flat-square"></a>
  <a href="https://github.com/Luminessa3/3mcode/actions/workflows/3mcode-sync.yml"><img alt="Build status" src="https://img.shields.io/github/actions/workflow/status/Luminessa3/3mcode/3mcode-sync.yml?style=flat-square&branch=main"></a>
  <a href="https://github.com/Luminessa3/3mcode/blob/main/LICENSE"><img alt="License" src="https://img.shields.io/github/license/Luminessa3/3mcode?style=flat-square"></a>
  <a href="https://github.com/Luminessa3/3mcode/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/Luminessa3/3mcode?style=flat-square"></a>
</p>

<p align="center">
  <a href="README.md">English</a> |
  <a href="README.zh.md">简体中文</a> |
  <a href="README.zht.md">繁體中文</a> |
  <a href="README.ko.md">한국어</a> |
  <a href="README.ja.md">日本語</a> |
  <a href="README.de.md">Deutsch</a> |
  <a href="README.es.md">Español</a> |
  <a href="README.fr.md">Français</a> |
  <a href="README.it.md">Italiano</a> |
  <a href="README.br.md">Português (Brasil)</a> |
  <a href="README.ru.md">Русский</a> |
  <a href="README.uk.md">Українська</a> |
  <a href="README.pl.md">Polski</a> |
  <a href="README.tr.md">Türkçe</a> |
  <a href="README.ar.md">العربية</a> |
  <a href="README.th.md">ไทย</a> |
  <a href="README.vi.md">Tiếng Việt</a> |
  <a href="README.da.md">Dansk</a> |
  <a href="README.no.md">Norsk</a> |
  <a href="README.bs.md">Bosanski</a> |
  <a href="README.bn.md">বাংলা</a> |
  <a href="README.gr.md">Ελληνικά</a>
</p>

---

## 安裝

```bash
npm install -g @sam03/3mcode
3mcode
```

平台套件：`windows-x64`、`linux-x64`、`linux-arm64`、`macos-x64`、`macos-arm64`。包裝器會挑選與你電腦相符的版本；`pnpm add -g @sam03/3mcode`、`bun install -g @sam03/3mcode` 和 `yarn global add @sam03/3mcode` 也都能用。這個套件之所以加上作用域，是因為 npm 的名稱審查駁回了不帶作用域的 `3mcode`，認為它與 `code` 太接近；你實際輸入的指令仍然是 `3mcode`。npm 11 與 pnpm 10 在執行連結執行檔的 postinstall 前會先詢問——不論如何指令都能運作，該連結只是省下一次 Node 啟動。

第一次使用？`3mcode guide start` 會帶你閱讀內建手冊，打關鍵字也能找到主題（`3mcode guide 部署`）；在 TUI 中，`/guide <topic>` 會讓代理逐步引導你了解某個主題，`/guide <question>` 則直接回答怎麼做的問題。

```bash
3mcode guide                 # 列出所有主題
3mcode guide trae-deploy
```

| 主題 | 涵蓋內容 |
| --- | --- |
| `start` | 安裝、選擇模型、基本操作與常用指令 |
| `config` | `opencode.json`：檔案放在哪、哪個優先生效、權限規則、用 Markdown 自訂代理與指令 |
| `mcp` | 新增 MCP 伺服器、用 `{env:VAR}` 傳遞金鑰、疑難排解 |
| `trae-deploy` | TRAE 一鍵部署：擷取執行階段環境脈絡、部署、常見錯誤 |
| `agents` | 如何使用 Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | CLI 指令、TUI 斜線指令與可直接貼上的設定片段 |
| `themes` | 四款內建主題、深色／淺色模式與自訂主題 |
| `ssh` | 透過 SSH 在遠端機器上工作：`3mcode ssh user@host --dir ~/app`，TUI 在本機，agent 在遠端 |
| `faq` | 連接埠衝突、更新、npm 發佈空窗期、解除安裝 |

## 與 OpenCode 的差異

| 領域 | OpenCode | 3mcode |
| --- | --- | --- |
| 指令 | `opencode` | `3mcode` |
| 全域目錄 | `~/.config/opencode`、`~/.local/share/opencode`、… | `~/.config/3mcode`、`~/.local/share/3mcode`、… |
| 更新通道 | opencode.ai release API、Homebrew / WinGet / curl | `3mcode` npm 套件（可透過 `OPENCODE_UPDATE_REGISTRY` 指定任何 registry） |
| Doctor | — | `3mcode doctor` 檢查路徑、設定、服務、供應商與網路 |
| Guide | — | `3mcode guide` 與 TUI 的 `/guide` 內建中文使用手冊 |
| 主題 | OpenCode 的主題目錄 | 在目錄之上提供四款 3mcode 強調色主題（預設為琥珀色） |
| 供應商設定 | — | `3mcode setup` 一步設定中國友善的供應商（智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow） |
| 工作階段匯出 | 僅 JSON | JSON **與** Markdown（`3mcode session export --format markdown`） |
| 遠端開發 | 在對方機器上 `serve`，手動 `ssh -L`，再手動傳 `OPENCODE_PASSWORD` | `3mcode ssh user@host` 一條指令建隧道、啟動遠端服務、附著 TUI |

兩者可以並存安裝：3mcode 保有自己的資料庫、服務註冊、憑證與設定，且絕不會與執行中的 OpenCode 服務通訊。

## 代理

按 Tab 可在主要代理之間切換；`@name` 可將其中任一代理呼叫為子代理；`/plan <request>` 會在目前的代理中執行規劃流程，等你核准後才會動手實作。

| 代理 | 功能 |
| --- | --- |
| **Build** | 預設。依你的權限執行工具。 |
| **Plan** | 唯讀。探索程式碼，問你只有你能決定的問題，並在變更任何東西之前列出步驟、檔案、風險以及每一步的驗證方式。 |
| **Deploy** | 透過內建的 `trae-deploy` MCP 部署至 TRAE 一鍵託管，並引導初次使用的使用者完成設定。 |
| **Commit** | 每個邏輯變更一個提交，訊息遵循儲存庫本身的風格。絕不推送。 |
| **Review** | 唯讀審查 diff、檔案或 PR：依優先順序排列的發現，附上 `file:line` 與修正方式。 |
| **Security** | 唯讀安全審查：只列出真正可利用的問題（注入、越權、金鑰外洩、SSRF、依賴漏洞），每一項都附上攻擊路徑與修正方式。 |
| **Debug** | 重現錯誤、驗證假設、修正根本原因、證明修正有效。 |
| **Test** | 依儲存庫的測試執行器與慣例撰寫測試；修復損壞的測試而不加以掩蓋。 |
| **Docs** | 與程式碼及儲存庫語言一致的 README、JSDoc 與 CHANGELOG 內容。 |
| **OI** | 演算法競賽：限制條件、附複雜度分析的演算法、C++ 解法、與暴力解對拍。 |
| **Translate** | 中英互譯：文件、註解、介面文案與訊息；程式碼、識別字與格式不變。 |
| **Explain** | 唯讀講解：讀原始碼後用你的語言按 `file:line` 講清楚程式碼、diff、錯誤或架構。 |
| **Refactor** | 不改變行為的重構：先用測試固定行為，小步遷移、每步執行測試。 |
| **Perf** | 先測量再最佳化：剖析熱點、修改主要開銷，提供前後數據。 |
| **Release** | 依儲存庫格式撰寫更新日誌與發行說明；從不打 tag 或發布。 |

`todowrite` 任務清單預設為開啟。

## TRAE 一鍵部署

`trae-deploy` MCP 伺服器已內建（25 個工具）。它會重用本機安裝的 TRAE IDE 的登入狀態——不需要金鑰或權杖。部署 CLI 需要由 Trae 對話工作階段提供的 `TRAE_*` 執行階段環境脈絡；請先擷取一次：

```bash
3mcode trae context          # 在 TRAE 開啟且已有對話使用過其工具時執行
3mcode trae context --status
```

若找不到任何內容，請開啟 TRAE，向它的 AI 說「请确认部署功能已登录可用」，然後再次執行指令。代理會依照內建的 `trae-deploy` 技能提供首次使用指引，並將暫停／繼續／刪除／回滾視為具破壞性的操作。

## 主題

3mcode 內建四款強調色主題，每款各有深色與淺色版本，並保留所有 OpenCode 主題：

| 主題 | 強調色 | 說明 |
| --- | --- | --- |
| `3mcode-amber` | 暖琥珀色 | **預設。** 警告色改為黃色，使兩者保持區別 |
| `3mcode-sky` | 天藍色 | 同時為 `info` 上色；與成功／警告／錯誤色保持距離 |
| `3mcode-sakura` | 櫻花粉 | 遠離錯誤紅 |
| `3mcode-spring` | 春綠 | 薄荷綠而非成功綠 |

```bash
3mcode theme list                 # 列出所有主題並標示目前主題
3mcode theme 3mcode-sky           # 切換
3mcode theme 3mcode-amber --mode dark
```

在 TUI 中，同一份清單位於 `Ctrl+P` → **Theme**。自訂主題仍從 `~/.config/3mcode/themes/*.json` 與 `.opencode/themes/` 載入。

## 指令

```
3mcode [directory]            啟動終端 UI
3mcode run "message"          以訊息執行後結束
3mcode setup [provider]       連接供應商並選擇預設模型
3mcode doctor                 檢查環境：路徑、設定、服務、供應商、網路
3mcode guide [topic]          閱讀內建手冊
3mcode ssh [user@host]        透過 SSH 在遠端機器上工作：TUI 留在本機，agent 在遠端執行
3mcode theme <name>           切換主題；3mcode theme list 顯示所有主題
3mcode trae context           擷取 TRAE 部署環境脈絡（Windows）
3mcode session export --format markdown <session>
3mcode auth login             連接 OpenCode 支援的 75 家以上供應商中的任一家
3mcode mcp add …              新增 MCP 伺服器
3mcode upgrade                升級至最新的 3mcode
3mcode --help                 其他所有內容
```

其他一切皆依 [OpenCode 文件](https://opencode.ai/docs/) 所述運作：`opencode.json` 專案與全域設定、代理、指令、技能、外掛、MCP 伺服器、主題與按鍵綁定。

## 供應商

`3mcode setup` 提供精選預設組合，並寫入 API 金鑰與合適的預設模型：

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

不加參數執行 `3mcode setup` 可從清單中挑選，或執行 `3mcode auth login` 使用完整的供應商目錄。

## 更新

`3mcode upgrade` 會使用當初安裝它的套件管理器，從 npm 安裝最新的 `3mcode`。設定 `OPENCODE_UPDATE_REGISTRY` 以使用鏡像：

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

自動更新檢查遵循與 OpenCode 相同的 `update` 政策（`opencode.json` 中的 `disable` / `notify` / `auto`），並遵守 `OPENCODE_DISABLE_AUTOUPDATE=1`。

## 環境變數

所有 `OPENCODE_*` 變數都維持原名，讓既有的腳本、CI 與文件繼續運作。3mcode 新增：

| 變數 | 用途 |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | 用於更新檢查的 npm registry（預設 `https://registry.npmjs.org`） |
| `OPENCODE_BIN_PATH` | 從啟動器執行指定的 3mcode 執行檔 |

## 專案連結

- 儲存庫：<https://github.com/Luminessa3/3mcode>
- 發行版本：<https://github.com/Luminessa3/3mcode/releases>
- 變更日誌：[CHANGELOG.md](./CHANGELOG.md)
- npm：<https://www.npmjs.com/package/@sam03/3mcode>
- 上游：<https://github.com/anomalyco/opencode>

## 授權

MIT，與 OpenCode 相同。3M OIcoder 是獨立的衍生分支，與 OpenCode 團隊 Anomaly 並無關聯。
