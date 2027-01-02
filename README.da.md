<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/logo.png" alt="3M OIcoder (3mcode)" width="360">
  </a>
</p>
<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/screenshot.png" alt="3mcode terminal-UI" width="920">
  </a>
</p>

**3M OIcoder** er en fork af [OpenCode](https://github.com/anomalyco/opencode) (MIT) — en AI-kodeagent, der lever i din terminal. Kommandoen `3mcode` leverer hele OpenCode TUI, serveren, pluginsystemet og udbyderøkosystemet, omdøbt og tilpasset som en uafhængig distribution til kinesiske udviklere. En GitHub Actions-workflow merger upstream hver dag og udgiver kun til npm, når alle checks består.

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

Platformspakker: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. Wrapperen vælger den, der passer til din maskine; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` og `yarn global add @sam03/3mcode` virker også. Pakken har scope, fordi npms navnegodkendelse afviste et uscopet `3mcode` som for tæt på `code`; kommandoen, du skriver, er stadig `3mcode`. npm 11 og pnpm 10 spørger, før de kører postinstall, der linker binæren — kommandoen virker under alle omstændigheder, linket sparer blot én Node-opstart.

Ny her? `3mcode guide start` læser den indbyggede manual; et nøgleord finder et emne (`3mcode guide 部署`); i TUI'en lader `/guide <emne>` agenten guide dig gennem et emne, og `/guide <spørgsmål>` besvarer direkte et spørgsmål om, hvordan noget gøres.

```bash
3mcode guide                 # vis alle emner
3mcode guide trae-deploy
```

| Emne | Hvad den dækker |
| --- | --- |
| `start` | Installation, valg af model, grundlæggende navigation og almindelige kommandoer |
| `config` | `opencode.json`: hvor filerne ligger, og hvilken der vinder, regler for tilladelser, egne agenter og kommandoer i Markdown |
| `mcp` | Tilføj MCP-servere, send nøgler med `{env:VAR}`, fejlfinding |
| `trae-deploy` | TRAE ét-kliks-udrulning: indsamling af runtime-konteksten, udrulning, almindelige fejl |
| `agents` | Sådan bruger du Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | CLI-kommandoer, TUI-skråstrekskommandoer og konfigurationsuddrag, der er klar til at indsætte |
| `themes` | De fire indbyggede temaer, mørk/lys tilstand og tilpassede temaer |
| `ssh` | Arbejde på en fjernmaskine via SSH: `3mcode ssh user@host --dir ~/app`, med TUI'en her og agenten der |
| `faq` | Portkonflikter, opdatering, npms staging-vindue, afinstallation |

## Hvad der er anderledes end OpenCode

| Område | OpenCode | 3mcode |
| --- | --- | --- |
| Kommando | `opencode` | `3mcode` |
| Globale mapper | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Opdateringskanal | opencode.ai release-API, Homebrew / WinGet / curl | npm-pakken `3mcode` (ethvert registry via `OPENCODE_UPDATE_REGISTRY`) |
| Doctor | — | `3mcode doctor` kontrollerer stier, konfiguration, service, udbydere og netværk |
| Guide | — | `3mcode guide` og TUI'ens `/guide` indeholder en indbygget manual på kinesisk |
| Temaer | OpenCodes katalog | Fire 3mcode-accenttemaer (amber som standard) oven på kataloget |
| Udbyderopsætning | — | `3mcode setup` konfigurerer Kina-venlige udbydere (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) i ét trin |
| Sessionseksport | Kun JSON | JSON **og** Markdown (`3mcode session export --format markdown`) |
| Fjernarbejde | `serve` på den anden maskine, en manuel `ssh -L` og `OPENCODE_PASSWORD` overført i hånden | `3mcode ssh user@host` åbner tunnelen, starter fjernserveren og tilslutter TUI'en i én kommando |

Begge værktøjer kan installeres side om side: 3mcode holder sin egen database, serviceregistrering, legitimationsoplysninger og konfiguration og taler aldrig med en kørende OpenCode-service.

## Agenter

Tab skifter mellem primæragenterne; `@navn` kalder enhver af dem som underagent; `/plan <anmodning>` kører planlægningsflowet i den aktuelle agent og implementerer først, når du godkender.

| Agent | Hvad den gør |
| --- | --- |
| **Build** | Standard. Udfører værktøjer inden for dine tilladelser. |
| **Plan** | Skrivebeskyttet. Udforsker koden, spørger om det, kun du kan beslutte, og oplister trin, filer, risici og hvordan hvert trin verificeres, før noget ændres. |
| **Deploy** | Udruller til TRAE ét-kliks-hosting via den indbyggede `trae-deploy` MCP og guider en førstegangsbruger gennem opsætningen. |
| **Commit** | Én commit pr. logisk ændring, med besked i repositoryets egen stil. Pusher aldrig. |
| **Review** | Skrivebeskyttet gennemgang af en diff, filer eller PR: rangerede fund med `file:line` og en rettelse. |
| **Security** | Skrivebeskyttet sikkerhedsgennemgang: kun udnyttelige fund (injection, autorisering, hemmeligheder, SSRF, afhængigheder), hvert med angrebsstien og en rettelse. |
| **Debug** | Reproducerer en fejl, tester hypoteser, retter årsagen, beviser rettelsen. |
| **Test** | Skriver tests med repositoryets runner og konventioner; reparerer ødelagte tests uden at skjule dem. |
| **Docs** | README-, JSDoc- og CHANGELOG-indhold, der matcher koden og repositoryets sprog. |
| **OI** | Konkurrenceprogrammering: begrænsninger, algoritme med kompleksitet, C++-løsning, 对拍 mod en brute force. |
| **Translate** | Kinesisk↔engelsk til docs, kommentarer, UI-tekster og beskeder; kode, identifikatorer og formatering forbliver intakte. |
| **Explain** | Skrivebeskyttet gennemgang af kode, en diff, en fejl eller en arkitektur på dit sprog, med `file:line`-referencer. |
| **Refactor** | Refaktorering, der bevarer adfærden: fastlåser den med tests først og tager derefter små, testede trin. |
| **Perf** | Måler først, profilerer, ændrer den dominerende omkostning og rapporterer før og efter. |
| **Release** | CHANGELOG-poster og release notes i repositoryets eget format. Tagger eller udgiver aldrig. |

`todowrite`-opgavelisten er slået til som standard.

## TRAE ét-kliks-udrulning

MCP-serveren `trae-deploy` er indbygget (25 værktøjer). Den genbruger login fra en lokalt installeret TRAE IDE — ingen nøgler eller tokens. Udrulnings-CLI'en kræver den `TRAE_*` runtime-kontekst, som en Trae-chatsession leverer; indsaml den én gang:

```bash
3mcode trae context          # med TRAE åben og en chat, der har brugt dens værktøjer
3mcode trae context --status
```

Hvis intet findes, åbn TRAE, sig til dens AI 「请确认部署功能已登录可用」 og kør kommandoen igen. Agenten følger den indbyggede `trae-deploy`-skill til førstegangsvejledning og betragter pause/resume/delete/rollback som destruktive.

## Temaer

3mcode leverer fire accenttemaer, hver i en mørk og en lys variant, og beholder alle OpenCode-temaer:

| Tema | Accent | Noter |
| --- | --- | --- |
| `3mcode-amber` | Varm rav | **Standard.** Advarsel flyttes til gul, så de to forbliver forskellige |
| `3mcode-sky` | Himmelblå | Farver også `info`; holder sig fri af success/warning/error |
| `3mcode-sakura` | Sakura-lysrosa | Forskudt væk fra fejl-rød |
| `3mcode-spring` | Forårsgrøn | Mint snarere end success-grøn |

```bash
3mcode theme list                 # hvert tema, det aktuelle markeret
3mcode theme 3mcode-sky           # skift
3mcode theme 3mcode-amber --mode dark
```

I TUI'en findes den samme liste under `Ctrl+P` → **Theme**. Tilpassede temaer indlæses stadig fra `~/.config/3mcode/themes/*.json` og `.opencode/themes/`.

## Kommandoer

```
3mcode [directory]            Start terminal-UI'en
3mcode run "message"          Kør med en besked og afslut
3mcode setup [provider]       Tilslut en udbyder og vælg en standardmodel
3mcode doctor                 Kontrollér miljøet: stier, konfiguration, service, udbydere, netværk
3mcode guide [topic]          Læs den indbyggede manual
3mcode ssh [user@host]        Arbejd på en fjernmaskine via SSH: TUI'en bliver her, agenten kører der
3mcode theme <name>           Skift tema; 3mcode theme list viser alle temaer
3mcode trae context           Indsaml TRAE-udrulningskonteksten (Windows)
3mcode session export --format markdown <session>
3mcode auth login             Tilslut en af de 75+ udbydere, OpenCode understøtter
3mcode mcp add …              Tilføj MCP-servere
3mcode upgrade                Opgrader til nyeste 3mcode
3mcode --help                 Alt andet
```

Alt andet fungerer som dokumenteret i [OpenCode-dokumentationen](https://opencode.ai/docs/): `opencode.json` projekt- og global konfiguration, agenter, kommandoer, skills, plugins, MCP-servere, temaer og genveje.

## Udbydere

`3mcode setup` tilbyder kuraterede forudindstillinger og skriver API-nøglen plus en fornuftig standardmodel:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Kør `3mcode setup` uden argumenter for at vælge fra en liste, eller `3mcode auth login` for det komplette udbyderkatalog.

## Opdatering

`3mcode upgrade` installerer den nyeste `3mcode` fra npm med den pakkehåndtering, der installerede den. Sæt `OPENCODE_UPDATE_REGISTRY` for at bruge et mirror:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

Automatiske opdateringstjek følger samme `update`-politik som OpenCode (`disable` / `notify` / `auto` i `opencode.json`) og respekterer `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Miljøvariabler

Alle `OPENCODE_*`-variabler beholder deres navne, så eksisterende scripts, CI og dokumentation fortsat virker. 3mcode tilføjer:

| Variabel | Formål |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | npm-registry brugt til opdateringstjek (standard `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Kør en specifik 3mcode-binær fra launcheren |

## Projektlinks

- Repository: <https://github.com/Luminessa3/3mcode>
- Udgivelser: <https://github.com/Luminessa3/3mcode/releases>
- Ændringslog: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## Licens

MIT, ligesom OpenCode. 3M OIcoder er en uafhængig fork og er ikke tilknyttet Anomaly, OpenCode-teamet.
