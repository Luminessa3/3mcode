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

**3M OIcoder** ist ein Fork von [OpenCode](https://github.com/anomalyco/opencode) (MIT) — ein KI-Coding-Agent, der in deinem Terminal lebt. Der Befehl `3mcode` liefert die vollständige OpenCode-TUI, den Server, das Plugin-System und das Provider-Ökosystem mit, neu gebrandet und abgestimmt als eigenständige Distribution für chinesische Entwickler. Ein GitHub-Actions-Workflow führt täglich Upstream-Änderungen zusammen und veröffentlicht nur dann auf npm, wenn alle Prüfungen bestehen.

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

## Installation

```bash
npm install -g @sam03/3mcode
3mcode
```

Plattformpakete: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. Der Wrapper wählt das passende für deinen Rechner; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` und `yarn global add @sam03/3mcode` funktionieren ebenfalls. Das Paket ist gescoped, weil die Namensprüfung von npm ein ungescoptes `3mcode` als zu nah an `code` abgelehnt hat; der Befehl, den du tippst, ist weiterhin `3mcode`. npm 11 und pnpm 10 fragen vor dem Postinstall-Skript, das die Binärdatei verlinkt — der Befehl funktioniert in beiden Fällen, die Verlinkung spart nur einen Node-Start.

Neu hier? `3mcode guide start` liest das integrierte Handbuch; ein Stichwort findet ein Thema (`3mcode guide 部署`); in der TUI führt dich der Agent mit `/guide <topic>` durch ein Thema, und `/guide <question>` beantwortet eine Frage zur Vorgehensweise direkt.

```bash
3mcode guide                 # alle Themen auflisten
3mcode guide trae-deploy
```

| Thema | Inhalt |
| --- | --- |
| `start` | Installation, Modellauswahl, grundlegende Navigation und gängige Befehle |
| `config` | `opencode.json`: wo Dateien liegen und welche gewinnt, Berechtigungsregeln, eigene Agenten und Befehle in Markdown |
| `mcp` | MCP-Server hinzufügen, Schlüssel mit `{env:VAR}` übergeben, Fehlerbehebung |
| `trae-deploy` | TRAE-Ein-Klick-Deployment: Erfassen des Runtime-Kontexts, Deployment, häufige Fehler |
| `agents` | Verwendung von Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | CLI-Befehle, TUI-Slash-Befehle und fertige Konfigurationsschnipsel zum Einfügen |
| `themes` | Die vier integrierten Themes, Dunkel-/Hellmodi und benutzerdefinierte Themes |
| `ssh` | Auf einem entfernten Rechner über SSH arbeiten: `3mcode ssh user@host --dir ~/app`, die TUI hier, der Agent dort |
| `faq` | Portkonflikte, Aktualisierung, das npm-Staging-Fenster, Deinstallation |

## Was sich von OpenCode unterscheidet

| Bereich | OpenCode | 3mcode |
| --- | --- | --- |
| Befehl | `opencode` | `3mcode` |
| Globale Verzeichnisse | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Update-Kanal | opencode.ai-Release-API, Homebrew / WinGet / curl | das npm-Paket `3mcode` (beliebige Registry über `OPENCODE_UPDATE_REGISTRY`) |
| Doctor | — | `3mcode doctor` prüft Pfade, Konfiguration, Dienst, Provider und Netzwerk |
| Guide | — | `3mcode guide` und `/guide` in der TUI enthalten ein integriertes Handbuch auf Chinesisch |
| Themes | OpenCodes Katalog | Vier 3mcode-Akzentthemes (standardmäßig Amber) zusätzlich zum Katalog |
| Provider-Einrichtung | — | `3mcode setup` konfiguriert China-freundliche Provider (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) in einem Schritt |
| Sitzungsexport | nur JSON | JSON **und** Markdown (`3mcode session export --format markdown`) |
| Remote-Arbeit | `serve` auf dem anderen Rechner, ein manuelles `ssh -L` und `OPENCODE_PASSWORD` von Hand übergeben | `3mcode ssh user@host` öffnet den Tunnel, startet den entfernten Server und hängt die TUI an, alles in einem Befehl |

Beide Werkzeuge können nebeneinander installiert werden: 3mcode verwaltet eine eigene Datenbank, Dienstregistrierung, Zugangsdaten und Konfiguration und spricht nie mit einem laufenden OpenCode-Dienst.

## Agenten

Tabulator wechselt zwischen den primären Agenten; `@name` ruft einen beliebigen von ihnen als Subagenten auf; `/plan <request>` führt den Planungsablauf im aktuellen Agenten aus und implementiert erst, nachdem du zustimmst.

| Agent | Aufgabe |
| --- | --- |
| **Build** | Standard. Führt Werkzeuge im Rahmen deiner Berechtigungen aus. |
| **Plan** | Schreibgeschützt. Erkundet den Code, fragt nach dem, was nur du entscheiden kannst, und listet Schritte, Dateien, Risiken und die Prüfung jedes Schritts auf, bevor sich etwas ändert. |
| **Deploy** | Stellt über das integrierte `trae-deploy`-MCP auf TRAE-Ein-Klick-Hosting bereit und begleitet Erstnutzer durch die Einrichtung. |
| **Commit** | Ein Commit pro logischer Änderung, mit einer Commit-Nachricht im Stil des jeweiligen Repositories. Push wird nie ausgeführt. |
| **Review** | Schreibgeschütztes Review eines Diffs, von Dateien oder eines PRs: priorisierte Befunde mit `file:line` und einer Korrektur. |
| **Security** | Schreibgeschützte Sicherheitsprüfung: nur ausnutzbare Befunde (Injection, Autorisierung, Secrets, SSRF, Abhängigkeiten), jeweils mit Angriffspfad und Korrektur. |
| **Debug** | Reproduziert einen Fehler, prüft Hypothesen, behebt die Ursache und weist die Korrektur nach. |
| **Test** | Schreibt Tests mit dem Runner und den Konventionen des Repositories; repariert defekte Tests, ohne sie zu verstecken. |
| **Docs** | README-, JSDoc- und CHANGELOG-Inhalte, die zum Code und zur Sprache des Repositories passen. |
| **OI** | Wettbewerbsprogrammierung: Randbedingungen, Algorithmus mit Komplexität, C++-Lösung, 对拍 gegen eine Brute-Force-Lösung. |
| **Translate** | Chinesisch↔Englisch für Doku, Kommentare, UI-Texte und Nachrichten; Code, Bezeichner und Formatierung bleiben unverändert. |
| **Explain** | Schreibgeschützte Erläuterung von Code, einem Diff, einem Fehler oder einer Architektur in deiner Sprache, mit `file:line`-Verweisen. |
| **Refactor** | Verhaltenserhaltende Refaktorierung: fixiert das Verhalten zuerst mit Tests, dann kleine getestete Schritte. |
| **Perf** | Misst zuerst, profiliert, ändert den dominanten Kostenfaktor und berichtet vorher und nachher. |
| **Release** | Changelog-Einträge und Release Notes im Format des Repositories. Taggt oder veröffentlicht nie. |

Die `todowrite`-Aufgabenliste ist standardmäßig aktiviert.

## TRAE-Ein-Klick-Deployment

Der `trae-deploy`-MCP-Server ist integriert (25 Werkzeuge). Er nutzt die Anmeldung einer lokal installierten TRAE-IDE — keine Schlüssel oder Tokens. Die Deployment-CLI benötigt den `TRAE_*`-Runtime-Kontext, den eine Trae-Chatsitzung bereitstellt; erfasse ihn einmal:

```bash
3mcode trae context          # mit geöffnetem TRAE und einem Chat, der seine Werkzeuge genutzt hat
3mcode trae context --status
```

Wenn nichts gefunden wird, öffne TRAE, sage seiner KI 「请确认部署功能已登录可用」 und führe den Befehl erneut aus. Der Agent folgt dem integrierten `trae-deploy`-Skill bei der Ersteinrichtung und behandelt Pause/Fortsetzen/Löschen/Zurückrollen als destruktiv.

## Themes

3mcode enthält vier Akzentthemes, jeweils in einer dunklen und einer hellen Variante, und behält alle OpenCode-Themes:

| Theme | Akzent | Hinweise |
| --- | --- | --- |
| `3mcode-amber` | Warmes Amber | **Standard.** Warnung wechselt zu Gelb, damit beide unterscheidbar bleiben |
| `3mcode-sky` | Himmelblau | Tönt auch `info`; bleibt fern von Erfolg/Warnung/Fehler |
| `3mcode-sakura` | Sakura-Rosa | Vom Fehlerrot weg verschoben |
| `3mcode-spring` | Frühlingsgrün | Mint statt des Erfolgsgrüns |

```bash
3mcode theme list                 # alle Themes, das aktuelle markiert
3mcode theme 3mcode-sky           # wechseln
3mcode theme 3mcode-amber --mode dark
```

In der TUI findest du dieselbe Liste unter `Ctrl+P` → **Theme**. Benutzerdefinierte Themes werden weiterhin aus `~/.config/3mcode/themes/*.json` und `.opencode/themes/` geladen.

## Befehle

```
3mcode [directory]            Startet die Terminal-UI
3mcode run "message"         Mit einer Nachricht ausführen und beenden
3mcode setup [provider]      Provider verbinden und ein Standardmodell wählen
3mcode doctor                Umgebung prüfen: Pfade, Konfiguration, Dienst, Provider, Netzwerk
3mcode guide [topic]         Das integrierte Handbuch lesen
3mcode ssh [user@host]       Auf einem entfernten Rechner über SSH arbeiten: Die TUI bleibt hier, der Agent läuft dort
3mcode theme <name>          Theme wechseln; 3mcode theme list zeigt alle Themes
3mcode trae context          Den TRAE-Deployment-Kontext erfassen (Windows)
3mcode session export --format markdown <session>
3mcode auth login            Einen der 75+ Provider verbinden, die OpenCode unterstützt
3mcode mcp add …             MCP-Server hinzufügen
3mcode upgrade               Auf das neueste 3mcode aktualisieren
3mcode --help                Alles Weitere
```

Alles andere funktioniert wie in der [OpenCode-Dokumentation](https://opencode.ai/docs/) beschrieben: `opencode.json` als Projekt- und globale Konfiguration, Agenten, Befehle, Skills, Plugins, MCP-Server, Themes und Tastenkürzel.

## Provider

`3mcode setup` bietet kuratierte Presets und schreibt den API-Schlüssel samt eines sinnvollen Standardmodells:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Führe `3mcode setup` ohne Argumente aus, um aus einer Liste zu wählen, oder `3mcode auth login` für den vollständigen Provider-Katalog.

## Aktualisierung

`3mcode upgrade` installiert das neueste `3mcode` von npm mit dem Paketmanager, mit dem es installiert wurde. Setze `OPENCODE_UPDATE_REGISTRY`, um einen Mirror zu verwenden:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

Automatische Update-Prüfungen folgen derselben `update`-Richtlinie wie OpenCode (`disable` / `notify` / `auto` in `opencode.json`) und respektieren `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Umgebungsvariablen

Alle `OPENCODE_*`-Variablen behalten ihre Namen, damit bestehende Skripte, CI und Dokumentation weiter funktionieren. 3mcode ergänzt:

| Variable | Zweck |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | npm-Registry für Update-Prüfungen (Standard `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Eine bestimmte 3mcode-Binärdatei über den Launcher ausführen |

## Projektlinks

- Repository: <https://github.com/Luminessa3/3mcode>
- Releases: <https://github.com/Luminessa3/3mcode/releases>
- Changelog: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## Lizenz

MIT, wie OpenCode. 3M OIcoder ist ein unabhängiger Fork und steht in keiner Verbindung zu Anomaly, dem OpenCode-Team.
