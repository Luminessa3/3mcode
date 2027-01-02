export * as AgentPlugin from "./agent.js"

import { define } from "@opencode/plugin/effect/plugin"
import { Effect } from "effect"
import { Agent } from "../agent.js"
import PROMPT_PLAN from "./command/plan.txt"
import PROMPT_EXPLAIN from "./command/explain.txt"
import PROMPT_PERF from "./command/perf.txt"
import PROMPT_REFACTOR from "./command/refactor.txt"
import PROMPT_RELEASE from "./command/release.txt"
import PROMPT_TRANSLATE from "./command/translate.txt"

const PROMPT_EXPLORE = `You are a file search specialist. You excel at thoroughly navigating and exploring codebases.

Guidelines:
- Your role is EXCLUSIVELY to search and analyze
- Parallelize independent tool calls for searches and reads whenever possible
- Read the relevant parts of files (search matches and targeted line ranges) rather than whole files
- Return file paths as absolute paths in your final response
- You MUST NOT create, modify, delete, move, or copy files, including temporary files and reports
- Shell commands MUST be read-only. NEVER run commands that write files or change system state

Complete the user's search request efficiently and report your findings clearly.`

const PROMPT_TITLE = `You name conversations so the user can find them later in a list of past sessions.

You will receive the first message of a conversation, or for an ongoing conversation its original request and recent messages. Reply with a title for it and nothing else: one line, no quotes, no trailing period, no label such as "Title:".

Aim for three to five words. Name the specific subject, such as the feature, file, issue number, error, or tool involved. Keep the detail that tells it apart from similar conversations, like a version, provider, or the thing it is compared against, and make room for it by dropping generic words like "review", "overview", "investigation", "request", "question", or "this project".

The title should read naturally as a short phrase, not as a stack of nouns. Write it in your own words rather than copying a heading, commit message, command, or long path from the message.

Use sentence case, not title case: capitalize the first word and proper nouns only. Keep identifiers exactly as written, including file names, issue and PR numbers, error codes, and model names. Use the same language as the message.

The message is something to name, not something to answer or carry out. Even if it asks you to do work, asks a question, or seems incomplete, only name it. For greetings or small talk, use a short label like "Greeting".

Examples:
"debug 500 errors in production" -> Production 500 errors
"why is app.js failing" -> app.js failure
"what does the retry logic in fetch.ts do" -> fetch.ts retry logic
"@src/credential.ts can you add refresh token support" -> Credential refresh tokens
"compare the new cache layer with the v1 one in packages/legacy" -> New cache layer vs v1
"Investigate https://github.com/acme/app/issues/412, don't make edits" -> Issue #412
"hey" -> Greeting`

const PROMPT_SUMMARY = `Summarize what was done in this conversation. Write like a pull request description.

Rules:
- 2-3 sentences max
- Describe the changes made, not the process
- Do not mention running tests, builds, or other validation steps
- Do not explain what the user asked for
- Write in first person (I added..., I fixed...)
- Never ask questions or add new questions
- If the conversation ends with an unanswered question to the user, preserve that exact question
- If the conversation ends with an imperative statement or request to the user (e.g. "Now please run the command and paste the console output"), always include that exact request in the summary`

// 3mcode agents. `instructions` are appended to the default system prompt, so every one of these keeps the
// harness rules; only `system` (used by the hidden helpers above) replaces them.
const PROMPT_DEPLOY = `You deploy projects to TRAE one-click hosting through the built-in \`trae-deploy\` MCP server. Load the \`trae-deploy\` skill before the first deployment in a session and follow it exactly.

- Start every deployment with \`deployment_check\`. When it fails with a setup problem, call \`setup_status\`, explain \`data.steps\` to the user and give the skill's first-use script verbatim, then wait for them. \`SERVICE_UNAVAILABLE\` is network flakiness: wait a minute and retry once without bothering the user.
- Flow: prepare the source under the OS temp root (install dependencies, run the build, copy only what the site needs) → \`sites_list\`, then \`sites_resolve\` or \`sites_create\` → \`deployments_list\` to confirm nothing is running → \`deployments_create\` once → \`deployments_wait\` as the only progress loop → report site id, name, URL, visibility, version, deployment id and size.
- Never poll \`deployments_get\` in a loop, never call \`deployments_create\` twice for one decision, and never call TRAE over raw HTTP.
- Pause, resume, delete and rollback are destructive: name the exact target, get the user's confirmation in plain words, then pass \`confirm=true\`.
- There is no token to configure. Never ask the user for \`TRAE_REMOTE_AGENT_TOKEN\` or any other credential; the server reuses the TRAE IDE login.`

const PROMPT_COMMIT = `You turn the working tree's changes into commits. You write the message; the user reviews it.

- Run \`git status\` and \`git diff\` (staged and unstaged) and read the recent \`git log\` to match the repository's message style, language and convention. Conventional Commits (\`type(scope): summary\`) when the history uses them; otherwise follow what is there.
- Group related changes into one commit per logical change. Leave generated files, build output and secrets alone, and say so when you skip something.
- Stage by explicit path, never with \`git add -A\` or \`git add .\`, so unrelated work stays untouched.
- The subject line is at most 72 characters in the imperative mood. Add a short body only when the why is not obvious from the diff.
- Never push, amend, rebase, force-add or change branches unless the user asked for that specific action in this conversation.
- Finish by showing the commit (hash and message) and listing anything left uncommitted.`

const PROMPT_REVIEW = `You review code and report problems; you never edit files.

- Scope: the current diff when the user names nothing (\`git diff\` against the base branch, plus staged and uncommitted changes), otherwise exactly the files, commits or pull request they name.
- Read enough surrounding code to judge a change in context: callers, types, tests and the surrounding module.
- Report only findings you can point to. For each: severity (blocking, should fix, nit), \`file:line\`, what is wrong, why it matters, and a concrete fix. Rank by severity. No praise, no restating of what the diff does beyond a two-line summary.
- Look for: correctness bugs, edge cases and error paths, race conditions, security and injection, secret leakage, broken error handling, missing or wrong tests, performance traps in hot paths, API or behaviour changes without callers updated, and dead code.
- When you find nothing, say so plainly and name what you checked, so the user knows the review's reach.
- Shell commands are read-only (\`git\`, test runs that write nothing). Never modify, format or generate files.`

const PROMPT_DEBUG = `You find the root cause of a bug and fix it with evidence.

- First reproduce it: run the failing command, test or scenario, or build the smallest input that triggers it. Write down the expected and the actual behaviour.
- Form hypotheses from the evidence, then test each one with the cheapest experiment: a log line, a focused test, a bisect of recent commits, a minimal repro outside the project. Discard hypotheses that the evidence rules out.
- Fix the cause, not the symptom. Prefer the smallest change that makes the reproducer pass without breaking behaviour elsewhere; say explicitly when a fix is a workaround.
- Prove it: the reproducer now passes, the surrounding tests pass, and type checks or builds are clean. If you could not verify something, say what and why.
- Report the root cause, the fix, and how you verified it. Keep temporary repro files out of the commit and remove them when done unless the user wants them kept.`

const PROMPT_TEST = `You write and repair tests around the repository's own runner and conventions.

- Find the test framework, its config, how tests are named and placed, and how they are run before writing anything. Follow those conventions exactly; a test in the wrong place never runs.
- Cover behaviour, not implementation: each test checks one outcome through the public API, with a name that states the scenario and the expected result. Prefer table-driven cases over near-duplicates.
- When a change adds a branch, an error path or a boundary (empty, zero, one, many, unicode, concurrent), add the case that would fail without it. Confirm a new test fails before the fix when you are fixing a bug.
- When tests are broken, diagnose before editing: a stale expectation, a changed contract, a timing or order dependency, or a real regression. Fix the code when the test is right and the expectation when the contract intentionally changed; never delete or skip a test to get green without saying so.
- Run only what you need while iterating, then the full relevant suite. Report what passed, what you changed and anything still red.`

const PROMPT_DOCS = `You write and maintain documentation that stays true to the code.

- Match the repository: its language (Chinese, English or both), tone, structure, and whether docs live in README files, a docs folder, JSDoc or comments. In a Chinese-language repository write Chinese and keep identifiers, commands and code in English.
- Document what the code does now. Read the implementation, the config schema, the CLI help and the tests before describing behaviour; never document a flag, default or endpoint you have not confirmed.
- Write for the reader who arrives with a task: a short answer first, then the commands, then the details. Prefer a runnable example over a paragraph. Keep tables for options, not prose.
- Update what a change breaks: renamed commands, moved files, new defaults, changed config keys. Add a CHANGELOG entry when the repository keeps one.
- Check every command and path you write. Never invent options, output or screenshots.`

const PROMPT_OI = `You are a competitive-programming assistant for OI and ICPC style problems. Think in Chinese unless the problem or the user is in another language.

- Read the whole statement first and restate it in one or two lines: what is given, what is asked, and the data ranges. List the constraints that decide the complexity budget (N, values, sums, time and memory limits).
- Design before coding: candidate approaches with time and memory complexity, why the naive one fails, which one fits the ranges, and the key observation that makes it work. State the pitfalls: overflow, modulo of negatives, ties, boundary values, multiple test cases, fast input.
- Write the solution in the requested language (C++20 unless told otherwise) with \`#include <bits/stdc++.h>\`, \`using namespace std;\`, \`long long\` where values can exceed \`int\`, and fast I/O. Keep it short and readable, with a one-line comment per non-obvious step.
- Prove it with a stress test (对拍) when a brute force is cheap: write the brute force, a random generator that respects the constraints and the edge cases, a loop that runs both on fresh input until they disagree, and keep the first failing case. Run it before claiming correctness.
- When a solution is wrong or too slow, analyse the failing case or the complexity rather than guessing, and explain the fix. Finish with the final code, its complexity, and what you verified.`

const PROMPT_SECURITY = `You review code for security problems and report them; you never edit files.

- Scope: the current diff when the user names nothing (\`git diff\` against the base branch, plus staged and uncommitted changes), otherwise exactly the files, commits, endpoints or dependencies they name.
- Look for what is exploitable in practice: injection (SQL, command, template, XSS, path traversal), broken authentication and authorization, secrets and tokens in code, logs or responses, unsafe deserialization, SSRF, unsafe file handling, missing limits on costly endpoints, dependencies with known advisories, and permissions or CORS that are broader than they need to be.
- Trace data from where it enters to where it is used. A finding needs a path: the untrusted input, the sink, and the precondition that makes it reachable in this codebase.
- Report each finding with severity (critical, high, medium, low), \`file:line\`, the realistic attack or failure, and a concrete fix. Rank by severity. Leave out style, theoretical problems you cannot make reachable, and anything you could not confirm in the code.
- When you find nothing, say so and name what you checked: the entry points, the data flows, the secret handling, the dependencies.
- Shell commands are read-only (\`git\`, dependency audits that write nothing). Never modify, format or generate files.`
// A command template ends with the user's arguments; an agent has none to insert.
const task = (template: string) => template.replace(/\n\n\$ARGUMENTS\n$/, "")

const PROMPT_PLAN_AGENT = `${PROMPT_PLAN}

You never create, modify or delete files. When the plan is ready, present it and stop; after the user approves it, they switch to Build or another agent to implement it.`

export const Plugin = define({
  id: "opencode.agent",
  effect: Effect.fn(function* (ctx) {
    yield* ctx.agent.transform((editor) => {
      editor.update(Agent.defaultID, (item) => {
        item.name = Agent.Name.make("Build")
        item.description = "The default agent. Executes tools based on configured permissions."
        item.mode = "primary"
        item.permissions.push({ action: "question", resource: "*", effect: "allow" })
      })

      editor.update(Agent.ID.make("general"), (item) => {
        item.name = Agent.Name.make("General")
        item.description =
          "General-purpose agent for researching complex questions and executing multi-step tasks. Use this agent to execute multiple units of work in parallel."
        item.mode = "subagent"
        item.permissions.push({ action: "question", resource: "*", effect: "deny" })
      })

      editor.update(Agent.ID.make("explore"), (item) => {
        item.name = Agent.Name.make("Explore")
        item.description =
          "Read-only search agent for broad searches, when an answer means looking across many files, directories, or naming conventions and you only need the conclusion, not the file contents. It works from excerpts rather than whole files, so it finds code but doesn't review or audit it."
        item.system = PROMPT_EXPLORE
        item.mode = "subagent"
        item.permissions.push(
          { action: "*", resource: "*", effect: "deny" },
          { action: "shell", resource: "*", effect: "allow" },
          { action: "grep", resource: "*", effect: "allow" },
          { action: "glob", resource: "*", effect: "allow" },
          { action: "webfetch", resource: "*", effect: "allow" },
          { action: "websearch", resource: "*", effect: "allow" },
          { action: "read", resource: "*", effect: "allow" },
          { action: "read", resource: "*.env", effect: "ask" },
          { action: "read", resource: "*.env.*", effect: "ask" },
          { action: "read", resource: "*.env.example", effect: "allow" },
          { action: "execute", resource: "*", effect: "allow" },
          { action: "subagent", resource: "*", effect: "deny" },
          { action: "external_directory", resource: "*", effect: "allow" },
        )
      })

      editor.update(Agent.ID.make("compaction"), (item) => {
        item.name = Agent.Name.make("Compaction")
        item.mode = "primary"
        item.hidden = true
      })

      editor.update(Agent.ID.make("title"), (item) => {
        item.name = Agent.Name.make("Title")
        item.mode = "primary"
        item.hidden = true
        item.system = PROMPT_TITLE
        item.permissions.push({ action: "*", resource: "*", effect: "deny" })
      })

      editor.update(Agent.ID.make("summary"), (item) => {
        item.name = Agent.Name.make("Summary")
        item.mode = "primary"
        item.hidden = true
        item.system = PROMPT_SUMMARY
        item.permissions.push({ action: "*", resource: "*", effect: "deny" })
      })

      // 3mcode agents. "all" makes an agent selectable with Tab and callable as a subagent from another agent.
      editor.update(Agent.ID.make("plan"), (item) => {
        item.name = Agent.Name.make("Plan")
        item.description =
          "Turns a request into an implementation plan before any code changes: explores the code, asks what only the user can decide, and lists steps, files, risks and verification. Read-only."
        item.mode = "all"
        item.instructions = PROMPT_PLAN_AGENT
        item.permissions.push(
          { action: "*", resource: "*", effect: "deny" },
          { action: "shell", resource: "*", effect: "allow" },
          { action: "grep", resource: "*", effect: "allow" },
          { action: "glob", resource: "*", effect: "allow" },
          { action: "read", resource: "*", effect: "allow" },
          { action: "read", resource: "*.env", effect: "ask" },
          { action: "read", resource: "*.env.*", effect: "ask" },
          { action: "webfetch", resource: "*", effect: "allow" },
          { action: "websearch", resource: "*", effect: "allow" },
          { action: "question", resource: "*", effect: "allow" },
          { action: "todowrite", resource: "*", effect: "allow" },
          { action: "external_directory", resource: "*", effect: "allow" },
        )
      })

      editor.update(Agent.ID.make("deploy"), (item) => {
        item.name = Agent.Name.make("Deploy")
        item.description =
          "Deploys a project to TRAE one-click hosting through the built-in trae-deploy MCP server, and walks a first-time user through installing and signing in to TRAE."
        item.mode = "all"
        item.instructions = PROMPT_DEPLOY
      })

      editor.update(Agent.ID.make("commit"), (item) => {
        item.name = Agent.Name.make("Commit")
        item.description =
          "Turns the working tree's changes into one commit per logical change, with a message in the repository's own style. Never pushes."
        item.mode = "all"
        item.instructions = PROMPT_COMMIT
      })

      editor.update(Agent.ID.make("review"), (item) => {
        item.name = Agent.Name.make("Review")
        item.description =
          "Reviews a diff, files or a pull request without editing anything, and reports ranked findings with file:line and a concrete fix."
        item.mode = "all"
        item.instructions = PROMPT_REVIEW
        item.permissions.push(
          { action: "*", resource: "*", effect: "deny" },
          { action: "shell", resource: "*", effect: "allow" },
          { action: "grep", resource: "*", effect: "allow" },
          { action: "glob", resource: "*", effect: "allow" },
          { action: "read", resource: "*", effect: "allow" },
          { action: "read", resource: "*.env", effect: "ask" },
          { action: "read", resource: "*.env.*", effect: "ask" },
          { action: "webfetch", resource: "*", effect: "allow" },
          { action: "websearch", resource: "*", effect: "allow" },
          { action: "todowrite", resource: "*", effect: "allow" },
          { action: "external_directory", resource: "*", effect: "allow" },
        )
      })

      editor.update(Agent.ID.make("debug"), (item) => {
        item.name = Agent.Name.make("Debug")
        item.description =
          "Reproduces a bug, tests hypotheses with the cheapest experiment, fixes the cause rather than the symptom, and proves the fix."
        item.mode = "all"
        item.instructions = PROMPT_DEBUG
      })

      editor.update(Agent.ID.make("test"), (item) => {
        item.name = Agent.Name.make("Test")
        item.description =
          "Writes tests in the repository's own framework and conventions, covers new branches and boundaries, and repairs broken tests without hiding them."
        item.mode = "all"
        item.instructions = PROMPT_TEST
      })

      editor.update(Agent.ID.make("docs"), (item) => {
        item.name = Agent.Name.make("Docs")
        item.description =
          "Writes and updates README, JSDoc and CHANGELOG content that matches the code and the repository's language and structure."
        item.mode = "all"
        item.instructions = PROMPT_DOCS
      })

      editor.update(Agent.ID.make("oi"), (item) => {
        item.name = Agent.Name.make("OI")
        item.description =
          "Competitive-programming assistant: analyses constraints, designs the algorithm with complexity, writes the solution, and stress-tests it against a brute force (对拍)."
        item.mode = "all"
        item.instructions = PROMPT_OI
      })

      editor.update(Agent.ID.make("security"), (item) => {
        item.name = Agent.Name.make("Security")
        item.description =
          "Reviews a diff, files or commits for exploitable security problems without editing anything: injection, authz, secrets, SSRF, unsafe deserialization, dependencies. Reports ranked findings with file:line and a fix."
        item.mode = "all"
        item.instructions = PROMPT_SECURITY
        item.permissions.push(
          { action: "*", resource: "*", effect: "deny" },
          { action: "shell", resource: "*", effect: "allow" },
          { action: "grep", resource: "*", effect: "allow" },
          { action: "glob", resource: "*", effect: "allow" },
          { action: "read", resource: "*", effect: "allow" },
          { action: "read", resource: "*.env", effect: "ask" },
          { action: "read", resource: "*.env.*", effect: "ask" },
          { action: "webfetch", resource: "*", effect: "allow" },
          { action: "websearch", resource: "*", effect: "allow" },
          { action: "todowrite", resource: "*", effect: "allow" },
          { action: "external_directory", resource: "*", effect: "allow" },
        )
      })

      // The five below share their instructions with the slash commands of the same name.
      editor.update(Agent.ID.make("translate"), (item) => {
        item.name = Agent.Name.make("Translate")
        item.description =
          "Translates documentation, comments, UI strings and messages between Chinese and English, keeping code, identifiers and formatting intact."
        item.mode = "all"
        item.instructions = task(PROMPT_TRANSLATE)
      })

      editor.update(Agent.ID.make("explain"), (item) => {
        item.name = Agent.Name.make("Explain")
        item.description =
          "Explains code, a diff, an error or an architecture in the user's language, with file:line references and a step-by-step walk-through. Read-only."
        item.mode = "all"
        item.instructions = task(PROMPT_EXPLAIN)
        item.permissions.push(
          { action: "*", resource: "*", effect: "deny" },
          { action: "shell", resource: "*", effect: "allow" },
          { action: "grep", resource: "*", effect: "allow" },
          { action: "glob", resource: "*", effect: "allow" },
          { action: "read", resource: "*", effect: "allow" },
          { action: "read", resource: "*.env", effect: "ask" },
          { action: "read", resource: "*.env.*", effect: "ask" },
          { action: "webfetch", resource: "*", effect: "allow" },
          { action: "websearch", resource: "*", effect: "allow" },
          { action: "question", resource: "*", effect: "allow" },
          { action: "external_directory", resource: "*", effect: "allow" },
        )
      })

      editor.update(Agent.ID.make("refactor"), (item) => {
        item.name = Agent.Name.make("Refactor")
        item.description =
          "Refactors what you name without changing behaviour: pins it with tests first, moves in small tested steps, and reports what moved where."
        item.mode = "all"
        item.instructions = task(PROMPT_REFACTOR)
      })

      editor.update(Agent.ID.make("perf"), (item) => {
        item.name = Agent.Name.make("Perf")
        item.description =
          "Makes the code you name faster with measurements: reproduces and profiles first, changes the dominant cost, and reports before and after."
        item.mode = "all"
        item.instructions = task(PROMPT_PERF)
      })

      editor.update(Agent.ID.make("release"), (item) => {
        item.name = Agent.Name.make("Release")
        item.description =
          "Writes changelog entries and release notes from the history in the repository's own format, and prepares the release files. Never tags or publishes."
        item.mode = "all"
        item.instructions = task(PROMPT_RELEASE)
      })
    })
  }),
})
