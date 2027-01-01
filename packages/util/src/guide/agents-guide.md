# 3mcode 的 agent 怎么用

按 `Tab` 在主 agent 之间切换；任何 agent 都能用 `@名字` 被另一个 agent 当子任务调用（例如在 Build 里输入「@review 看一下这个改动」）。

| Agent | 适合干什么 | 特点 |
|---|---|---|
| **Build** | 日常开发，默认 | 按你的权限设置执行工具 |
| **Plan** | 动手前先出方案 | 只读：调研代码、拿不准的用 `question` 问你，产出分步计划（改哪些文件、风险、怎么验证），不等到你批准不动手 |
| **Deploy** | 部署到 TRAE 一键托管 | 内置首次引导，见 `/guide trae-deploy` |
| **Commit** | 把改动整理成提交 | 按仓库自己的风格写 Conventional Commit；**从不 push**，一个逻辑改动一个提交 |
| **Review** | 代码审查 | 不改文件；按严重度列出问题，给出 `文件:行号` 和修法 |
| **Security** | 安全审查 | 不改文件；只报实际可利用的问题：注入、越权、密钥泄露、SSRF、危险依赖，带利用路径和修法 |
| **Debug** | 修 bug | 先复现 → 用最便宜的实验验证假设 → 修根因 → 证明修好了 |
| **Test** | 写测试、修测试 | 按仓库自己的测试框架和约定；不靠删测试、跳测试变绿 |
| **Docs** | 写文档 | README / JSDoc / CHANGELOG，和代码一致，跟随仓库语言 |
| **OI** | 算法竞赛 | 分析数据范围、设计算法和复杂度、写 C++ 题解、和暴力对拍 |

还有几个隐藏的辅助 agent（General、Explore、Compaction、Title、Summary），由系统或命令调用，不用手动选。

## 用法示例

- `Tab` 切到 **Plan**：「想把登录改成 JWT，先给我方案」
- `/plan 把缓存层换成 Redis`：不切 agent 也能先走一遍规划，方案确认后再让它动手
- `Tab` 切到 **Commit**：「把现在的改动提交了」
- `Tab` 切到 **Review**：「审查一下这次 diff」
- 在 Build 里：「@debug 帮我查一下为什么登录接口返回 500，先复现」
- 在 Build 里：「@oi 看这道题，N ≤ 1e5，先给我思路和对拍」
- `@test 给 src/auth 补一下边界情况的测试`
- `@security 看一下这次登录相关的改动`
- `@commit 把现在的改动提交了`

## 小提示

- Review、Security、Plan 没有改文件的权限（edit / write 被禁用），可以放心让它跑；它们仍能执行只读的 shell 命令（`git diff`、`git log` 等）。
- Commit 不会 push、不会 amend、不会切分支，除非你明确要求。
- Plan 停在方案这一步；切回 Build（或用 `/plan`）说「按方案做」才会实施。
- `todowrite` 任务列表在 3mcode 里默认开启，长任务时能在界面上看到进度。