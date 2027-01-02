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

**3M OIcoder** er en fork av [OpenCode](https://github.com/anomalyco/opencode) (MIT) — en AI-kodeagent som lever i terminalen din. Kommandoen `3mcode` leverer hele OpenCode TUI, serveren, pluginsystemet og leverandørøkosystemet, omdøpt og tilpasset som en uavhengig distribusjon for kinesiske utviklere. En GitHub Actions-arbeidsflyt slår upstream sammen hver dag og publiserer til npm bare når alle sjekker består.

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

## Installasjon

```bash
npm install -g @sam03/3mcode
3mcode
```

Plattformpakker: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. Omslaget velger den som passer maskinen din; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` og `yarn global add @sam03/3mcode` fungerer også. Pakken har scope fordi npms navnegodkjenning avviste et uscopet `3mcode` som for nær `code`; kommandoen du skriver er fortsatt `3mcode`. npm 11 og pnpm 10 spør før de kjører postinstall som lenker binæren — kommandoen fungerer uansett, lenken sparer bare én Node-oppstart.

Ny her? `3mcode guide start` leser den innebygde manualen; et nøkkelord finner et emne (`3mcode guide 部署`); i TUI-en lar `/guide <emne>` agenten lede deg gjennom et emne, og `/guide <spørsmål>` svarer direkte på et spørsmål om hvordan noe gjøres.

```bash
3mcode guide                 # list opp alle emner
3mcode guide trae-deploy
```

| Emne | Hva den dekker |
| --- | --- |
| `start` | Installering, valg av modell, grunnleggende navigasjon og vanlige kommandoer |
| `config` | `opencode.json`: hvor filene ligger, og hvilken som vinner, regler for tillatelser, egne agenter og kommandoer i Markdown |
| `mcp` | Legge til MCP-servere, sende nøkler med `{env:VAR}`, feilsøking |
| `trae-deploy` | TRAE ett-klikks-distribusjon: hente runtime-konteksten, distribuere, vanlige feil |
| `agents` | Hvordan du bruker Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | CLI-kommandoer, TUI-kommandobetegn og ferdige konfigurasjonsutdrag å lime inn |
| `themes` | De fire innebygde temaene, mørk/lys modus og egendefinerte temaer |
| `ssh` | Jobb på en ekstern maskin via SSH: `3mcode ssh user@host --dir ~/app`, med TUI-en her og agenten der |
| `faq` | Portkonflikter, oppdatering, npms staging-vindu, avinstallering |

## Hva som er annerledes enn OpenCode

| Område | OpenCode | 3mcode |
| --- | --- | --- |
| Kommando | `opencode` | `3mcode` |
| Globale kataloger | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Oppdateringskanal | opencode.ai release-API, Homebrew / WinGet / curl | npm-pakken `3mcode` (hvilket som helst register via `OPENCODE_UPDATE_REGISTRY`) |
| Doctor | — | `3mcode doctor` sjekker stier, konfig, tjeneste, leverandører og nettverk |
| Guide | — | `3mcode guide` og TUI-ens `/guide` har en innebygd manual på kinesisk |
| Temaer | OpenCodes katalog | Fire 3mcode-aksenttemaer (amber som standard) oppå katalogen |
| Leverandørsoppsett | — | `3mcode setup` konfigurerer Kina-vennlige leverandører (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) i ett trinn |
| Sesjonseksport | Bare JSON | JSON **og** Markdown (`3mcode session export --format markdown`) |
| Fjernarbeid | `serve` på den andre maskinen, en manuell `ssh -L` og `OPENCODE_PASSWORD` for hånd | `3mcode ssh user@host` åpner tunnelen, starter fjernserveren og kobler til TUI-en med én kommando |

Begge verktøyene kan installeres side om side: 3mcode holder sin egen database, tjenesteregistrering, legitimasjon og konfigurasjon, og snakker aldri med en kjørende OpenCode-tjeneste.

## Agenter

Tab bytter mellom primæragentene; `@navn` kaller hvilken som helst av dem som underagent; `/plan <forespørsel>` kjører planleggingsflyten i den nåværende agenten og implementerer først etter at du godkjenner.

| Agent | Hva den gjør |
| --- | --- |
| **Build** | Standard. Kjører verktøy innenfor dine tillatelser. |
| **Plan** | Skrivebeskyttet. Utforsker koden, spør om det bare du kan avgjøre, og lister opp trinn, filer, risiko og hvordan hvert trinn verifiseres, før noe endres. |
| **Deploy** | Distribuerer til TRAE ett-klikks-hosting via den innebygde `trae-deploy` MCP og veileder en førstegangsbruker gjennom oppsettet. |
| **Commit** | Én commit per logisk endring, melding i repositoriets egen stil. Pusher aldri. |
| **Review** | Skrivebeskyttet gjennomgang av en diff, filer eller PR: rangerte funn med `file:line` og en retting. |
| **Security** | Skrivebeskyttet sikkerhetsgjennomgang: bare utnyttelige funn (injisering, autorisering, hemmeligheter, SSRF, avhengigheter), hvert med angrepsbanen og en retting. |
| **Debug** | Reproducerer en feil, tester hypoteser, retter årsaken, beviser rettingen. |
| **Test** | Skriver tester med repositoriets runner og konvensjoner; reparerer ødelagte tester uten å skjule dem. |
| **Docs** | README-, JSDoc- og CHANGELOG-innhold som samsvarer med koden og repositoriets språk. |
| **OI** | Konkurranseprogrammering: begrensninger, algoritme med kompleksitet, C++-løsning, 对拍 mot en brute force. |
| **Translate** | Kinesisk↔engelsk for dokumentasjon, kommentarer, UI-tekster og meldinger; kode, identifikatorer og formatering forblir urørt. |
| **Explain** | Skrivebeskyttet gjennomgang av kode, en diff, en feil eller en arkitektur på ditt språk, med `file:line`-referanser. |
| **Refactor** | Refaktorering som bevarer oppførselen: låser den med tester først, deretter små, testede steg. |
| **Perf** | Måler først, profilerer, endrer den dominerende kostnaden og rapporterer før og etter. |
| **Release** | CHANGELOG-oppføringer og release notes i repositoriets eget format. Tagger eller publiserer aldri. |

`todowrite`-oppgavelisten er på som standard.

## TRAE ett-klikks-distribusjon

`trae-deploy`-MCP-serveren er innebygd (25 verktøy). Den gjenbruker innloggingen fra en lokalt installert TRAE IDE — ingen nøkler eller tokens. Distribusjons-CLI-en trenger `TRAE_*`-runtime-konteksten som en Trae-chattsesjon gir; hent den én gang:

```bash
3mcode trae context          # med TRAE åpen og en chat som har brukt verktøyene
3mcode trae context --status
```

Hvis ingenting blir funnet, åpne TRAE, si til AI-en 「请确认部署功能已登录可用」 og kjør kommandoen på nytt. Agenten følger den innebygde `trae-deploy`-skillen for førstegangsveiledning og behandler pause/resume/delete/rollback som destruktive.

## Temaer

3mcode leverer fire aksenttemaer, hver i en mørk og en lys variant, og beholder alle OpenCode-temaer:

| Tema | Aksent | Merknader |
| --- | --- | --- |
| `3mcode-amber` | Varm amber | **Standard.** Advarsel flyttes til gult så de to forblir forskjellige |
| `3mcode-sky` | Himmelblå | Farger også `info`; holder seg unna success/warning/error |
| `3mcode-sakura` | Sakura-rosa | Forskjøvet bort fra feilrødt |
| `3mcode-spring` | Vårgrønn | Mint snarere enn suksessgrønt |

```bash
3mcode theme list                 # hvert tema, det gjeldende markert
3mcode theme 3mcode-sky           # bytt
3mcode theme 3mcode-amber --mode dark
```

I TUI-en ligger den samme listen under `Ctrl+P` → **Theme**. Egendefinerte temaer lastes fortsatt fra `~/.config/3mcode/themes/*.json` og `.opencode/themes/`.

## Kommandoer

```
3mcode [directory]            Start terminal-UI-en
3mcode run "message"          Kjør med en melding og avslutt
3mcode setup [provider]       Koble til en leverandør og velg en standardmodell
3mcode doctor                 Sjekk miljøet: stier, konfig, tjeneste, leverandører, nettverk
3mcode guide [topic]          Les den innebygde manualen
3mcode ssh [user@host]        Jobb på en ekstern maskin via SSH: TUI-en blir her, agenten kjører der
3mcode theme <name>           Bytt tema; 3mcode theme list viser alle temaer
3mcode trae context           Hent TRAE-distribusjonskonteksten (Windows)
3mcode session export --format markdown <session>
3mcode auth login             Koble til en av de 75+ leverandørene OpenCode støtter
3mcode mcp add …              Legg til MCP-servere
3mcode upgrade                Oppgrader til nyeste 3mcode
3mcode --help                 Alt annet
```

Alt annet fungerer som dokumentert i [OpenCode-dokumentasjonen](https://opencode.ai/docs/): `opencode.json` prosjekt- og global konfig, agenter, kommandoer, skills, plugins, MCP-servere, temaer og hurtigtaster.

## Leverandører

`3mcode setup` tilbyr kuraterte forhåndsinnstillinger og skriver API-nøkkelen pluss en fornuftig standardmodell:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Kjør `3mcode setup` uten argumenter for å velge fra en liste, eller `3mcode auth login` for hele leverandørkatalogen.

## Oppdatering

`3mcode upgrade` installerer den nyeste `3mcode` fra npm med pakkebehandleren som installerte den. Sett `OPENCODE_UPDATE_REGISTRY` for å bruke et speil:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

Automatiske oppdateringssjekker følger samme `update`-policy som OpenCode (`disable` / `notify` / `auto` i `opencode.json`) og respekterer `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Miljøvariabler

Alle `OPENCODE_*`-variabler beholder navnene sine slik at eksisterende skript, CI og dokumentasjon fortsatt fungerer. 3mcode legger til:

| Variabel | Formål |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | npm-register brukt til oppdateringssjekker (standard `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Kjør en bestemt 3mcode-binær fra launcheren |

## Prosjektlenker

- Repositorium: <https://github.com/Luminessa3/3mcode>
- Utgivelser: <https://github.com/Luminessa3/3mcode/releases>
- Endringslogg: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## Lisens

MIT, som OpenCode. 3M OIcoder er en uavhengig fork og er ikke tilknyttet Anomaly, OpenCode-teamet.
