---
name: coding-context-okf
description: Refactors, migrations, cross-cutting features, multi-session implementation, and multi-agent coding work. Use before substantial code changes and when asked to checkpoint, compact, resume, or retrieve repository- and branch-scoped OKF v0.2 context from an Engineering Context directory.
license: MIT
metadata:
  vault-name: Engineering Context
  vault-path: "~/Engineering Context"
  format: okf-0.2
---

# Coding Context in OKF

Maintain durable coding context in an `Engineering Context` directory. The
directory is a container; every Git repository is an independent OKF v0.2
bundle, and every qualifying non-default branch is one work scope.

Resolve the context path from `ENGINEERING_CONTEXT_VAULT`, falling back to
`$HOME/Engineering Context`. Resolve the optional Obsidian CLI vault name from
`ENGINEERING_CONTEXT_VAULT_NAME`, falling back to `Engineering Context`.

The canonical format source is the GoogleCloudPlatform OKF v0.2 specification:
https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md

## Standalone Operation

This skill is independent of coding pipelines and agent roles. Use ordinary
filesystem operations as the primary interface and do not edit host or agent
configuration. Obsidian and Obsidian CLI are optional and never required.

When the resolved context path is outside the agent's allowed workspace,
request the host's normal external-directory permission. Do not require a
special reference or integration entry.

On first activation, create only the context root, `repositories/`, the resolved
repository and branch directory chain, and the required Markdown files. Do not
create `.obsidian`, initialize a Git repository in the context directory, or
create optional documents before they contain useful evidence.

## Trigger

Use this workflow before substantial implementation work, including:

- refactors and migrations;
- cross-cutting features;
- work expected to span sessions or context compaction;
- work delegated among agents;
- work performed through multiple Git worktrees.

A request to refactor one design into another always qualifies. Skip trivial
single-file edits, formatting-only changes, and short factual investigations
unless the user explicitly requests persistent context.

## Context Relief Contract

External memory reduces active context only after old conversation history is
compacted or replaced and saved content is loaded selectively. Writing notes
without later compacting or starting fresh adds overhead rather than saving
context.

Use this cycle for long-running work:

```text
work -> checkpoint -> compact or start fresh -> resume -> retrieve on demand
```

Never load the whole context directory, repository bundle, branch directory, or
topic collection into one prompt. Keep the default resume pack near 4,000
estimated tokens and individual retrieval near 1,500. These are approximate
budgets based on three characters per token, not provider billing measurements.

The branch `context.md` is a bounded synthesis and navigation map, not a store
for every code-specific detail. Put deeper findings in atomic `~topics/` notes
and retrieve them only when the next action needs them.

## Resolve Repository And Branch Identity

Resolve identity from Git before reading or writing context:

```bash
git rev-parse --show-toplevel
git rev-parse --path-format=absolute --git-common-dir
git remote get-url origin
git symbolic-ref --quiet --short HEAD
git rev-parse HEAD
git symbolic-ref --quiet --short refs/remotes/origin/HEAD
```

Use the first configured remote only when `origin` does not exist. If no remote
exists, ask the user for a canonical repository identity; do not silently use a
local directory name.

Normalize common remote forms into `<host>/<namespace>/<repository>`:

```text
git@github.com:acme/payments.git        -> github.com/acme/payments
https://github.com/acme/payments.git    -> github.com/acme/payments
ssh://git@gitlab.com/acme/payments.git  -> gitlab.com/acme/payments
```

Remove credentials, identity-irrelevant ports, leading slashes, and the trailing
`.git`. Preserve nested namespaces.

The current branch is the work identity. Preserve its slash-separated name as
nested directories below `branches/`. A branch named `feature/auth-v2` maps to
`branches/feature/auth-v2/`.

Do not initialize persistent context on detached HEAD or the repository's
default branch. Propose a feature branch name and ask for approval before
creating or switching branches. Never change Git branch state without approval.

Git worktrees share repository identity through the remote and Git common
directory. The checked-out branch selects the branch context. Record the
current worktree path in `progress.md`, but never use it as a context directory
key.

## Bundle Layout

Within the resolved context path, a repository bundle is:

```text
repositories/<host>/<namespace>/<repository>/
  index.md
  log.md
  overview.md
  branches/<full-branch-name>/
    index.md
    context.md
    progress.md
    decisions.md       # create only when useful
    verification.md    # create only when useful
    ~topics/           # reserved namespace; create only when useful
      index.md
      <concept>.md
  knowledge/           # create only after durable knowledge exists
    index.md
    <concept>.md
```

Do not create Markdown navigation files above repository bundle roots. Each
repository root `index.md` declares its own OKF version.

Before authoring or updating context, read and follow the normative
[`references/OKF-WORKFLOW.md`](references/OKF-WORKFLOW.md) rules. Use the
canonical skeletons in
[`references/TEMPLATES.md`](references/TEMPLATES.md), replacing placeholders
with observed data and omitting optional fields or sections without evidence.

Resolve the read-only context tool relative to this skill's host-provided base
directory:

```bash
CONTEXT_TOOL="<resolved-skill-directory>/scripts/context-pack.mjs"
```

Do not assume a particular global skill installation directory.

## Start Or Resume Qualifying Work

1. Resolve the remote, worktree root, common Git directory, branch, default
   branch, and current commit.
2. Derive the repository bundle path and exact branch path.
3. Read the repository `index.md` and branch `index.md` first when they exist;
   do not eagerly follow every linked concept.
4. When branch context exists, run the bounded `resume` operation rather than
   loading every branch document independently.
5. Create a missing repository bundle with only `index.md`, `log.md`, and
   `overview.md`.
6. Create a missing branch context with only `index.md`, `context.md`, and
   `progress.md`.
7. Explore enough source code to populate accurate context before substantial
   edits. Do not invent architecture from the user's request alone.

If context already exists, compare its recorded commit and worktree information
with current Git state. Reconcile divergence from code and Git history before
trusting stale progress.

## Branch Topic Notes

Create `~topics/` only when a detailed branch concept is useful. The leading
`~` reserves a namespace that cannot collide with a child Git branch because
Git ref names cannot contain that character. A topic should
capture one coherent finding that is expensive to rediscover and not needed in
every resume, such as:

- behavior or an invariant spread across several files or repositories;
- an API, storage, migration, or compatibility contract;
- a subtle control flow, failure mode, or architectural boundary;
- evidence and source references needed by later decisions;
- provisional knowledge likely to help another phase, agent, or session.

Do not create topics for complete source snippets, every file or symbol read,
raw logs, temporary debugging output, obvious facts available through one exact
search, or turn-by-turn reasoning.

Use one descriptive concept per note and target 300-700 estimated tokens. Name
the note for the concept, not the task or ticket. Keep exact file, symbol,
commit, and command references, but summarize code rather than copying it.

When creating the first topic, create `~topics/index.md`, link the note there,
and add only a short finding plus a relative link in `context.md`. Avoid
duplicating the topic body in `context.md`.

Branch topics remain `status: draft`. They are working knowledge, not proof of
default-branch behavior.

## External-Memory Operations

### Checkpoint

Checkpoint after meaningful milestones, before expected compaction, before an
agent handoff, or when context utilization is around 70 percent. If utilization
is unavailable, checkpoint when the transcript contains substantial exploration
or tool output that is no longer needed verbatim.

During a checkpoint:

1. Update `progress.md` with exact Git state, completed work, current work, next
   actions, and blockers.
2. Keep `context.md` to durable constraints, affected areas, current
   conclusions, plan changes, and links to relevant topics.
3. Create or update topic notes only for qualifying detailed findings; remove
   duplicated detail from `context.md`.
4. Create or update `decisions.md` only for consequential choices and rationale.
5. Create or update `verification.md` only with commands actually run and
   outcomes actually observed.
6. Remove obsolete detail and consolidate repeated history; do not append
   indefinitely.
7. Run `inspect` and tighten documents that exceed their recommended budgets.
8. Compact or begin a fresh session after the checkpoint when active context
   needs to be reclaimed. If the agent cannot initiate that transition, tell
   the user the checkpoint is ready.

Checkpointing is semantic and remains the active agent's responsibility. Never
delegate it to a model that cannot preserve source references, Git state,
uncertainty, and verification truthfully.

### Resume

After a fresh session or compaction, resolve repository and branch identity,
then generate one bounded context pack:

```bash
node "$CONTEXT_TOOL" resume \
  --bundle "$BUNDLE_PATH" \
  --branch "$BRANCH" \
  --budget "${CODING_CONTEXT_RESUME_TOKENS:-4000}"
```

The pack prioritizes `progress.md`, `context.md`, `overview.md`, `decisions.md`,
and `verification.md`. It deliberately excludes branch topic bodies and stable
knowledge concepts. Do not immediately reopen every source note. Verify the
recorded HEAD, then retrieve only what the next action requires.

### Retrieve

Search with symbols, filenames, APIs, errors, decisions, or domain terms:

```bash
node "$CONTEXT_TOOL" retrieve \
  --bundle "$BUNDLE_PATH" \
  --branch "$BRANCH" \
  --query "$QUERY" \
  --budget "${CODING_CONTEXT_RETRIEVAL_TOKENS:-1500}" \
  --limit 5
```

With `--branch`, retrieval searches the active branch plus repository-level
overview and stable knowledge, and excludes other branch histories. Results are
ranked snippets and source paths, not authoritative code. Follow only useful
notes and verify material claims with exact source search or Git.

### Inspect Budgets

Check branch note sizes without loading their bodies into model context:

```bash
node "$CONTEXT_TOOL" inspect --bundle "$BUNDLE_PATH" --branch "$BRANCH"
```

Recommended upper bounds:

| Document | Estimated tokens |
| --- | ---: |
| `overview.md` | 1,000 |
| `context.md` | 1,500 |
| `progress.md` | 900 |
| `decisions.md` | 700 |
| `verification.md` | 700 |
| each `~topics/*.md` concept | 700 |

Prefer shorter notes whenever they preserve the same evidence and next actions.

## Promote Durable Knowledge

After merge or explicit verification against the default branch, review branch
topics individually. For each topic:

- promote it to `knowledge/<concept>.md` with `status: stable` when it remains
  useful and is supported by current default-branch sources;
- merge it into an existing stable concept when that avoids duplication;
- leave it branch-scoped when it is useful only as implementation history;
- mark it `status: deprecated` when superseded or disproven.

Promotion is a semantic rewrite, not a blind file move. Update sources, remove
branch-only assumptions, add the concept to `knowledge/index.md`, and record a
meaningful promotion or deprecation event in `log.md`.

## Safety And Completion

- The source repository and checked-in documentation remain authoritative.
- Never store credentials, tokens, private keys, environment values, or raw
  output likely to contain secrets.
- Do not modify unrelated repository or branch bundles.
- Do not stage or commit context-directory changes unless explicitly requested.
- Never include context-directory changes in source-repository commits.
- Validate the affected bundle using the normative workflow rules.
- Report context files created or updated in the final implementation summary.
