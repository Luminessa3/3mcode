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

**3M OIcoder** เป็นโฟก์ของ [OpenCode](https://github.com/anomalyco/opencode) (MIT) — AI coding agent ที่อยู่ในเทอร์มินัลของคุณ คำสั่ง `3mcode` มาพร้อมกับ OpenCode TUI เซิร์ฟเวอร์ ระบบปลั๊กอิน และระบบนิเวศผู้ให้บริการครบชุด โดยเปลี่ยนแบรนด์และปรับแต่งให้เป็นดิสทริบิวชันอิสระสำหรับนักพัฒนาชาวจีน เวิร์กโฟลว์ GitHub Actions จะรวม upstream ทุกวันและเผยแพร่ไปยัง npm เฉพาะเมื่อทุกการตรวจสอบผ่านเท่านั้น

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

## การติดตั้ง

```bash
npm install -g @sam03/3mcode
3mcode
```

แพ็กเกจแพลตฟอร์ม: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64` ตัว wrapper จะเลือกตัวที่ตรงกับเครื่องของคุณ `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` และ `yarn global add @sam03/3mcode` ก็ใช้ได้เช่นกัน แพ็กเกจมี scope เพราะการตรวจชื่อของ npm ปฏิเสธ `3mcode` ที่ไม่มี scope ว่าใกล้เคียงกับ `code` มากเกินไป แต่คำสั่งที่คุณพิมพ์ยังคงเป็น `3mcode` npm 11 และ pnpm 10 จะถามก่อนรัน postinstall ที่ลิงก์ไบนารี — คำสั่งทำงานได้ทั้งสองแบบ การลิงก์เพียงประหยัดการเริ่ม Node หนึ่งครั้ง

เพิ่งเคยใช้? `3mcode guide start` จะอ่านคู่มือในตัวให้คุณ พิมพ์คำค้นก็หาหัวข้อเจอ (`3mcode guide 部署`) ใน TUI `/guide <topic>` จะให้เอเจนต์พาคุณดูทีละหัวข้อ และ `/guide <question>` จะตอบคำถามวิธีทำโดยตรง

```bash
3mcode guide                 # แสดงทุกหัวข้อ
3mcode guide trae-deploy
```

| หัวข้อ | เนื้อหา |
| --- | --- |
| `start` | การติดตั้ง การเลือกโมเดล การนำทางพื้นฐาน และคำสั่งที่ใช้บ่อย |
| `config` | `opencode.json`: ไฟล์อยู่ที่ไหนและไฟล์ไหนมีลำดับความสำคัญสูงกว่า, กฎสิทธิ์, เอเจนต์และคำสั่งที่กำหนดเองใน Markdown |
| `mcp` | การเพิ่มเซิร์ฟเวอร์ MCP, การส่งคีย์ด้วย `{env:VAR}`, การแก้ไขปัญหา |
| `trae-deploy` | การดีพลอย TRAE แบบคลิกเดียว: การเก็บ runtime context, การดีพลอย, ข้อผิดพลาดที่พบบ่อย |
| `agents` | วิธีใช้ Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | คำสั่ง CLI, คำสั่ง slash ใน TUI และตัวอย่างการกำหนดค่าที่พร้อมวาง |
| `themes` | สี่ธีมในตัว โหมดมืด/สว่าง และธีมกำหนดเอง |
| `ssh` | ทำงานบนเครื่องระยะไกลผ่าน SSH: `3mcode ssh user@host --dir ~/app` โดยมี TUI ที่นี่และเอเจนต์ที่นั่น |
| `faq` | ความขัดแย้งของพอร์ต การอัปเดต ช่วงรอของ npm และการถอนการติดตั้ง |

## สิ่งที่ต่างจาก OpenCode

| ด้าน | OpenCode | 3mcode |
| --- | --- | --- |
| คำสั่ง | `opencode` | `3mcode` |
| ไดเรกทอรีทั่วระบบ | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| ช่องทางอัปเดต | opencode.ai release API, Homebrew / WinGet / curl | แพ็กเกจ npm `3mcode` (registry ใดก็ได้ผ่าน `OPENCODE_UPDATE_REGISTRY`) |
| Doctor | — | `3mcode doctor` ตรวจสอบพาธ การกำหนดค่า บริการ ผู้ให้บริการ และเครือข่าย |
| Guide | — | `3mcode guide` และ `/guide` ของ TUI มีคู่มือในตัวเป็นภาษาจีน |
| ธีม | แคตตาล็อกของ OpenCode | สี่ธีมสีเน้นของ 3mcode (ค่าเริ่มต้นคืออำพัน) เพิ่มจากแคตตาล็อก |
| การตั้งค่าผู้ให้บริการ | — | `3mcode setup` ตั้งค่าผู้ให้บริการที่เป็นมิตรกับจีน (智谱, DeepSeek, Kimi, 千问, MiniMax, 火山方舟, SiliconFlow) ในขั้นตอนเดียว |
| การส่งออกเซสชัน | JSON เท่านั้น | JSON **และ** Markdown (`3mcode session export --format markdown`) |
| การทำงานระยะไกล | `serve` บนเครื่องปลายทาง `ssh -L` ด้วยตัวเอง และต้องส่ง `OPENCODE_PASSWORD` เอง | `3mcode ssh user@host` เปิดทันเนล เริ่มเซิร์ฟเวอร์ปลายทาง และเชื่อมต่อ TUI ในคำสั่งเดียว |

ทั้งสองเครื่องมือติดตั้งคู่กันได้: 3mcode เก็บฐานข้อมูล การลงทะเบียนบริการ ข้อมูลรับรอง และการกำหนดค่าของตัวเอง และไม่สื่อสารกับบริการ OpenCode ที่กำลังทำงานอยู่

## เอเจนต์

ปุ่ม Tab สลับระหว่างเอเจนต์หลัก `@name` เรียกเอเจนต์ใดก็ได้เป็นเอเจนต์ย่อย `/plan <request>` รันขั้นตอนวางแผนในเอเจนต์ปัจจุบันและลงมือทำหลังจากคุณอนุมัติเท่านั้น

| เอเจนต์ | หน้าที่ |
| --- | --- |
| **Build** | ค่าเริ่มต้น เรียกใช้เครื่องมือภายใต้สิทธิ์ของคุณ |
| **Plan** | อ่านอย่างเดียว สำรวจโค้ด ถามเรื่องที่คุณเท่านั้นที่ตัดสินใจได้ และระบุขั้นตอน ไฟล์ ความเสี่ยง และวิธีตรวจสอบแต่ละขั้นตอน ก่อนที่จะเปลี่ยนแปลงอะไร |
| **Deploy** | ดีพลอยไปยังโฮสติ้งคลิกเดียวของ TRAE ผ่าน MCP `trae-deploy` ในตัว และพาผู้ใช้ครั้งแรกผ่านการตั้งค่า |
| **Commit** | หนึ่งคอมมิตต่อการเปลี่ยนแปลงเชิงตรรกะ ข้อความตามสไตล์ของรีโปนั้น ไม่เคย push |
| **Review** | รีวิวแบบอ่านอย่างเดียวของ diff ไฟล์ หรือ PR: ข้อค้นพบเรียงตามลำดับความสำคัญพร้อม `file:line` และวิธีแก้ |
| **Security** | รีวิวความปลอดภัยแบบอ่านอย่างเดียว: รายงานเฉพาะช่องโหว่ที่โจมตีได้จริง (injection, สิทธิ์การเข้าถึง, ข้อมูลลับ, SSRF, dependency) โดยระบุเส้นทางโจมตีและวิธีแก้ให้แต่ละรายการ |
| **Debug** | ทำซ้ำบั๊ก ทดสอบสมมติฐาน แก้ต้นเหตุ และพิสูจน์ว่าการแก้ได้ผล |
| **Test** | เขียนเทสต์ตาม test runner และธรรมเนียมของรีโป ซ่อมเทสต์ที่พังโดยไม่ปิดบัง |
| **Docs** | เนื้อหา README, JSDoc และ CHANGELOG ที่ตรงกับโค้ดและภาษาของรีโป |
| **OI** | การเขียนโปรแกรมเชิงแข่งขัน: ข้อจำกัด อัลกอริทึมพร้อมความซับซ้อน โค้ด C++ และการตรวจเทียบกับ brute force |
| **Translate** | แปลจีน↔อังกฤษสำหรับเอกสาร คอมเมนต์ สตริง UI และข้อความ โดยโค้ด ตัวระบุ และการจัดรูปแบบคงเดิม |
| **Explain** | อธิบายแบบอ่านอย่างเดียวเกี่ยวกับโค้ด diff ข้อผิดพลาด หรือสถาปัตยกรรมในภาษาของคุณ พร้อมการอ้างอิง `file:line` |
| **Refactor** | รีแฟกเตอร์โดยไม่เปลี่ยนพฤติกรรม: ตรึงพฤติกรรมด้วยเทสต์ก่อน แล้วดำเนินการเป็นขั้นตอนเล็ก ๆ ที่ผ่านการทดสอบ |
| **Perf** | วัดก่อน จากนั้นทำ profiling แก้ต้นทุนหลัก และรายงานผลก่อนและหลัง |
| **Release** | เขียนรายการ CHANGELOG และ release notes ตามรูปแบบของรีโป ไม่เคยติด tag หรือ publish |

รายการงาน `todowrite` เปิดอยู่โดยค่าเริ่มต้น

## การดีพลอย TRAE แบบคลิกเดียว

เซิร์ฟเวอร์ MCP `trae-deploy` มาพร้อมในตัว (25 เครื่องมือ) ใช้การเข้าสู่ระบบของ TRAE IDE ที่ติดตั้งในเครื่องซ้ำ — ไม่ต้องใช้คีย์หรือโทเค็น CLI สำหรับดีพลอยต้องใช้ runtime context `TRAE_*` ที่เซสชันแชตของ Trae ให้มา เก็บไว้หนึ่งครั้ง:

```bash
3mcode trae context          # เปิด TRAE ไว้และมีแชตที่ใช้เครื่องมือแล้ว
3mcode trae context --status
```

หากไม่พบอะไร ให้เปิด TRAE พูดกับ AI ของมันว่า 「请确认部署功能已登录可用」 แล้วรันคำสั่งอีกครั้ง เอเจนต์จะทำตามสกิล `trae-deploy` ในตัวเพื่อแนะนำครั้งแรก และถือว่าการหยุดชั่วคราว/ดำเนินการต่อ/ลบ/ย้อนกลับเป็นการกระทำที่ทำลายข้อมูล

## ธีม

3mcode มาพร้อมสี่ธีมสีเน้น แต่ละธีมมีแบบมืดและสว่าง และยังคงทุกธีมของ OpenCode:

| ธีม | สีเน้น | หมายเหตุ |
| --- | --- | --- |
| `3mcode-amber` | อำพันอุ่น | **ค่าเริ่มต้น** คำเตือนย้ายไปเป็นสีเหลืองเพื่อให้แยกจากกัน |
| `3mcode-sky` | ฟ้าใส | ยังย้อม `info` ด้วย และอยู่ห่างจากสีสำเร็จ/คำเตือน/ข้อผิดพลาด |
| `3mcode-sakura` | ชมพูซากุระ | ปรับออกห่างจากสีแดงของข้อผิดพลาด |
| `3mcode-spring` | เขียวฤดูใบไม้ผลิ | มินต์แทนสีเขียวของความสำเร็จ |

```bash
3mcode theme list                 # ทุกธีม โดยทำเครื่องหมายธีมปัจจุบัน
3mcode theme 3mcode-sky           # สลับ
3mcode theme 3mcode-amber --mode dark
```

ใน TUI รายการเดียวกันอยู่ใต้ `Ctrl+P` → **Theme** ธีมกำหนดเองยังโหลดจาก `~/.config/3mcode/themes/*.json` และ `.opencode/themes/`

## คำสั่ง

```
3mcode [directory]            เริ่มต้นเทอร์มินัล UI
3mcode run "message"          รันพร้อมข้อความแล้วออก
3mcode setup [provider]       เชื่อมต่อผู้ให้บริการและเลือกโมเดลเริ่มต้น
3mcode doctor                 ตรวจสภาพแวดล้อม: พาธ การกำหนดค่า บริการ ผู้ให้บริการ เครือข่าย
3mcode guide [topic]          อ่านคู่มือในตัว
3mcode ssh [user@host]        ทำงานบนเครื่องระยะไกลผ่าน SSH: TUI อยู่ที่เครื่องนี้ เอเจนต์ทำงานบนเครื่องปลายทาง
3mcode theme <name>           สลับธีม; 3mcode theme list แสดงทุกธีม
3mcode trae context           เก็บ TRAE deployment context (Windows)
3mcode session export --format markdown <session>
3mcode auth login             เชื่อมต่อผู้ให้บริการใดก็ได้จาก 75+ รายที่ OpenCode รองรับ
3mcode mcp add …              เพิ่มเซิร์ฟเวอร์ MCP
3mcode upgrade                อัปเกรดเป็น 3mcode ล่าสุด
3mcode --help                 ทุกอย่างอื่น
```

ทุกอย่างอื่นทำงานตามเอกสาร [OpenCode docs](https://opencode.ai/docs/): การกำหนดค่าโครงการและทั่วระบบ `opencode.json`, เอเจนต์, คำสั่ง, สกิล, ปลั๊กอิน, เซิร์ฟเวอร์ MCP, ธีม และคีย์ลัด

## ผู้ให้บริการ

`3mcode setup` นำเสนอพรีเซ็ตที่คัดสรรและเขียน API key พร้อมโมเดลเริ่มต้นที่เหมาะสม:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

รัน `3mcode setup` โดยไม่มีอาร์กิวเมนต์เพื่อเลือกจากรายการ หรือ `3mcode auth login` สำหรับแคตตาล็อกผู้ให้บริการทั้งหมด

## การอัปเดต

`3mcode upgrade` ติดตั้ง `3mcode` ล่าสุดจาก npm ด้วยตัวจัดการแพ็กเกจที่ติดตั้งมันไว้ ตั้งค่า `OPENCODE_UPDATE_REGISTRY` เพื่อใช้มิเรอร์:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

การตรวจสอบการอัปเดตอัตโนมัติเป็นไปตามนโยบาย `update` เดียวกับ OpenCode (`disable` / `notify` / `auto` ใน `opencode.json`) และเคารพ `OPENCODE_DISABLE_AUTOUPDATE=1`

## ตัวแปรสภาพแวดล้อม

ตัวแปร `OPENCODE_*` ทั้งหมดคงชื่อไว้เพื่อให้สคริปต์ CI และเอกสารเดิมทำงานต่อได้ 3mcode เพิ่ม:

| ตัวแปร | วัตถุประสงค์ |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | registry ของ npm ที่ใช้ตรวจสอบการอัปเดต (ค่าเริ่มต้น `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | เรียกใช้ไบนารี 3mcode ที่ระบุจากตัวเรียกใช้ |

## ลิงก์โครงการ

- ที่เก็บโค้ด: <https://github.com/Luminessa3/3mcode>
- การเผยแพร่: <https://github.com/Luminessa3/3mcode/releases>
- บันทึกการเปลี่ยนแปลง: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## สัญญาอนุญาต

MIT เช่นเดียวกับ OpenCode 3M OIcoder เป็นโฟก์อิสระและไม่มีความเกี่ยวข้องกับ Anomaly ทีม OpenCode
