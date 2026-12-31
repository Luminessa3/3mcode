/// <reference path="../assets.d.ts" />
// Embedded assets for the built-in trae-deploy MCP bundle. `script/build.ts` replaces this module per target:
// the Windows CLI is only embedded in the win32-x64 build, because NativeArch.verify rejects a binary that carries
// code for another architecture and the file is useless elsewhere anyway. From source every path is the real file.
import server from "../trae-deploy-bundle/mcp/server.mjs.txt" with { type: "file" }
import executable from "../trae-deploy-bundle/vendor/trae-deploy/bin/win32-x64/trae-deploy.exe" with { type: "file" }
import launcher from "../trae-deploy-bundle/vendor/trae-deploy/scripts/trae-deploy" with { type: "file" }
import adapter from "../trae-deploy-bundle/vendor/trae-deploy/scripts/prepare-static-function.mjs.txt" with {
  type: "file",
}

export default {
  server,
  executable: executable as string | undefined,
  launcher,
  adapter,
}
