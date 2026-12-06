#!/bin/bash
# Uploads the narration MP3s (assets/audio/kokoro/) to the Cloudflare Pages
# project walkietalkies-audio, served at https://walkietalkies-audio.pages.dev/
# (the base URL in src/app/15-narration.js). Only new or changed files are
# sent. The MP3s are not in git; manifest.json stays on the main site.
#
# Needs a one-off `npx wrangler@3 login` (wrangler 4 needs Node 20+).
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
# wrangler picks up Pages Functions from ./functions, so build a small
# project folder: functions/ (range support, pages-functions/) and public/.
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/functions" "$WORK/public"
cp "$HERE/pages-functions/"*.js "$WORK/functions/"
rsync -a --include='*/' --include='*.mp3' --exclude='*' "$ROOT/assets/audio/" "$WORK/public/"
printf '/*\n  Access-Control-Allow-Origin: *\n  Cache-Control: public, max-age=31536000, immutable\n' > "$WORK/public/_headers"
cd "$WORK"
npx --yes wrangler@3 pages deploy public --project-name walkietalkies-audio --branch main --commit-dirty=true
