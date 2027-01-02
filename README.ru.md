<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/logo.png" alt="3M OIcoder (3mcode)" width="360">
  </a>
</p>
<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/screenshot.png" alt="Терминальный интерфейс 3mcode" width="920">
  </a>
</p>

**3M OIcoder** — это форк [OpenCode](https://github.com/anomalyco/opencode) (MIT), AI-агента для программирования, который живёт в вашем терминале. Команда `3mcode` поставляет полный TUI OpenCode, сервер, систему плагинов и экосистему провайдеров — переименованные и настроенные как независимая сборка для китайских разработчиков. Рабочий процесс GitHub Actions ежедневно сливает изменения из upstream и публикует релиз в npm только после прохождения всех проверок.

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

## Установка

```bash
npm install -g @sam03/3mcode
3mcode
```

Пакеты платформ: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. Обёртка выбирает тот, что соответствует вашей машине; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` и `yarn global add @sam03/3mcode` тоже работают. Пакет имеет область видимости, потому что проверка имён npm отклонила `3mcode` без области как слишком похожее на `code`; команда, которую вы вводите, по-прежнему `3mcode`. npm 11 и pnpm 10 спрашивают перед запуском postinstall, создающего ссылку на бинарник — команда работает в любом случае, ссылка лишь экономит один запуск Node.

Впервые здесь? `3mcode guide start` читает встроенное руководство; по ключевому слову можно найти тему (`3mcode guide 部署`); в TUI `/guide <topic>` попросит агента провести вас по теме, а `/guide <question>` сразу ответит на вопрос о том, как что-то сделать.

```bash
3mcode guide                 # список всех тем
3mcode guide trae-deploy
```

| Тема | Что рассматривается |
| --- | --- |
| `start` | Установка, выбор модели, основы навигации и общие команды |
| `config` | `opencode.json`: где лежат файлы и какой из них важнее, правила разрешений, собственные агенты и команды в Markdown |
| `mcp` | Добавление MCP-серверов, передача ключей через `{env:VAR}`, устранение неполадок |
| `trae-deploy` | Развёртывание одним кликом в TRAE: сбор контекста выполнения, развёртывание, частые ошибки |
| `agents` | Как пользоваться Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | Команды CLI, слеш-команды TUI и готовые фрагменты конфигурации |
| `themes` | Четыре встроенные темы, тёмный/светлый режимы и пользовательские темы |
| `ssh` | Работа на удалённой машине по SSH: `3mcode ssh user@host --dir ~/app`, TUI здесь, агент там |
| `faq` | Конфликты портов, обновление, окно публикации в npm, удаление |

## Что отличается от OpenCode

| Область | OpenCode | 3mcode |
| --- | --- | --- |
| Команда | `opencode` | `3mcode` |
| Глобальные каталоги | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Канал обновлений | release API opencode.ai, Homebrew / WinGet / curl | npm-пакет `3mcode` (любой реестр через `OPENCODE_UPDATE_REGISTRY`) |
| Диагностика | — | `3mcode doctor` проверяет пути, конфигурацию, службу, провайдеров и сеть |
| Руководство | — | `3mcode guide` и `/guide` в TUI содержат встроенное руководство на китайском |
| Темы | Каталог OpenCode | Четыре акцентные темы 3mcode (по умолчанию amber) поверх каталога |
| Настройка провайдеров | — | `3mcode setup` настраивает провайдеров, удобных в Китае (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow), за один шаг |
| Экспорт сессий | Только JSON | JSON **и** Markdown (`3mcode session export --format markdown`) |
| Удалённая работа | `serve` на другой машине, ручной `ssh -L` и `OPENCODE_PASSWORD`, переданный вручную | `3mcode ssh user@host` открывает туннель, запускает удалённый сервер и подключает TUI одной командой |

Оба инструмента можно установить рядом друг с другом: 3mcode хранит собственную базу данных, регистрацию службы, учётные данные и конфигурацию и никогда не обращается к запущенной службе OpenCode.

## Агенты

`Tab` переключает основных агентов; `@name` вызывает любого из них как субагента; `/plan <request>` запускает процесс планирования в текущем агенте и приступает к реализации только после вашего согласия.

| Агент | Что делает |
| --- | --- |
| **Build** | По умолчанию. Выполняет инструменты в пределах ваших разрешений. |
| **Plan** | Только чтение. Изучает код, спрашивает о том, что можете решить только вы, и перечисляет шаги, файлы, риски и способ проверки каждого шага, прежде чем что-либо изменится. |
| **Deploy** | Развёртывает на хостинге TRAE в один клик через встроенный MCP `trae-deploy` и проводит нового пользователя через настройку. |
| **Commit** | Один коммит на одно логическое изменение, сообщение в стиле самого репозитория. Никогда не делает push. |
| **Review** | Ревью diff, файлов или PR только для чтения: отсортированные по значимости замечания с `file:line` и исправлением. |
| **Security** | Проверка безопасности только для чтения: только реально эксплуатируемые проблемы (инъекции, авторизация, секреты, SSRF, зависимости), для каждой — путь атаки и исправление. |
| **Debug** | Воспроизводит ошибку, проверяет гипотезы, исправляет причину и доказывает, что исправление работает. |
| **Test** | Пишет тесты в соответствии с тестовым раннером и соглашениями репозитория; чинит сломанные тесты, не скрывая их. |
| **Docs** | Содержимое README, JSDoc и CHANGELOG, соответствующее коду и языку репозитория. |
| **OI** | Олимпиадное программирование: ограничения, алгоритм со сложностью, решение на C++, сверка с перебором (对拍). |
| **Translate** | Китайский↔английский для документации, комментариев, строк интерфейса и сообщений; код, идентификаторы и форматирование остаются без изменений. |
| **Explain** | Разбор только для чтения кода, diff, ошибки или архитектуры на вашем языке, со ссылками `file:line`. |
| **Refactor** | Рефакторинг с сохранением поведения: сначала закрепляет его тестами, затем идёт маленькими проверенными шагами. |
| **Perf** | Сначала измеряет, профилирует, меняет главную статью затрат и сообщает результаты до и после. |
| **Release** | Записи в CHANGELOG и заметки о релизе в формате самого репозитория. Никогда не ставит теги и ничего не публикует. |

Список задач `todowrite` включён по умолчанию.

## Развёртывание одним кликом в TRAE

MCP-сервер `trae-deploy` встроен (25 инструментов). Он использует логин локально установленной TRAE IDE — никаких ключей и токенов. CLI развёртывания нужен контекст выполнения `TRAE_*`, который предоставляет сессия чата Trae; соберите его один раз:

```bash
3mcode trae context          # при открытом TRAE и чате, где использовались его инструменты
3mcode trae context --status
```

Если ничего не найдено, откройте TRAE, скажите его ИИ «请确认部署功能已登录可用» и снова выполните команду. Агент следует встроенному навыку `trae-deploy` для первичного знакомства и считает паузу, возобновление, удаление и откат деструктивными операциями.

## Темы

3mcode поставляет четыре акцентные темы, каждую в тёмном и светлом варианте, и сохраняет все темы OpenCode:

| Тема | Акцент | Примечания |
| --- | --- | --- |
| `3mcode-amber` | Тёплый янтарный | **По умолчанию.** Предупреждение сдвинуто к жёлтому, чтобы они различались |
| `3mcode-sky` | Небесно-голубой | Также окрашивает `info`; не пересекается с успехом/предупреждением/ошибкой |
| `3mcode-sakura` | Розовый сакуры | Смещён от красного цвета ошибок |
| `3mcode-spring` | Весенний зелёный | Мятный, а не зелёный цвет успеха |

```bash
3mcode theme list                 # все темы, текущая отмечена
3mcode theme 3mcode-sky           # переключить
3mcode theme 3mcode-amber --mode dark
```

В TUI тот же список находится в `Ctrl+P` → **Theme**. Пользовательские темы по-прежнему загружаются из `~/.config/3mcode/themes/*.json` и `.opencode/themes/`.

## Команды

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

Всё остальное работает так, как описано в [документации OpenCode](https://opencode.ai/docs/): проектная и глобальная конфигурация `opencode.json`, агенты, команды, навыки, плагины, MCP-серверы, темы и привязки клавиш.

## Провайдеры

`3mcode setup` предлагает подобранные пресеты и записывает API-ключ вместе с разумной моделью по умолчанию:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Запустите `3mcode setup` без аргументов, чтобы выбрать из списка, или `3mcode auth login` для полного каталога провайдеров.

## Обновление

`3mcode upgrade` устанавливает новейшую версию `3mcode` из npm тем менеджером пакетов, которым она была установлена. Задайте `OPENCODE_UPDATE_REGISTRY`, чтобы использовать зеркало:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

Автоматическая проверка обновлений следует той же политике `update`, что и OpenCode (`disable` / `notify` / `auto` в `opencode.json`), и учитывает `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Переменные окружения

Все переменные `OPENCODE_*` сохраняют свои имена, чтобы существующие скрипты, CI и документация продолжали работать. 3mcode добавляет:

| Переменная | Назначение |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | npm-реестр для проверки обновлений (по умолчанию `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Запуск указанного бинарника 3mcode через лаунчер |

## Ссылки на проект

- Репозиторий: <https://github.com/Luminessa3/3mcode>
- Релизы: <https://github.com/Luminessa3/3mcode/releases>
- Список изменений: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## Лицензия

MIT, как и OpenCode. 3M OIcoder — независимый форк, не связанный с Anomaly и командой OpenCode.
