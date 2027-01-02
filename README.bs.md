<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/logo.png" alt="3M OIcoder (3mcode)" width="360">
  </a>
</p>
<p align="center">
  <a href="https://github.com/Luminessa3/3mcode">
    <img src="docs/screenshot.png" alt="3mcode terminalni UI" width="920">
  </a>
</p>

**3M OIcoder** je fork [OpenCode](https://github.com/anomalyco/opencode) (MIT) — AI agent za kodiranje koji živi u vašem terminalu. Komanda `3mcode` isporučuje pun OpenCode TUI, server, sistem dodataka i ekosistem provajdera, preimenovan i prilagođen kao nezavisna distribucija za kineske developere. GitHub Actions workflow svaki dan spaja upstream i objavljuje na npm samo kada sve provjere prođu.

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

## Instalacija

```bash
npm install -g @sam03/3mcode
3mcode
```

Platformski paketi: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. Omotač bira onaj koji odgovara vašoj mašini; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` i `yarn global add @sam03/3mcode` također rade. Paket ima scope jer je npm-ova provjera imena odbila unscoped `3mcode` kao previše blizak `code`; komanda koju kucate je i dalje `3mcode`. npm 11 i pnpm 10 pitaju prije pokretanja postinstall koji povezuje binarni fajl — komanda radi u svakom slučaju, veza samo štedi jedno Node pokretanje.

Novi ste ovdje? `3mcode guide start` čita ugrađeni priručnik; ključna riječ pronalazi temu (`3mcode guide 部署`); u TUI-ju, `/guide <tema>` pušta agenta da vas provede kroz temu, a `/guide <pitanje>` direktno odgovara na pitanje "kako da…".

```bash
3mcode guide                 # navedi sve teme
3mcode guide trae-deploy
```

| Tema | Šta pokriva |
| --- | --- |
| `start` | Instaliranje, izbor modela, osnovna navigacija i uobičajene komande |
| `config` | `opencode.json`: gdje se nalaze datoteke i koja pobjeđuje, pravila dozvola, prilagođeni agenti i komande u Markdownu |
| `mcp` | Dodavanje MCP servera, prosljeđivanje ključeva putem `{env:VAR}`, otklanjanje problema |
| `trae-deploy` | TRAE deploy jednim klikom: hvatanje runtime konteksta, deploy, česte greške |
| `agents` | Kako koristiti Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | CLI komande, TUI komande s kosom crtom i gotovi isječci konfiguracije za lijepljenje |
| `themes` | Četiri ugrađene teme, tamni/svijetli načini i prilagođene teme |
| `ssh` | Rad na udaljenoj mašini preko SSH-a: `3mcode ssh user@host --dir ~/app`, TUI ovdje, agent tamo |
| `faq` | Konflikti portova, ažuriranje, npm staging prozor, deinstaliranje |

## Šta je drugačije od OpenCode

| Oblast | OpenCode | 3mcode |
| --- | --- | --- |
| Komanda | `opencode` | `3mcode` |
| Globalni direktoriji | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Kanal ažuriranja | opencode.ai release API, Homebrew / WinGet / curl | npm paket `3mcode` (bilo koji registry preko `OPENCODE_UPDATE_REGISTRY`) |
| Doctor | — | `3mcode doctor` provjerava putanje, konfiguraciju, servis, provajdere i mrežu |
| Guide | — | `3mcode guide` i TUI-jev `/guide` nose ugrađeni priručnik na kineskom |
| Teme | OpenCode katalog | Četiri 3mcode accent teme (amber zadana) povrh kataloga |
| Postavljanje provajdera | — | `3mcode setup` konfiguriše provajdere prilagođene Kini (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) u jednom koraku |
| Izvoz sesije | Samo JSON | JSON **i** Markdown (`3mcode session export --format markdown`) |
| Rad na daljinu | `serve` na drugoj mašini, ručni `ssh -L` i `OPENCODE_PASSWORD` prenesen ručno | `3mcode ssh user@host` otvara tunel, pokreće udaljeni server i povezuje TUI jednom komandom |

Oba alata mogu se instalirati jedan pored drugog: 3mcode čuva svoju bazu podataka, registraciju servisa, kredencijale i konfiguraciju i nikada ne komunicira s pokrenutim OpenCode servisom.

## Agenti

Tab mijenja između primarnih agenata; `@ime` poziva bilo kojeg od njih kao podagenta; `/plan <zahtjev>` pokreće proces planiranja u trenutnom agentu i implementira tek nakon vašeg odobrenja.

| Agent | Šta radi |
| --- | --- |
| **Build** | Zadani. Izvršava alate u okviru vaših dozvola. |
| **Plan** | Samo za čitanje. Istražuje kod, pita ono što samo vi možete odlučiti i navodi korake, datoteke, rizike i način provjere svakog koraka prije nego što se išta promijeni. |
| **Deploy** | Deployuje na TRAE hosting jednim klikom kroz ugrađeni `trae-deploy` MCP i vodi korisnika koji prvi put koristi kroz postavljanje. |
| **Commit** | Jedan commit po logičkoj promjeni, poruka u stilu samog repozitorija. Nikada ne pushuje. |
| **Review** | Pregled diffa, fajlova ili PR-a samo za čitanje: rangirani nalazi s `file:line` i popravkom. |
| **Security** | Sigurnosni pregled samo za čitanje: samo iskoristivi nalazi (injekcija, autorizacija, tajne, SSRF, zavisnosti), svaki sa putanjom napada i popravkom. |
| **Debug** | Reprodukuje bug, testira hipoteze, popravlja uzrok, dokazuje popravku. |
| **Test** | Piše testove prema runneru i konvencijama repozitorija; popravlja pokvarene bez njihovog skrivanja. |
| **Docs** | Sadržaj README-a, JSDoc-a i CHANGELOG-a koji odgovara kodu i jeziku repozitorija. |
| **OI** | Takmičarsko programiranje: ograničenja, algoritam sa složenošću, C++ rješenje, 对拍 protiv brute force. |
| **Translate** | Kineski↔engleski za dokumentaciju, komentare, UI stringove i poruke; kod, identifikatori i formatiranje ostaju netaknuti. |
| **Explain** | Pregled samo za čitanje koda, diffa, greške ili arhitekture na vašem jeziku, s referencama `file:line`. |
| **Refactor** | Refaktorisanje koje čuva ponašanje: prvo ga fiksira testovima, zatim malim testiranim koracima. |
| **Perf** | Prvo mjeri, profilira, mijenja dominantni trošak i izvještava prije i poslije. |
| **Release** | Unosi u CHANGELOG i release note u formatu samog repozitorija. Nikada ne taguje niti objavljuje. |

`todowrite` lista zadataka je uključena po defaultu.

## TRAE deploy jednim klikom

`trae-deploy` MCP server je ugrađen (25 alata). Koristi prijavu lokalno instaliranog TRAE IDE-a — bez ključeva ili tokena. Deploy CLI treba `TRAE_*` runtime kontekst koji pruža Trae chat sesija; snimite ga jednom:

```bash
3mcode trae context          # sa otvorenim TRAE-om i chatom koji je koristio njegove alate
3mcode trae context --status
```

Ako ništa nije pronađeno, otvorite TRAE, recite njegovom AI-ju 「请确认部署功能已登录可用」 i pokrenite komandu ponovo. Agent slijedi ugrađeni `trae-deploy` skill za uputstvo pri prvom pokretanju i tretira pause/resume/delete/rollback kao destruktivne.

## Teme

3mcode isporučuje četiri accent teme, svaku u tamnoj i svijetloj varijanti, i zadržava sve OpenCode teme:

| Tema | Akcenat | Napomene |
| --- | --- | --- |
| `3mcode-amber` | Topli ćilibar | **Zadana.** Upozorenje prelazi u žuto da se dvije razlikuju |
| `3mcode-sky` | Nebesko plava | Boji i `info`; ostaje izvan success/warning/error |
| `3mcode-sakura` | Sakura ružičasta | Pomjerena od crvene za greške |
| `3mcode-spring` | Proljetno zelena | Mint umjesto zelene za uspjeh |

```bash
3mcode theme list                 # svaka tema, trenutna označena
3mcode theme 3mcode-sky           # promijeni
3mcode theme 3mcode-amber --mode dark
```

Unutar TUI-ja ista lista je pod `Ctrl+P` → **Theme**. Prilagođene teme se i dalje učitavaju iz `~/.config/3mcode/themes/*.json` i `.opencode/themes/`.

## Komande

```
3mcode [directory]            Pokreni terminalni UI
3mcode run "message"          Pokreni s porukom i izađi
3mcode setup [provider]       Poveži provajdera i izaberi zadani model
3mcode doctor                 Provjeri okruženje: putanje, konfiguraciju, servis, provajdere, mrežu
3mcode guide [topic]          Pročitaj ugrađeni priručnik
3mcode ssh [user@host]        Radi na udaljenoj mašini preko SSH-a: TUI ostaje ovdje, agent se izvršava tamo
3mcode theme <name>           Promijeni temu; 3mcode theme list prikazuje sve teme
3mcode trae context           Snimi TRAE deploy kontekst (Windows)
3mcode session export --format markdown <session>
3mcode auth login             Poveži bilo kojeg od 75+ provajdera koje OpenCode podržava
3mcode mcp add …              Dodaj MCP servere
3mcode upgrade                Nadogradi na najnoviji 3mcode
3mcode --help                 Sve ostalo
```

Sve ostalo radi kao što je dokumentovano u [OpenCode dokumentaciji](https://opencode.ai/docs/): `opencode.json` projektna i globalna konfiguracija, agenti, komande, skills, dodaci, MCP serveri, teme i prečice.

## Provajderi

`3mcode setup` nudi odabrane presete i upisuje API ključ plus razuman zadani model:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Pokrenite `3mcode setup` bez argumenata da izaberete s liste, ili `3mcode auth login` za kompletan katalog provajdera.

## Ažuriranje

`3mcode upgrade` instalira najnoviji `3mcode` s npm-a pomoću upravitelja paketima koji ga je instalirao. Postavite `OPENCODE_UPDATE_REGISTRY` za korištenje mirrora:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

Automatske provjere ažuriranja prate istu `update` politiku kao OpenCode (`disable` / `notify` / `auto` u `opencode.json`) i poštuju `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Varijable okruženja

Sve `OPENCODE_*` varijable zadržavaju svoja imena da postojeći skripti, CI i dokumentacija nastave raditi. 3mcode dodaje:

| Varijabla | Svrha |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | npm registry koji se koristi za provjere ažuriranja (zadano `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Pokreni određeni 3mcode binarni fajl iz launcher-a |

## Linkovi projekta

- Repozitorij: <https://github.com/Luminessa3/3mcode>
- Izdanja: <https://github.com/Luminessa3/3mcode/releases>
- Dnevnik promjena: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## Licenca

MIT, kao i OpenCode. 3M OIcoder je nezavisan fork i nije povezan s Anomaly, OpenCode timom.
