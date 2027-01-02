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

**3M OIcoder** é um fork do [OpenCode](https://github.com/anomalyco/opencode) (MIT) — um agente de programação com IA que vive no seu terminal. O comando `3mcode` traz a TUI completa do OpenCode, o servidor, o sistema de plugins e o ecossistema de provedores, com nova marca e ajustado como uma distribuição independente para desenvolvedores chineses. Um workflow do GitHub Actions faz merge do upstream todos os dias e só publica no npm quando todas as verificações passam.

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

## Instalação

```bash
npm install -g @sam03/3mcode
3mcode
```

Pacotes por plataforma: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. O wrapper escolhe o que corresponde à sua máquina; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` e `yarn global add @sam03/3mcode` também funcionam. O pacote tem escopo porque a revisão de nomes do npm rejeitou um `3mcode` sem escopo por ser parecido demais com `code`; o comando que você digita continua sendo `3mcode`. O npm 11 e o pnpm 10 perguntam antes de executar o postinstall que cria o link do binário — o comando funciona de qualquer forma, o link só economiza uma inicialização do Node.

Novo por aqui? `3mcode guide start` lê o manual integrado; uma palavra-chave encontra um tópico (`3mcode guide 部署`); na TUI, `/guide <topic>` faz o agente conduzir você por um tópico, e `/guide <question>` responde diretamente a uma pergunta de como fazer.

```bash
3mcode guide                 # lista todos os tópicos
3mcode guide trae-deploy
```

| Tópico | O que cobre |
| --- | --- |
| `start` | Instalação, escolha de um modelo, navegação básica e comandos comuns |
| `config` | `opencode.json`: onde ficam os arquivos e qual prevalece, regras de permissão, agentes e comandos personalizados em Markdown |
| `mcp` | Adicionar servidores MCP, passar chaves com `{env:VAR}`, solução de problemas |
| `trae-deploy` | Implantação com um clique do TRAE: captura do contexto de execução, implantação, erros comuns |
| `agents` | Como usar Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | Comandos de CLI, comandos com barra da TUI e trechos de configuração prontos para colar |
| `themes` | Os quatro temas integrados, modos escuro/claro e temas personalizados |
| `ssh` | Trabalhar em uma máquina remota via SSH: `3mcode ssh user@host --dir ~/app`, com a TUI aqui e o agente lá |
| `faq` | Conflitos de porta, atualização, a janela de staging do npm, desinstalação |

## O que difere do OpenCode

| Área | OpenCode | 3mcode |
| --- | --- | --- |
| Comando | `opencode` | `3mcode` |
| Diretórios globais | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Canal de atualização | API de releases do opencode.ai, Homebrew / WinGet / curl | o pacote npm `3mcode` (qualquer registry via `OPENCODE_UPDATE_REGISTRY`) |
| Doctor | — | `3mcode doctor` verifica caminhos, configuração, serviço, provedores e rede |
| Guide | — | `3mcode guide` e o `/guide` da TUI trazem um manual integrado em chinês |
| Temas | O catálogo do OpenCode | Quatro temas de destaque do 3mcode (âmbar como padrão) além do catálogo |
| Configuração de provedores | — | `3mcode setup` configura em um passo provedores adaptados à China (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) |
| Exportação de sessão | apenas JSON | JSON **e** Markdown (`3mcode session export --format markdown`) |
| Trabalho remoto | `serve` na outra máquina, um `ssh -L` manual e `OPENCODE_PASSWORD` passado à mão | `3mcode ssh user@host` abre o túnel, inicia o servidor remoto e conecta a TUI em um só comando |

As duas ferramentas podem ser instaladas lado a lado: o 3mcode mantém seu próprio banco de dados, registro de serviço, credenciais e configuração, e nunca se comunica com um serviço OpenCode em execução.

## Agentes

Tab alterna entre os agentes principais; `@name` chama qualquer um deles como subagente; `/plan <request>` executa o fluxo de planejamento no agente atual e só implementa depois da sua aprovação.

| Agente | O que faz |
| --- | --- |
| **Build** | Padrão. Executa ferramentas conforme suas permissões. |
| **Plan** | Somente leitura. Explora o código, pergunta o que só você pode decidir e lista passos, arquivos, riscos e como verificar cada passo antes que qualquer coisa mude. |
| **Deploy** | Implanta na hospedagem com um clique do TRAE por meio do MCP `trae-deploy` integrado e orienta um usuário de primeira viagem na configuração. |
| **Commit** | Um commit por alteração lógica, com mensagem no estilo próprio do repositório. Nunca faz push. |
| **Review** | Revisão somente leitura de um diff, arquivos ou PR: achados ordenados por prioridade com `file:line` e uma correção. |
| **Security** | Revisão de segurança somente leitura: apenas achados exploráveis (injeção, autorização, segredos, SSRF, dependências), cada um com o caminho do ataque e uma correção. |
| **Debug** | Reproduz um bug, testa hipóteses, corrige a causa e comprova a correção. |
| **Test** | Escreve testes com o runner e as convenções do repositório; conserta testes quebrados sem escondê-los. |
| **Docs** | Conteúdo de README, JSDoc e CHANGELOG que corresponde ao código e ao idioma do repositório. |
| **OI** | Programação competitiva: restrições, algoritmo com complexidade, solução em C++, 对拍 contra uma força bruta. |
| **Translate** | Chinês↔inglês para docs, comentários, textos de UI e mensagens; código, identificadores e formatação permanecem intactos. |
| **Explain** | Passo a passo somente leitura de código, um diff, um erro ou uma arquitetura no seu idioma, com referências `file:line`. |
| **Refactor** | Refatoração que preserva o comportamento: primeiro fixa o comportamento com testes, depois dá passos pequenos e testados. |
| **Perf** | Mede primeiro, faz o profiling, altera o custo dominante e relata o antes e o depois. |
| **Release** | Entradas de changelog e notas de lançamento no formato próprio do repositório. Nunca cria tags nem publica. |

A lista de tarefas `todowrite` vem ativada por padrão.

## Implantação com um clique do TRAE

O servidor MCP `trae-deploy` é integrado (25 ferramentas). Ele reaproveita o login de uma IDE TRAE instalada localmente — sem chaves nem tokens. A CLI de implantação precisa do contexto de execução `TRAE_*` que uma sessão de chat do Trae fornece; capture-o uma vez:

```bash
3mcode trae context          # com o TRAE aberto e um chat que já tenha usado as ferramentas dele
3mcode trae context --status
```

Se nada for encontrado, abra o TRAE, diga à IA dele 「请确认部署功能已登录可用」 e execute o comando novamente. O agente segue a skill `trae-deploy` integrada para o guia de primeira execução e trata pausar/retomar/excluir/reverter como destrutivos.

## Temas

O 3mcode traz quatro temas de destaque, cada um em variante escura e clara, e mantém todos os temas do OpenCode:

| Tema | Destaque | Observações |
| --- | --- | --- |
| `3mcode-amber` | Âmbar quente | **Padrão.** O aviso passa para amarelo para que os dois continuem distintos |
| `3mcode-sky` | Azul-céu | Também tinge `info`; mantém-se longe de sucesso/aviso/erro |
| `3mcode-sakura` | Rosa sakura | Deslocado para longe do vermelho de erro |
| `3mcode-spring` | Verde primavera | Menta em vez do verde de sucesso |

```bash
3mcode theme list                 # todos os temas, o atual marcado
3mcode theme 3mcode-sky           # trocar
3mcode theme 3mcode-amber --mode dark
```

Dentro da TUI, a mesma lista fica em `Ctrl+P` → **Theme**. Temas personalizados continuam sendo carregados de `~/.config/3mcode/themes/*.json` e `.opencode/themes/`.

## Comandos

```
3mcode [directory]            Inicia a interface de terminal
3mcode run "message"         Executa com uma mensagem e sai
3mcode setup [provider]      Conecta um provedor e escolhe um modelo padrão
3mcode doctor                Verifica o ambiente: caminhos, configuração, serviço, provedores, rede
3mcode guide [topic]         Lê o manual integrado
3mcode ssh [user@host]       Trabalhe em uma máquina remota via SSH: a TUI fica aqui, o agente roda lá
3mcode theme <name>          Troca de tema; 3mcode theme list mostra todos os temas
3mcode trae context          Captura o contexto de implantação do TRAE (Windows)
3mcode session export --format markdown <session>
3mcode auth login            Conecta qualquer um dos 75+ provedores que o OpenCode suporta
3mcode mcp add …             Adiciona servidores MCP
3mcode upgrade               Atualiza para a versão mais recente do 3mcode
3mcode --help                Todo o resto
```

Todo o resto funciona como documentado na [documentação do OpenCode](https://opencode.ai/docs/): configuração de projeto e global `opencode.json`, agentes, comandos, skills, plugins, servidores MCP, temas e atalhos de teclado.

## Provedores

`3mcode setup` oferece predefinições selecionadas e grava a chave de API mais um modelo padrão sensato:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Execute `3mcode setup` sem argumentos para escolher em uma lista, ou `3mcode auth login` para o catálogo completo de provedores.

## Atualização

`3mcode upgrade` instala o `3mcode` mais recente do npm com o gerenciador de pacotes que o instalou. Defina `OPENCODE_UPDATE_REGISTRY` para usar um espelho:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

As verificações automáticas de atualização seguem a mesma política `update` do OpenCode (`disable` / `notify` / `auto` em `opencode.json`) e respeitam `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Variáveis de ambiente

Todas as variáveis `OPENCODE_*` mantêm seus nomes para que scripts, CI e documentação existentes continuem funcionando. O 3mcode adiciona:

| Variável | Finalidade |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | Registry npm usado nas verificações de atualização (padrão `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Executa um binário específico do 3mcode a partir do launcher |

## Links do projeto

- Repositório: <https://github.com/Luminessa3/3mcode>
- Releases: <https://github.com/Luminessa3/3mcode/releases>
- Changelog: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## Licença

MIT, como o OpenCode. O 3M OIcoder é um fork independente e não é afiliado à Anomaly nem à equipe do OpenCode.
