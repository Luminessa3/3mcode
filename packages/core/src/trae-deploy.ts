export * as TraeDeploy from "./trae-deploy.js"

import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import bundled from "./trae-deploy/bundled.js"

/**
 * Bump when the vendored bundle under `src/trae-deploy-bundle` changes. The extracted copy is keyed on it, so a
 * new 3mcode release materialises its own tree instead of reusing an older one.
 */
export const VERSION = "1.0.0-20261230"

// `mcp/server.mjs` resolves `../vendor` relative to itself, so the tree keeps the package's layout. The two `.mjs`
// sources are stored as `.txt` so TypeScript does not treat them as modules; they are written back under their
// real names, which is what Node executes.
const files = [
  [bundled.server, "mcp/server.mjs"],
  [bundled.executable, "vendor/trae-deploy/bin/win32-x64/trae-deploy.exe"],
  [bundled.launcher, "vendor/trae-deploy/scripts/trae-deploy"],
  [bundled.adapter, "vendor/trae-deploy/scripts/prepare-static-function.mjs"],
] as const

/** Absolute path of `mcp/server.mjs` inside the extracted bundle; the MCP command is `[node, serverPath]`. */
export const serverPath = (cache: string) => path.join(cache, "trae-deploy", VERSION, "mcp", "server.mjs")

/**
 * Copies the embedded bundle into `<cache>/trae-deploy/<VERSION>/` once. Idempotent: a marker holding VERSION
 * short-circuits later starts. In a compiled binary the imports resolve to Bun's virtual `~BUN/root` paths, which
 * only `readFile` can open, so every file is read into memory and written out rather than copied by path. The
 * Windows CLI is absent from non-win32-x64 builds; the server then reports the platform as unsupported.
 */
export async function materialize(cache: string) {
  const root = path.join(cache, "trae-deploy", VERSION)
  const marker = path.join(root, ".version")
  if (await readFile(marker, "utf8").catch(() => undefined) === VERSION) return serverPath(cache)
  for (const [source, relative] of files) {
    if (!source) continue
    const target = path.join(root, relative)
    await mkdir(path.dirname(target), { recursive: true })
    await writeFile(target, await readFile(source))
  }
  await writeFile(marker, VERSION)
  return serverPath(cache)
}

/** The runtime that can run `server.mjs`: a system Node, or Bun when Node is absent. */
export function runtime() {
  return Bun.which("node") ?? Bun.which("bun")
}
