#!/usr/bin/env bun
// 3mcode's own parts, recorded so that taking a new OpenCode cannot lose one quietly.
//
// The fork differs from upstream in three ways, and FORK.json lists each path with a letter: A for a file only the
// fork has, M for an upstream file the fork changed, D for an upstream file the fork removed. For every M path it
// also keeps lines the fork added. Those lines must still be there after a merge, whether git did it on its own or a
// person resolved its conflicts by hand; a clean merge can still undo the fork when upstream moves code to a new file.
//
//   bun script/fork.ts snapshot           rewrite FORK.json from the difference to upstream, once the change is committed
//   bun script/fork.ts check [--at REF]   fail when the tree at REF, HEAD by default, lost any of it
//   bun script/fork.ts report MERGE       what taking upstream at MERGE did to those parts, as Markdown
//
// Upstream is the remote branch `upstream/dev` unless `--upstream=<remote>/<branch>` says otherwise. Snapshot again
// whenever the fork changes on purpose: the check fails on a path that differs from upstream but is not recorded, and
// on a recorded line that is gone, which is how a person who resolved conflicts by hand is told what that changed.
import { existsSync, readFileSync, writeFileSync } from "node:fs"

const MANIFEST = "FORK.json"
// Upstream's workflows never run here; the release keeps only the fork's own.
const WORKFLOWS = ".github/workflows/"
const OWN_WORKFLOWS = ["3mcode-sync.yml"]
// Lines per changed upstream file that the check looks for afterwards, spread over the change.
const LINES_KEPT = 24
// Shorter lines say nothing: braces, closing tags, a bare `export`.
const LEAST_LINE = 12

type Status = "A" | "M" | "D"
type Manifest = {
  readonly upstream: string
  readonly upstreamCommit: string
  readonly files: Record<string, Status>
  readonly markers: Record<string, string[]>
}

const argv = process.argv.slice(2)
const option = (name: string) => {
  const flag = argv.find((arg) => arg.startsWith(`--${name}=`))
  const index = argv.indexOf(`--${name}`)
  return flag ? flag.slice(name.length + 3) : index === -1 ? undefined : argv[index + 1]
}
const upstream = option("upstream") ?? "upstream/dev"

function git(...args: string[]) {
  const result = Bun.spawnSync(["git", ...args], { stdout: "pipe", stderr: "pipe" })
  if (result.exitCode !== 0) throw new Error(`git ${args.join(" ")}: ${new TextDecoder().decode(result.stderr).trim()}`)
  return new TextDecoder().decode(result.stdout)
}
// Files as a commit has them. The working tree stands in for HEAD, so the check sees what is about to be committed.
const tree = (ref: string | undefined) =>
  ref === undefined
    ? {
        has: (path: string) => existsSync(path),
        at: (path: string) => readFileSync(path, "utf8"),
      }
    : {
        has: (path: string) => Bun.spawnSync(["git", "cat-file", "-e", `${ref}:${path}`]).exitCode === 0,
        at: (path: string) => git("show", `${ref}:${path}`),
      }
const trimmed = (text: string) => new Set(text.split("\n").map((line) => line.trim()))

// Every path that differs between two commits, by letter. Upstream's workflows are left out: they come and go, and the
// release deletes them all but the fork's own, which the check looks for by itself.
function divergence(base: string, head: string) {
  const paths = new Map<string, Status>()
  for (const line of git("diff", "--name-status", "--no-renames", base, head).split("\n")) {
    if (!line) continue
    const status = line[0] as Status
    const path = line.slice(1).trim()
    if (status === "D" && path.startsWith(WORKFLOWS)) continue
    paths.set(path, status)
  }
  return { base, paths }
}

// The lines the fork added to one path, trimmed. A line upstream already had says nothing about the fork.
function added(fork: { base: string; paths: Map<string, Status> }, head: string, path: string) {
  const before = new Set(
    (fork.paths.get(path) === "M" ? tree(fork.base).at(path) : "").split("\n").map((line) => line.trim()),
  )
  const lines = git("diff", "-U0", fork.base, head, "--", path)
    .split("\n")
    .filter((line) => line.startsWith("+") && !line.startsWith("+++"))
    .map((line) => line.slice(1).trim())
    .filter((line) => line.length >= LEAST_LINE && !before.has(line))
  return [...new Set(lines)]
}

const spread = (lines: string[]) =>
  lines.length <= LINES_KEPT
    ? lines
    : Array.from(
        { length: LINES_KEPT },
        (_, index) => lines[Math.round((index * (lines.length - 1)) / (LINES_KEPT - 1))]!,
      )

function snapshot() {
  // The record is taken from commits, so it must not be made while a change is still only in the working tree.
  const pending = git("status", "--porcelain").trim()
  if (pending)
    throw new Error(`commit the change first; the record is taken from commits, and these are pending:\n${pending}`)
  const head = git("rev-parse", "HEAD").trim()
  const fork = divergence(git("merge-base", head, upstream).trim(), head)
  const markers: Record<string, string[]> = {}
  for (const [path, status] of fork.paths) {
    if (status !== "M") continue
    const lines = spread(added(fork, head, path))
    if (lines.length) markers[path] = lines
  }
  const files = Object.fromEntries([...fork.paths].sort(([a], [b]) => a.localeCompare(b)))
  const manifest: Manifest = { upstream, upstreamCommit: fork.base, files, markers }
  writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n")
  const count = Object.values(files).filter((status) => status === "M").length
  console.log(
    `${MANIFEST}: ${Object.keys(files).length} paths differ from ${upstream} at ${fork.base.slice(0, 10)}; ` +
      `${count} of them are upstream files the fork changed, holding ${Object.values(markers).flat().length} lines to keep.`,
  )
}

function check(ref: string | undefined) {
  if (!existsSync(MANIFEST)) throw new Error(`${MANIFEST} is not here; run: bun script/fork.ts snapshot`)
  const manifest = JSON.parse(readFileSync(MANIFEST, "utf8")) as Manifest
  const atRef = ref ?? "HEAD"
  const files = tree(ref)
  const problems: string[] = []
  let kept = 0
  for (const [path, status] of Object.entries(manifest.files)) {
    if (!files.has(path)) {
      if (status !== "D") problems.push(`${path} is gone`)
      continue
    }
    if (status === "D") {
      problems.push(`${path} is back; the fork removed it from upstream's tree`)
      continue
    }
    if (status === "A") continue
    const content = trimmed(files.at(path))
    for (const line of manifest.markers[path] ?? []) {
      if (content.has(line)) kept++
      else problems.push(`${path} lost a line of the fork's: ${line}`)
    }
  }
  const own = git("ls-tree", "--name-only", `${atRef}:${WORKFLOWS}`).split("\n").filter(Boolean)
  for (const name of own.filter((name) => !OWN_WORKFLOWS.includes(name)))
    problems.push(`${WORKFLOWS}${name} came back with upstream; only ${OWN_WORKFLOWS.join(", ")} runs here`)
  // Against HEAD, the record has to be complete too: anything else that differs from upstream grew since it was taken.
  if (ref === undefined) {
    const head = git("rev-parse", "HEAD").trim()
    const fork = divergence(git("merge-base", head, upstream).trim(), head)
    for (const [path, status] of fork.paths) {
      const recorded = manifest.files[path]
      if (recorded === undefined)
        problems.push(`${path} (${status}) is not in ${MANIFEST}; run: bun script/fork.ts snapshot`)
      else if (recorded === "A" && status === "M")
        problems.push(
          `${path} was the fork's alone, but upstream has a file there now; review it, then run: bun script/fork.ts snapshot`,
        )
    }
  }
  const count = Object.values(manifest.files)
  console.log(
    `3mcode's own parts in ${ref === undefined ? "the working tree" : atRef}: ` +
      `${count.filter((status) => status === "A").length} files of its own, ` +
      `${count.filter((status) => status === "M").length} upstream files changed, ` +
      `${count.filter((status) => status === "D").length} upstream files removed, ${kept} lines kept.`,
  )
  if (problems.length) {
    for (const problem of problems) console.error(`  ${problem}`)
    console.error(`${problems.length} problem(s).`)
    process.exitCode = 1
  } else console.log("  all there.")
}

// What one merge of upstream did to the fork's parts. Its first parent is the fork before, its second the upstream
// taken; the fork's lines are those it had added before the merge, and each is looked for after it.
function report(merge: string) {
  const base = git("rev-parse", `${merge}^1`).trim()
  const taken = git("rev-parse", `${merge}^2`).trim()
  const fork = divergence(git("merge-base", base, taken).trim(), base)
  const touched = new Set(git("diff", "--name-only", base, merge).split("\n").filter(Boolean))
  const rows: string[] = []
  const lost: string[] = []
  for (const [path, status] of [...fork.paths].sort(([a], [b]) => a.localeCompare(b))) {
    if (!touched.has(path) || status === "D") continue
    const lines = status === "M" ? added(fork, base, path) : []
    const present = tree(merge).has(path)
    const content = present ? trimmed(tree(merge).at(path)) : new Set<string>()
    const missing = lines.filter((line) => !content.has(line))
    if (!present) lost.push(`${path} is gone`)
    for (const line of missing) lost.push(`${path} lost: ${line}`)
    rows.push(`| ${status} | \`${path}\` | ${present ? "yes" : "**no**"} | ${lines.length} | ${missing.length} |`)
  }
  const commits = git("log", "--oneline", `${fork.base}..${taken}`).trim().split("\n").filter(Boolean)
  const changed = [...fork.paths.values()].filter((status) => status === "M").length
  console.log("### Upstream merge against 3mcode's own parts")
  console.log("")
  console.log(
    `OpenCode commits taken: ${commits.length}. 3mcode differs from upstream in ${fork.paths.size} paths ` +
      `(${changed} of them upstream files it changed); this merge touched ${rows.length}:`,
  )
  console.log("")
  if (rows.length) {
    console.log("| kind | path | still there | 3mcode lines before | lost after |")
    console.log("|---|---|---|---|---|")
    for (const row of rows) console.log(row)
    console.log("")
  }
  console.log(lost.length ? `**Lost ${lost.length}:**` : "None of them was lost.")
  for (const line of lost) console.log(`- ${line}`)
}

const [command, argument] = argv.filter(
  (arg) => !arg.startsWith("--") && !argv[argv.indexOf(arg) - 1]?.startsWith("--"),
)
if (command === "snapshot") snapshot()
else if (command === "check") check(option("at"))
else if (command === "report" && argument) report(argument)
else {
  console.error("Usage: bun script/fork.ts snapshot | check [--at REF] | report MERGE [--upstream=remote/branch]")
  process.exitCode = 2
}
