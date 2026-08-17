import fs from "node:fs"
import path from "node:path"
import { applyEdits, modify, parse, printParseErrorCode } from "jsonc-parser"

const [configPath, vaultPath] = process.argv.slice(2)

if (!configPath || !vaultPath) {
  console.error("Usage: configure-opencode.mjs <config-path> <vault-path>")
  process.exit(2)
}

const initial = fs.existsSync(configPath)
  ? fs.readFileSync(configPath, "utf8")
  : '{\n  "$schema": "https://opencode.ai/config.json"\n}\n'

const errors = []
parse(initial, errors, { allowTrailingComma: true, disallowComments: false })

if (errors.length > 0) {
  const details = errors
    .map((error) => `${printParseErrorCode(error.error)} at offset ${error.offset}`)
    .join(", ")
  throw new Error(`Cannot update invalid OpenCode JSONC: ${details}`)
}

const reference = {
  path: vaultPath,
  description:
    "Repository- and branch-scoped coding context stored as independent OKF v0.2 bundles in an Obsidian vault.",
}

const edits = modify(initial, ["references", "engineering-context"], reference, {
  formattingOptions: {
    insertSpaces: true,
    tabSize: 2,
    eol: "\n",
  },
})
const updated = applyEdits(initial, edits)

if (updated !== initial) {
  fs.mkdirSync(path.dirname(configPath), { recursive: true })

  if (fs.existsSync(configPath)) {
    const timestamp = new Date().toISOString().replaceAll(":", "-")
    fs.copyFileSync(configPath, `${configPath}.bak.${timestamp}`)
  }

  fs.writeFileSync(configPath, updated)
}
