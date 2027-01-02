import type { CliRenderer } from "@opentui/core"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { readFile, rm, writeFile } from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { spawn } from "node:child_process"
import type { Stream } from "node:stream"
import { resolveZedDbPath, resolveZedSelection } from "./editor-zed"

export { normalizePromptContent } from "./prompt/content"

type EditorStdio = "inherit" | "pipe" | "ignore" | number | Stream

/** How to start 3mcode itself again: the built-in editor when no other is configured. */
export function selfCommand(...args: string[]): { readonly command: string; readonly args: string[] } {
  // A compiled binary takes the command directly; under `bun`, the entry script is named first.
  const runtime = path
    .basename(process.execPath)
    .toLowerCase()
    .replace(/\.exe$/, "")
  const script = /^bun(-debug)?$/.test(runtime) && /\.(cm?js|tsx?)$/.test(Bun.main) ? [Bun.main] : []
  return { command: process.execPath, args: [...script, ...args] }
}

export async function openEditor(input: { value: string; renderer: CliRenderer; cwd?: string; stdin?: EditorStdio }) {
  const file = path.join(os.tmpdir(), `${Date.now()}.md`)
  const external = process.env.VISUAL || process.env.EDITOR
  // Without $VISUAL or $EDITOR, which is how a Windows machine usually is, 3mcode's own editor opens the text.
  const command = external
    ? { command: external.split(" ")[0]!, args: [...external.split(" ").slice(1), file] }
    : selfCommand("edit", file)
  await writeFile(file, input.value)
  await input.renderer.suspend()
  try {
    await new Promise<void>((resolve, reject) => {
      const child = spawn(command.command, [...command.args], {
        cwd: input.cwd && existsSync(input.cwd) ? input.cwd : process.cwd(),
        stdio: [input.stdin ?? "inherit", "inherit", "inherit"],
        // A user's $EDITOR is a shell line; the built-in editor is a program with a path that may hold spaces.
        shell: external ? process.platform === "win32" : false,
      })
      child.on("error", reject)
      child.on("exit", (code, signal) => {
        if (code === 0) return resolve()
        reject(new Error(`Editor exited with ${signal ? `signal ${signal}` : `code ${code}`}`))
      })
    })
    return (await readFile(file, "utf8")) || undefined
  } finally {
    await rm(file, { force: true }).catch(() => {})
    await input.renderer.resume()
  }
}

export function discoverEditorConnection(directory: string) {
  const root = path.join(os.homedir(), ".claude", "ide")
  const contains = (parent: string) => {
    const resolved = path.resolve(parent)
    const relative = path.relative(resolved, path.resolve(directory))
    return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative)) ? resolved.length : 0
  }
  try {
    return readdirSync(root)
      .filter((entry) => entry.endsWith(".lock"))
      .flatMap((entry) => {
        const file = path.join(root, entry)
        const port = Number.parseInt(path.basename(file, ".lock"), 10)
        if (!Number.isInteger(port) || port <= 0 || port > 65535) return []
        try {
          const value = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>
          if (value.transport !== undefined && value.transport !== "ws") return []
          const folders = Array.isArray(value.workspaceFolders)
            ? value.workspaceFolders.filter((item): item is string => typeof item === "string")
            : []
          const score = Math.max(0, ...folders.map(contains))
          if (!score) return []
          return [
            {
              url: `ws://127.0.0.1:${port}`,
              authToken: typeof value.authToken === "string" ? value.authToken : undefined,
              source: `lock:${port}`,
              score,
              mtime: statSync(file).mtimeMs,
            },
          ]
        } catch {
          return []
        }
      })
      .sort((left, right) => right.score - left.score || right.mtime - left.mtime)
      .map(({ url, authToken, source }) => ({ url, authToken, source }))[0]
  } catch {
    return undefined
  }
}

export const editorIntegration = {
  connection: discoverEditorConnection,
  selection: (directory: string) => resolveZedSelection(resolveZedDbPath() ?? "", directory),
}
