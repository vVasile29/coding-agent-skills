# OKF Coding Context Templates

Replace angle-bracket placeholders with observed values. Do not retain empty
placeholder text. Optional documents are created only when they contain useful
evidence.

## Repository `index.md`

```markdown
---
okf_version: "0.2"
---

# <Repository name>

## Repository

* [Overview](overview.md) - Stable purpose, architecture, conventions, and commands.

## Branches

* [<Branch name>](branches/<branch-path>/) - Context for the branch's substantial work.
```

## Repository `log.md`

```markdown
# Repository Knowledge Update Log

## <YYYY-MM-DD>

* **Initialization**: Created the repository OKF bundle and [overview](overview.md).
```

## Repository `overview.md`

```markdown
---
type: Software Repository
title: <Repository name>
description: <One-sentence repository purpose>
status: draft
generated:
  by: opencode/<model-id>
  at: <ISO-8601 timestamp>
sources:
  - id: repository-head
    resource: <remote URL and exact commit scope>
    title: Repository state inspected for this overview
---

# <Repository name>

## Purpose

<Purpose established from repository evidence.>

## Architecture

<Only stable architecture that is not obvious from filenames.>

## Conventions

<Repository-specific conventions.>

## Commands

<Important build, test, lint, or operational commands verified from the repository.>
```

## Branch `index.md`

```markdown
# <Branch name>

* [Context](context.md) - Objective, scope, constraints, findings, and plan.
* [Progress](progress.md) - Current implementation state and next actions.
```

Add links to `decisions.md` and `verification.md` only after those files exist.

## Branch `context.md`

```markdown
---
type: Branch Context
title: <Branch name> context
description: <One-sentence intended outcome>
tags: [branch-context]
status: draft
generated:
  by: opencode/<model-id>
  at: <ISO-8601 timestamp>
sources:
  - id: repository-head
    resource: <remote URL and exact commit scope>
    title: Repository state inspected for this branch context
---

# <Branch name> Context

## Objective

<Requested outcome.>

## Non-Goals

<Explicit exclusions, or state that none are known.>

## Constraints

<Behavior, interfaces, compatibility, and user constraints that must hold.>

## Baseline

- Base branch: `<default branch>`
- Baseline commit: `<commit>`
- Initial branch HEAD: `<commit>`

## Affected Areas

<Relevant files, symbols, modules, and boundaries.>

## Findings

<Important verified discoveries with source references.>

## Plan

<Current phased implementation plan.>
```

## Branch `progress.md`

```markdown
---
type: Work Progress
title: <Branch name> progress
description: Current implementation state and handoff for <branch name>.
tags: [work-progress]
status: draft
generated:
  by: opencode/<model-id>
  at: <ISO-8601 timestamp>
sources:
  - id: repository-head
    resource: <remote URL and exact commit scope>
    title: Current branch state
---

# <Branch name> Progress

## Git State

- Repository: `<normalized remote>`
- Branch: `<full branch name>`
- Worktree: `<absolute current worktree path>`
- Baseline: `<commit>`
- Observed HEAD: `<commit>`

## Completed

<Completed work only.>

## Current

<What is actively in progress.>

## Next

<Concrete next actions.>

## Blockers

<Unresolved blockers, or `None`.>
```

## Optional `decisions.md`

```markdown
---
type: Decision Record
title: <Branch name> decisions
description: Consequential implementation decisions for <branch name>.
status: draft
generated:
  by: opencode/<model-id>
  at: <ISO-8601 timestamp>
sources:
  - id: repository-head
    resource: <remote URL and exact commit scope>
    title: Repository evidence considered by these decisions
---

# <Branch name> Decisions

## <Decision title>

### Decision

<Chosen approach.>

### Alternatives

<Material alternatives considered.>

### Rationale

<Evidence and tradeoffs supporting the choice.>
```

## Optional `verification.md`

```markdown
---
type: Verification Record
title: <Branch name> verification
description: Executed checks and observed results for <branch name>.
status: draft
generated:
  by: opencode/<model-id>
  at: <ISO-8601 timestamp>
sources:
  - id: repository-head
    resource: <remote URL and exact commit scope>
    title: Exact branch state subjected to verification
---

# <Branch name> Verification

## Results

| Command | Result | Evidence |
| --- | --- | --- |
| `<executed command>` | `<passed, failed, or blocked>` | `<concise observed output>` |

## Remaining Risks

<Untested behavior and unresolved failures, or `None known`.>
```
