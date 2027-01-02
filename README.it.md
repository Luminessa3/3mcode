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

**3M OIcoder** è un fork di [OpenCode](https://github.com/anomalyco/opencode) (MIT) — un agente di codifica IA che vive nel tuo terminale. Il comando `3mcode` include l'intera TUI, il server, il sistema di plugin e l'ecosistema di provider di OpenCode, con un nuovo marchio e messo a punto come distribuzione indipendente per sviluppatori cinesi. Un workflow di GitHub Actions unisce ogni giorno gli aggiornamenti upstream e pubblica su npm solo quando tutti i controlli passano.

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

## Installazione

```bash
npm install -g @sam03/3mcode
3mcode
```

Pacchetti di piattaforma: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. Il wrapper sceglie quello adatto alla tua macchina; funzionano anche `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` e `yarn global add @sam03/3mcode`. Il pacchetto ha uno scope perché la revisione dei nomi di npm ha respinto un `3mcode` senza scope, giudicato troppo simile a `code`; il comando che digiti resta comunque `3mcode`. npm 11 e pnpm 10 chiedono prima di eseguire il postinstall che collega il binario — il comando funziona in entrambi i casi, il collegamento fa solo risparmiare un avvio di Node.

Nuovo qui? `3mcode guide start` legge il manuale integrato; una parola chiave trova un argomento (`3mcode guide 部署`); nella TUI, `/guide <topic>` fa accompagnare l'argomento dall'agente, e `/guide <question>` risponde direttamente a una domanda su come fare.

```bash
3mcode guide                 # elenca tutti gli argomenti
3mcode guide trae-deploy
```

| Argomento | Contenuto |
| --- | --- |
| `start` | Installazione, scelta di un modello, navigazione di base e comandi comuni |
| `config` | `opencode.json`: dove vivono i file e quale ha la precedenza, regole di permesso, agenti e comandi personalizzati in Markdown |
| `mcp` | Aggiungere server MCP, passare chiavi con `{env:VAR}`, risoluzione dei problemi |
| `trae-deploy` | Deployment con un clic di TRAE: acquisizione del contesto di runtime, deployment, errori comuni |
| `agents` | Come usare Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | Comandi CLI, comandi slash della TUI e frammenti di configurazione pronti da incollare |
| `themes` | I quattro temi integrati, le modalità scura/chiara e i temi personalizzati |
| `ssh` | Lavora su una macchina remota via SSH: `3mcode ssh user@host --dir ~/app`, con la TUI qui e l'agente là |
| `faq` | Conflitti di porte, aggiornamento, la finestra di staging di npm, disinstallazione |

## Cosa cambia rispetto a OpenCode

| Area | OpenCode | 3mcode |
| --- | --- | --- |
| Comando | `opencode` | `3mcode` |
| Directory globali | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Canale di aggiornamento | API delle release di opencode.ai, Homebrew / WinGet / curl | il pacchetto npm `3mcode` (qualsiasi registry tramite `OPENCODE_UPDATE_REGISTRY`) |
| Doctor | — | `3mcode doctor` controlla percorsi, configurazione, servizio, provider e rete |
| Guide | — | `3mcode guide` e `/guide` della TUI contengono un manuale integrato in cinese |
| Temi | Il catalogo di OpenCode | Quattro temi d'accento 3mcode (ambra di default) in aggiunta al catalogo |
| Configurazione dei provider | — | `3mcode setup` configura in un solo passaggio provider adatti alla Cina (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) |
| Esportazione della sessione | solo JSON | JSON **e** Markdown (`3mcode session export --format markdown`) |
| Lavoro remoto | `serve` sull'altra macchina, un `ssh -L` manuale e `OPENCODE_PASSWORD` passato a mano | `3mcode ssh user@host` apre il tunnel, avvia il server remoto e collega la TUI con un solo comando |

I due strumenti possono essere installati affiancati: 3mcode mantiene il proprio database, la registrazione del servizio, le credenziali e la configurazione, e non comunica mai con un servizio OpenCode in esecuzione.

## Agenti

Tab alterna tra gli agenti principali; `@name` ne richiama uno qualsiasi come subagente; `/plan <request>` esegue il flusso di pianificazione nell'agente corrente e implementa solo dopo la tua approvazione.

| Agente | Cosa fa |
| --- | --- |
| **Build** | Predefinito. Esegue gli strumenti entro i tuoi permessi. |
| **Plan** | Sola lettura. Esplora il codice, chiede ciò che solo tu puoi decidere ed elenca passi, file, rischi e come verificare ogni passo prima che qualcosa cambi. |
| **Deploy** | Esegue il deployment sull'hosting con un clic di TRAE tramite l'MCP `trae-deploy` integrato e guida un utente alle prime armi nella configurazione. |
| **Commit** | Un commit per ogni modifica logica, con un messaggio nello stile del repository. Non esegue mai il push. |
| **Review** | Revisione in sola lettura di un diff, di file o di una PR: risultati ordinati per priorità con `file:line` e una correzione. |
| **Security** | Revisione di sicurezza in sola lettura: solo i risultati sfruttabili (injection, autorizzazione, segreti, SSRF, dipendenze), ciascuno con il percorso d'attacco e una correzione. |
| **Debug** | Riproduce un bug, verifica le ipotesi, corregge la causa e dimostra la correzione. |
| **Test** | Scrive test con il runner e le convenzioni del repository; ripara i test rotti senza nasconderli. |
| **Docs** | Contenuti di README, JSDoc e CHANGELOG coerenti con il codice e la lingua del repository. |
| **OI** | Programmazione competitiva: vincoli, algoritmo con complessità, soluzione in C++, 对拍 contro una forza bruta. |
| **Translate** | Cinese↔inglese per documentazione, commenti, testi dell'interfaccia e messaggi; codice, identificatori e formattazione restano intatti. |
| **Explain** | Spiegazione in sola lettura di codice, un diff, un errore o un'architettura nella tua lingua, con riferimenti `file:line`. |
| **Refactor** | Refactoring che preserva il comportamento: lo fissa prima con i test, poi procede con piccoli passi testati. |
| **Perf** | Misura prima, fa profiling, modifica il costo dominante e riferisce il prima e il dopo. |
| **Release** | Voci di changelog e note di rilascio nel formato proprio del repository. Non crea mai tag né pubblica. |

La lista delle attività `todowrite` è attiva per impostazione predefinita.

## Deployment con un clic di TRAE

Il server MCP `trae-deploy` è integrato (25 strumenti). Riutilizza l'accesso di un IDE TRAE installato localmente: nessuna chiave né token. La CLI di deployment ha bisogno del contesto di runtime `TRAE_*` fornito da una sessione di chat di Trae; acquisiscilo una volta:

```bash
3mcode trae context          # con TRAE aperto e una chat che ha usato i suoi strumenti
3mcode trae context --status
```

Se non viene trovato nulla, apri TRAE, di' alla sua IA 「请确认部署功能已登录可用」 ed esegui di nuovo il comando. L'agente segue la skill `trae-deploy` integrata per la guida al primo utilizzo e tratta pausa/ripresa/eliminazione/rollback come operazioni distruttive.

## Temi

3mcode include quattro temi d'accento, ciascuno in variante scura e chiara, e mantiene tutti i temi di OpenCode:

| Tema | Accento | Note |
| --- | --- | --- |
| `3mcode-amber` | Ambra calda | **Predefinito.** L'avviso passa al giallo così i due restano distinti |
| `3mcode-sky` | Azzurro cielo | Tinteggia anche `info`; resta lontano da successo/avviso/errore |
| `3mcode-sakura` | Rosa sakura | Spostato lontano dal rosso d'errore |
| `3mcode-spring` | Verde primavera | Menta anziché il verde di successo |

```bash
3mcode theme list                 # tutti i temi, quello attuale contrassegnato
3mcode theme 3mcode-sky           # cambia
3mcode theme 3mcode-amber --mode dark
```

Nella TUI la stessa lista si trova sotto `Ctrl+P` → **Theme**. I temi personalizzati vengono caricati ancora da `~/.config/3mcode/themes/*.json` e `.opencode/themes/`.

## Comandi

```
3mcode [directory]            Avvia l'interfaccia del terminale
3mcode run "message"         Esegue con un messaggio ed esce
3mcode setup [provider]      Collega un provider e sceglie un modello predefinito
3mcode doctor                Controlla l'ambiente: percorsi, configurazione, servizio, provider, rete
3mcode guide [topic]         Legge il manuale integrato
3mcode ssh [user@host]       Lavora su una macchina remota via SSH: la TUI resta qui, l'agente gira là
3mcode theme <name>          Cambia tema; 3mcode theme list mostra tutti i temi
3mcode trae context          Acquisisce il contesto di deployment di TRAE (Windows)
3mcode session export --format markdown <session>
3mcode auth login            Collega uno qualsiasi dei 75+ provider supportati da OpenCode
3mcode mcp add …             Aggiunge server MCP
3mcode upgrade               Aggiorna all'ultima versione di 3mcode
3mcode --help                Tutto il resto
```

Tutto il resto funziona come documentato nella [documentazione di OpenCode](https://opencode.ai/docs/): configurazione di progetto e globale `opencode.json`, agenti, comandi, skill, plugin, server MCP, temi e scorciatoie da tastiera.

## Provider

`3mcode setup` offre preset curati e scrive la chiave API insieme a un modello predefinito sensato:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Esegui `3mcode setup` senza argomenti per scegliere da un elenco, oppure `3mcode auth login` per il catalogo completo dei provider.

## Aggiornamento

`3mcode upgrade` installa l'ultima versione di `3mcode` da npm con il gestore di pacchetti che lo ha installato. Imposta `OPENCODE_UPDATE_REGISTRY` per usare un mirror:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

I controlli automatici degli aggiornamenti seguono la stessa politica `update` di OpenCode (`disable` / `notify` / `auto` in `opencode.json`) e rispettano `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Variabili d'ambiente

Tutte le variabili `OPENCODE_*` mantengono i loro nomi così che script, CI e documentazione esistenti continuino a funzionare. 3mcode aggiunge:

| Variabile | Scopo |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | Registry npm usato per i controlli di aggiornamento (predefinito `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Esegue un binario 3mcode specifico dal launcher |

## Link del progetto

- Repository: <https://github.com/Luminessa3/3mcode>
- Release: <https://github.com/Luminessa3/3mcode/releases>
- Changelog: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## Licenza

MIT, come OpenCode. 3M OIcoder è un fork indipendente e non è affiliato ad Anomaly né al team di OpenCode.
