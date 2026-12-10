---
name: run
description: Run the WalkieTalkies site locally. Builds src/app/ into build/ and serves the repo root on http://localhost:8000 with a range-capable static server, optionally with the CSS/JS watchers. Use when the user says "run", "run it locally", "start the site", "serve it", "preview", or wants to check a change in the browser.
---

# Run WalkieTalkies locally

The site is static: `index.html`, `areas/`, `stops/` and `build/` are served
straight from the repo root. There is no app server, only a build step.

## Steps

1. **Install deps if missing.** If `node_modules/` does not exist, run `npm install`.

2. **Build once** so `build/`, `areas/` and `stops/` reflect `src/app/`:

   ```bash
   npm run build
   ```

   If it fails, stop and show the error. Do not serve a stale build silently.

3. **Check port 8000.** `lsof -nP -iTCP:8000 -sTCP:LISTEN`. If something is
   already listening, it is probably an earlier server: tell the user and reuse
   it rather than starting a second one. Only stop it if you started it, or the
   user asks.

4. **Start the server in the background** (Bash `run_in_background: true`):

   ```bash
   npx http-server -p 8000 -c-1 -s
   ```

   Use `http-server`, not `python3 -m http.server`: Python's server ignores
   Range requests, which breaks audio seeking for local files such as
   `assets/signature.mp3`. `-c-1` turns off caching so rebuilt files show up on
   refresh.

5. **Watchers (only if the user is editing code).** If the user wants live
   rebuilds while they work, also start in the background:

   ```bash
   npm run dev
   ```

   This watches Tailwind and the JS bundle only. Area and stop pages
   (`npm run build:pages`) are not watched, so rerun that after changing
   `scripts/build-pages.js` or the data.

6. **Report** the URL: http://localhost:8000/ , plus any background task ids,
   so the user knows what is running. Offer to open it in Chrome if they want
   a check in the browser (use the claude-in-chrome skill for that).

## Notes

- Narration MP3s load from https://walkietalkies-audio.pages.dev/, not from
  the local server, so Listen buttons need a network connection.
- Building rewrites committed files in `build/`, `areas/` and `stops/`. That is
  expected; do not commit unless the user asks.
- To stop: kill only the background tasks this session started, by task id.
