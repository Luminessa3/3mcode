<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/logo.png" alt="3M OIcoder (3mcode)" width="360">
  </a>
</p>
<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/screenshot.png" alt="واجهة 3mcode الطرفية" width="920">
  </a>
</p>

**3M OIcoder** هو فرع (fork) من [OpenCode](https://github.com/anomalyco/opencode) (MIT) — وكيل برمجة بالذكاء الاصطناعي يعيش في طرفيتك. يأتي أمر `3mcode` بواجهة OpenCode الطرفية الكاملة والخادم ونظام الإضافات ومنظومة المزوّدين، معاد تسميتها وضبطها كتوزيعة مستقلة للمطورين الصينيين. يقوم سير عمل GitHub Actions بدمج التحديثات الواردة من upstream يوميًا ويصدر نسخة إلى npm فقط عندما تنجح جميع الفحوصات.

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

## التثبيت

```bash
npm install -g @sam03/3mcode
3mcode
```

حزم المنصات: `windows-x64`، `linux-x64`، `linux-arm64`، `macos-x64`، `macos-arm64`. تختار الأداة الغلافية الحزمة المطابقة لجهازك؛ وتعمل أيضًا `pnpm add -g @sam03/3mcode` و`bun install -g @sam03/3mcode` و`yarn global add @sam03/3mcode`. الحزمة مُنطَّقة (scoped) لأن مراجعة أسماء npm رفضت الاسم غير المنطَّق `3mcode` لكونه قريبًا جدًا من `code`؛ أما الأمر الذي تكتبه فما زال `3mcode`. يسأل npm 11 وpnpm 10 قبل تشغيل postinstall الذي يربط الملف الثنائي — الأمر يعمل في الحالتين، والربط يوفر فقط بدء تشغيل واحدًا لـ Node.

جديد هنا؟ يقرأ `3mcode guide start` الدليل المدمج؛ وتجد كلمة مفتاحية موضوعًا (`3mcode guide 部署`)؛ وفي TUI، يجعل الأمر `/guide <topic>` الوكيل يشرح لك موضوعًا ما، بينما يجيب `/guide <question>` مباشرةً عن سؤال «كيف أفعل شيئًا».

```bash
3mcode guide                 # عرض جميع الموضوعات
3mcode guide trae-deploy
```

| الموضوع | ما يغطيه |
| --- | --- |
| `start` | التثبيت، واختيار النموذج، وأساسيات التنقل، والأوامر الشائعة |
| `config` | `opencode.json`: أين توجد الملفات وأيّها له الأولوية، وقواعد الصلاحيات، والوكلاء والأوامر المخصّصة بصيغة Markdown |
| `mcp` | إضافة خوادم MCP، وتمرير المفاتيح عبر `{env:VAR}`، واستكشاف الأخطاء وإصلاحها |
| `trae-deploy` | النشر بنقرة واحدة عبر TRAE: التقاط سياق التشغيل، والنشر، والأخطاء الشائعة |
| `agents` | كيفية استخدام Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | أوامر CLI، وأوامر الشرطة المائلة في TUI، ومقاطع الإعداد الجاهزة للصق |
| `themes` | السمات الأربع المدمجة، والوضعان الداكن/الفاتح، والسمات المخصصة |
| `ssh` | العمل على جهاز بعيد عبر SSH: `3mcode ssh user@host --dir ~/app`، وواجهة TUI هنا والوكيل هناك |
| `faq` | تعارض المنافذ، والتحديث، ونافذة نشر npm، وإلغاء التثبيت |

## ما يختلف عن OpenCode

| المجال | OpenCode | 3mcode |
| --- | --- | --- |
| الأمر | `opencode` | `3mcode` |
| المجلدات العامة | `~/.config/opencode`، `~/.local/share/opencode`، … | `~/.config/3mcode`، `~/.local/share/3mcode`، … |
| قناة التحديث | واجهة إصدارات opencode.ai، وHomebrew / WinGet / curl | حزمة npm `3mcode` (أي سجل عبر `OPENCODE_UPDATE_REGISTRY`) |
| التشخيص | — | يفحص `3mcode doctor` المسارات والإعداد والخدمة والمزوّدين والشبكة |
| الدليل | — | يحتوي `3mcode guide` و`/guide` في TUI على دليل مدمج بالصينية |
| السمات | كتالوج OpenCode | أربع سمات مميزة لـ 3mcode (الافتراضية amber) فوق الكتالوج |
| إعداد المزوّدين | — | يعدّ `3mcode setup` المزوّدين المناسبين للصين (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) في خطوة واحدة |
| تصدير الجلسات | JSON فقط | JSON **و** Markdown (`3mcode session export --format markdown`) |
| العمل عن بُعد | `serve` على الجهاز الآخر، و`ssh -L` يدويًا، وتمرير `OPENCODE_PASSWORD` يدويًا | يفتح `3mcode ssh user@host` النفق ويشغّل الخادم البعيد ويُلحق واجهة TUI بأمر واحد |

يمكن تثبيت الأداتين جنبًا إلى جنب: يحتفظ 3mcode بقاعدة بياناته وتسجيل خدمته وبيانات اعتماده وإعداده الخاصة به، ولا يتواصل أبدًا مع خدمة OpenCode قيد التشغيل.

## الوكلاء

يتنقل `Tab` بين الوكلاء الأساسيين؛ ويستدعي `@name` أيًّا منهم كوكيل فرعي؛ ويشغّل `/plan <request>` مسار التخطيط في الوكيل الحالي ولا يبدأ التنفيذ إلا بعد موافقتك.

| الوكيل | ما يفعله |
| --- | --- |
| **Build** | الافتراضي. ينفّذ الأدوات ضمن صلاحياتك. |
| **Plan** | للقراءة فقط. يستكشف الشيفرة، ويسأل عمّا لا يقرّره سواك، ويسرد الخطوات والملفات والمخاطر وطريقة التحقق من كل خطوة قبل أن يتغيّر أي شيء. |
| **Deploy** | ينشر على استضافة TRAE بنقرة واحدة عبر MCP المدمج `trae-deploy` ويرشد المستخدم لأول مرة خلال الإعداد. |
| **Commit** | Commit واحد لكل تغيير منطقي، ورسالته بأسلوب المستودع نفسه. لا يدفع (push) أبدًا. |
| **Review** | مراجعة للقراءة فقط لـ diff أو ملفات أو PR: نتائج مرتبة حسب الأهمية مع `file:line` وإصلاح. |
| **Security** | مراجعة أمنية للقراءة فقط: تقتصر على الثغرات القابلة للاستغلال فعلًا (الحقن، الصلاحيات، الأسرار، SSRF، التبعيات)، وتذكر لكل منها مسار الهجوم والإصلاح. |
| **Debug** | يعيد إنتاج الخطأ، ويختبر الفرضيات، ويصلح السبب، ويثبت نجاح الإصلاح. |
| **Test** | يكتب اختبارات وفق مشغّل المستودع وأعرافه؛ ويصلح الاختبارات المعطلة دون إخفائها. |
| **Docs** | محتوى README وJSDoc وCHANGELOG المطابق للكود ولغة المستودع. |
| **OI** | البرمجة التنافسية: القيود، والخوارزمية مع تعقيدها، وحل بـ C++، والمقارنة مع الحل الساذج (对拍). |
| **Translate** | ترجمة بين الصينية والإنجليزية للوثائق والتعليقات ونصوص الواجهة والرسائل؛ الكود والمعرّفات والتنسيق تبقى كما هي. |
| **Explain** | شرح للقراءة فقط للكود أو diff أو خطأ أو بنية برمجية بلغتك، مع إشارات `file:line`. |
| **Refactor** | إعادة هيكلة تحافظ على السلوك: تثبّته بالاختبارات أولًا، ثم خطوات صغيرة مختبرة. |
| **Perf** | يقيس أولًا، ويحلّل الأداء، ويغيّر التكلفة الأكبر، ويعرض النتائج قبل وبعد. |
| **Release** | مدخلات CHANGELOG وملاحظات الإصدار بتنسيق المستودع نفسه. لا ينشئ الوسوم (tags) ولا ينشر أبدًا. |

قائمة مهام `todowrite` مفعّلة افتراضيًا.

## النشر بنقرة واحدة عبر TRAE

خادم MCP `trae-deploy` مدمج (25 أداة). يعيد استخدام تسجيل الدخول الخاص بـ TRAE IDE المثبّت محليًا — بلا مفاتيح أو رموز. يحتاج CLI النشر إلى سياق التشغيل `TRAE_*` الذي توفره جلسة محادثة Trae؛ التقطه مرة واحدة:

```bash
3mcode trae context          # بينما TRAE مفتوح وهناك محادثة استخدمت أدواته
3mcode trae context --status
```

إذا لم يُعثر على شيء، فافتح TRAE وقل لذكائه الاصطناعي «请确认部署功能已登录可用» ثم شغّل الأمر مجددًا. يتبع الوكيل مهارة `trae-deploy` المدمجة للإرشاد عند أول استخدام، ويعتبر الإيقاف المؤقت/الاستئناف/الحذف/التراجع عمليات مدمّرة.

## السمات

يقدّم 3mcode أربع سمات مميزة، لكل منها نسخة داكنة وأخرى فاتحة، ويحتفظ بكل سمات OpenCode:

| السمة | اللون المميز | ملاحظات |
| --- | --- | --- |
| `3mcode-amber` | كهرماني دافئ | **الافتراضية.** يُزاح التحذير إلى الأصفر ليبقى الاثنان متمايزين |
| `3mcode-sky` | أزرق سماوي | يلوّن أيضًا `info`؛ ويبتعد عن ألوان النجاح/التحذير/الخطأ |
| `3mcode-sakura` | وردي الساكورا | مُزاح بعيدًا عن أحمر الخطأ |
| `3mcode-spring` | أخضر الربيع | نعناعي بدلًا من أخضر النجاح |

```bash
3mcode theme list                 # كل السمات، مع تمييز الحالية
3mcode theme 3mcode-sky           # التبديل
3mcode theme 3mcode-amber --mode dark
```

داخل TUI توجد القائمة نفسها ضمن `Ctrl+P` → **Theme**. لا تزال السمات المخصصة تُحمَّل من `~/.config/3mcode/themes/*.json` و`.opencode/themes/`.

## الأوامر

```
3mcode [directory]            Start the terminal UI
3mcode run "message"         Run with a message and exit
3mcode setup [provider]      Connect a provider and pick a default model
3mcode doctor                Check the environment: paths, config, service, providers, network
3mcode guide [topic]         Read the built-in manual
3mcode ssh [user@host]       Work on a remote machine over SSH: the TUI stays here, the agent runs there
3mcode theme <name>          Switch theme; 3mcode theme list shows every theme
3mcode trae context          Capture the TRAE deployment context (Windows)
3mcode session export --format markdown <session>
3mcode auth login            Connect any of the 75+ providers OpenCode supports
3mcode mcp add …             Add MCP servers
3mcode upgrade               Upgrade to the latest 3mcode
3mcode --help                Everything else
```

كل شيء آخر يعمل كما هو موثق في [وثائق OpenCode](https://opencode.ai/docs/): إعداد `opencode.json` للمشروع والعالمي، والوكلاء، والأوامر، والمهارات، والإضافات، وخوادم MCP، والسمات، واختصارات المفاتيح.

## المزوّدون

يقدّم `3mcode setup` إعدادات مسبقة منتقاة ويكتب مفتاح API مع نموذج افتراضي مناسب:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

شغّل `3mcode setup` بدون معاملات للاختيار من قائمة، أو `3mcode auth login` لكتالوج المزوّدين الكامل.

## التحديث

يثبّت `3mcode upgrade` أحدث `3mcode` من npm باستخدام مدير الحزم الذي ثبّته أصلًا. عيّن `OPENCODE_UPDATE_REGISTRY` لاستخدام مرآة:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

تتبع فحوصات التحديث التلقائي سياسة `update` نفسها التي يتبعها OpenCode (`disable` / `notify` / `auto` في `opencode.json`) وتلتزم بـ `OPENCODE_DISABLE_AUTOUPDATE=1`.

## متغيرات البيئة

تحتفظ جميع متغيرات `OPENCODE_*` بأسمائها حتى تستمر النصوص البرمجية وCI والوثائق الحالية في العمل. يضيف 3mcode:

| المتغير | الغرض |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | سجل npm المستخدم لفحوصات التحديث (الافتراضي `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | تشغيل ملف ثنائي محدد لـ 3mcode من المشغّل |

## روابط المشروع

- المستودع: <https://github.com/Luminessa3/3mcode>
- الإصدارات: <https://github.com/Luminessa3/3mcode/releases>
- سجل التغييرات: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- المنبع (Upstream): <https://github.com/anomalyco/opencode>

## الترخيص

MIT، مثل OpenCode. 3M OIcoder فرع مستقل وليس له أي ارتباط بـ Anomaly أو فريق OpenCode.
