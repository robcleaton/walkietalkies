---
name: stop-entries
description: Add or edit stops on WalkieTalkies, the South East London history site (the WalkieTalkies Stops Notion database, exported to the STOPS array in data.js). Use whenever adding a new stop/location, or editing an existing one's fields. Covers the required schema (img is required), the Wikimedia Commons image-sourcing workflow, duplicate-checking, and verification steps.
---

# Adding stops (WalkieTalkies Stops)

**The Notion database "WalkieTalkies Stops" is the source of truth, not
`data.js`.** `data.js` (`var STOPS = [...]`) is wholly regenerated from Notion
by `node scripts/export-from-notion.js` (needs `NOTION_TOKEN` /
`NOTION_DATABASE_ID` in `.env` — see `.env.example`) — it overwrites the whole
file, so any edit made directly to `data.js` instead of Notion is silently
discarded on the next sync. Add or edit entries as pages in the Notion
database (via the Notion MCP tools, matching the property names in its
schema: Name, Category, Area, Postcode, Year, Era, Address, "Slug ID",
Latitude, Longitude, "Image URL", Description, "Short description", Sources,
Website, Instagram), then run the export script
and commit the resulting `data.js` diff. `index.html` just does
`<script src="data.js">` — it has no inline STOPS array anymore.

## Required fields

Every entry MUST include all of these (a runtime check at the top of the
script logs a `console.warn` for any entry missing one — check the browser
console after edits, or run the Node check below):

```
id, img, name, area, pc, cat, year, era, lat, lon, addr, text
```

- `id` — kebab-case, unique across the whole array.
- `img` — **required**. A Wikimedia Commons thumbnail URL (see below). Do not
  ship an entry without one.
- `name` — display name of the stop.
- `area` — free-text location string (e.g. `'Choumert Grove, Peckham'`). Area
  filter chips match this via a whole-word, case-insensitive substring check
  against the district name (see `AREA_DESCRIPTIONS` / `AREA_SLUGS` /
  `districtName()` further down the file for the list of known districts).
- `pc` — postcode district, e.g. `'SE15'`. Check `districtName()` for the
  currently-covered set (SE1–SE26 plus DA5/DA6); adding a genuinely new
  district may also need an entry there and in `AREA_DESCRIPTIONS`.
- `cat` — one of the keys in `var CATS`: `plaque`, `grand`, `maritime`,
  `works`, `culture`, `memory`, `green`, `pub`, `art`, `food` (Food & drink:
  breweries, plus restaurants that are Michelin-starred or historically
  significant), `resident`.
- `year` — integer, best-guess representative year (approximate years still
  need a plausible integer; put the "c." qualifier in `era` instead).
- `era` — short human-readable date phrase, e.g. `'Unveiled 2013'` or
  `'Painted c.2016, among the first wave of bridges'`.
- `lat` / `lon` — approximate decimal coordinates (4 decimal places is the
  norm in this file; exact GPS precision isn't expected).
- `addr` — street address or best available location description.
- `short` — Notion's "Short description": up to 40 words, shown on the stop
  cards. Write it fresh from the full Description (no new facts), so it
  stands on its own. Not a required field — cards fall back to `text` — but
  fill it for every new stop.
- `text` — the core fact/story (Notion's Description). Used in full for
  search and the narration audio. Can hold more than one paragraph; separate
  paragraphs with a literal blank line (`\n\n`) and they'll render with a
  visual break.
- `refs` — Notion's Sources, one URL per line: the sources actually used,
  listed as References at the foot of the stop page. Fill it for every new
  stop. **If the place is on Historic England's National Heritage List**
  (https://historicengland.org.uk/listing/the-list/), meaning a listed building,
  scheduled monument, registered park or garden, or protected wreck, include
  its own list entry URL
  (`https://historicengland.org.uk/listing/the-list/list-entry/<number>`),
  not the general list page. The same applies to a person's stop whose plaque
  or house is itself listed. Find the entry with the area-research skill's
  `scripts/nhle_listings.py --lat <lat> --lon <lon> --km 0.1`. Don't add one
  for a building that is only locally listed.
  **If the place is a Michelin-starred restaurant**, include its own
  Michelin Guide page, e.g.
  `https://guide.michelin.com/gb/en/greater-london/london/restaurant/trivet`
  for Trivet — not a guide list page or a press round-up. Open it to check
  it's this restaurant and use the URL it ends up at.
  **If the place is a pub** (open, closed or converted), look it up in
  CAMRA's pub directory (https://camra.org.uk/pubs) and include its own pub
  page (`https://camra.org.uk/pubs/<name>-<locality>-<id>`), not the search
  page. Its Historic Interest and Previous Names sections are useful for
  `text`, and a "Temporarily/Permanently Closed" notice tells you to say so.
- `web` / `ig` — Notion's Website and Instagram: the place's own official
  site (and Instagram), shown as "Visit" links on the stop page. Only for
  somewhere you can visit today (pub, restaurant, brewery, museum, gallery,
  theatre, working church, park, attraction) — not people, plaques, events,
  or closed and demolished places. Use the venue's own site, else the
  operator's page for it (pub group, English Heritage, National Trust,
  council park page); open it and check the page is this place before
  saving, and use the address it redirects to. The area-research skill's
  `scripts/websites.py` finds candidates from Wikidata and OpenStreetMap.
  **Every open brewery (and taproom) gets its Instagram too**, as
  `https://www.instagram.com/<handle>/`. Take the handle from the
  brewery's own website (the social icons in its header or footer, or the
  venue page for a taproom run by a bigger group), not from a guess or a
  search snippet; a CAMRA pub page that names the handle will do if the
  site has none. If a site lists two handles (brewery and taproom), use the
  one for the place the stop is about. If no source gives one, leave `ig`
  empty and say so rather than guessing.

House style: smart quotes/dashes as HTML entities (`&rsquo;`, `&ldquo;`,
`&rdquo;`, `&mdash;`, `&ndash;`) since strings are single-quoted JS — never a
literal `'` inside a string. Dry, factual, curious tone; no marketing fluff.

## Sourcing `img` (Wikimedia Commons)

Every image in this dataset is a Wikimedia Commons thumbnail of the exact
form:

```
https://upload.wikimedia.org/wikipedia/commons/thumb/<h1>/<h1h2>/<Filename.ext>/330px-<Filename.ext>
```

`<h1>/<h1h2>` are the first one and two hex characters of the file's MD5 hash
— don't guess them. Resolve them from the Commons API:

1. **Search** for candidate files (namespace 6 = File:):
   ```
   https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=<query>&srnamespace=6&format=json&srlimit=8
   ```
   Search by the specific address/street first (Commons file titles for UK
   blue plaques and pubs are often literally `"NAME - full address.jpg"`,
   which makes exact matches easy to spot). Fall back to subject name, then
   to the general area/station/building name.

2. **Resolve** the chosen title to the real URL:
   ```
   https://commons.wikimedia.org/w/api.php?action=query&titles=File:<title>&prop=imageinfo&iiprop=url&format=json
   ```
   Take `imageinfo[0].url` (strip any `?utm_...` query string), split out the
   two hash-directory segments, and rebuild it as the `/thumb/.../330px-...`
   form above — don't use the API's own `thumburl` (it points at
   `thumb.wikimedia.org`, not the `upload.wikimedia.org` host every existing
   entry uses).

3. **Send a real User-Agent** on every request
   (`"<project>/1.0 (contact <email>)"`) and pace requests (~1/sec) — the
   Commons API rate-limits generic/anonymous clients hard (429s).

4. **Verify** the final URL resolves before writing it into the file:
   ```
   curl -s -A "<UA>" -o /dev/null -w "%{http_code}" "<url>"   # expect 200
   ```

### Picking the right image when several match

- Prefer a file whose title/description names the *exact address* in the
  entry's `addr` field over a same-street-different-building photo — always
  spot-check with `action=query&prop=imageinfo&iiprop=extmetadata` and read
  `ImageDescription` if the title is ambiguous.
- For a `plaque` entry about a **named person**, prefer a portrait of that
  person if one exists on Commons; otherwise fall back to a photo of the
  actual plaque/building.
- For a `pub`, `grand`, `culture`, `maritime`, `memory`, `green`, or `works`
  entry, prefer a photo of the actual building/site/object.
- For a site that no longer exists (demolished, e.g. `freeze-exhibition`) or
  a very recent piece with no Commons coverage (e.g. a 2020s railway-bridge
  mural), fall back — in this order — to: a photo of a person directly named
  in the entry's `text`, then the artist/author's own portrait, then a
  general photo of the immediate site (station, street, park) the entry
  describes. Never substitute an image of a *different* entry's subject just
  because it's nearby.
- If genuinely nothing relevant exists on Commons after a few honest search
  attempts, say so rather than forcing a misleading match — this should be
  rare, not the default.
- **One photo per stop.** Never reuse an image another stop already has —
  check with `grep -c "<Filename.ext>" data.js` (or the area-research
  skill's `scripts/check_images.py --url <url>`). A street or site photo is a
  last resort and can only be used once; if nothing unique exists, leave
  `img` for the person to supply and say so. Two stops sharing a photo is
  also a hint they may be duplicates of each other.

## Checking for duplicates

Before adding a new stop, search the Notion database for the subject by name
— the same person/place has ended up entered twice more than once in this
project, sometimes under a title variant ("Sir Ernest Shackleton" vs "Ernest
Shackleton"), a punctuation difference ("W.G. Grace" vs "W. G. Grace"), or
under a different category for the same subject (a Blue plaque and a
Notable residents entry for the same person — plaque wins in a mixed pair
like that; keep the plaque, remove the resident entry). A joint entry (e.g.
"Alfred and Ada Salter") is not automatically a duplicate of a solo one
("Ada Salter") — read both entries' Description before merging or removing
either; the joint one may cover ground the solo one doesn't.

`scripts/export-from-notion.js` runs a loose duplicate-name check on every
export and prints any collisions it finds (honorifics and punctuation
stripped before comparing) — read that output after every sync, not just
when you're deliberately looking for duplicates. It's a heads-up for a human
to verify, not an automatic merge: two different people can share a name.

To remove a confirmed duplicate page from Notion without a permanent
delete, move it out of the "WalkieTalkies Stops" database with
`mcp__claude_ai_Notion__notion-move-pages` to the parent "WalkieTalkies"
page — it stays recoverable there instead of vanishing.

## Verifying after an edit

Run the export (`node scripts/export-from-notion.js`) and read its output:
it reports how many stops without coordinates were published (fine, just
informational) and any possible-duplicate name groups (see above). Then
check the regenerated `data.js` itself:

```bash
node -e "
const fs = require('fs');
const src = fs.readFileSync('data.js', 'utf8');
try { new Function(src); console.log('data.js OK'); } catch (e) { console.log('ERROR', e.message); }
const STOPS = new Function(src + '; return STOPS;')();  // a regex on the array breaks on [[stop-links]] in text
const REQUIRED = ['id','img','name','area','pc','cat','year','era','lat','lon','addr','text'];
let bad = 0;
STOPS.forEach(s => REQUIRED.forEach(f => { if (s[f]===undefined||s[f]===null||s[f]==='') { bad++; console.log('missing', f, 'on', s.id); } }));
console.log('missing-field count:', bad, '/ total stops:', STOPS.length);
"
```

Also check `grep -oE "id:'[a-z0-9-]+'" data.js | sort | uniq -d` returns
nothing (no duplicate ids).
