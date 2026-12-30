// Embedded assets for the built-in trae-deploy MCP bundle. Bun materialises `with { type: "file" }` imports as
// real paths, so each module resolves to the file's location at run time. The bundle's two `.mjs` sources are
// stored as `.txt` so TypeScript never treats them as modules.
declare module "*trae-deploy-bundle/mcp/server.mjs.txt" {
  const path: string
  export default path
}

declare module "*trae-deploy-bundle/vendor/trae-deploy/bin/win32-x64/trae-deploy.exe" {
  const path: string
  export default path
}

declare module "*trae-deploy-bundle/vendor/trae-deploy/scripts/trae-deploy" {
  const path: string
  export default path
}

declare module "*trae-deploy-bundle/vendor/trae-deploy/scripts/prepare-static-function.mjs.txt" {
  const path: string
  export default path
}
