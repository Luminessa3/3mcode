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

**3M OIcoder** est un fork d'[OpenCode](https://github.com/anomalyco/opencode) (MIT) — un agent de codage IA qui vit dans votre terminal. La commande `3mcode` embarque l'intégralité de la TUI, du serveur, du système de plugins et de l'écosystème de fournisseurs d'OpenCode, rebaptisée et adaptée en distribution indépendante pour les développeurs chinois. Un workflow GitHub Actions fusionne l'amont chaque jour et ne publie sur npm que si toutes les vérifications passent.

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

Paquets par plateforme : `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. Le wrapper choisit celui qui correspond à votre machine ; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` et `yarn global add @sam03/3mcode` fonctionnent aussi. Le paquet est scopé car la vérification des noms de npm a refusé un `3mcode` non scopé, jugé trop proche de `code` ; la commande que vous tapez reste `3mcode`. npm 11 et pnpm 10 demandent avant d'exécuter le postinstall qui lie le binaire — la commande fonctionne dans les deux cas, le lien ne fait qu'économiser un démarrage de Node.

Nouveau ici ? `3mcode guide start` lit le manuel intégré ; un mot-clé trouve un sujet (`3mcode guide 部署`) ; dans la TUI, `/guide <topic>` fait parcourir un sujet par l'agent, et `/guide <question>` répond directement à une question de type « comment faire ».

```bash
3mcode guide                 # lister tous les sujets
3mcode guide trae-deploy
```

| Sujet | Contenu |
| --- | --- |
| `start` | Installation, choix d'un modèle, navigation de base et commandes courantes |
| `config` | `opencode.json` : où vivent les fichiers et lequel l'emporte, règles de permission, agents et commandes personnalisés en Markdown |
| `mcp` | Ajouter des serveurs MCP, transmettre des clés avec `{env:VAR}`, dépannage |
| `trae-deploy` | Déploiement en un clic TRAE : capture du contexte d'exécution, déploiement, erreurs courantes |
| `agents` | Utilisation de Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | Commandes CLI, commandes slash de la TUI et extraits de configuration prêts à coller |
| `themes` | Les quatre thèmes intégrés, les modes sombre/clair et les thèmes personnalisés |
| `ssh` | Travailler sur une machine distante par SSH : `3mcode ssh user@host --dir ~/app`, avec la TUI ici et l'agent là-bas |
| `faq` | Conflits de ports, mise à jour, la fenêtre de staging npm, désinstallation |

## Ce qui diffère d'OpenCode

| Domaine | OpenCode | 3mcode |
| --- | --- | --- |
| Commande | `opencode` | `3mcode` |
| Répertoires globaux | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Canal de mise à jour | API de releases opencode.ai, Homebrew / WinGet / curl | le paquet npm `3mcode` (n'importe quel registre via `OPENCODE_UPDATE_REGISTRY`) |
| Doctor | — | `3mcode doctor` vérifie les chemins, la configuration, le service, les fournisseurs et le réseau |
| Guide | — | `3mcode guide` et `/guide` de la TUI embarquent un manuel intégré en chinois |
| Thèmes | Le catalogue d'OpenCode | Quatre thèmes d'accent 3mcode (ambre par défaut) en plus du catalogue |
| Configuration des fournisseurs | — | `3mcode setup` configure en une étape des fournisseurs adaptés à la Chine (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) |
| Export de session | JSON uniquement | JSON **et** Markdown (`3mcode session export --format markdown`) |
| Travail à distance | `serve` sur l'autre machine, un `ssh -L` manuel et `OPENCODE_PASSWORD` transmis à la main | `3mcode ssh user@host` ouvre le tunnel, démarre le serveur distant et attache la TUI en une seule commande |

Les deux outils peuvent être installés côte à côte : 3mcode conserve sa propre base de données, son enregistrement de service, ses identifiants et sa configuration, et ne communique jamais avec un service OpenCode en cours d'exécution.

## Agents

Tab bascule entre les agents principaux ; `@name` appelle n'importe lequel d'entre eux comme sous-agent ; `/plan <request>` lance le flux de planification dans l'agent courant et n'implémente qu'après votre approbation.

| Agent | Rôle |
| --- | --- |
| **Build** | Par défaut. Exécute les outils dans le cadre de vos autorisations. |
| **Plan** | Lecture seule. Explore le code, demande ce que vous seul pouvez décider et liste les étapes, les fichiers, les risques et la façon de vérifier chaque étape avant que quoi que ce soit ne change. |
| **Deploy** | Déploie sur l'hébergement en un clic de TRAE via le MCP `trae-deploy` intégré et guide un nouvel utilisateur dans la configuration. |
| **Commit** | Un commit par changement logique, avec un message dans le style propre au dépôt. Ne pousse jamais. |
| **Review** | Revue en lecture seule d'un diff, de fichiers ou d'une PR : constats classés par priorité avec `file:line` et une correction. |
| **Security** | Revue de sécurité en lecture seule : uniquement les failles exploitables (injection, autorisation, secrets, SSRF, dépendances), chacune avec le chemin d'attaque et une correction. |
| **Debug** | Reproduit un bogue, teste des hypothèses, corrige la cause, prouve la correction. |
| **Test** | Écrit des tests avec le runner et les conventions du dépôt ; répare les tests cassés sans les masquer. |
| **Docs** | Contenu de README, JSDoc et CHANGELOG conforme au code et à la langue du dépôt. |
| **OI** | Programmation compétitive : contraintes, algorithme avec complexité, solution C++, 对拍 contre une force brute. |
| **Translate** | Chinois↔anglais pour la doc, les commentaires, les textes d'interface et les messages ; le code, les identifiants et le formatage restent intacts. |
| **Explain** | Parcours en lecture seule du code, d'un diff, d'une erreur ou d'une architecture dans votre langue, avec références `file:line`. |
| **Refactor** | Refactoring qui préserve le comportement : le fixe d'abord avec des tests, puis par petits pas testés. |
| **Perf** | Mesure d'abord, profile, modifie le coût dominant et rapporte l'avant et l'après. |
| **Release** | Entrées de changelog et notes de version au format propre au dépôt. Ne crée jamais de tag ni ne publie. |

La liste de tâches `todowrite` est activée par défaut.

## Déploiement en un clic TRAE

Le serveur MCP `trae-deploy` est intégré (25 outils). Il réutilise la connexion d'un IDE TRAE installé localement — aucune clé ni jeton. La CLI de déploiement a besoin du contexte d'exécution `TRAE_*` qu'une session de chat Trae fournit ; capturez-le une fois :

```bash
3mcode trae context          # avec TRAE ouvert et un chat qui a utilisé ses outils
3mcode trae context --status
```

Si rien n'est trouvé, ouvrez TRAE, dites à son IA 「请确认部署功能已登录可用」 et relancez la commande. L'agent suit la compétence `trae-deploy` intégrée pour le guide de première utilisation et traite pause/reprise/suppression/restauration comme destructifs.

## Thèmes

3mcode fournit quatre thèmes d'accent, chacun en variante sombre et claire, et conserve tous les thèmes OpenCode :

| Thème | Accent | Remarques |
| --- | --- | --- |
| `3mcode-amber` | Ambre chaud | **Par défaut.** L'avertissement passe au jaune pour que les deux restent distincts |
| `3mcode-sky` | Bleu ciel | Teinte aussi `info` ; reste à l'écart de succès/avertissement/erreur |
| `3mcode-sakura` | Rose sakura | Décalé pour s'éloigner du rouge d'erreur |
| `3mcode-spring` | Vert printemps | Menthe plutôt que le vert de succès |

```bash
3mcode theme list                 # tous les thèmes, celui en cours marqué
3mcode theme 3mcode-sky           # changer
3mcode theme 3mcode-amber --mode dark
```

Dans la TUI, la même liste se trouve sous `Ctrl+P` → **Theme**. Les thèmes personnalisés se chargent toujours depuis `~/.config/3mcode/themes/*.json` et `.opencode/themes/`.

## Commandes

```
3mcode [directory]            Lance l'interface terminal
3mcode run "message"         Exécute avec un message puis quitte
3mcode setup [provider]      Connecte un fournisseur et choisit un modèle par défaut
3mcode doctor                Vérifie l'environnement : chemins, config, service, fournisseurs, réseau
3mcode guide [topic]         Lit le manuel intégré
3mcode ssh [user@host]       Travaille sur une machine distante par SSH : la TUI reste ici, l'agent tourne là-bas
3mcode theme <name>          Change de thème ; 3mcode theme list affiche tous les thèmes
3mcode trae context          Capture le contexte de déploiement TRAE (Windows)
3mcode session export --format markdown <session>
3mcode auth login            Connecte l'un des 75+ fournisseurs pris en charge par OpenCode
3mcode mcp add …             Ajoute des serveurs MCP
3mcode upgrade               Met à jour vers la dernière version de 3mcode
3mcode --help                Tout le reste
```

Tout le reste fonctionne comme décrit dans la [documentation OpenCode](https://opencode.ai/docs/) : configuration de projet et globale `opencode.json`, agents, commandes, compétences, plugins, serveurs MCP, thèmes et raccourcis clavier.

## Fournisseurs

`3mcode setup` propose des préréglages sélectionnés et enregistre la clé API ainsi qu'un modèle par défaut pertinent :

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Lancez `3mcode setup` sans argument pour choisir dans une liste, ou `3mcode auth login` pour le catalogue complet des fournisseurs.

## Mise à jour

`3mcode upgrade` installe la dernière version de `3mcode` depuis npm avec le gestionnaire de paquets qui l'a installé. Définissez `OPENCODE_UPDATE_REGISTRY` pour utiliser un miroir :

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

Les vérifications automatiques de mise à jour suivent la même politique `update` qu'OpenCode (`disable` / `notify` / `auto` dans `opencode.json`) et respectent `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Variables d'environnement

Toutes les variables `OPENCODE_*` conservent leurs noms afin que les scripts, la CI et la documentation existants continuent de fonctionner. 3mcode ajoute :

| Variable | Rôle |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | Registre npm utilisé pour les vérifications de mise à jour (par défaut `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Exécuter un binaire 3mcode précis depuis le lanceur |

## Liens du projet

- Dépôt : <https://github.com/Luminessa3/3mcode>
- Versions : <https://github.com/Luminessa3/3mcode/releases>
- Journal des modifications : [CHANGELOG.md](./CHANGELOG.md)
- npm : <https://www.npmjs.com/package/@sam03/3mcode>
- Amont : <https://github.com/anomalyco/opencode>

## Licence

MIT, comme OpenCode. 3M OIcoder est un fork indépendant et n'est affilié ni à Anomaly ni à l'équipe OpenCode.
