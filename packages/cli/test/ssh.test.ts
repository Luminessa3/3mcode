import { expect, test } from "bun:test"
import { Setup } from "../src/services/setup"
import { Ssh, type Target } from "../src/services/ssh"

const profile: Target = { host: "root@198.51.100.7", port: 26112, password: "saved", timeout: 30 }
const own = { text: "root@198.51.100.7's password: ", confirm: false }

test("the saved password answers ssh's prompt for that account, once per ssh process", () => {
  const saved = Ssh.savedPassword(profile)
  expect(saved.answers({ text: "Please type 'yes', 'no' or the fingerprint: ", confirm: false })).toBe(false)
  expect(saved.answers({ text: "Enter passphrase for key 'id_ed25519': ", confirm: false })).toBe(false)
  expect(saved.answers(own)).toBe(true)
  // ssh asks three times at most; after a wrong password the rest are typed by hand.
  expect(saved.answers(own)).toBe(false)
  // A retry after a dropped or refused connection is a new ssh process that asks again.
  saved.arm()
  expect(saved.answers(own)).toBe(true)
})

test("a jump host is asked by another ssh process, whose prompts never get the target's password", () => {
  const saved = Ssh.savedPassword({ ...profile, jump: "admin@203.0.113.9" })
  expect(saved.answers({ text: "admin@203.0.113.9's password: ", confirm: false })).toBe(false)
  expect(saved.answers({ text: "Password: ", confirm: false })).toBe(false)
  expect(saved.answers(own)).toBe(true)
})

test("a prompt that names no account qualifies only without a jump host", () => {
  const saved = Ssh.savedPassword({ ...profile, host: "198.51.100.7" })
  expect(saved.answers({ text: "Verification code: ", confirm: false })).toBe(false)
  expect(saved.answers({ text: "Password: ", confirm: true })).toBe(false)
  expect(saved.answers({ text: "Password: ", confirm: false })).toBe(true)
})

test("the setup of a configuration is carried, naming the providers and MCP servers", () => {
  process.env.TEST_MODEL_KEY = "k-1"
  const setup = Setup.fromTexts([
    '{"providers":{"cloud":{"settings":{"apiKey":"{env:TEST_MODEL_KEY}"}},"ollama":{"name":"Ollama","settings":{"baseURL":"http://localhost:11434/v1"}},"gateway":{"settings":{"baseURL":"https://gw.example.com/v1"}}},"model":"cloud/a","mcp":{"servers":{"web":{"type":"remote","url":"https://mcp.example.com/mcp"}}}}',
    '// a later file replaces only what it names\n{"providers":{"ollama":{"settings":{"baseURL":"http://127.0.0.1:11434/v1","apiKey":"本机"}}},"model":"ollama/b",}',
  ])
  expect(setup).toMatchObject({
    providers: ["cloud", "ollama", "gateway"],
    local: ["ollama"],
    mcp: ["web"],
    ports: [11434],
  })
  // Addresses stay as they are: the remote host gets this machine's ports forwarded on the same numbers.
  expect(JSON.parse(setup!.json)).toEqual({
    providers: {
      cloud: { settings: { apiKey: "k-1" } },
      ollama: { name: "Ollama", settings: { baseURL: "http://127.0.0.1:11434/v1", apiKey: "本机" } },
      gateway: { settings: { baseURL: "https://gw.example.com/v1" } },
    },
    model: "ollama/b",
    mcp: { servers: { web: { type: "remote", url: "https://mcp.example.com/mcp" } } },
  })
  // One line of ASCII reaches a remote shell whatever its locale.
  expect(setup!.json).not.toMatch(/[^\x00-\x7f]/)
  expect(Setup.fromTexts(['{"agent":{}}', "not json"])).toBeUndefined()
})

test("a configuration under the former keys is carried too", () => {
  const setup = Setup.fromTexts([
    '{"provider":{"lmstudio":{"options":{"baseURL":"http://127.0.0.1:1234/v1"}}},"small_model":"lmstudio/m"}',
  ])
  expect(setup).toMatchObject({ providers: ["lmstudio"], local: ["lmstudio"], mcp: [], ports: [1234] })
  expect(JSON.parse(setup!.json)).toEqual({
    provider: { lmstudio: { options: { baseURL: "http://127.0.0.1:1234/v1" } } },
    small_model: "lmstudio/m",
  })
})