import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const tool = path.join(
  repositoryRoot,
  "skills/coding-context-okf/scripts/context-pack.mjs",
)

function fixture() {
  const bundle = fs.mkdtempSync(path.join(os.tmpdir(), "coding-context-pack-"))
  const branchRoot = path.join(bundle, "branches/feature/context-budgeting")
  const otherBranchRoot = path.join(bundle, "branches/feature/old-auth-work")
  const childBranchRoot = path.join(branchRoot, "child")
  fs.mkdirSync(path.join(bundle, "knowledge"), { recursive: true })
  fs.mkdirSync(path.join(branchRoot, "~topics"), { recursive: true })
  fs.mkdirSync(path.join(otherBranchRoot, "~topics"), { recursive: true })
  fs.mkdirSync(path.join(childBranchRoot, "~topics"), { recursive: true })
  fs.writeFileSync(
    path.join(bundle, "overview.md"),
    "---\ntype: Software Repository\nstatus: draft\n---\n# Overview\nUses deterministic context packs.\n",
  )
  fs.writeFileSync(
    path.join(branchRoot, "context.md"),
    "---\ntype: Branch Context\nstatus: draft\n---\n# Context\nImplement bounded lexical retrieval.\n",
  )
  fs.writeFileSync(
    path.join(branchRoot, "progress.md"),
    "---\ntype: Work Progress\nstatus: draft\n---\n# Progress\nNext: add token budgets.\n",
  )
  fs.writeFileSync(
    path.join(branchRoot, "decisions.md"),
    "---\ntype: Decision Record\nstatus: draft\n---\n# Decisions\nUse deterministic character budgets.\n",
  )
  fs.writeFileSync(
    path.join(branchRoot, "verification.md"),
    "---\ntype: Verification Record\nstatus: draft\n---\n# Verification\nNode tests passed.\n",
  )
  fs.writeFileSync(
    path.join(branchRoot, "~topics/token-validation.md"),
    "---\ntype: Branch Topic\nstatus: draft\n---\n# Token validation\nThe audienceInvariantNeedle applies to refresh token validation.\n",
  )
  fs.writeFileSync(
    path.join(branchRoot, "~topics/context.md"),
    "---\ntype: Branch Topic\nstatus: draft\n---\n# Context concept\nThe pairedTopicNeedle remains retrievable.\n",
  )
  fs.writeFileSync(
    path.join(branchRoot, "~topics/progress.md"),
    "---\ntype: Branch Topic\nstatus: draft\n---\n# Progress concept\nThis valid filename must not hide sibling topics.\n",
  )
  fs.writeFileSync(
    path.join(otherBranchRoot, "~topics/token-validation.md"),
    "---\ntype: Branch Topic\nstatus: draft\n---\n# Old token validation\nThe audienceInvariantNeedle was previously disabled.\n",
  )
  fs.writeFileSync(
    path.join(childBranchRoot, "context.md"),
    "---\ntype: Branch Context\nstatus: draft\n---\n# Child context\n",
  )
  fs.writeFileSync(
    path.join(childBranchRoot, "progress.md"),
    "---\ntype: Work Progress\nstatus: draft\n---\n# Child progress\n",
  )
  fs.writeFileSync(
    path.join(childBranchRoot, "~topics/token-validation.md"),
    "---\ntype: Branch Topic\nstatus: draft\n---\n# Child token validation\nThe audienceInvariantNeedle differs in the child branch.\n",
  )
  fs.writeFileSync(
    path.join(bundle, "knowledge/retrieval.md"),
    "---\ntype: Reference\nstatus: stable\n---\n# Retrieval\nBM25 and lexical retrieval avoid embedding overhead.\n",
  )
  fs.writeFileSync(
    path.join(bundle, "knowledge/unrelated.md"),
    "---\ntype: Reference\nstatus: stable\n---\n# Unrelated\nRelease process notes.\n",
  )
  fs.writeFileSync(
    path.join(bundle, "knowledge/draft-retrieval.md"),
    "---\ntype: Reference\nstatus: draft # awaiting promotion\n---\n# Draft retrieval\nThe draftKnowledgeNeedle is not stable.\nstatus: stable\n",
  )
  fs.writeFileSync(
    path.join(bundle, "knowledge/implicit-stable.md"),
    "---\ntype: Reference\n---\n# Implicit stable knowledge\nThe implicitStableNeedle is stable by default.\n",
  )
  return bundle
}

test("resume emits the bounded essential working set", () => {
  const bundle = fixture()
  const output = execFileSync(process.execPath, [
    tool,
    "resume",
    "--bundle",
    bundle,
    "--branch",
    "feature/context-budgeting",
    "--budget",
    "300",
  ], { encoding: "utf8" })

  assert.match(output, /Branch progress/)
  assert.match(output, /Branch context/)
  assert.match(output, /Repository overview/)
  assert.doesNotMatch(output, /audienceInvariantNeedle/)
  assert.doesNotMatch(output, /BM25 and lexical retrieval/)
  assert.ok(Math.ceil(output.length / 3) <= 300)
})

test("resume includes optional summaries without loading stable knowledge", () => {
  const bundle = fixture()
  const output = execFileSync(process.execPath, [
    tool,
    "resume",
    "--bundle",
    bundle,
    "--branch",
    "feature/context-budgeting",
    "--budget",
    "1000",
  ], { encoding: "utf8" })

  assert.match(output, /Branch decisions/)
  assert.match(output, /Branch verification/)
  assert.doesNotMatch(output, /BM25 and lexical retrieval/)
  assert.doesNotMatch(output, /audienceInvariantNeedle/)
})

test("very small resume budgets remain hard caps", () => {
  const bundle = fixture()
  const output = execFileSync(process.execPath, [
    tool,
    "resume",
    "--bundle",
    bundle,
    "--branch",
    "feature/context-budgeting",
    "--budget",
    "10",
  ], { encoding: "utf8" })

  assert.ok(Math.ceil(output.length / 3) <= 10)
})

test("retrieve ranks matching concepts and respects the output budget", () => {
  const bundle = fixture()
  const output = execFileSync(process.execPath, [
    tool,
    "retrieve",
    "--bundle",
    bundle,
    "--branch",
    "feature/context-budgeting",
    "--query",
    "lexical retrieval embeddings",
    "--budget",
    "200",
    "--limit",
    "3",
  ], { encoding: "utf8" })

  assert.match(output, /knowledge\/retrieval\.md/)
  assert.doesNotMatch(output, /knowledge\/unrelated\.md/)
  assert.ok(Math.ceil(output.length / 3) <= 200)
})

test("retrieve selects active branch topics and excludes other branches", () => {
  const bundle = fixture()
  const output = execFileSync(process.execPath, [
    tool,
    "retrieve",
    "--bundle",
    bundle,
    "--branch",
    "feature/context-budgeting",
    "--query",
    "audienceInvariantNeedle",
    "--budget",
    "200",
    "--limit",
    "3",
  ], { encoding: "utf8" })

  assert.match(output, /branches\/feature\/context-budgeting\/~topics\/token-validation\.md/)
  assert.doesNotMatch(output, /branches\/feature\/old-auth-work/)
  assert.doesNotMatch(output, /branches\/feature\/context-budgeting\/child/)
  assert.ok(Math.ceil(output.length / 3) <= 200)
})

test("reserved topic namespace cannot be mistaken for a child branch", () => {
  const bundle = fixture()
  const output = execFileSync(process.execPath, [
    tool,
    "retrieve",
    "--bundle",
    bundle,
    "--branch",
    "feature/context-budgeting",
    "--query",
    "pairedTopicNeedle",
    "--budget",
    "200",
  ], { encoding: "utf8" })

  assert.match(output, /~topics\/context\.md/)
})

test("retrieve excludes draft repository knowledge", () => {
  const bundle = fixture()
  const output = execFileSync(process.execPath, [
    tool,
    "retrieve",
    "--bundle",
    bundle,
    "--branch",
    "feature/context-budgeting",
    "--query",
    "draftKnowledgeNeedle",
    "--budget",
    "200",
  ], { encoding: "utf8" })

  assert.match(output, /No lexical matches found/)
  assert.doesNotMatch(output, /knowledge\/draft-retrieval\.md/)
})

test("retrieve treats omitted OKF status as stable", () => {
  const bundle = fixture()
  const output = execFileSync(process.execPath, [
    tool,
    "retrieve",
    "--bundle",
    bundle,
    "--branch",
    "feature/context-budgeting",
    "--query",
    "implicitStableNeedle",
    "--budget",
    "200",
  ], { encoding: "utf8" })

  assert.match(output, /knowledge\/implicit-stable\.md/)
})

test("retrieve rejects a missing branch context", () => {
  const bundle = fixture()
  assert.throws(() => execFileSync(process.execPath, [
    tool,
    "retrieve",
    "--bundle",
    bundle,
    "--branch",
    "feature/missing",
    "--query",
    "retrieval",
  ], { stdio: "pipe" }), /Command failed/)
})

test("branch operations reject a namespace-only ancestor", () => {
  const bundle = fixture()
  for (const mode of ["resume", "inspect"]) {
    assert.throws(() => execFileSync(process.execPath, [
      tool,
      mode,
      "--bundle",
      bundle,
      "--branch",
      "feature",
    ], { stdio: "pipe" }), /Command failed/)
  }
  assert.throws(() => execFileSync(process.execPath, [
    tool,
    "retrieve",
    "--bundle",
    bundle,
    "--branch",
    "feature",
    "--query",
    "retrieval",
  ], { stdio: "pipe" }), /Command failed/)
})

test("bounded retrieval keeps provenance for every emitted snippet", () => {
  const bundle = fixture()
  const output = execFileSync(process.execPath, [
    tool,
    "retrieve",
    "--bundle",
    bundle,
    "--branch",
    "feature/context-budgeting",
    "--query",
    "retrieval",
    "--budget",
    "90",
    "--limit",
    "3",
  ], { encoding: "utf8" })

  assert.ok(Math.ceil(output.length / 3) <= 90)
  for (const block of output.split("\n## ").slice(1)) {
    assert.match(block, /^[^\n]+\.md\n\nScore: \d+/)
  }
})

test("numeric options reject non-integer values", () => {
  const bundle = fixture()
  for (const invalid of ["1.5", "10junk", "0", "-1"]) {
    const result = spawnSync(process.execPath, [
      tool,
      "resume",
      "--bundle",
      bundle,
      "--branch",
      "feature/context-budgeting",
      "--budget",
      invalid,
    ], { encoding: "utf8" })

    assert.equal(result.status, 2)
    assert.match(result.stderr, /--budget must be a positive integer/)
  }
})

test("inspect reports recommended budget overruns", () => {
  const bundle = fixture()
  fs.appendFileSync(
    path.join(bundle, "branches/feature/context-budgeting/progress.md"),
    "x".repeat(3000),
  )
  const output = execFileSync(process.execPath, [
    tool,
    "inspect",
    "--bundle",
    bundle,
    "--branch",
    "feature/context-budgeting",
  ], { encoding: "utf8" })

  assert.match(output, /progress\.md` \| \d+ \| 900 \| over/)
})

test("inspect applies the topic note budget", () => {
  const bundle = fixture()
  fs.writeFileSync(
    path.join(bundle, "branches/feature/context-budgeting/~topics/context.md"),
    "---\ntype: Branch Topic\nstatus: draft\n---\n" + "y".repeat(2200),
  )
  fs.writeFileSync(
    path.join(bundle, "branches/feature/context-budgeting/~topics/progress.md"),
    "---\ntype: Branch Topic\nstatus: draft\n---\nA valid paired topic filename.\n",
  )
  fs.appendFileSync(
    path.join(bundle, "branches/feature/context-budgeting/~topics/token-validation.md"),
    "x".repeat(2200),
  )
  const output = execFileSync(process.execPath, [
    tool,
    "inspect",
    "--bundle",
    bundle,
    "--branch",
    "feature/context-budgeting",
  ], { encoding: "utf8" })

  assert.match(output, /~topics\/token-validation\.md` \| \d+ \| 700 \| over/)
  assert.match(output, /~topics\/context\.md` \| \d+ \| 700 \| over/)
  assert.match(output, /~topics\/progress\.md` \| \d+ \| 700 \| ok/)
  assert.doesNotMatch(output, /\/child\//)
})
