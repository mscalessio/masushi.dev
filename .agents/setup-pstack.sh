#!/usr/bin/env bash
set -euo pipefail
source_file="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)/pstack-models.md"
target="$HOME/.agents/pstack-models.md"
mkdir -p -- "$(dirname -- "$target")"
# Do not overwrite another project's or user's existing settings.
if [[ -e "$target" || -L "$target" ]]; then
  if cmp -s -- "$source_file" "$target"; then
    printf 'PStack model configuration already initialized.\n'
  else
    printf 'PStack model configuration already exists and differs; refusing to overwrite %s.\n' "$target" >&2
    exit 1
  fi
else
  (umask 077; set -o noclobber; cat -- "$source_file" > "$target")
  printf 'PStack model configuration initialized.\n'
fi
