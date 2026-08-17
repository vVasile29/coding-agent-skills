---
name: coding-context-okf
description: Refactors, migrations, cross-cutting features, multi-session implementation, and multi-agent coding work. Use before substantial code changes to create and maintain repository- and branch-scoped OKF v0.2 context in the Engineering Context Obsidian vault.
license: MIT
compatibility: opencode
metadata:
  vault-name: Engineering Context
  vault-path: "~/Engineering Context"
  format: okf-0.2
---

# Coding Context in OKF

Maintain durable coding context in the `Engineering Context` Obsidian vault.
The vault is a container; every Git repository is an independent OKF v0.2
bundle, and every qualifying non-default branch is one work scope.

Resolve the vault path from `ENGINEERING_CONTEXT_VAULT`, falling back to
`$HOME/Engineering Context`. Resolve the CLI vault name from
`ENGINEERING_CONTEXT_VAULT_NAME`, falling back to `Engineering Context`.

The canonical format source is the GoogleCloudPlatform OKF v0.2 specification:
https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md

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

## Dependencies and precedence

Load `obsidian-markdown` when authoring vault Markdown. Load `obsidian-cli` only
when the `obsidian` executable is available and vault-aware search, backlinks,
or property operations are useful.

Filesystem reads and edits are the reliable primary interface. Obsidian CLI is
an optional enhancement because it requires a running Obsidian application. If
used, always target the resolved vault name explicitly. Never block coding work
merely because Obsidian or its CLI is unavailable.

OKF v0.2 takes precedence over conflicting Obsidian conventions:

- use relative standard Markdown links for internal relationships, not
  wikilinks or leading-slash links; Obsidian resolves `/` from the vault root,
  while each repository is a separate OKF bundle;
- give every concept document parseable YAML frontmatter and a non-empty `type`;
- preserve the reserved behavior of `index.md` and `log.md`;
- avoid Obsidian-only syntax for semantically important information;
- use Obsidian properties beyond OKF only when optional and portable consumers
  may safely ignore them.

## Resolve repository and branch identity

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

## Bundle layout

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

When creating documents, use the canonical skeletons in
[`references/TEMPLATES.md`](references/TEMPLATES.md). Replace every placeholder
with observed data and omit optional fields or sections that have no evidence.

## Start or resume qualifying work

1. Resolve the remote, worktree root, common Git directory, branch, default
   branch, and current commit.
2. Derive the repository bundle path and exact branch path.
3. Read the repository `index.md` first when the bundle exists.
4. Read the branch `index.md`, `context.md`, and `progress.md` when the branch
   context exists. Follow links only when relevant.
5. Create a missing repository bundle with `index.md`, `log.md`, and
   `overview.md`.
6. Create a missing branch context with only `index.md`, `context.md`, and
   `progress.md`.
7. Explore enough source code to populate accurate context before substantial
   edits. Do not invent architecture from the user's request alone.

If context already exists, compare its recorded commit and worktree information
with current Git state. Reconcile divergence from code and Git history before
trusting stale progress.

## OKF document rules

The bundle-root `index.md` may contain only this frontmatter:

```yaml
---
okf_version: "0.2"
---
```

Other `index.md` files have no frontmatter. They list immediate concepts and
subdirectories with standard Markdown links and short descriptions.

Use relative links within each repository bundle. Although OKF also permits
leading-slash bundle-relative links, those links are ambiguous when several OKF
bundles share one Obsidian vault.

`log.md` has no frontmatter. Use ISO `YYYY-MM-DD` headings, newest first, and
append only meaningful creation, promotion, stabilization, or deprecation
events.

Every other Markdown file is an OKF concept. Use only the fields warranted by
available evidence:

```yaml
---
type: <descriptive producer-defined type>
title: <human-readable title>
description: <one-sentence summary>
tags: [<short-tag>]
status: draft
generated:
  by: opencode/<model-id>
  at: <ISO-8601 timestamp>
sources:
  - id: repository-head
    resource: <remote and exact commit scope>
    title: Repository state inspected for this concept
---
```

OKF intentionally has no registered `type` taxonomy. Use clear types such as
`Software Repository`, `Branch Context`, `Work Progress`, `Decision Record`,
`Verification Record`, or another self-explanatory domain type.

Use `sources` only for materials actually inspected. Attribute specific claims
with OKF footnotes when useful. Never claim human verification unless the user
actually reviewed the content.

## Document responsibilities

`overview.md` contains stable repository purpose, architecture, conventions,
and important commands that are not obvious from the source tree.

`context.md` contains the branch objective, non-goals, constraints, baseline,
affected areas, significant findings, and current implementation plan.

`progress.md` contains current worktree path, baseline and observed HEAD,
completed work, current work, next steps, and blockers. Keep it concise enough
to serve as a session handoff.

`decisions.md` is created only for consequential choices with alternatives and
rationale. Do not use it as a chronological scratchpad.

`verification.md` is created only when verification evidence exists. Record
commands, observed outcomes, remaining failures, and untested risks; never turn
an intended command into a claimed result.

`knowledge/` contains durable repository-level concepts only after they are
merged or verified against the default branch. Branch-specific observations
remain in the branch context until then.

## Update lifecycle

Update branch documents:

- after meaningful discoveries or completed phases;
- before context compaction or agent handoff;
- after verification changes confidence;
- when the task reaches completion.

Do not update the vault after every tool call or minor edit.

Use `status: draft` while branch knowledge is active or unverified. After merge
or explicit verification against the default branch, change durable concepts to
`status: stable`. Mark abandoned or superseded concepts `status: deprecated`.
Keep branch folders at stable paths rather than moving them into an archive.

Update `generated.by` and `generated.at` whenever concept content changes.
Preserve unknown valid frontmatter keys when editing existing concepts.

## Safety and version control

- The source repository and its checked-in documentation remain authoritative.
- Never store credentials, tokens, private keys, environment values, or raw
  outputs likely to contain secrets.
- Prefer summaries with file, symbol, commit, and command references over copied
  source or long logs.
- Do not modify unrelated repository or branch bundles.
- The vault is a separate local Git repository. Do not stage or commit vault
  changes unless the user explicitly requests it.
- Never include vault changes in commits made to a source repository.

## Validate before finishing

Check the affected repository bundle mechanically where possible:

1. Every non-reserved `.md` file has parseable YAML frontmatter.
2. Every concept has a non-empty `type`.
3. `index.md` and `log.md` obey their reserved formats.
4. Internal concept relationships use relative standard Markdown links.
5. Index entries resolve or are explicitly left as tolerated broken links.
6. The bundle root declares `okf_version: "0.2"`.
7. Progress and verification statements match current Git and command results.

Report vault files created or updated in the final implementation summary.
