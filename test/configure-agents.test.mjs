import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const configureScript = path.join(repositoryRoot, "scripts/configure-agents.mjs")
const startMarker = "<!-- coding-context-okf:start -->"

function createFixture() {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "coding-context-okf-"))
  const agentsPath = path.join(directory, "config/AGENTS.md")
  const rulePath = path.join(directory, "rule.md")
  fs.writeFileSync(
    rulePath,
    `${startMarker}\n# Current Rule\n<!-- coding-context-okf:end -->\n`,
  )
  return { agentsPath, rulePath }
}

test("appends the marked rule without replacing existing instructions", () => {
  const { agentsPath, rulePath } = createFixture()
  fs.mkdirSync(path.dirname(agentsPath), { recursive: true })
  fs.writeFileSync(agentsPath, "# Existing Instructions\n")

  execFileSync(process.execPath, [configureScript, agentsPath, rulePath])

  const updated = fs.readFileSync(agentsPath, "utf8")
  assert.match(updated, /# Existing Instructions/)
  assert.match(updated, /# Current Rule/)
  assert.equal(updated.match(new RegExp(startMarker, "g")).length, 1)
  assert.equal(fs.readdirSync(path.dirname(agentsPath)).filter((name) => name.includes(".bak.")).length, 1)
})

test("replaces an existing marked rule idempotently", () => {
  const { agentsPath, rulePath } = createFixture()
  fs.mkdirSync(path.dirname(agentsPath), { recursive: true })
  fs.writeFileSync(
    agentsPath,
    `# Existing\n\n${startMarker}\n# Old Rule\n<!-- coding-context-okf:end -->\n`,
  )

  execFileSync(process.execPath, [configureScript, agentsPath, rulePath])
  execFileSync(process.execPath, [configureScript, agentsPath, rulePath])

  const updated = fs.readFileSync(agentsPath, "utf8")
  assert.doesNotMatch(updated, /Old Rule/)
  assert.match(updated, /Current Rule/)
  assert.equal(updated.match(new RegExp(startMarker, "g")).length, 1)
  assert.equal(fs.readdirSync(path.dirname(agentsPath)).filter((name) => name.includes(".bak.")).length, 1)
})
