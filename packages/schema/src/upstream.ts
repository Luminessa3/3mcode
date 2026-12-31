export * as Upstream from "./upstream.js"

/**
 * The OpenCode release 3mcode is based on. Services that gate on the client version, such as OpenCode's free
 * model endpoint, read it from the User-Agent, so it must track upstream rather than 3mcode's own version.
 * `release-scripts/sync-upstream.ps1` rewrites it after merging upstream.
 */
export const VERSION = "2.7.0"
