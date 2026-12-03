#!/usr/bin/env bash
# Sync the ep4 episode of ~/workspace/animated-shorts into this farm package.
#
# Run this LOCALLY at final-sync time (after the ep4 visuals, timing lock
# and mix are final). It is the only supported way to refresh the package:
# it copies the project files, re-encodes every binary under public/ as
# *.b64, regenerates ci-assets.sha256 from the DECODED bytes, and rebuilds
# package-files.txt from a `find` listing of the finished package.
#
# What it deliberately does NOT copy:
#   - the project's own remotion.config.ts — it pins a local browser path
#     unconditionally and would break every CI chunk. The farm keeps its
#     own guarded remotion.config.ts (existsSync pattern). See README.
#   - node_modules/, out/, episodes/*/out|chunks, ref/, .git — build
#     products and study material, never farm inputs.
#   - other episodes' src/epN and public/epN folders stay in the copy of
#     src/ and public/ ONLY where Root.tsx needs them to compile; see the
#     EPISODE pruning note in README.md before trimming anything.
set -euo pipefail

SRC="${1:-$HOME/workspace/animated-shorts}"
EP="${EPISODE:-ep4}"
PKG="$(cd "$(dirname "$0")/.." && pwd)"

[ -d "$SRC/src/$EP" ] || { echo "no src/$EP in $SRC" >&2; exit 1; }
[ -d "$SRC/episodes/$EP" ] || { echo "no episodes/$EP in $SRC" >&2; exit 1; }
[ -d "$SRC/public/$EP" ] || { echo "no public/$EP in $SRC" >&2; exit 1; }
[ -f "$SRC/public/$EP/mix.wav" ] || echo "WARNING: public/$EP/mix.wav missing — the assemble job will fail until the mix is synced (or fire with audio_file=public/$EP/voice.mp3)." >&2

echo "syncing $SRC -> $PKG (episode $EP)"

# --- project code & data (text) -------------------------------------------
rsync -a --delete \
  --exclude 'out/' --exclude 'chunks/' \
  "$SRC/src/" "$PKG/src/"
rsync -a --delete "$SRC/episodes/$EP/" "$PKG/episodes/$EP/"
cp "$SRC/package.json" "$SRC/package-lock.json" "$SRC/tsconfig.json" "$PKG/"

# --- public/: text copied as-is, binaries become *.b64 ---------------------
mkdir -p "$PKG/public/$EP" "$PKG/public/fonts"
rsync -a --delete "$SRC/public/$EP/" "$PKG/public/$EP/"
rsync -a --delete "$SRC/public/fonts/" "$PKG/public/fonts/"

is_binary() {
  case "$1" in
    *.mp3|*.wav|*.m4a|*.aac|*.ogg|*.ttf|*.otf|*.woff|*.woff2|*.glb|*.gltf|*.png|*.jpg|*.jpeg|*.webp|*.gif|*.mp4) return 0 ;;
    *) return 1 ;;
  esac
}

: > "$PKG/ci-assets.sha256"
while IFS= read -r f; do
  rel="${f#"$PKG"/}"
  if is_binary "$f"; then
    # Hash the decoded bytes, store the text form, drop the raw binary so
    # the repo only ever carries UTF-8 (the upload channel's constraint).
    ( cd "$PKG" && sha256sum "$rel" ) >> "$PKG/ci-assets.sha256"
    base64 "$f" > "$f.b64"
    rm "$f"
    echo "encoded $rel -> $rel.b64"
  fi
done < <(find "$PKG/public" -type f ! -name '*.b64' | sort)

sort -o "$PKG/ci-assets.sha256" "$PKG/ci-assets.sha256"
echo "manifest: $(wc -l < "$PKG/ci-assets.sha256") assets in ci-assets.sha256"

# --- package file list, from find, never from memory -----------------------
( cd "$PKG" && find . -type f ! -path './node_modules/*' ! -path './out/*' | sort ) > "$PKG/package-files.txt"
echo "package-files.txt rebuilt: $(wc -l < "$PKG/package-files.txt") files"
echo "done. Review 'git status' in the farm repo before pushing (batches <= 2.8 MB, workflow file last)."
