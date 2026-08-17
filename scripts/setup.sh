#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)"
REPO_ROOT="$(dirname -- "$SCRIPT_DIR")"
VAULT_PATH="${ENGINEERING_CONTEXT_VAULT:-$HOME/Engineering Context}"
VAULT_NAME="${ENGINEERING_CONTEXT_VAULT_NAME:-Engineering Context}"
OPENCODE_DIR="$HOME/.config/opencode"
if [[ -f "$OPENCODE_DIR/opencode.jsonc" ]]; then
  OPENCODE_CONFIG="$OPENCODE_DIR/opencode.jsonc"
elif [[ -f "$OPENCODE_DIR/opencode.json" ]]; then
  OPENCODE_CONFIG="$OPENCODE_DIR/opencode.json"
else
  OPENCODE_CONFIG="$OPENCODE_DIR/opencode.jsonc"
fi
GLOBAL_AGENTS="$OPENCODE_DIR/AGENTS.md"
RULE_FILE="$REPO_ROOT/integration/opencode/AGENTS.md"

for command_name in git node npm npx; do
  if ! command -v "$command_name" >/dev/null 2>&1; then
    printf 'Required command not found: %s\n' "$command_name" >&2
    exit 1
  fi
done

mkdir -p "$VAULT_PATH/.obsidian" "$VAULT_PATH/repositories" "$OPENCODE_DIR"

if [[ ! -f "$VAULT_PATH/.obsidian/app.json" ]]; then
  printf '{}\n' > "$VAULT_PATH/.obsidian/app.json"
fi

touch "$VAULT_PATH/repositories/.gitkeep"

for ignored_path in \
  '.obsidian/workspace.json' \
  '.obsidian/workspace-mobile.json' \
  '.obsidian/cache/' \
  '.trash/'; do
  if [[ ! -f "$VAULT_PATH/.gitignore" ]] || ! grep -Fxq "$ignored_path" "$VAULT_PATH/.gitignore"; then
    printf '%s\n' "$ignored_path" >> "$VAULT_PATH/.gitignore"
  fi
done

if ! git -C "$VAULT_PATH" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  git -C "$VAULT_PATH" init -b main
fi

npx skills add vercel-labs/skills@find-skills --agent opencode -g -y --copy
npx skills add kepano/obsidian-skills@obsidian-markdown --agent opencode -g -y --copy
npx skills add kepano/obsidian-skills@obsidian-cli --agent opencode -g -y --copy
npx skills add "$REPO_ROOT" --skill coding-context-okf --agent opencode -g -y --copy

if [[ ! -d "$REPO_ROOT/node_modules/jsonc-parser" ]]; then
  npm ci --prefix "$REPO_ROOT" --ignore-scripts --no-audit --no-fund
fi

if [[ "$VAULT_PATH" == "$HOME"/* ]]; then
  REFERENCE_PATH="~/${VAULT_PATH#"$HOME"/}"
else
  REFERENCE_PATH="$VAULT_PATH"
fi

node "$SCRIPT_DIR/configure-opencode.mjs" "$OPENCODE_CONFIG" "$REFERENCE_PATH"
node "$SCRIPT_DIR/configure-agents.mjs" "$GLOBAL_AGENTS" "$RULE_FILE"

printf 'Installed coding-context-okf.\n'
printf 'Vault name: %s\n' "$VAULT_NAME"
printf 'Vault path: %s\n' "$VAULT_PATH"
printf 'Restart OpenCode to load the updated skill and configuration.\n'
