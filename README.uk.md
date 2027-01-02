<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/logo.png" alt="3M OIcoder (3mcode)" width="360">
  </a>
</p>
<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/screenshot.png" alt="Термінальний інтерфейс 3mcode" width="920">
  </a>
</p>

**3M OIcoder** — це форк [OpenCode](https://github.com/anomalyco/opencode) (MIT), AI-агента для програмування, який живе у вашому терміналі. Команда `3mcode` постачає повний TUI OpenCode, сервер, систему плагінів і екосистему провайдерів — перейменовані та налаштовані як незалежний дистрибутив для китайських розробників. Робочий процес GitHub Actions щодня зливає upstream і публікує реліз у npm лише тоді, коли проходять усі перевірки.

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

## Встановлення

```bash
npm install -g @sam03/3mcode
3mcode
```

Пакети платформ: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. Обгортка вибирає той, що відповідає вашій машині; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` та `yarn global add @sam03/3mcode` також працюють. Пакет має область дії, бо перевірка назв npm відхилила `3mcode` без області як занадто схожу на `code`; команда, яку ви вводите, все одно `3mcode`. npm 11 і pnpm 10 запитують перед запуском postinstall, що створює посилання на бінарник — команда працює в будь-якому разі, посилання лише економить один запуск Node.

Вперше тут? `3mcode guide start` читає вбудований посібник; за ключовим словом можна знайти тему (`3mcode guide 部署`); у TUI `/guide <topic>` попросить агента провести вас темою, а `/guide <question>` одразу відповість на питання про те, як щось зробити.

```bash
3mcode guide                 # список усіх тем
3mcode guide trae-deploy
```

| Тема | Що охоплює |
| --- | --- |
| `start` | Встановлення, вибір моделі, основи навігації та поширені команди |
| `config` | `opencode.json`: де лежать файли і який із них має пріоритет, правила дозволів, власні агенти й команди в Markdown |
| `mcp` | Додавання MCP-серверів, передача ключів через `{env:VAR}`, усунення несправностей |
| `trae-deploy` | Розгортання одним кліком у TRAE: збір контексту виконання, розгортання, типові помилки |
| `agents` | Як користуватися Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | Команди CLI, слеш-команди TUI та готові фрагменти конфігурації |
| `themes` | Чотири вбудовані теми, темний/світлий режими та власні теми |
| `ssh` | Робота на віддаленій машині через SSH: `3mcode ssh user@host --dir ~/app`, TUI тут, агент там |
| `faq` | Конфлікти портів, оновлення, вікно публікації в npm, видалення |

## Чим відрізняється від OpenCode

| Область | OpenCode | 3mcode |
| --- | --- | --- |
| Команда | `opencode` | `3mcode` |
| Глобальні каталоги | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Канал оновлень | release API opencode.ai, Homebrew / WinGet / curl | npm-пакет `3mcode` (будь-який реєстр через `OPENCODE_UPDATE_REGISTRY`) |
| Діагностика | — | `3mcode doctor` перевіряє шляхи, конфігурацію, службу, провайдерів і мережу |
| Посібник | — | `3mcode guide` і `/guide` у TUI містять вбудований посібник китайською |
| Теми | Каталог OpenCode | Чотири акцентні теми 3mcode (типово amber) поверх каталогу |
| Налаштування провайдерів | — | `3mcode setup` налаштовує провайдерів, зручних у Китаї (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow), за один крок |
| Експорт сесій | Лише JSON | JSON **і** Markdown (`3mcode session export --format markdown`) |
| Віддалена робота | `serve` на іншій машині, ручний `ssh -L` і `OPENCODE_PASSWORD`, переданий вручну | `3mcode ssh user@host` відкриває тунель, запускає віддалений сервер і підключає TUI однією командою |

Обидва інструменти можна встановити поруч: 3mcode зберігає власну базу даних, реєстрацію служби, облікові дані та конфігурацію й ніколи не звертається до запущеної служби OpenCode.

## Агенти

`Tab` перемикає основних агентів; `@name` викликає будь-якого з них як субагента; `/plan <request>` запускає процес планування в поточному агенті й приступає до реалізації лише після вашого схвалення.

| Агент | Що робить |
| --- | --- |
| **Build** | Типово. Виконує інструменти в межах ваших дозволів. |
| **Plan** | Лише для читання. Досліджує код, питає про те, що можете вирішити лише ви, і перелічує кроки, файли, ризики та спосіб перевірки кожного кроку, перш ніж щось зміниться. |
| **Deploy** | Розгортає на хостингу TRAE одним кліком через вбудований MCP `trae-deploy` і проводить нового користувача через налаштування. |
| **Commit** | Один коміт на одну логічну зміну, повідомлення у стилі самого репозиторію. Ніколи не робить push. |
| **Review** | Рев'ю diff, файлів або PR лише для читання: впорядковані за значущістю знахідки з `file:line` та виправленням. |
| **Security** | Перевірка безпеки лише для читання: лише реально експлуатовані проблеми (ін'єкції, авторизація, секрети, SSRF, залежності), для кожної — шлях атаки й виправлення. |
| **Debug** | Відтворює помилку, перевіряє гіпотези, виправляє причину й доводить, що виправлення працює. |
| **Test** | Пише тести за тестовим раннером і конвенціями репозиторію; лагодить зламані тести, не приховуючи їх. |
| **Docs** | Вміст README, JSDoc і CHANGELOG, що відповідає коду та мові репозиторію. |
| **OI** | Олімпіадне програмування: обмеження, алгоритм зі складністю, розв'язок C++, звірка з перебором (对拍). |
| **Translate** | Китайська↔англійська для документації, коментарів, рядків інтерфейсу та повідомлень; код, ідентифікатори й форматування залишаються незмінними. |
| **Explain** | Розбір лише для читання коду, diff, помилки або архітектури вашою мовою, з посиланнями `file:line`. |
| **Refactor** | Рефакторинг зі збереженням поведінки: спочатку закріплює її тестами, потім малими перевіреними кроками. |
| **Perf** | Спочатку вимірює, профілює, змінює головну статтю витрат і наводить цифри до й після. |
| **Release** | Записи в CHANGELOG та примітки до випуску у форматі самого репозиторію. Ніколи не ставить теги й нічого не публікує. |

Список завдань `todowrite` увімкнено типово.

## Розгортання одним кліком у TRAE

MCP-сервер `trae-deploy` вбудовано (25 інструментів). Він використовує вхід локально встановленої TRAE IDE — жодних ключів чи токенів. CLI розгортання потребує контексту виконання `TRAE_*`, який надає сесія чату Trae; зберіть його один раз:

```bash
3mcode trae context          # коли TRAE відкрито й у чаті використовувалися його інструменти
3mcode trae context --status
```

Якщо нічого не знайдено, відкрийте TRAE, скажіть його ШІ «请确认部署功能已登录可用» і знову виконайте команду. Агент дотримується вбудованого навику `trae-deploy` для першого знайомства й вважає паузу, відновлення, видалення та відкат деструктивними діями.

## Теми

3mcode постачає чотири акцентні теми, кожну в темному й світлому варіанті, і зберігає всі теми OpenCode:

| Тема | Акцент | Примітки |
| --- | --- | --- |
| `3mcode-amber` | Теплий бурштиновий | **Типово.** Попередження зсунуто до жовтого, щоб вони різнилися |
| `3mcode-sky` | Небесно-блакитний | Також забарвлює `info`; не перетинається з успіхом/попередженням/помилкою |
| `3mcode-sakura` | Рожевий сакури | Зсунутий від червоного кольору помилок |
| `3mcode-spring` | Весняний зелений | М'ятний, а не зелений колір успіху |

```bash
3mcode theme list                 # усі теми, поточна позначена
3mcode theme 3mcode-sky           # перемкнути
3mcode theme 3mcode-amber --mode dark
```

У TUI той самий список — у `Ctrl+P` → **Theme**. Власні теми й далі завантажуються з `~/.config/3mcode/themes/*.json` і `.opencode/themes/`.

## Команди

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

Усе інше працює так, як описано в [документації OpenCode](https://opencode.ai/docs/): проєктна й глобальна конфігурація `opencode.json`, агенти, команди, навики, плагіни, MCP-сервери, теми та прив'язки клавіш.

## Провайдери

`3mcode setup` пропонує підібрані пресети й записує API-ключ разом із розумною моделлю за замовчуванням:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Запустіть `3mcode setup` без аргументів, щоб вибрати зі списку, або `3mcode auth login` для повного каталогу провайдерів.

## Оновлення

`3mcode upgrade` встановлює найновіший `3mcode` з npm тим менеджером пакетів, яким його було встановлено. Задайте `OPENCODE_UPDATE_REGISTRY`, щоб використовувати дзеркало:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

Автоматична перевірка оновлень дотримується тієї самої політики `update`, що й OpenCode (`disable` / `notify` / `auto` в `opencode.json`), і враховує `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Змінні середовища

Усі змінні `OPENCODE_*` зберігають свої назви, щоб наявні скрипти, CI та документація працювали далі. 3mcode додає:

| Змінна | Призначення |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | npm-реєстр для перевірки оновлень (типово `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Запуск указаного бінарника 3mcode через лаунчер |

## Посилання на проєкт

- Репозиторій: <https://github.com/Luminessa3/3mcode>
- Релізи: <https://github.com/Luminessa3/3mcode/releases>
- Список змін: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## Ліцензія

MIT, як і в OpenCode. 3M OIcoder — незалежний форк, не пов'язаний з Anomaly чи командою OpenCode.
