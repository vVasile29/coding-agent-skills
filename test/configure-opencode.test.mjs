import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"
import { parse } from "jsonc-parser"

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const configureScript = path.join(repositoryRoot, "scripts/configure-opencode.mjs")

test("adds the reference while preserving JSONC comments and existing values", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "coding-context-okf-"))
  const configPath = path.join(directory, "opencode.jsonc")
  const original = `{
  // Keep this comment.
  "$schema": "https://opencode.ai/config.json",
  "references": {
    "docs": {
      "path": "~/docs",
      "description": "Existing reference",
    },
  },
}
`
  fs.writeFileSync(configPath, original)

  execFileSync(process.execPath, [configureScript, configPath, "~/Engineering Context"])

  const updated = fs.readFileSync(configPath, "utf8")
  const config = parse(updated)
  assert.match(updated, /Keep this comment/)
  assert.equal(config.references.docs.path, "~/docs")
  assert.equal(
    config.references["engineering-context"].path,
    "~/Engineering Context",
  )
  assert.equal(fs.readdirSync(directory).filter((name) => name.includes(".bak.")).length, 1)

  execFileSync(process.execPath, [configureScript, configPath, "~/Engineering Context"])
  assert.equal(fs.readdirSync(directory).filter((name) => name.includes(".bak.")).length, 1)
})

test("creates a new OpenCode config when none exists", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "coding-context-okf-"))
  const configPath = path.join(directory, "nested/opencode.jsonc")

  execFileSync(process.execPath, [configureScript, configPath, "~/Engineering Context"])

  const config = parse(fs.readFileSync(configPath, "utf8"))
  assert.equal(config.$schema, "https://opencode.ai/config.json")
  assert.equal(
    config.references["engineering-context"].path,
    "~/Engineering Context",
  )
})
