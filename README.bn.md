<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/logo.png" alt="3M OIcoder (3mcode)" width="360">
  </a>
</p>
<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/screenshot.png" alt="3mcode টার্মিনাল UI" width="920">
  </a>
</p>

**3M OIcoder** হলো [OpenCode](https://github.com/anomalyco/opencode) (MIT)-এর একটি ফর্ক — একটি AI কোডিং এজেন্ট যা আপনার টার্মিনালে বাস করে। `3mcode` কমান্ডটি সম্পূর্ণ OpenCode TUI, সার্ভার, প্লাগইন সিস্টেম ও প্রোভাইডার ইকোসিস্টেম সরবরাহ করে, চীনা ডেভেলপারদের জন্য একটি স্বতন্ত্র ডিস্ট্রিবিউশন হিসেবে রিব্র্যান্ড ও টিউন করা। একটি GitHub Actions ওয়ার্কফ্লো প্রতিদিন আপস্ট্রিম মার্জ করে এবং সব চেক পাস হলেই কেবল npm-এ রিলিজ করে।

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

## ইনস্টলেশন

```bash
npm install -g @sam03/3mcode
3mcode
```

প্ল্যাটফর্ম প্যাকেজ: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`। র‍্যাপার আপনার মেশিনের সাথে মেলে এমনটি বেছে নেয়; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` এবং `yarn global add @sam03/3mcode`-ও কাজ করে। প্যাকেজটি স্কোপড কারণ npm-এর নাম পর্যালোচনা `code`-এর সাথে খুব মিল হওয়ায় আনস্কোপড `3mcode` প্রত্যাখ্যান করেছিল; আপনি যে কমান্ডটি টাইপ করেন তা এখনও `3mcode`। npm 11 এবং pnpm 10 বাইনারি লিংক করা postinstall চালানোর আগে জিজ্ঞাসা করে — কমান্ডটি যেভাবেই হোক কাজ করে, লিংক শুধু একটি Node স্টার্ট বাঁচায়।

নতুন? `3mcode guide start` অন্তর্নির্মিত ম্যানুয়াল পড়ে; একটি কীওয়ার্ড দিয়েও বিষয় খুঁজে পাওয়া যায় (`3mcode guide 部署`); TUI-তে, `/guide <বিষয়>` এজেন্টকে একটি বিষয়ের মধ্য দিয়ে আপনাকে নিয়ে যায়, আর `/guide <প্রশ্ন>` কীভাবে করতে হবে তার প্রশ্নের সরাসরি উত্তর দেয়।

```bash
3mcode guide                 # সব বিষয়ের তালিকা
3mcode guide trae-deploy
```

| বিষয় | কী কভার করে |
| --- | --- |
| `start` | ইনস্টল করা, মডেল বাছাই, মৌলিক নেভিগেশন ও সাধারণ কমান্ড |
| `config` | `opencode.json`: ফাইলগুলো কোথায় থাকে এবং কোনটি অগ্রাধিকার পায়, অনুমতির নিয়ম, Markdown-এ কাস্টম এজেন্ট ও কমান্ড |
| `mcp` | MCP সার্ভার যোগ করা, `{env:VAR}` দিয়ে কী পাস করা, সমস্যা সমাধান |
| `trae-deploy` | TRAE ওয়ান-ক্লিক ডিপ্লয়: রানটাইম কনটেক্সট ক্যাপচার, ডিপ্লয়, সাধারণ ত্রুটি |
| `agents` | Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI কীভাবে ব্যবহার করবেন |
| `commands` | CLI কমান্ড, TUI স্ল্যাশ কমান্ড এবং পেস্ট করার জন্য প্রস্তুত কনফিগ স্নিপেট |
| `themes` | চারটি অন্তর্নির্মিত থিম, ডার্ক/লাইট মোড এবং কাস্টম থিম |
| `ssh` | SSH-এর মাধ্যমে রিমোট মেশিনে কাজ: `3mcode ssh user@host --dir ~/app`, TUI এখানে থাকে, এজেন্ট ওখানে থাকে |
| `faq` | পোর্ট কনফ্লিক্ট, আপডেট, npm স্টেজিং উইন্ডো, আনইনস্টল |

## OpenCode থেকে কী আলাদা

| ক্ষেত্র | OpenCode | 3mcode |
| --- | --- | --- |
| কমান্ড | `opencode` | `3mcode` |
| গ্লোবাল ডিরেক্টরি | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| আপডেট চ্যানেল | opencode.ai রিলিজ API, Homebrew / WinGet / curl | `3mcode` npm প্যাকেজ (`OPENCODE_UPDATE_REGISTRY`-এর মাধ্যমে যেকোনো রেজিস্ট্রি) |
| ডাক্তার | — | `3mcode doctor` পাথ, কনফিগ, সার্ভিস, প্রোভাইডার ও নেটওয়ার্ক যাচাই করে |
| গাইড | — | `3mcode guide` ও TUI-র `/guide` চীনা ভাষায় অন্তর্নির্মিত ম্যানুয়াল বহন করে |
| থিম | OpenCode-এর ক্যাটালগ | ক্যাটালগের উপরে চারটি 3mcode অ্যাকসেন্ট থিম (ডিফল্ট অ্যাম্বার) |
| প্রোভাইডার সেটআপ | — | `3mcode setup` চীন-বান্ধব প্রোভাইডার (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) এক ধাপে কনফিগার করে |
| সেশন এক্সপোর্ট | শুধু JSON | JSON **এবং** Markdown (`3mcode session export --format markdown`) |
| রিমোট কাজ | অন্য মেশিনে `serve`, ম্যানুয়াল `ssh -L` এবং `OPENCODE_PASSWORD` হাতে পাঠাতে হয় | `3mcode ssh user@host` এক কমান্ডে টানেল খোলে, রিমোট সার্ভার চালু করে এবং TUI সংযুক্ত করে |

দুটি টুলই পাশাপাশি ইনস্টল করা যায়: 3mcode নিজস্ব ডেটাবেস, সার্ভিস রেজিস্ট্রেশন, ক্রেডেনশিয়াল ও কনফিগারেশন রাখে এবং চলমান কোনো OpenCode সার্ভিসের সাথে কখনও কথা বলে না।

## এজেন্ট

Tab প্রাইমারি এজেন্টদের মধ্যে বদলায়; `@নাম` যেকোনো এজেন্টকে সাবএজেন্ট হিসেবে ডাকে; `/plan <অনুরোধ>` বর্তমান এজেন্টে পরিকল্পনার প্রক্রিয়া চালায় এবং আপনার অনুমোদনের পরেই কেবল বাস্তবায়ন করে।

| এজেন্ট | এটি কী করে |
| --- | --- |
| **Build** | ডিফল্ট। আপনার অনুমতির মধ্যে টুল চালায়। |
| **Plan** | শুধু পাঠযোগ্য। কোড অনুসন্ধান করে, শুধু আপনিই যা সিদ্ধান্ত নিতে পারেন সেটা জিজ্ঞাসা করে এবং কিছু পরিবর্তনের আগে ধাপ, ফাইল, ঝুঁকি ও প্রতিটি ধাপ যাচাই করার উপায় তালিকাভুক্ত করে। |
| **Deploy** | অন্তর্নির্মিত `trae-deploy` MCP-এর মাধ্যমে TRAE ওয়ান-ক্লিক হোস্টিংয়ে ডিপ্লয় করে এবং প্রথমবারের ব্যবহারকারীকে সেটআপের মধ্য দিয়ে পরিচালনা করে। |
| **Commit** | প্রতি লজিক্যাল পরিবর্তনে একটি কমিট, বার্তা রিপোজিটরির নিজস্ব স্টাইলে। কখনও পুশ করে না। |
| **Review** | ডিফ, ফাইল বা PR-এর রিড-অনলি রিভিউ: `file:line` ও সমাধানসহ র‍্যাঙ্ক করা ফলাফল। |
| **Security** | শুধু পাঠযোগ্য নিরাপত্তা পর্যালোচনা: শুধুমাত্র শোষণযোগ্য সমস্যা (injection, অনুমোদন, গোপন তথ্য, SSRF, নির্ভরতা), প্রতিটির সাথে আক্রমণের পথ ও সমাধান। |
| **Debug** | বাগ পুনরুৎপাদন করে, অনুমান পরীক্ষা করে, মূল কারণ ঠিক করে, সমাধান প্রমাণ করে। |
| **Test** | রিপোজিটরির রানার ও কনভেনশনে টেস্ট লেখে; ভাঙা টেস্ট লুকিয়ে না রেখে মেরামত করে। |
| **Docs** | কোড ও রিপোজিটরির ভাষার সাথে মেলে এমন README, JSDoc ও CHANGELOG কনটেন্ট। |
| **OI** | প্রতিযোগিতামূলক প্রোগ্রামিং: সীমাবদ্ধতা, জটিলতাসহ অ্যালগরিদম, C++ সমাধান, brute force-এর বিপরীতে 对拍। |
| **Translate** | ডক, কমেন্ট, UI স্ট্রিং ও বার্তার জন্য চীনা↔ইংরেজি অনুবাদ; কোড, আইডেন্টিফায়ার ও ফরম্যাটিং অপরিবর্তিত থাকে। |
| **Explain** | কোড, diff, ত্রুটি বা আর্কিটেকচারের শুধু পাঠযোগ্য ব্যাখ্যা আপনার ভাষায়, `file:line` রেফারেন্সসহ। |
| **Refactor** | আচরণ অপরিবর্তিত রেখে রিফ্যাক্টরিং: আগে টেস্ট দিয়ে আচরণ ঠিক করে, তারপর ছোট ছোট পরীক্ষিত ধাপে। |
| **Perf** | আগে পরিমাপ, তারপর প্রোফাইলিং, প্রধান খরচ বদলে, আগে-পরের তথ্য দেয়। |
| **Release** | রিপোজিটরির নিজস্ব ফরম্যাটে CHANGELOG এন্ট্রি ও রিলিজ নোট। কখনও ট্যাগ করে না বা প্রকাশ করে না। |

`todowrite` টাস্ক তালিকা ডিফল্টভাবে চালু।

## TRAE ওয়ান-ক্লিক ডিপ্লয়

`trae-deploy` MCP সার্ভার অন্তর্নির্মিত (25টি টুল)। এটি স্থানীয়ভাবে ইনস্টল করা TRAE IDE-র লগইন পুনর্ব্যবহার করে — কোনো কী বা টোকেন লাগে না। ডিপ্লয় CLI-র `TRAE_*` রানটাইম কনটেক্সট দরকার যা একটি Trae চ্যাট সেশন দেয়; একবার ক্যাপচার করুন:

```bash
3mcode trae context          # TRAE খোলা থাকা অবস্থায় এবং এমন একটি চ্যাটে যা এর টুল ব্যবহার করেছে
3mcode trae context --status
```

কিছু না পাওয়া গেলে TRAE খুলুন, এর AI-কে বলুন 「请确认部署功能已登录可用」 এবং আবার কমান্ডটি চালান। এজেন্ট প্রথমবারের গাইডেন্সের জন্য অন্তর্নির্মিত `trae-deploy` স্কিল অনুসরণ করে এবং pause/resume/delete/rollback-কে ধ্বংসাত্মক হিসেবে বিবেচনা করে।

## থিম

3mcode চারটি অ্যাকসেন্ট থিম দেয়, প্রতিটি ডার্ক ও লাইট ভ্যারিয়েন্টে, এবং সব OpenCode থিম রাখে:

| থিম | অ্যাকসেন্ট | নোট |
| --- | --- | --- |
| `3mcode-amber` | উষ্ণ অ্যাম্বার | **ডিফল্ট।** সতর্কতা হলুদে সরে যায় যাতে দুটো আলাদা থাকে |
| `3mcode-sky` | আকাশি নীল | `info`-কেও রঙ করে; success/warning/error থেকে দূরে থাকে |
| `3mcode-sakura` | সাকুরা গোলাপি | ত্রুটির লাল থেকে সরানো |
| `3mcode-spring` | বসন্ত সবুজ | সফলতার সবুজের বদলে মিন্ট |

```bash
3mcode theme list                 # প্রতিটি থিম, বর্তমানটি চিহ্নিত
3mcode theme 3mcode-sky           # বদলান
3mcode theme 3mcode-amber --mode dark
```

TUI-র ভিতরে একই তালিকা `Ctrl+P` → **Theme**-এর অধীনে। কাস্টম থিম এখনও `~/.config/3mcode/themes/*.json` এবং `.opencode/themes/` থেকে লোড হয়।

## কমান্ড

```
3mcode [directory]            টার্মিনাল UI চালু করুন
3mcode run "message"          একটি বার্তা নিয়ে চালিয়ে বেরিয়ে যান
3mcode setup [provider]       প্রোভাইডার সংযুক্ত করুন ও ডিফল্ট মডেল বাছুন
3mcode doctor                 পরিবেশ পরীক্ষা করুন: পাথ, কনফিগ, সার্ভিস, প্রোভাইডার, নেটওয়ার্ক
3mcode guide [topic]          অন্তর্নির্মিত ম্যানুয়াল পড়ুন
3mcode ssh [user@host]        SSH-এর মাধ্যমে রিমোট মেশিনে কাজ: TUI এখানেই থাকে, এজেন্ট ওখানে চলে
3mcode theme <name>           থিম বদলান; 3mcode theme list সব থিম দেখায়
3mcode trae context           TRAE ডিপ্লয় কনটেক্সট ক্যাপচার করুন (Windows)
3mcode session export --format markdown <session>
3mcode auth login             OpenCode সমর্থিত 75+ প্রোভাইডারের যেকোনোটি সংযুক্ত করুন
3mcode mcp add …              MCP সার্ভার যোগ করুন
3mcode upgrade                সর্বশেষ 3mcode-এ আপগ্রেড করুন
3mcode --help                 বাকি সব
```

বাকি সব [OpenCode ডকুমেন্টেশন](https://opencode.ai/docs/) অনুযায়ী কাজ করে: `opencode.json` প্রজেক্ট ও গ্লোবাল কনফিগ, এজেন্ট, কমান্ড, স্কিল, প্লাগইন, MCP সার্ভার, থিম ও কীবাইন্ডিং।

## প্রোভাইডার

`3mcode setup` বাছাই করা প্রিসেট দেয় এবং API কী ও একটি উপযুক্ত ডিফল্ট মডেল লেখে:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

আর্গুমেন্ট ছাড়া `3mcode setup` চালিয়ে তালিকা থেকে বাছুন, বা সম্পূর্ণ প্রোভাইডার ক্যাটালগের জন্য `3mcode auth login` চালান।

## আপডেট

`3mcode upgrade` যে প্যাকেজ ম্যানেজার দিয়ে এটি ইনস্টল হয়েছিল তা দিয়ে npm থেকে নতুন `3mcode` ইনস্টল করে। মিরর ব্যবহার করতে `OPENCODE_UPDATE_REGISTRY` সেট করুন:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

স্বয়ংক্রিয় আপডেট চেক OpenCode-এর একই `update` নীতি অনুসরণ করে (`opencode.json`-এ `disable` / `notify` / `auto`) এবং `OPENCODE_DISABLE_AUTOUPDATE=1` মানে।

## পরিবেশ ভেরিয়েবল

সব `OPENCODE_*` ভেরিয়েবল তাদের নাম ধরে রাখে যাতে বিদ্যমান স্ক্রিপ্ট, CI ও ডকুমেন্টেশন কাজ করতে থাকে। 3mcode যোগ করে:

| ভেরিয়েবল | উদ্দেশ্য |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | আপডেট চেকের জন্য ব্যবহৃত npm রেজিস্ট্রি (ডিফল্ট `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | লঞ্চার থেকে নির্দিষ্ট 3mcode বাইনারি চালান |

## প্রজেক্ট লিংক

- রিপোজিটরি: <https://github.com/Luminessa3/3mcode>
- রিলিজ: <https://github.com/Luminessa3/3mcode/releases>
- চেঞ্জলগ: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- আপস্ট্রিম: <https://github.com/anomalyco/opencode>

## লাইসেন্স

MIT, OpenCode-এর মতোই। 3M OIcoder একটি স্বতন্ত্র ফর্ক এবং Anomaly, OpenCode টিমের সাথে সম্পর্কিত নয়।
