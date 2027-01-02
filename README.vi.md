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

**3M OIcoder** là bản fork của [OpenCode](https://github.com/anomalyco/opencode) (MIT) — một tác nhân lập trình AI sống trong terminal của bạn. Lệnh `3mcode` bao gồm toàn bộ TUI, máy chủ, hệ thống plugin và hệ sinh thái nhà cung cấp của OpenCode, được đổi thương hiệu và tinh chỉnh thành một bản phân phối độc lập dành cho nhà phát triển Trung Quốc. Một quy trình GitHub Actions hợp nhất upstream mỗi ngày và chỉ phát hành lên npm khi mọi kiểm tra đều đạt.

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

## Cài đặt

```bash
npm install -g @sam03/3mcode
3mcode
```

Gói nền tảng: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. Trình bao tự chọn gói khớp với máy của bạn; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` và `yarn global add @sam03/3mcode` cũng hoạt động. Gói có scope vì bộ phận xét duyệt tên của npm đã từ chối `3mcode` không có scope vì quá giống `code`; lệnh bạn vẫn gõ vẫn là `3mcode`. npm 11 và pnpm 10 sẽ hỏi trước khi chạy postinstall để liên kết tệp nhị phân — lệnh vẫn hoạt động dù bạn trả lời thế nào, liên kết chỉ giúp tiết kiệm một lần khởi động Node.

Lần đầu sử dụng? `3mcode guide start` sẽ đọc sổ tay tích hợp; một từ khóa sẽ tìm được chủ đề (`3mcode guide 部署`); trong TUI, `/guide <topic>` để tác nhân hướng dẫn bạn từng chủ đề, còn `/guide <question>` trả lời trực tiếp câu hỏi về cách làm.

```bash
3mcode guide                 # liệt kê mọi chủ đề
3mcode guide trae-deploy
```

| Chủ đề | Nội dung |
| --- | --- |
| `start` | Cài đặt, chọn mô hình, điều hướng cơ bản và các lệnh thường dùng |
| `config` | `opencode.json`: tệp nằm ở đâu và tệp nào được ưu tiên, quy tắc quyền, tác nhân và lệnh tùy chỉnh bằng Markdown |
| `mcp` | Thêm máy chủ MCP, truyền khóa bằng `{env:VAR}`, khắc phục sự cố |
| `trae-deploy` | Triển khai một cú nhấp TRAE: thu thập ngữ cảnh runtime, triển khai, các lỗi thường gặp |
| `agents` | Cách dùng Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | Lệnh CLI, lệnh gạch chéo trong TUI và các đoạn cấu hình sẵn sàng dán |
| `themes` | Bốn chủ đề tích hợp, chế độ tối/sáng và chủ đề tùy chỉnh |
| `ssh` | Làm việc trên máy từ xa qua SSH: `3mcode ssh user@host --dir ~/app`, TUI ở đây còn tác nhân ở phía kia |
| `faq` | Xung đột cổng, cập nhật, giai đoạn chờ trên npm, gỡ cài đặt |

## Khác biệt so với OpenCode

| Hạng mục | OpenCode | 3mcode |
| --- | --- | --- |
| Lệnh | `opencode` | `3mcode` |
| Thư mục toàn cục | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Kênh cập nhật | opencode.ai release API, Homebrew / WinGet / curl | gói npm `3mcode` (mọi registry qua `OPENCODE_UPDATE_REGISTRY`) |
| Doctor | — | `3mcode doctor` kiểm tra đường dẫn, cấu hình, dịch vụ, nhà cung cấp và mạng |
| Guide | — | `3mcode guide` và `/guide` của TUI mang sổ tay tích hợp bằng tiếng Trung |
| Chủ đề | Danh mục của OpenCode | Bốn chủ đề màu nhấn 3mcode (mặc định là hổ phách) bên cạnh danh mục |
| Thiết lập nhà cung cấp | — | `3mcode setup` cấu hình các nhà cung cấp thân thiện với Trung Quốc (智谱, DeepSeek, Kimi, 千问, MiniMax, 火山方舟, SiliconFlow) trong một bước |
| Xuất phiên | Chỉ JSON | JSON **và** Markdown (`3mcode session export --format markdown`) |
| Làm việc từ xa | `serve` trên máy kia, `ssh -L` thủ công và `OPENCODE_PASSWORD` phải truyền bằng tay | `3mcode ssh user@host` mở đường hầm, khởi động máy chủ từ xa và kết nối TUI trong một lệnh duy nhất |

Hai công cụ có thể cài song song: 3mcode giữ cơ sở dữ liệu, đăng ký dịch vụ, thông tin xác thực và cấu hình riêng, và không bao giờ nói chuyện với dịch vụ OpenCode đang chạy.

## Tác nhân

Phím Tab chuyển giữa các tác nhân chính; `@name` gọi bất kỳ tác nhân nào trong số đó làm tác nhân con; `/plan <request>` chạy quy trình lập kế hoạch trong tác nhân hiện tại và chỉ triển khai sau khi bạn phê duyệt.

| Tác nhân | Chức năng |
| --- | --- |
| **Build** | Mặc định. Thực thi công cụ theo quyền của bạn. |
| **Plan** | Chỉ đọc. Khám phá mã, hỏi những điều chỉ bạn mới quyết định được và liệt kê các bước, tệp, rủi ro cùng cách kiểm chứng từng bước trước khi bất cứ thứ gì thay đổi. |
| **Deploy** | Triển khai lên dịch vụ lưu trữ một cú nhấp TRAE qua MCP `trae-deploy` tích hợp và hướng dẫn người dùng lần đầu qua quá trình thiết lập. |
| **Commit** | Mỗi thay đổi logic một commit, thông điệp theo phong cách của chính kho mã. Không bao giờ push. |
| **Review** | Đánh giá chỉ đọc đối với diff, tệp hoặc PR: các phát hiện được xếp hạng kèm `file:line` và cách khắc phục. |
| **Security** | Đánh giá bảo mật chỉ đọc: chỉ các lỗ hổng có thể khai thác (injection, ủy quyền, bí mật, SSRF, phụ thuộc), mỗi lỗ hổng kèm đường tấn công và cách khắc phục. |
| **Debug** | Tái hiện lỗi, kiểm chứng giả thuyết, sửa nguyên nhân gốc, chứng minh bản sửa. |
| **Test** | Viết kiểm thử theo trình chạy và quy ước của kho mã; sửa các kiểm thử hỏng mà không che giấu chúng. |
| **Docs** | Nội dung README, JSDoc và CHANGELOG khớp với mã và ngôn ngữ của kho mã. |
| **OI** | Lập trình thi đấu: ràng buộc, thuật toán kèm độ phức tạp, lời giải C++, đối chiếu với lời giải vét cạn. |
| **Translate** | Trung↔Anh cho tài liệu, chú thích, chuỗi giao diện và thông điệp; mã, định danh và định dạng giữ nguyên. |
| **Explain** | Dẫn giải chỉ đọc về mã, một diff, một lỗi hoặc một kiến trúc bằng ngôn ngữ của bạn, kèm tham chiếu `file:line`. |
| **Refactor** | Tái cấu trúc giữ nguyên hành vi: cố định hành vi bằng kiểm thử trước, sau đó từng bước nhỏ đã được kiểm thử. |
| **Perf** | Đo trước, phân tích hiệu năng, thay đổi phần chi phí chủ đạo và báo cáo trước và sau. |
| **Release** | Mục changelog và ghi chú phát hành theo định dạng của chính kho mã. Không bao giờ gắn tag hay xuất bản. |

Danh sách tác vụ `todowrite` được bật theo mặc định.

## Triển khai một cú nhấp TRAE

Máy chủ MCP `trae-deploy` được tích hợp sẵn (25 công cụ). Nó tái sử dụng đăng nhập của TRAE IDE cài trên máy — không cần khóa hay mã thông báo. CLI triển khai cần ngữ cảnh runtime `TRAE_*` do phiên trò chuyện Trae cung cấp; hãy thu thập một lần:

```bash
3mcode trae context          # khi TRAE đang mở và có cuộc trò chuyện đã dùng công cụ của nó
3mcode trae context --status
```

Nếu không tìm thấy gì, hãy mở TRAE, nói với AI của nó 「请确认部署功能已登录可用」 và chạy lại lệnh. Tác nhân tuân theo skill `trae-deploy` tích hợp để hướng dẫn lần đầu và coi tạm dừng/tiếp tục/xóa/khôi phục là hành vi phá hoại.

## Chủ đề

3mcode cung cấp bốn chủ đề màu nhấn, mỗi chủ đề có biến thể tối và sáng, đồng thời giữ mọi chủ đề của OpenCode:

| Chủ đề | Màu nhấn | Ghi chú |
| --- | --- | --- |
| `3mcode-amber` | Hổ phách ấm | **Mặc định.** Cảnh báo chuyển sang vàng để hai màu tách biệt |
| `3mcode-sky` | Xanh da trời | Cũng nhuộm `info`; tránh xa thành công/cảnh báo/lỗi |
| `3mcode-sakura` | Hồng hoa anh đào | Dịch khỏi màu đỏ lỗi |
| `3mcode-spring` | Xanh mùa xuân | Bạc hà thay vì xanh thành công |

```bash
3mcode theme list                 # mọi chủ đề, chủ đề hiện tại được đánh dấu
3mcode theme 3mcode-sky           # chuyển
3mcode theme 3mcode-amber --mode dark
```

Trong TUI, cùng danh sách nằm dưới `Ctrl+P` → **Theme**. Chủ đề tùy chỉnh vẫn tải từ `~/.config/3mcode/themes/*.json` và `.opencode/themes/`.

## Lệnh

```
3mcode [directory]            Khởi động giao diện terminal
3mcode run "message"          Chạy với một tin nhắn rồi thoát
3mcode setup [provider]       Kết nối nhà cung cấp và chọn mô hình mặc định
3mcode doctor                 Kiểm tra môi trường: đường dẫn, cấu hình, dịch vụ, nhà cung cấp, mạng
3mcode guide [topic]          Đọc sổ tay tích hợp
3mcode ssh [user@host]        Làm việc trên máy từ xa qua SSH: TUI vẫn ở đây, tác nhân chạy ở phía kia
3mcode theme <name>           Chuyển chủ đề; 3mcode theme list hiển thị mọi chủ đề
3mcode trae context           Thu thập ngữ cảnh triển khai TRAE (Windows)
3mcode session export --format markdown <session>
3mcode auth login             Kết nối bất kỳ nhà cung cấp nào trong 75+ nhà cung cấp OpenCode hỗ trợ
3mcode mcp add …              Thêm máy chủ MCP
3mcode upgrade                Nâng cấp lên 3mcode mới nhất
3mcode --help                 Mọi thứ khác
```

Mọi thứ khác hoạt động như tài liệu tại [OpenCode docs](https://opencode.ai/docs/): cấu hình dự án và toàn cục `opencode.json`, tác nhân, lệnh, skill, plugin, máy chủ MCP, chủ đề và phím tắt.

## Nhà cung cấp

`3mcode setup` cung cấp các cấu hình sẵn được tuyển chọn và ghi khóa API cùng mô hình mặc định hợp lý:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Chạy `3mcode setup` không có đối số để chọn từ danh sách, hoặc `3mcode auth login` để xem toàn bộ danh mục nhà cung cấp.

## Cập nhật

`3mcode upgrade` cài `3mcode` mới nhất từ npm bằng trình quản lý gói đã cài đặt nó. Đặt `OPENCODE_UPDATE_REGISTRY` để dùng máy chủ gương:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

Kiểm tra cập nhật tự động tuân theo cùng chính sách `update` như OpenCode (`disable` / `notify` / `auto` trong `opencode.json`) và tôn trọng `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Biến môi trường

Mọi biến `OPENCODE_*` đều giữ nguyên tên để các script, CI và tài liệu hiện có tiếp tục hoạt động. 3mcode bổ sung:

| Biến | Mục đích |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | Registry npm dùng cho kiểm tra cập nhật (mặc định `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Chạy một tệp nhị phân 3mcode cụ thể từ trình khởi chạy |

## Liên kết dự án

- Kho mã: <https://github.com/Luminessa3/3mcode>
- Bản phát hành: <https://github.com/Luminessa3/3mcode/releases>
- Nhật ký thay đổi: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## Giấy phép

MIT, như OpenCode. 3M OIcoder là một bản fork độc lập và không liên kết với Anomaly, nhóm OpenCode.
