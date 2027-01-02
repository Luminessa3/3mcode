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

**3M OIcoder** es un fork de [OpenCode](https://github.com/anomalyco/opencode) (MIT) — un agente de programación con IA que vive en tu terminal. El comando `3mcode` incluye la TUI completa de OpenCode, el servidor, el sistema de plugins y el ecosistema de proveedores, con nueva marca y ajustado como una distribución independiente para desarrolladores chinos. Un flujo de trabajo de GitHub Actions fusiona los cambios upstream cada día y publica en npm solo cuando pasan todas las comprobaciones.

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

## Instalación

```bash
npm install -g @sam03/3mcode
3mcode
```

Paquetes de plataforma: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. El wrapper elige el que coincide con tu máquina; `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode` y `yarn global add @sam03/3mcode` también funcionan. El paquete tiene scope porque la revisión de nombres de npm rechazó un `3mcode` sin scope por ser demasiado parecido a `code`; el comando que escribes sigue siendo `3mcode`. npm 11 y pnpm 10 preguntan antes de ejecutar el postinstall que enlaza el binario — el comando funciona de ambos modos, el enlace solo ahorra un arranque de Node.

¿Nuevo por aquí? `3mcode guide start` lee el manual integrado; una palabra clave encuentra un tema (`3mcode guide 部署`); en la TUI, `/guide <topic>` hace que el agente te guíe por un tema, y `/guide <question>` responde directamente a una pregunta de cómo hacer algo.

```bash
3mcode guide                 # listar todos los temas
3mcode guide trae-deploy
```

| Tema | Contenido |
| --- | --- |
| `start` | Instalación, elección de modelo, navegación básica y comandos habituales |
| `config` | `opencode.json`: dónde viven los archivos y cuál gana, reglas de permisos, agentes y comandos personalizados en Markdown |
| `mcp` | Añadir servidores MCP, pasar claves con `{env:VAR}`, resolución de problemas |
| `trae-deploy` | Despliegue en un clic de TRAE: captura del contexto de ejecución, despliegue, errores comunes |
| `agents` | Cómo usar Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI |
| `commands` | Comandos de CLI, comandos con barra de la TUI y fragmentos de configuración listos para pegar |
| `themes` | Los cuatro temas integrados, modos claro/oscuro y temas personalizados |
| `ssh` | Trabaja en una máquina remota por SSH: `3mcode ssh user@host --dir ~/app`, con la TUI aquí y el agente allí |
| `faq` | Conflictos de puertos, actualización, la ventana de staging de npm, desinstalación |

## Qué se diferencia de OpenCode

| Área | OpenCode | 3mcode |
| --- | --- | --- |
| Comando | `opencode` | `3mcode` |
| Directorios globales | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| Canal de actualización | API de releases de opencode.ai, Homebrew / WinGet / curl | el paquete npm `3mcode` (cualquier registro vía `OPENCODE_UPDATE_REGISTRY`) |
| Doctor | — | `3mcode doctor` comprueba rutas, configuración, servicio, proveedores y red |
| Guide | — | `3mcode guide` y `/guide` de la TUI incluyen un manual integrado en chino |
| Temas | El catálogo de OpenCode | Cuatro temas de acento de 3mcode (ámbar por defecto) además del catálogo |
| Configuración de proveedores | — | `3mcode setup` configura en un paso proveedores adaptados a China (智谱、DeepSeek、Kimi、千问、MiniMax、火山方舟、SiliconFlow) |
| Exportación de sesión | solo JSON | JSON **y** Markdown (`3mcode session export --format markdown`) |
| Trabajo remoto | `serve` en la otra máquina, un `ssh -L` manual y `OPENCODE_PASSWORD` a mano | `3mcode ssh user@host` abre el túnel, arranca el servidor remoto y conecta la TUI en un solo comando |

Ambas herramientas pueden instalarse en paralelo: 3mcode mantiene su propia base de datos, registro de servicio, credenciales y configuración, y nunca se comunica con un servicio OpenCode en ejecución.

## Agentes

Tab alterna entre los agentes principales; `@name` invoca a cualquiera de ellos como subagente; `/plan <request>` ejecuta el flujo de planificación en el agente actual y solo implementa después de que lo apruebes.

| Agente | Qué hace |
| --- | --- |
| **Build** | Predeterminado. Ejecuta herramientas según tus permisos. |
| **Plan** | Solo lectura. Explora el código, pregunta lo que solo tú puedes decidir y enumera pasos, archivos, riesgos y cómo verificar cada paso antes de que cambie nada. |
| **Deploy** | Despliega en el hosting en un clic de TRAE mediante el MCP `trae-deploy` integrado y guía a un usuario primerizo en la configuración. |
| **Commit** | Un commit por cambio lógico, con un mensaje en el estilo propio del repositorio. Nunca hace push. |
| **Review** | Revisión de solo lectura de un diff, archivos o una PR: hallazgos ordenados por prioridad con `file:line` y una corrección. |
| **Security** | Revisión de seguridad de solo lectura: solo hallazgos explotables (inyección, autorización, secretos, SSRF, dependencias), cada uno con la ruta de ataque y una corrección. |
| **Debug** | Reproduce un error, prueba hipótesis, corrige la causa y demuestra la corrección. |
| **Test** | Escribe pruebas con el runner y las convenciones del repositorio; repara pruebas rotas sin ocultarlas. |
| **Docs** | Contenido de README, JSDoc y CHANGELOG que coincide con el código y el idioma del repositorio. |
| **OI** | Programación competitiva: restricciones, algoritmo con complejidad, solución en C++, 对拍 contra una fuerza bruta. |
| **Translate** | Chino↔inglés para documentación, comentarios, textos de interfaz y mensajes; el código, los identificadores y el formato quedan intactos. |
| **Explain** | Recorrido de solo lectura de código, un diff, un error o una arquitectura en tu idioma, con referencias `file:line`. |
| **Refactor** | Refactorización que preserva el comportamiento: lo fija primero con pruebas y luego da pasos pequeños y probados. |
| **Perf** | Mide primero, genera el perfil, cambia el costo dominante e informa el antes y el después. |
| **Release** | Entradas de changelog y notas de lanzamiento en el formato propio del repositorio. Nunca crea etiquetas ni publica. |

La lista de tareas `todowrite` está activada de forma predeterminada.

## Despliegue en un clic de TRAE

El servidor MCP `trae-deploy` está integrado (25 herramientas). Reutiliza el inicio de sesión de un IDE TRAE instalado localmente: sin claves ni tokens. La CLI de despliegue necesita el contexto de ejecución `TRAE_*` que proporciona una sesión de chat de Trae; captúralo una vez:

```bash
3mcode trae context          # con TRAE abierto y un chat que haya usado sus herramientas
3mcode trae context --status
```

Si no se encuentra nada, abre TRAE, dile a su IA 「请确认部署功能已登录可用」 y ejecuta el comando de nuevo. El agente sigue la skill `trae-deploy` integrada para la guía inicial y trata pausar/reanudar/eliminar/revertir como operaciones destructivas.

## Temas

3mcode incluye cuatro temas de acento, cada uno en variante oscura y clara, y conserva todos los temas de OpenCode:

| Tema | Acento | Notas |
| --- | --- | --- |
| `3mcode-amber` | Ámbar cálido | **Predeterminado.** La advertencia pasa a amarillo para que ambos sigan siendo distintos |
| `3mcode-sky` | Azul cielo | También tiñe `info`; se mantiene lejos de éxito/advertencia/error |
| `3mcode-sakura` | Rosa sakura | Desplazado lejos del rojo de error |
| `3mcode-spring` | Verde primavera | Menta en lugar del verde de éxito |

```bash
3mcode theme list                 # todos los temas, el actual marcado
3mcode theme 3mcode-sky           # cambiar
3mcode theme 3mcode-amber --mode dark
```

Dentro de la TUI, la misma lista está en `Ctrl+P` → **Theme**. Los temas personalizados se siguen cargando desde `~/.config/3mcode/themes/*.json` y `.opencode/themes/`.

## Comandos

```
3mcode [directory]            Inicia la interfaz de terminal
3mcode run "message"         Ejecuta con un mensaje y sale
3mcode setup [provider]      Conecta un proveedor y elige un modelo predeterminado
3mcode doctor                Comprueba el entorno: rutas, configuración, servicio, proveedores, red
3mcode guide [topic]         Lee el manual integrado
3mcode ssh [user@host]       Trabaja en una máquina remota por SSH: la TUI se queda aquí, el agente se ejecuta allí
3mcode theme <name>          Cambia de tema; 3mcode theme list muestra todos los temas
3mcode trae context          Captura el contexto de despliegue de TRAE (Windows)
3mcode session export --format markdown <session>
3mcode auth login            Conecta cualquiera de los más de 75 proveedores que admite OpenCode
3mcode mcp add …             Añade servidores MCP
3mcode upgrade               Actualiza a la última versión de 3mcode
3mcode --help                Todo lo demás
```

Todo lo demás funciona como se documenta en la [documentación de OpenCode](https://opencode.ai/docs/): configuración de proyecto y global `opencode.json`, agentes, comandos, skills, plugins, servidores MCP, temas y atajos de teclado.

## Proveedores

`3mcode setup` ofrece preajustes seleccionados y escribe la clave de API junto con un modelo predeterminado razonable:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

Ejecuta `3mcode setup` sin argumentos para elegir de una lista, o `3mcode auth login` para el catálogo completo de proveedores.

## Actualización

`3mcode upgrade` instala la versión más reciente de `3mcode` desde npm con el gestor de paquetes que lo instaló. Establece `OPENCODE_UPDATE_REGISTRY` para usar un espejo:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

Las comprobaciones automáticas de actualización siguen la misma política `update` que OpenCode (`disable` / `notify` / `auto` en `opencode.json`) y respetan `OPENCODE_DISABLE_AUTOUPDATE=1`.

## Variables de entorno

Todas las variables `OPENCODE_*` conservan sus nombres para que los scripts, la CI y la documentación existentes sigan funcionando. 3mcode añade:

| Variable | Propósito |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | Registro npm usado para las comprobaciones de actualización (por defecto `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | Ejecutar un binario concreto de 3mcode desde el lanzador |

## Enlaces del proyecto

- Repositorio: <https://github.com/Luminessa3/3mcode>
- Versiones: <https://github.com/Luminessa3/3mcode/releases>
- Registro de cambios: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- Upstream: <https://github.com/anomalyco/opencode>

## Licencia

MIT, igual que OpenCode. 3M OIcoder es un fork independiente y no está afiliado a Anomaly ni al equipo de OpenCode.
