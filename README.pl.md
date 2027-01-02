<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/logo.png" alt="3M OIcoder (3mcode)" width="360">
  </a>
</p>
<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/screenshot.png" alt="Interfejs terminalowy 3mcode" width="920">
  </a>
</p>

**3M OIcoder** to fork [OpenCode](https://github.com/anomalyco/opencode) (MIT) — agenta AI do programowania, który mieszka w terminalu. Polecenie `3mcode` dostarcza pełny TUI OpenCode, serwer, system wtyczek i ekosystem dostawców, przemianowane i dostrojone jako niezależna dystrybucja dla chińskich deweloperów. Przepływ pracy GitHub Actions codziennie scala zmiany z upstream i publikuje wydanie w npm tylko wtedy, gdy wszystkie sprawdzenia przejdą pomyślnie.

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

## Instalacja

```bash
npm install -g @sam03/3mcode
3mcode
```

Pakiety platform: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. Nakładka wybiera ten pasujący do twojej maszyny; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` i `yarn global add @sam03/3mcode` też działają. Pakiet ma zakres, ponieważ weryfikacja nazw npm odrzuciła `3mcode` bez zakresu jako zbyt podobne do `code`; wpisywane polecenie nadal brzmi `3mcode`. npm 11 i pnpm 10 pytają przed uruchomieniem postinstall, który tworzy dowiązanie do pliku binarnego — polecenie działa tak czy inaczej, dowiązanie tylko oszczędza jedno uruchomienie Node.

Pierwszy raz tutaj? `3mcode guide start` czyta wbudowany podręcznik; słowo kluczowe znajduje temat (`3mcode guide 部署`); w TUI `/guide <topic>` poprosi agenta o przeprowadzenie cię przez temat, a `/guide <question>` od razu odpowie na pytanie o to, jak coś zrobić.

```bash
3mcode guide                 # lista wszystkich tematów
3mcode guide trae-deploy
```

| Temat | Czego dotyczy |
| --- | --- |
| `start` | Instalacja, wybór modelu, podstawy nawigacji i typowe polecenia |
| `config` | `opencode.json`: gdzie leżą pliki i który wygrywa, reguły uprawnień, własne agenty i polecenia w Markdown |
| `mcp` | Dodawanie serwerów MCP, przekazywanie kluczy przez `{env:VAR}`, rozwiązywanie problemów |
| `trae-deploy` | Wdrożenie jednym kliknięciem w TRAE: przechwytywanie kontekstu wykonawczego, wdrażanie, typowe błędy |
| `agents` | Jak używać Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | Polecenia CLI, polecenia ukośnikowe TUI i gotowe fragmenty konfiguracji do wklejenia |
| `themes` | Cztery wbudowane motywy, tryby ciemny/jasny i własne motywy |
| `ssh` | Praca na zdalnej maszynie przez SSH: `3mcode ssh user@host --dir ~/app`, TUI tutaj, agent tam |
| `faq` | Konflikty portów, aktualizacje, okno publikacji w npm, odinstalowanie |

## Czym różni się od OpenCode

| Obszar | OpenCode | 3mcode |
| --- | --- | --- |
| Polecenie | `opencode` | `3mcode` |
| Katalogi globalne | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Kanał aktualizacji | opencode.ai release API, Homebrew / WinGet / curl | pakiet npm `3mcode` (dowolny rejestr przez `OPENCODE_UPDATE_REGISTRY`) |
| Diagnostyka | — | `3mcode doctor` sprawdza ścieżki, konfigurację, usługę, dostawców i sieć |
| Podręcznik | — | `3mcode guide` i `/guide` w TUI zawierają wbudowany podręcznik po chińsku |
| Motywy | Katalog OpenCode | Cztery motywy akcentowe 3mcode (domyślnie amber) na katalogu |
| Konfiguracja dostawców | — | `3mcode setup` konfiguruje dostawców przyjaznych Chinom (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) w jednym kroku |
| Eksport sesji | Tylko JSON | JSON **i** Markdown (`3mcode session export --format markdown`) |
| Praca zdalna | `serve` na drugiej maszynie, ręczny `ssh -L` i `OPENCODE_PASSWORD` przekazywany ręcznie | `3mcode ssh user@host` otwiera tunel, uruchamia zdalny serwer i podłącza TUI jednym poleceniem |

Oba narzędzia można zainstalować obok siebie: 3mcode utrzymuje własną bazę danych, rejestrację usługi, dane uwierzytelniające i konfigurację i nigdy nie komunikuje się z działającą usługą OpenCode.

## Agenci

`Tab` przełącza między podstawowymi agentami; `@name` wywołuje dowolnego z nich jako podagenta; `/plan <request>` uruchamia przepływ planowania w bieżącym agencie i implementuje zmiany dopiero po twojej akceptacji.

| Agent | Co robi |
| --- | --- |
| **Build** | Domyślny. Wykonuje narzędzia w granicach twoich uprawnień. |
| **Plan** | Tylko do odczytu. Bada kod, pyta o to, co możesz zdecydować tylko ty, i wymienia kroki, pliki, ryzyka oraz sposób weryfikacji każdego kroku, zanim cokolwiek się zmieni. |
| **Deploy** | Wdraża na hostingu TRAE jednym kliknięciem przez wbudowany MCP `trae-deploy` i prowadzi nowego użytkownika przez konfigurację. |
| **Commit** | Jeden commit na jedną logiczną zmianę, komunikat w stylu samego repozytorium. Nigdy nie wypycha zmian. |
| **Review** | Przegląd diffa, plików lub PR tylko do odczytu: uszeregowane według wagi ustalenia z `file:line` i poprawką. |
| **Security** | Przegląd bezpieczeństwa tylko do odczytu: wyłącznie problemy możliwe do wykorzystania (iniekcja, autoryzacja, sekrety, SSRF, zależności), każdy ze ścieżką ataku i poprawką. |
| **Debug** | Odtwarza błąd, testuje hipotezy, naprawia przyczynę i dowodzi, że poprawka działa. |
| **Test** | Pisze testy według runnera i konwencji repozytorium; naprawia zepsute testy, nie ukrywając ich. |
| **Docs** | Treść README, JSDoc i CHANGELOG zgodna z kodem i językiem repozytorium. |
| **OI** | Programowanie olimpijskie: ograniczenia, algorytm ze złożonością, rozwiązanie w C++, porównanie z rozwiązaniem brutalnym (对拍). |
| **Translate** | Chiński↔angielski dla dokumentacji, komentarzy, tekstów interfejsu i komunikatów; kod, identyfikatory i formatowanie pozostają bez zmian. |
| **Explain** | Przewodnik tylko do odczytu po kodzie, diffie, błędzie lub architekturze w twoim języku, z odwołaniami `file:line`. |
| **Refactor** | Refaktoryzacja bez zmiany zachowania: najpierw przypina je testami, potem małymi, przetestowanymi krokami. |
| **Perf** | Najpierw mierzy, profiluje, zmienia dominujący koszt i raportuje wyniki przed i po. |
| **Release** | Wpisy do changeloga i notki wydania w formacie samego repozytorium. Nigdy nie taguje ani nie publikuje. |

Lista zadań `todowrite` jest domyślnie włączona.

## Wdrożenie jednym kliknięciem w TRAE

Serwer MCP `trae-deploy` jest wbudowany (25 narzędzi). Korzysta z logowania lokalnie zainstalowanego TRAE IDE — bez kluczy i tokenów. CLI wdrażania potrzebuje kontekstu wykonawczego `TRAE_*`, który zapewnia sesja czatu Trae; przechwyć go raz:

```bash
3mcode trae context          # gdy TRAE jest otwarte, a czat korzystał z jego narzędzi
3mcode trae context --status
```

Jeśli nic nie zostanie znalezione, otwórz TRAE, powiedz jego AI «请确认部署功能已登录可用» i uruchom polecenie ponownie. Agent kieruje się wbudowaną umiejętnością `trae-deploy` przy pierwszym uruchomieniu i uznaje wstrzymanie, wznowienie, usunięcie i wycofanie za operacje destrukcyjne.

## Motywy

3mcode dostarcza cztery motywy akcentowe, każdy w wersji ciemnej i jasnej, i zachowuje wszystkie motywy OpenCode:

| Motyw | Akcent | Uwagi |
| --- | --- | --- |
| `3mcode-amber` | Ciepły bursztyn | **Domyślny.** Ostrzeżenie przesunięte ku żółci, by oba były rozróżnialne |
| `3mcode-sky` | Błękit nieba | Barwi też `info`; nie zbliża się do sukcesu/ostrzeżenia/błędu |
| `3mcode-sakura` | Różowy sakury | Odsunięty od czerwieni błędu |
| `3mcode-spring` | Wiosenna zieleń | Miętowa zamiast zieleni sukcesu |

```bash
3mcode theme list                 # wszystkie motywy, bieżący oznaczony
3mcode theme 3mcode-sky           # przełącz
3mcode theme 3mcode-amber --mode dark
```

W TUI ta sama lista znajduje się pod `Ctrl+P` → **Theme**. Własne motywy nadal ładują się z `~/.config/3mcode/themes/*.json` i `.opencode/themes/`.

## Polecenia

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

Wszystko inne działa zgodnie z [dokumentacją OpenCode](https://opencode.ai/docs/): konfiguracja projektowa i globalna `opencode.json`, agenci, polecenia, umiejętności, wtyczki, serwery MCP, motywy i skróty klawiszowe.

## Dostawcy

`3mcode setup` oferuje wyselekcjonowane presety i zapisuje klucz API oraz rozsądny domyślny model:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Uruchom `3mcode setup` bez argumentów, aby wybrać z listy, lub `3mcode auth login` dla pełnego katalogu dostawców.

## Aktualizowanie

`3mcode upgrade` instaluje najnowsze `3mcode` z npm za pomocą menedżera pakietów, którym było zainstalowane. Ustaw `OPENCODE_UPDATE_REGISTRY`, aby użyć lustra:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

Automatyczne sprawdzanie aktualizacji stosuje tę samą politykę `update` co OpenCode (`disable` / `notify` / `auto` w `opencode.json`) i respektuje `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Zmienne środowiskowe

Wszystkie zmienne `OPENCODE_*` zachowują nazwy, aby istniejące skrypty, CI i dokumentacja nadal działały. 3mcode dodaje:

| Zmienna | Przeznaczenie |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | Rejestr npm używany do sprawdzania aktualizacji (domyślnie `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Uruchamianie konkretnego pliku binarnego 3mcode z launchera |

## Linki do projektu

- Repozytorium: <https://github.com/Luminessa3/3mcode>
- Wydania: <https://github.com/Luminessa3/3mcode/releases>
- Dziennik zmian: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## Licencja

MIT, tak jak OpenCode. 3M OIcoder to niezależny fork i nie jest powiązany z Anomaly ani zespołem OpenCode.
