#!/usr/bin/env bash
# Binary assets (TTF fonts, the episode voice/mix/SFX audio) are stored in
# this repo as base64 text files (*.b64) because the upload channel used to
# seed the repo only supports UTF-8 content. Decode them back to their
# original bytes and verify every file against ci-assets.sha256 before
# rendering.
set -euo pipefail
cd "$(dirname "$0")/.."

found=0
while IFS= read -r f; do
  found=1
  out="${f%.b64}"
  base64 -d "$f" > "$out"
  echo "decoded $out"
done < <(find public -name '*.b64' | sort)

if [ "$found" = "0" ]; then
  echo "no .b64 assets found" >&2
  exit 1
fi

sha256sum -c ci-assets.sha256
echo "All binary assets decoded and verified."
