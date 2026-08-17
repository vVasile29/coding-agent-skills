---
name: coding-context-okf
description: Refactors, migrations, cross-cutting features, multi-session implementation, and multi-agent coding work. Use before substantial code changes to create and maintain repository- and branch-scoped OKF v0.2 context in an Engineering Context directory.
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

Resolve the vault path from `ENGINEERING_CONTEXT_VAULT`, falling back to
`$HOME/Engineering Context`. Resolve the CLI vault name from
`ENGINEERING_CONTEXT_VAULT_NAME`, falling back to `Engineering Context`.

The canonical format source is the GoogleCloudPlatform OKF v0.2 specification:
https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md

## Standalone Operation

This skill has no prerequisite skills. Use ordinary filesystem operations as
the primary interface and do not edit host or agent configuration. Obsidian and
Obsidian CLI are optional and never required.

When the resolved vault path is outside the agent's allowed workspace, request
the host's normal external-directory permission. Do not require a special
reference, integration, or configuration entry.

On the first qualifying activation, create only:

- the resolved vault root and its `repositories/` directory;
- the directory chain for the resolved repository and branch;
- the required repository and branch Markdown files described below.

Do not create `.obsidian`, initialize a Git repository in the vault, or create
optional documents before they contain useful evidence.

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

## Resolve Repository And Branch Identity

Resolve identity from Git before reading or writing vault context:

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
git@github.com:acme/payments.git       -> github.com/acme/payments
https://github.com/acme/payments.git   -> github.com/acme/payments
ssh://git@gitlab.com/acme/payments.git -> gitlab.com/acme/payments
```

Remove credentials, ports that are not part of repository identity, leading
slashes, and the trailing `.git`. Preserve nested namespaces.

The current branch is the work identity. Preserve its slash-separated name as
nested directories below `branches/`. A branch named `feature/auth-v2` maps to
`branches/feature/auth-v2/`.

Do not initialize persistent context on detached HEAD or the repository's
default branch. Propose a feature branch name and ask for approval before
creating or switching branches. Never change Git branch state without approval.

Git worktrees do not create separate repository identities. The remote and Git
common directory identify the shared repository; the checked-out branch selects
the branch context. Record the current worktree path in `progress.md`, but never
use it as a vault directory key.

## Bundle Layout

Within the resolved vault path, a repository bundle is:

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
  knowledge/           # create only after durable knowledge exists
    index.md
    <concept>.md
```

Do not create Markdown navigation files above repository bundle roots. Each
repository root `index.md` declares its own OKF version.

## Start Or Continue Qualifying Work

1. Resolve the remote, worktree root, common Git directory, branch, default
   branch, and current commit.
2. Derive the repository bundle path and exact branch path.
3. Read the repository `index.md` first when the bundle exists.
4. Read the branch `index.md`, `context.md`, and `progress.md` when the branch
   context exists. Follow links only when relevant.
5. Create a missing repository bundle with only `index.md`, `log.md`, and
   `overview.md`.
6. Create a missing branch context with only `index.md`, `context.md`, and
   `progress.md`.
7. Explore enough source code to populate accurate context before substantial
   edits. Do not invent architecture from the user's request alone.

If context already exists, compare its recorded commit and worktree information
with current Git state. Reconcile divergence from code and Git history before
trusting stale progress.

Before authoring or updating context, read and follow the normative
[`references/OKF-WORKFLOW.md`](references/OKF-WORKFLOW.md) rules. Use the
canonical skeletons in
[`references/TEMPLATES.md`](references/TEMPLATES.md), replacing placeholders
with observed data and omitting optional fields or sections without evidence.
