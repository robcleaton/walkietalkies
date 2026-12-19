---
name: narrate
description: Narrate WalkieTalkies stops that have no audio clip yet, using the local Kokoro text-to-speech setup in scripts/kokoro. Use whenever the user says "narrate", "make the audio", "add narration", "missing narration/clips", or after pulling new stops from Notion that need Listen buttons. Also covers redoing clips for particular stops, an area, or a word after a text or pronunciation change.
---

# Narrate missing stops (Kokoro)

Narration is made **only** with Kokoro, run locally from `scripts/kokoro/`
(no API, no cost). Never use ElevenLabs or any other service. The full setup
and pronunciation notes are in `scripts/kokoro/README.md`.

Clips go to `assets/audio/kokoro/<area>/<stop-id>.mp3`, and
`assets/audio/manifest.json` points each stop at its clip. The site's Listen
button plays whatever the manifest names.

The MP3s are **not in git**. They are served from the Cloudflare Pages
project `walkietalkies-audio` (https://walkietalkies-audio.pages.dev/, the
`AUDIO_BASE` in `src/app/15-narration.js`). `run.sh` uploads them at the end
with `scripts/kokoro/upload.sh`, which sends only new or changed files and
deploys a small Pages Function (`scripts/kokoro/pages-functions/`) that makes
seeking work. Only `manifest.json` is committed. Uploading needs a one-off
`npx wrangler@3 login` (wrangler 4 needs Node 20; this machine has Node 18).

## 1. Check the data is current

Narration reads the text in `data.js`, so pull from Notion first if the user
hasn't just done it: `npm run export`. A clip made from stale text has to be
remade later.

## 2. Check the setup

```sh
test -x scripts/kokoro/venv/bin/python && ls scripts/kokoro/models
```

The models folder should hold `kokoro-v1.0.onnx` and `voices-v1.0.bin`. If
either is missing, stop and point the user at the Setup section of
`scripts/kokoro/README.md`. Don't install anything without asking.

## 3. Plan

```sh
node scripts/kokoro/plan.js
```

With no flags it plans every stop that has no clip in the manifest. It
prints how many stops it planned in each area folder, or "Nothing to do."
If there's nothing to do, say so and stop.

Before narrating, skim the planned scripts in `scripts/kokoro/work/<area>/`
(each one is the name, then the description, one sentence per line). Flag
any stop with empty or very short text: the text is probably still missing
in Notion and the clip would be just the name.

Look for names Kokoro may get wrong (SE London places, Welsh, foreign or
unusual names). Check one with:

```sh
scripts/kokoro/venv/bin/python scripts/kokoro/phonemes.py <Word> <Respelling>
```

and add a fix to `PRONOUNCE` in `scripts/kokoro/narrate.py` if needed.

Years, dates, prices and Roman numerals are already turned into words by
`speakable()` in `narrate.py`, so the text in Notion stays as written. Dates
read as people say them: "12 April" or "12th April" → "the twelfth of
April". To change how a kind of text is read, change `speakable()`, not the
data, then redo every clip it affects (see "Redoing clips").

## 4. Narrate

```sh
scripts/kokoro/run.sh
```

It takes about 15–20 seconds a clip, so run it in the background when there
are more than a handful. It skips clips that already exist, so an
interrupted run can just be started again. It updates the manifest after
each area.

## 5. Check and report

- `run.sh` should end with wrangler's "Deployment complete". If the upload
  failed, run `scripts/kokoro/upload.sh` again; new clips won't play on the
  site until it succeeds.
- `git status --short assets/audio` should show only a modified
  `manifest.json`, with an entry for each planned stop.
- Play one clip, or check its length with
  `ffprobe -v error -show_entries format=duration -of csv=p=0 <file>`. It
  should be roughly the stop's text at a calm reading pace, not a second or two.
- Check a new clip is live: `curl -sI https://walkietalkies-audio.pages.dev/kokoro/<area>/<id>.mp3`
  should return 200.

Tell the user which stops were narrated, any you flagged in step 3, and
whether the upload succeeded. Don't commit or push unless the user asks.

## Redoing clips

After a text or pronunciation change, plan the stops to remake, then use
`--force`:

```sh
node scripts/kokoro/plan.js --only=horniman,balamii   # particular stops
node scripts/kokoro/plan.js --area=penge              # a whole area
node scripts/kokoro/plan.js --match=Croydon           # stops mentioning a word
node scripts/kokoro/plan.js --areas                   # every area intro
scripts/kokoro/run.sh --force
```

`run.sh --force` remakes everything in `work/`, and `plan.js` clears `work/`
on every run, so only what was just planned gets remade.
