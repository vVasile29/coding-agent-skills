# Coding Agent Skills

Portable Agent Skills and OpenCode integration for maintaining substantial
coding context as repository- and branch-scoped OKF v0.2 bundles in an Obsidian
vault.

## Included skill

`coding-context-okf` activates for refactors, migrations, cross-cutting
features, multi-session work, and multi-agent work. It:

- stores each Git remote as an independent OKF bundle;
- uses each non-default branch as the work scope;
- handles Git worktrees through shared repository identity;
- uses standard Markdown compatible with Obsidian;
- creates minimal context first and expands only when useful;
- keeps the source repository authoritative;
- never commits vault changes unless explicitly requested.

The format source of truth is the
[Open Knowledge Format v0.2 specification](https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/main/okf/SPEC.md).

## Requirements

- Git
- Node.js and npm/npx
- OpenCode
- Obsidian is optional; Markdown filesystem access is the primary interface
- Obsidian CLI is optional and requires a running Obsidian application

## Full setup from a clone

Clone this repository, then run:

```bash
./scripts/setup.sh
```

The setup is idempotent. It:

- creates `~/Engineering Context` as a local Git-backed Obsidian vault;
- installs `find-skills`, `obsidian-markdown`, and `obsidian-cli`;
- installs `coding-context-okf` from this checkout;
- adds the marked activation rule to `~/.config/opencode/AGENTS.md`;
- merges the vault reference into `~/.config/opencode/opencode.jsonc` while
  preserving JSONC comments and unrelated configuration.

Existing OpenCode configuration is backed up before it is changed. The setup
does not create commits or configure remotes.

Restart OpenCode after setup.

## Custom vault location

Set environment variables before setup and in sessions that use the skill:

```bash
export ENGINEERING_CONTEXT_VAULT="$HOME/Engineering Context"
export ENGINEERING_CONTEXT_VAULT_NAME="Engineering Context"
./scripts/setup.sh
```

The default location and name are both `Engineering Context` under the current
user's home directory.

## Install only the skill from GitHub

After pushing this repository, replace `<owner>` below:

```bash
npx skills add <owner>/coding-agent-skills@coding-context-okf --agent opencode -g -y --copy
```

This installs only the orchestration skill. Use `scripts/setup.sh` from a clone
when you also want the vault, dependency skills, activation rule, and OpenCode
reference configured automatically.

## Update another machine

Pull the latest repository changes and rerun:

```bash
./scripts/setup.sh
```

The Skills CLI refreshes installed copies, while the integration markers avoid
duplicating the global activation rule.

## Repository layout

```text
skills/coding-context-okf/
  SKILL.md
  references/TEMPLATES.md
integration/opencode/
  AGENTS.md
  reference.jsonc
scripts/
  configure-opencode.mjs
  setup.sh
```

The Engineering Context vault is deliberately separate from this repository.
Keep the vault local or publish it to a private remote because it may contain
project architecture and implementation history.
