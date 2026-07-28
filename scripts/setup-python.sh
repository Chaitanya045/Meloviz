#!/usr/bin/env bash
set -euo pipefail

if ! command -v uv >/dev/null 2>&1; then
  echo "uv is required. Install it from https://docs.astral.sh/uv/getting-started/installation/" >&2
  exit 1
fi

uv venv --python 3.13 --allow-existing .venv
uv pip install \
  --python .venv/bin/python \
  --index https://download.pytorch.org/whl/cpu \
  --requirements requirements.txt

echo "Meloviz Python runtime is ready at .venv/bin/python"
