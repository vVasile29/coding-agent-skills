import fs from "node:fs"
import path from "node:path"

const [agentsPath, rulePath] = process.argv.slice(2)

if (!agentsPath || !rulePath) {
  console.error("Usage: configure-agents.mjs <agents-path> <rule-path>")
  process.exit(2)
}

const startMarker = "<!-- coding-context-okf:start -->"
const endMarker = "<!-- coding-context-okf:end -->"
const existing = fs.existsSync(agentsPath) ? fs.readFileSync(agentsPath, "utf8") : ""
const rule = `${fs.readFileSync(rulePath, "utf8").trim()}\n`
const start = existing.indexOf(startMarker)
const end = existing.indexOf(endMarker)

if ((start === -1) !== (end === -1) || (start !== -1 && end < start)) {
  throw new Error("Existing AGENTS.md has incomplete or misordered coding-context-okf markers")
}

let updated
if (start !== -1) {
  const suffixStart = end + endMarker.length
  updated = `${existing.slice(0, start)}${rule}${existing.slice(suffixStart).replace(/^\n/, "")}`
} else {
  const prefix = existing.length === 0 ? "" : `${existing.trimEnd()}\n\n`
  updated = `${prefix}${rule}`
}

if (updated !== existing) {
  fs.mkdirSync(path.dirname(agentsPath), { recursive: true })

  if (fs.existsSync(agentsPath)) {
    const timestamp = new Date().toISOString().replaceAll(":", "-")
    fs.copyFileSync(agentsPath, `${agentsPath}.bak.${timestamp}`)
  }

  fs.writeFileSync(agentsPath, updated)
}
