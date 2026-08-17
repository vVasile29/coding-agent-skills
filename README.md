# Coding Agent Skills

Agent-neutral skills for maintaining substantial coding context as
repository- and branch-scoped [Open Knowledge Format (OKF) v0.2](https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md)
bundles.

## Included Skill

`coding-context-okf` activates for refactors, migrations, cross-cutting
features, multi-session work, multi-agent work, and work across Git worktrees.
It stores each Git remote as an independent OKF bundle and each non-default
branch as a work scope while keeping the source repository authoritative.

## Requirements

- Git
- An agent that supports the Agent Skills format

The skill has no prerequisite skills and no Node.js runtime requirement.
Obsidian and its CLI are optional; ordinary Markdown filesystem access is all
the workflow requires.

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
`$HOME/Engineering Context`. It creates only the vault root, `repositories/`,
the repository and branch directory chain, and the required Markdown files.
It does not create Obsidian configuration or initialize a Git repository in the
vault.

If the agent cannot access the vault path, grant its normal external-directory
permission when requested. Obsidian does not need to be installed or running.
You may open the directory as an Obsidian vault later if desired.

## Custom Vault Path

Set `ENGINEERING_CONTEXT_VAULT` in the agent's environment:

```bash
export ENGINEERING_CONTEXT_VAULT="$HOME/Documents/Engineering Context"
```

When using Obsidian CLI by choice, set `ENGINEERING_CONTEXT_VAULT_NAME` to the
vault name if it differs from `Engineering Context`.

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
LICENSE
README.md
```

The generated context directory is deliberately separate from this repository.
Keep it local or use a private remote because it may contain project
architecture and implementation history.
