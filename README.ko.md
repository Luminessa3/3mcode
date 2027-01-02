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

**3M OIcoder**는 [OpenCode](https://github.com/anomalyco/opencode)(MIT)의 포크로, 터미널에서 실행되는 AI 코딩 에이전트입니다. `3mcode` 명령은 OpenCode의 전체 TUI, 서버, 플러그인 시스템, 공급자 생태계를 담고 있으며, 중국 개발자를 위한 독립 배포판으로 리브랜딩 및 튜닝되었습니다. GitHub Actions 워크플로가 매일 업스트림을 병합하고, 모든 검사가 통과했을 때만 npm에 릴리스합니다.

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

## 설치

```bash
npm install -g @sam03/3mcode
3mcode
```

플랫폼 패키지: `windows-x64`, `linux-x64`, `linux-arm64`, `macos-x64`, `macos-arm64`. 래퍼가 내 컴퓨터에 맞는 것을 선택합니다. `pnpm add -g @sam03/3mcode`, `bun install -g @sam03/3mcode`, `yarn global add @sam03/3mcode`도 작동합니다. 이 패키지에 스코프가 붙은 것은 npm 이름 심사에서 스코프 없는 `3mcode`가 `code`와 너무 비슷하다며 거부했기 때문이며, 실제로 입력하는 명령은 여전히 `3mcode`입니다. npm 11과 pnpm 10은 바이너리를 연결하는 postinstall을 실행하기 전에 먼저 묻습니다 — 어느 쪽이든 명령은 작동하며, 연결은 Node 시작을 한 번 줄여 줄 뿐입니다.

처음이신가요? `3mcode guide start`가 내장 설명서를 읽어 주고 키워드로도 주제를 찾아 주며(`3mcode guide 部署`), TUI에서는 `/guide <topic>`으로 에이전트가 주제별로 안내해 주고 `/guide <question>`은 사용법 질문에 바로 답해 줍니다.

```bash
3mcode guide                 # 모든 주제 나열
3mcode guide trae-deploy
```

| 주제 | 다루는 내용 |
| --- | --- |
| `start` | 설치, 모델 선택, 기본 탐색 및 일반 명령 |
| `config` | `opencode.json`: 파일 위치와 우선순위, 권한 규칙, Markdown으로 작성하는 사용자 지정 에이전트와 명령 |
| `mcp` | MCP 서버 추가, `{env:VAR}`로 키 전달, 문제 해결 |
| `trae-deploy` | TRAE 원클릭 배포: 런타임 컨텍스트 캡처, 배포, 흔한 오류 |
| `agents` | Build / Plan / Deploy / Commit / Review / Security / Debug / Test / Docs / OI 사용법 |
| `commands` | CLI 명령, TUI 슬래시 명령 및 바로 붙여넣을 수 있는 설정 스니펫 |
| `themes` | 네 가지 기본 테마, 다크/라이트 모드 및 사용자 지정 테마 |
| `ssh` | SSH로 원격 머신에서 작업: `3mcode ssh user@host --dir ~/app`, TUI는 여기에, 에이전트는 원격에 |
| `faq` | 포트 충돌, 업데이트, npm 스테이징 기간, 제거 |

## OpenCode와 다른 점

| 영역 | OpenCode | 3mcode |
| --- | --- | --- |
| 명령 | `opencode` | `3mcode` |
| 전역 디렉터리 | `~/.config/opencode`, `~/.local/share/opencode`, … | `~/.config/3mcode`, `~/.local/share/3mcode`, … |
| 업데이트 채널 | opencode.ai release API, Homebrew / WinGet / curl | `3mcode` npm 패키지 (`OPENCODE_UPDATE_REGISTRY`로 모든 레지스트리 사용 가능) |
| Doctor | — | `3mcode doctor`가 경로, 설정, 서비스, 공급자, 네트워크를 검사 |
| Guide | — | `3mcode guide`와 TUI의 `/guide`에 내장 중국어 설명서 포함 |
| 테마 | OpenCode의 카탈로그 | 카탈로그 위에 네 가지 3mcode 강조 테마(기본값 앰버) |
| 공급자 설정 | — | `3mcode setup`이 중국 친화적 공급자(智谱, DeepSeek, Kimi, 千问, MiniMax, 火山方舟, SiliconFlow)를 한 번에 설정 |
| 세션 내보내기 | JSON만 | JSON **및** Markdown (`3mcode session export --format markdown`) |
| 원격 작업 | 다른 머신에서 `serve` 실행, 수동 `ssh -L` 및 `OPENCODE_PASSWORD` 직접 전달 | `3mcode ssh user@host` 한 명령으로 터널을 열고 원격 서버를 시작해 TUI를 연결 |

두 도구는 나란히 설치할 수 있습니다: 3mcode는 자체 데이터베이스, 서비스 등록, 자격 증명, 설정을 유지하며 실행 중인 OpenCode 서비스와는 통신하지 않습니다.

## 에이전트

Tab 키로 기본 에이전트를 전환하며, `@name`으로 어느 에이전트든 서브에이전트로 호출할 수 있고, `/plan <request>`는 현재 에이전트에서 계획 흐름을 실행해 사용자가 승인한 뒤에만 구현합니다.

| 에이전트 | 역할 |
| --- | --- |
| **Build** | 기본값. 사용자의 권한 아래에서 도구를 실행합니다. |
| **Plan** | 읽기 전용. 코드를 탐색하고 사용자만 결정할 수 있는 것을 물은 뒤, 변경 전에 단계, 파일, 위험 요소와 각 단계를 검증하는 방법을 나열합니다. |
| **Deploy** | 내장 `trae-deploy` MCP를 통해 TRAE 원클릭 호스팅에 배포하고, 처음 사용하는 사용자를 설정 과정으로 안내합니다. |
| **Commit** | 논리적 변경 하나당 커밋 하나, 커밋 메시지는 저장소 자체 스타일을 따릅니다. 절대 푸시하지 않습니다. |
| **Review** | diff, 파일 또는 PR에 대한 읽기 전용 리뷰: `file:line`과 수정안이 포함된 우선순위별 발견 사항. |
| **Security** | 읽기 전용 보안 리뷰: 실제로 악용 가능한 문제(인젝션, 인가, 비밀값 노출, SSRF, 의존성)만 다루며, 각 항목에 공격 경로와 수정안을 제시합니다. |
| **Debug** | 버그를 재현하고, 가설을 검증하고, 원인을 고치고, 수정을 입증합니다. |
| **Test** | 저장소의 테스트 러너와 관례에 맞춰 테스트를 작성하며, 깨진 테스트를 숨기지 않고 복구합니다. |
| **Docs** | 코드와 저장소 언어에 맞는 README, JSDoc, CHANGELOG 내용. |
| **OI** | 경쟁 프로그래밍: 제약 조건, 복잡도가 명시된 알고리즘, C++ 풀이, 브루트 포스와의 대조 테스트. |
| **Translate** | 문서, 주석, UI 문자열, 메시지의 중국어↔영어 번역; 코드, 식별자, 서식은 그대로 유지합니다. |
| **Explain** | 코드, diff, 오류 또는 아키텍처를 사용자의 언어로 `file:line` 참조와 함께 읽기 전용으로 설명합니다. |
| **Refactor** | 동작을 유지하는 리팩터링: 먼저 테스트로 동작을 고정한 뒤, 작고 테스트된 단계로 진행합니다. |
| **Perf** | 먼저 측정하고, 프로파일링하고, 지배적인 비용을 바꾸고, 이전과 이후를 보고합니다. |
| **Release** | 저장소 고유의 형식으로 CHANGELOG 항목과 릴리스 노트를 작성합니다. 절대 태그를 붙이거나 발행하지 않습니다. |

`todowrite` 작업 목록은 기본적으로 켜져 있습니다.

## TRAE 원클릭 배포

`trae-deploy` MCP 서버는 기본 내장되어 있습니다(도구 25개). 로컬에 설치된 TRAE IDE의 로그인을 재사용하므로 키나 토큰이 필요 없습니다. 배포 CLI는 Trae 채팅 세션이 제공하는 `TRAE_*` 런타임 컨텍스트가 필요하므로, 한 번 캡처하세요:

```bash
3mcode trae context          # TRAE를 열고 도구를 사용한 대화가 있는 상태에서 실행
3mcode trae context --status
```

찾은 내용이 없으면 TRAE를 열어 AI에게 「请确认部署功能已登录可用」라고 말한 뒤 명령을 다시 실행하세요. 에이전트는 내장 `trae-deploy` 스킬에 따라 첫 실행 안내를 제공하며, 일시 중지/재개/삭제/롤백을 파괴적 작업으로 취급합니다.

## 테마

3mcode는 네 가지 강조 테마를 제공하며 각각 다크 및 라이트 변형이 있고, 모든 OpenCode 테마도 유지합니다:

| 테마 | 강조색 | 비고 |
| --- | --- | --- |
| `3mcode-amber` | 따뜻한 앰버 | **기본값.** 경고가 노란색으로 옮겨져 둘이 구분됨 |
| `3mcode-sky` | 하늘색 | `info`에도 색을 입히며 성공/경고/오류 색과 겹치지 않음 |
| `3mcode-sakura` | 벚꽃 분홍 | 오류 빨강에서 벗어나도록 조정 |
| `3mcode-spring` | 봄 초록 | 성공 초록이 아닌 민트색 |

```bash
3mcode theme list                 # 모든 테마 표시, 현재 테마에 표시
3mcode theme 3mcode-sky           # 전환
3mcode theme 3mcode-amber --mode dark
```

TUI 안에서는 같은 목록이 `Ctrl+P` → **Theme** 아래에 있습니다. 사용자 지정 테마는 여전히 `~/.config/3mcode/themes/*.json`과 `.opencode/themes/`에서 로드됩니다.

## 명령

```
3mcode [directory]            터미널 UI 시작
3mcode run "message"          메시지와 함께 실행 후 종료
3mcode setup [provider]       공급자 연결 및 기본 모델 선택
3mcode doctor                 환경 검사: 경로, 설정, 서비스, 공급자, 네트워크
3mcode guide [topic]          내장 설명서 읽기
3mcode ssh [user@host]        SSH로 원격 머신에서 작업: TUI는 여기 그대로, 에이전트는 원격에서 실행
3mcode theme <name>           테마 전환; 3mcode theme list로 모든 테마 표시
3mcode trae context           TRAE 배포 컨텍스트 캡처 (Windows)
3mcode session export --format markdown <session>
3mcode auth login             OpenCode가 지원하는 75개 이상 공급자 중 하나 연결
3mcode mcp add …              MCP 서버 추가
3mcode upgrade                최신 3mcode로 업그레이드
3mcode --help                 그 밖의 모든 것
```

나머지는 [OpenCode 문서](https://opencode.ai/docs/)에 설명된 대로 동작합니다: `opencode.json` 프로젝트 및 전역 설정, 에이전트, 명령, 스킬, 플러그인, MCP 서버, 테마, 키 바인딩.

## 공급자

`3mcode setup`은 엄선된 프리셋을 제공하고 API 키와 합리적인 기본 모델을 기록합니다:

```
3mcode setup zhipuai          智谱 GLM (open.bigmodel.cn)
3mcode setup deepseek         DeepSeek
3mcode setup moonshot         Kimi (moonshot.ai)
3mcode setup dashscope        通义千问 (DashScope)
3mcode setup minimax          MiniMax
3mcode setup volcengine      火山方舟
3mcode setup siliconflow     SiliconFlow
```

인자 없이 `3mcode setup`을 실행해 목록에서 고르거나, `3mcode auth login`으로 전체 공급자 카탈로그를 이용하세요.

## 업데이트

`3mcode upgrade`는 설치할 때 사용한 패키지 관리자로 npm에서 최신 `3mcode`를 설치합니다. 미러를 사용하려면 `OPENCODE_UPDATE_REGISTRY`를 설정하세요:

```bash
OPENCODE_UPDATE_REGISTRY=https://registry.npmmirror.com 3mcode upgrade
```

자동 업데이트 확인은 OpenCode와 동일한 `update` 정책(`opencode.json`의 `disable` / `notify` / `auto`)을 따르며 `OPENCODE_DISABLE_AUTOUPDATE=1`을 존중합니다.

## 환경 변수

모든 `OPENCODE_*` 변수는 기존 스크립트, CI, 문서가 계속 동작하도록 이름을 유지합니다. 3mcode는 다음을 추가합니다:

| 변수 | 용도 |
| --- | --- |
| `OPENCODE_UPDATE_REGISTRY` | 업데이트 확인에 사용하는 npm 레지스트리 (기본값 `https://registry.npmjs.org`) |
| `OPENCODE_BIN_PATH` | 런처에서 특정 3mcode 바이너리 실행 |

## 프로젝트 링크

- 저장소: <https://github.com/Luminessa3/3mcode>
- 릴리스: <https://github.com/Luminessa3/3mcode/releases>
- 변경 로그: [CHANGELOG.md](./CHANGELOG.md)
- npm: <https://www.npmjs.com/package/@sam03/3mcode>
- 업스트림: <https://github.com/anomalyco/opencode>

## 라이선스

MIT, OpenCode와 동일. 3M OIcoder는 독립적인 포크이며 Anomaly, 즉 OpenCode 팀과 제휴 관계가 없습니다.
