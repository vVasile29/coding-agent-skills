#!/usr/bin/env node

import fs from "node:fs"
import path from "node:path"

const CHARS_PER_TOKEN = 3
const DEFAULT_RESUME_BUDGET = 4000
const DEFAULT_RETRIEVAL_BUDGET = 1500

const documentBudgets = new Map([
  ["overview.md", 1000],
  ["context.md", 1500],
  ["progress.md", 900],
  ["decisions.md", 700],
  ["verification.md", 700],
])

function usage(message) {
  if (message) console.error(message)
  console.error(`Usage:
  context-pack.mjs resume --bundle <path> --branch <name> [--budget 4000]
  context-pack.mjs retrieve --bundle <path> --query <text> [--branch <name>] [--budget 1500] [--limit 5]
  context-pack.mjs inspect --bundle <path> --branch <name>`)
  process.exit(2)
}

function parseArguments(values) {
  const options = {}
  for (let index = 0; index < values.length; index += 2) {
    const key = values[index]
    const value = values[index + 1]
    if (!key?.startsWith("--") || value === undefined) usage(`Invalid argument: ${key ?? ""}`)
    options[key.slice(2)] = value
  }
  return options
}

function required(options, name) {
  if (!options[name]) usage(`Missing --${name}`)
  return options[name]
}

function positiveInteger(value, fallback, name) {
  if (value === undefined) return fallback
  if (!/^[1-9]\d*$/.test(value)) usage(`--${name} must be a positive integer`)
  const parsed = Number(value)
  if (!Number.isSafeInteger(parsed)) usage(`--${name} must be a positive integer`)
  return parsed
}

function estimateTokens(text) {
  return Math.ceil(text.length / CHARS_PER_TOKEN)
}

function clip(text, tokenBudget) {
  if (estimateTokens(text) <= tokenBudget) return text.trim()

  const marker = "\n\n[... truncated by context budget ...]\n\n"
  const maximumCharacters = tokenBudget * CHARS_PER_TOKEN
  if (maximumCharacters <= marker.length) return text.slice(0, maximumCharacters).trimEnd()

  const available = maximumCharacters - marker.length
  const headLength = Math.floor(available * 0.75)
  const tailLength = available - headLength
  const tail = tailLength > 0 ? text.slice(-tailLength).trimStart() : ""
  return `${text.slice(0, headLength).trimEnd()}${marker}${tail}`
}

function normalizePath(value) {
  return value.split(path.sep).join("/")
}

function resolveWithin(root, ...parts) {
  const resolvedRoot = path.resolve(root)
  const resolved = path.resolve(resolvedRoot, ...parts)
  if (resolved !== resolvedRoot && !resolved.startsWith(`${resolvedRoot}${path.sep}`)) {
    throw new Error(`Path escapes bundle root: ${resolved}`)
  }
  return resolved
}

function readIfPresent(filePath) {
  return fs.existsSync(filePath) && fs.statSync(filePath).isFile()
    ? fs.readFileSync(filePath, "utf8")
    : null
}

function conceptStatus(content) {
  if (!content.startsWith("---")) return null
  const closing = content.indexOf("\n---", 3)
  if (closing === -1) return null
  const frontmatter = content.slice(3, closing)
  const match = frontmatter.match(/^status:\s*(?:"([^"]+)"|'([^']+)'|([^\s#]+))\s*(?:#.*)?$/im)
  if (match) return (match[1] ?? match[2] ?? match[3]).toLowerCase()
  return /^status\s*:/im.test(frontmatter) ? null : "stable"
}

function walkMarkdown(root) {
  if (!fs.existsSync(root)) return []
  const files = []
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue
    const entryPath = path.join(root, entry.name)
    if (entry.isDirectory()) files.push(...walkMarkdown(entryPath))
    else if (entry.isFile() && entry.name.endsWith(".md")) files.push(entryPath)
  }
  return files
}

function branchRoot(bundle, branch) {
  return resolveWithin(bundle, "branches", ...branch.split("/"))
}

function requireBranchContext(bundle, branch) {
  const root = branchRoot(bundle, branch)
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()
    || !readIfPresent(path.join(root, "context.md"))
    || !readIfPresent(path.join(root, "progress.md"))) {
    throw new Error(`Branch context does not exist: ${root}`)
  }
  return root
}

function belongsToBranch(filePath, root) {
  if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) return false

  const relative = path.relative(root, filePath)
  if (relative === "~topics" || relative.startsWith(`~topics${path.sep}`)) return true

  let directory = path.dirname(filePath)
  while (directory !== root) {
    if (readIfPresent(path.join(directory, "context.md"))
      && readIfPresent(path.join(directory, "progress.md"))) {
      return false
    }
    directory = path.dirname(directory)
  }
  return true
}

function renderBounded(header, blocks, tokenBudget) {
  const maximumCharacters = tokenBudget * CHARS_PER_TOKEN
  if (header.length >= maximumCharacters) return header.slice(0, maximumCharacters)

  let output = header
  for (const { prefix, body, allocation } of blocks) {
    const blockPrefix = `\n\n${prefix}`
    if (output.length + blockPrefix.length > maximumCharacters) break
    output += blockPrefix

    const bodyPrefix = "\n\n"
    const availableCharacters = maximumCharacters - output.length - bodyPrefix.length
    const availableTokens = Math.floor(availableCharacters / CHARS_PER_TOKEN)
    const bodyBudget = Math.min(allocation ?? availableTokens, availableTokens)
    if (bodyBudget > 0 && body) output += `${bodyPrefix}${clip(body, bodyBudget)}`
  }
  return output
}

function runResume(options) {
  const bundle = path.resolve(required(options, "bundle"))
  const branch = required(options, "branch")
  const budget = positiveInteger(options.budget, DEFAULT_RESUME_BUDGET, "budget")
  const root = requireBranchContext(bundle, branch)

  const baseAllocations = [
    ["Branch progress", path.join(root, "progress.md"), 900],
    ["Branch context", path.join(root, "context.md"), 1400],
    ["Repository overview", path.join(bundle, "overview.md"), 700],
    ["Branch decisions", path.join(root, "decisions.md"), 500],
    ["Branch verification", path.join(root, "verification.md"), 500],
  ]
  const scale = Math.max((budget - 120) / DEFAULT_RESUME_BUDGET, 0.1)
  const sections = []

  for (const [label, filePath, allocation] of baseAllocations) {
    const content = readIfPresent(filePath)
    if (!content) continue
    const relative = normalizePath(path.relative(bundle, filePath))
    sections.push({
      prefix: `## ${label}\n\nSource: \`${relative}\``,
      body: content,
      allocation: Math.max(Math.floor(allocation * scale), 50),
    })
  }

  const header = `# Resume Context Pack\n\nBranch: \`${branch}\`\nBudget: approximately ${budget} tokens`
  process.stdout.write(renderBounded(header, sections, budget))
}

function queryTerms(query) {
  return [...new Set(query.toLowerCase().match(/[\p{L}\p{N}_./:-]{2,}/gu) ?? [])]
}

function occurrences(text, term) {
  let count = 0
  let offset = 0
  while ((offset = text.indexOf(term, offset)) !== -1) {
    count += 1
    offset += term.length
  }
  return count
}

function markdownBody(content) {
  if (!content.startsWith("---")) return content
  const closing = content.indexOf("\n---", 3)
  return closing === -1 ? content : content.slice(closing + 4).trimStart()
}

function snippet(content, terms) {
  const lines = markdownBody(content).split(/\r?\n/)
  let matchIndex = -1
  let bestScore = 0

  for (const [index, line] of lines.entries()) {
    const lowerLine = line.toLowerCase()
    const score = terms.reduce((total, term) => total + occurrences(lowerLine, term), 0)
    if (score > bestScore) {
      matchIndex = index
      bestScore = score
    }
  }

  if (matchIndex === -1) return lines.slice(0, 7).join("\n")
  return lines.slice(Math.max(matchIndex - 2, 0), matchIndex + 5).join("\n")
}

function runRetrieve(options) {
  const bundle = path.resolve(required(options, "bundle"))
  if (!fs.existsSync(bundle) || !fs.statSync(bundle).isDirectory()) {
    throw new Error(`Repository bundle does not exist: ${bundle}`)
  }
  const query = required(options, "query")
  const terms = queryTerms(query)
  if (terms.length === 0) usage("--query must contain searchable terms")

  const budget = positiveInteger(options.budget, DEFAULT_RETRIEVAL_BUDGET, "budget")
  const limit = positiveInteger(options.limit, 5, "limit")
  const branchPrefix = options.branch ? `branches/${options.branch}/` : null
  const selectedBranchRoot = options.branch ? requireBranchContext(bundle, options.branch) : null
  const matches = []

  for (const filePath of walkMarkdown(bundle)) {
    if (["index.md", "log.md"].includes(path.basename(filePath))) continue
    const relative = normalizePath(path.relative(bundle, filePath))
    if (branchPrefix && relative.startsWith("branches/")
      && (!relative.startsWith(branchPrefix) || !belongsToBranch(filePath, selectedBranchRoot))) continue
    const content = fs.readFileSync(filePath, "utf8")
    const status = conceptStatus(content)
    if (relative.startsWith("knowledge/") && status !== "stable") continue
    if (status === "deprecated") continue
    const lowerContent = markdownBody(content).toLowerCase()
    const lowerPath = relative.toLowerCase()
    let score = 0
    for (const term of terms) {
      score += occurrences(lowerContent, term)
      if (lowerPath.includes(term)) score += 6
      if (path.basename(lowerPath).includes(term)) score += 4
    }
    if (score > 0) {
      if (branchPrefix && relative.startsWith(branchPrefix)) score += 3
      matches.push({ content, filePath, relative, score })
    }
  }

  matches.sort((left, right) => right.score - left.score || left.relative.localeCompare(right.relative))
  const selected = matches.slice(0, limit)
  const allocation = Math.max(Math.floor((budget - 100) / Math.max(selected.length, 1)), 25)
  const blocks = selected.map((match) => ({
    prefix: `## ${match.relative}\n\nScore: ${match.score}`,
    body: snippet(match.content, terms),
    allocation,
  }))
  const header = `# Retrieved OKF Context\n\nQuery: ${query}`
  process.stdout.write(selected.length > 0
    ? renderBounded(header, blocks, budget)
    : clip(`${header}\n\nNo lexical matches found.`, budget))
}

function runInspect(options) {
  const bundle = path.resolve(required(options, "bundle"))
  const branch = required(options, "branch")
  const root = requireBranchContext(bundle, branch)
  const paths = [path.join(bundle, "overview.md"), ...walkMarkdown(root).filter((filePath) => belongsToBranch(filePath, root))]
    .filter((filePath) => !["index.md", "log.md"].includes(path.basename(filePath)))
    .sort()

  const rows = paths.map((filePath) => {
    const relative = normalizePath(path.relative(bundle, filePath))
    const tokens = estimateTokens(fs.readFileSync(filePath, "utf8"))
    const recommended = relative.split("/").includes("~topics")
      ? 700
      : (documentBudgets.get(path.basename(filePath)) ?? "-")
    const status = typeof recommended === "number" && tokens > recommended ? "over" : "ok"
    return `| \`${relative}\` | ${tokens} | ${recommended} | ${status} |`
  })
  process.stdout.write(
    `# Context Budget Inspection\n\n| Document | Estimated tokens | Recommended max | Status |\n| --- | ---: | ---: | --- |\n${rows.join("\n")}\n`,
  )
}

const [mode, ...values] = process.argv.slice(2)
const options = parseArguments(values)

try {
  if (mode === "resume") runResume(options)
  else if (mode === "retrieve") runRetrieve(options)
  else if (mode === "inspect") runInspect(options)
  else usage(`Unknown operation: ${mode ?? ""}`)
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exit(1)
}
