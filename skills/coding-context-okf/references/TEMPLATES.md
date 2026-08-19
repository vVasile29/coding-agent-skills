# OKF Coding Context Templates

Replace angle-bracket placeholders with observed values. Do not retain empty
placeholder text. Optional documents are created only when they contain useful
evidence.

Keep concepts bounded for selective resume: `overview.md` about 1,000 estimated
tokens, `context.md` 1,500, `progress.md` 900, and optional decision or
verification summaries 700 each. Each branch topic targets 300-700 estimated
tokens. Replace stale detail rather than appending a per-turn journal.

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
  by: <agent>/<model-id>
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
Add `* [Topics](~topics/) - Detailed findings retrieved on demand.` only after
the first topic and `~topics/index.md` exist.

## Branch `context.md`

```markdown
---
type: Branch Context
title: <Branch name> context
description: <One-sentence intended outcome>
tags: [branch-context]
status: draft
generated:
  by: <agent>/<model-id>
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

<Concise verified conclusions. Link detailed findings in `~topics/` rather than
duplicating their bodies here.>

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
  by: <agent>/<model-id>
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

<Concise completed phases and outcomes, not a chronological activity log.>

## Current

<What is actively in progress.>

## Next

<Concrete next actions.>

## Blockers

<Unresolved blockers, or `None`.>
```

## Optional Branch `~topics/index.md`

Create this index with the first branch topic:

```markdown
# Branch Topics

* [<Concept title>](<concept-slug>.md) - <One-sentence retrieval cue.>
```

## Optional Branch Topic

```markdown
---
type: Branch Topic
title: <Concept title>
description: <One-sentence statement of the detailed finding>
tags: [branch-topic, <domain-tag>]
status: draft
generated:
  by: <agent>/<model-id>
  at: <ISO-8601 timestamp>
sources:
  - id: repository-head
    resource: <remote URL and exact commit scope>
    title: Repository evidence inspected for this topic
---

# <Concept title>

## Finding

<Concise explanation of the behavior, contract, invariant, or boundary.>

## Evidence

<Exact files, symbols, commits, commands, or external sources supporting the finding.>

## Implications

<Why this matters to later implementation, review, verification, or maintenance.>
```

Create one note per coherent concept. Do not use this template for copied source,
raw logs, obvious symbol facts, or chronological scratch notes.

## Optional `decisions.md`

```markdown
---
type: Decision Record
title: <Branch name> decisions
description: Consequential implementation decisions for <branch name>.
status: draft
generated:
  by: <agent>/<model-id>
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
  by: <agent>/<model-id>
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

## Optional Stable Knowledge Concept

Create or update this only after merge or explicit verification against the
default branch:

```markdown
---
type: <Descriptive stable concept type>
title: <Concept title>
description: <One-sentence durable repository knowledge>
tags: [repository-knowledge, <domain-tag>]
status: stable
generated:
  by: <agent>/<model-id>
  at: <ISO-8601 timestamp>
sources:
  - id: repository-head
    resource: <remote URL and exact default-branch commit scope>
    title: Default-branch evidence supporting this concept
---

# <Concept title>

## Summary

<Durable behavior or architecture, with branch-only assumptions removed.>

## Evidence

<Exact current source references.>
```
