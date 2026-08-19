# Coding Agent Skills

Agent-neutral skills for maintaining substantial coding context as
repository- and branch-scoped [Open Knowledge Format (OKF) v0.2](https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md)
bundles.

## Included Skill

`coding-context-okf` activates for refactors, migrations, cross-cutting
features, multi-session work, multi-agent work, and work across Git worktrees.
It:

- stores each Git remote as an independent OKF bundle;
- uses each non-default branch as a work scope;
- keeps a small branch context as the resume map;
- stores detailed provisional findings as atomic branch topic notes;
- checkpoints durable state before compaction or handoff;
- emits bounded resume packs without eagerly loading topic bodies;
- retrieves relevant branch topics and stable knowledge on demand;
- keeps the source repository authoritative.

The skill has no dependency on a particular coding pipeline, agent role,
Obsidian, vector database, or background service.

## Requirements

- Git
- Node.js for the dependency-free bounded context tool
- An agent that supports the Agent Skills format

Obsidian and its CLI are optional. Ordinary Markdown filesystem access is the
primary interface.

## Install

Install the skill with the Skills CLI and select the desired agent and scope
when prompted:

```bash
npx skills add vVasile29/coding-agent-skills --skill coding-context-okf
```

The installer handles skill discovery. The skill does not modify agent or host
configuration.

## First Activation

On the first qualifying task, the skill resolves the current Git remote and
non-default branch, then creates the minimal OKF bundle under
`$HOME/Engineering Context`. It creates only the directory chain and required
repository and branch Markdown files. It does not create Obsidian configuration
or initialize a Git repository in the context directory.

If the agent cannot access the context path, grant its normal external-directory
permission when requested. Obsidian does not need to be installed or running.

## External Memory

The context directory is external memory, not a larger per-call context window.
Long-running work follows this cycle:

```text
work -> checkpoint -> compact or start fresh -> resume -> retrieve on demand
```

The main `context.md` remains a concise map of the objective, constraints,
current conclusions, and links to deeper concepts. Detailed findings that are
costly to rediscover live in small `~topics/` notes and are loaded only when a
specific task needs them.

The included tool generates a resume pack of approximately 4,000 estimated
tokens and retrieval output of approximately 1,500 by default. Constrained
models can lower those budgets:

```bash
export CODING_CONTEXT_RESUME_TOKENS=3000
export CODING_CONTEXT_RETRIEVAL_TOKENS=1000
```

The agent still verifies current code with Git, exact search, tests, and
targeted reads. Context notes are continuity aids, not authoritative source
code.

## Custom Context Path

Set `ENGINEERING_CONTEXT_VAULT` in the agent's environment:

```bash
export ENGINEERING_CONTEXT_VAULT="$HOME/Documents/Engineering Context"
```

When using Obsidian CLI by choice, set `ENGINEERING_CONTEXT_VAULT_NAME` if the
vault name differs from `Engineering Context`.

## Updates

Update installed skills through the Skills CLI:

```bash
npx skills update
```

## Repository Layout

```text
skills/coding-context-okf/
  SKILL.md
  references/
    OKF-WORKFLOW.md
    TEMPLATES.md
  scripts/
    context-pack.mjs
test/
  context-pack.test.mjs
LICENSE
README.md
```

The generated context directory is deliberately separate from this repository.
Keep it local or use a private remote because it may contain project
architecture and implementation history.
