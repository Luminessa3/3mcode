import { expect, test } from "bun:test"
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