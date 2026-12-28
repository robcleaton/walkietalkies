---
name: "walkietalkies-area-research"
description: >-
  Research and enrich an area of WalkieTalkies, the South East London history site (the Notion database behind walkietalkies.warface.co.uk), with historic sites, blue plaques, pubs, buildings, street art, food and drink, moments in history, and notable residents. Use this skill whenever the user names an SE London area (e.g. "Catford", "Deptford", "Nunhead") together with words like "add", "research", "look at", "populate", "enrich", "review", "what's missing", or "notable residents", or asks to cross-reference an area's Wikipedia page or the live walkietalkies.warface.co.uk site against the Notion dataset. Also trigger if the user references "the WalkieTalkies dataset", "the Notion database", or asks to keep scaling this out to other areas — even without naming a specific category, since the point of this skill is to check all categories systematically. Do not wait for the user to specify categories explicitly; that is what this skill is for.
---

# WalkieTalkies area research

This skill fills in an area of WalkieTalkies — a Notion database of historic sites, plaques, pubs, art, food and drink and residents that powers the public site at walkietalkies.warface.co.uk. **The Notion database is the source of truth**: the site's front end loads data with JavaScript and can't be scraped, so read and write stops in Notion.

This file holds the workflow and the rules shared by every category. Each category's sources and judgement calls live in `references/` — **read the matching reference file when you reach that category** (step 4), not all up front. The `scripts/` do the repeatable searches.

| Reference file | Covers |
|---|---|
| `references/buildings.md` | Great building — churches, civic buildings, houses, listed buildings, orphan articles |
| `references/people.md` | Notable residents and Blue plaque — "People from" categories, plaque schemes, choosing who to add |
| `references/history-events.md` | Memorial & protest, and the area-history pass (battles, disasters, trials, name origins) |
| `references/art.md` | Art & artists — murals, street art, public sculpture |
| `references/food-and-drink.md` | Food & drink — breweries, Michelin-starred and historic places to eat |
| `references/pubs.md` | Historic pub |
| `references/places.md` | River & sea, Park & burial ground, Industry & invention, Museum & gallery, Sport & leisure |

| Script (`python3 scripts/<name> --help`) | Finds |
|---|---|
| `geosearch.py --area "<Area>"` (`--km 0.8` for a small central area) | every Wikipedia article with coordinates across the area's extent — catches orphan articles nothing links to |
| `category_sweep.py --area "<Area>" --also "<Parent>"` | members of `Category:<Area>`, `People from <Area>`, buildings/houses categories; `--borough <X> --listed` for listed-building categories |
| `nhle_listings.py --area "<Area>"` | everything on Historic England's National Heritage List for the area — listed buildings, scheduled monuments, registered parks and gardens, battlefields, protected wrecks, World Heritage Sites — each with its postcode, and marked `[on site: <id>]` when an existing stop is within 50 m, or `[on site?]` when no stop is that close but an existing stop's name matches the listing's name (a weak hint, often a namesake elsewhere — check it), or `[names stop: <id>]` (see "Listed buildings across every area") (`--new-only` hides both `[on site…]` kinds, so an `[on site?]` namesake can hide a real gap; skim the hidden count; `--types` to narrow; hides minor street furniture unless `--minor`; `--grade II*` for the top grades) |
| `nhle_listings.py --all-areas --new-only --out <dir>` | the same for **every area page on the site** at once (areas read from `app.js`), each entry filed under its nearest area and kept only if its postcode is one the site covers; prints a summary table and writes `<dir>/<area>.txt` |
| `websites.py --area "<Area>"` (or `--all`, `--id <id>`, `--name … --lat … --lon … --wiki …`) | official-website candidates for venue stops with none yet — Wikidata's "official website" via the stop's Wikipedia source, and the website on the matching OpenStreetMap feature within 200 m — each checked live with its page title. A shortlist to read, not answers (see "Websites") |
| `landmarks.py [--area "<Area>"] [--template "Template:<navbox>"]` | every place in Wikipedia's **London landmarks** navbox (the box at the foot of pages like Leadenhall Market) with no stop yet, grouped by kind: bridges, stations, markets, skyscrapers, theatres, stadiums, royal parks, streets and squares. Site-wide with no `--area`. See "London landmarks" |
| `check_images.py [--area "<Area>"] [--url <image url>…]` | photos used by more than one stop; `--url` checks whether a proposed photo is already taken |

The scripts use only the Python standard library, take the area's extent from OpenStreetMap, and mark anything that looks like an existing stop in the repo's `data.js` (pass `--data` if it isn't found automatically). Run them from this skill's `scripts/` folder.

**Check the box before trusting the results.** Every area script prints the extent it used on its first line (`Box 51.4849–51.5249 N, …`). OSM sometimes returns a ward or district far bigger than the area itself: Canary Wharf, a 0.4 km² estate, came back as a 4.4 × 2.7 km box spanning Limehouse, Poplar, Rotherhithe, Deptford and Greenwich, giving 261 articles and 214 listings, most of them elsewhere, some on the other side of the river. If the box is much wider than about 2 km, or crosses the Thames when the area doesn't, re-run `geosearch.py` with `--km` (0.8 for a compact centre, 1.5 for a suburb). For `nhle_listings.py`, filter the output to the area's own postcodes and streets, and drop anything that belongs to a neighbouring area page.

## The dataset

- Notion database: **WalkieTalkies Stops**, parent page "WalkieTalkies". Data source ID: `01900b20-4657-4f8f-bd14-9fceaa29ec67` (`collection://01900b20-4657-4f8f-bd14-9fceaa29ec67`). If the person hands you a Notion link, fetch it once to confirm the ID hasn't changed.
- In the project repo (`walkieTalkies`), `.env` holds `NOTION_TOKEN` / `NOTION_DATABASE_ID`, so the Notion API (`@notionhq/client`, already in `node_modules`) is a reliable alternative to the Notion MCP tools — especially for bulk writes and schema changes. Never print the token. A write script kept in the scratchpad can't find the package on its own: run it from the repo root with `NODE_PATH=$PWD/node_modules node <script>`, and read `.env` yourself (`dotenv` isn't installed).
- The site reads `data.js`, regenerated from Notion by `node scripts/export-from-notion.js`. Only commit/push when the person asks.
- The repo's **stop-entries** skill (`.claude/skills/stop-entries`) is the detailed reference for a single stop's fields, the Wikimedia Commons image workflow and the verification checks — follow it when writing each page.

### Schema

| Property | Type | Notes |
|---|---|---|
| Name | title | Stop name |
| Category | select | See categories below. Fixed option list. |
| Area | text | Free text, e.g. "Catford", "Lordship Lane, East Dulwich" |
| Postcode | select | Fixed option list, which grows over time, so check the current options in Notion before writing. As of 30 Nov 2026, stops use DA5, DA6, SE1–SE27 (including SE2, SE11 and SE25) and one CR0 (Croydon, a boundary case). East stops use E1, E2, E3, E8, E9, E14, E15, E20, EC1, EC2, EC3 and N1 (E8 and EC3 added 24 December 2026). A postcode outside these is a sign the place may be outside the site's scope (see "Is the area on the site?"). |
| Address | text | Street address; leave blank rather than invent one. Cards show it under the title. |
| Description | text | The full text — see "Writing" below. Used for search and read in full by the narration audio. |
| Short description | text | **Up to 40 words**, shown on the stop cards. Fill it for every new page. |
| Sources | text | Reference URLs actually used, **one per line**. Shown on the stop page as a numbered References list (Wikipedia and Historic England links by their title), so every line must be a real source a reader could follow. Fill it for every new page. Every place on Historic England's National Heritage List (https://historicengland.org.uk/listing/the-list/) must include its own list entry URL (`…/listing/the-list/list-entry/<number>`, from `nhle_listings.py`). That covers listed buildings, scheduled monuments, registered parks and protected wrecks. Never use the general list page. Every Michelin-starred restaurant must likewise include its own Michelin Guide page (`https://guide.michelin.com/gb/en/greater-london/london/restaurant/<name>`), not a list or round-up. |
| Website | url | The place's own official website, shown as a "Visit" link on the stop page. Only for somewhere a person can visit or use today — pubs, restaurants, breweries, museums, galleries, theatres, working churches, parks, attractions. Leave blank for people, plaques, events, and demolished or closed places. See "Websites". |
| Instagram | url | The venue's own Instagram, shown beside Website under "Visit". Optional, except for open breweries and taprooms, which always get one: take the handle from the brewery's own site (see the stop-entries skill). |
| Era | text | Date/period phrase, e.g. "Built 1962", "Lived here 1887–1893" |
| Year | number | One representative year, when confident |
| Latitude / Longitude | number | Needed for maps, routes and "Near you". Geocode a confirmed address with OpenStreetMap Nominatim (`nominatim.openstreetmap.org/search?format=json&q=...`, ~1 request/sec) or use the Commons photo's coordinates; 4 decimal places. Never guess — leave blank if nothing verifies it. |
| Image URL | url | **Required by the site.** A Wikimedia Commons `upload.wikimedia.org/.../thumb/.../330px-...` URL resolved via the Commons API (stop-entries skill). If Commons has nothing of the subject, fall back in order to a person named in the text, the artist/author, then a photo of the immediate street/site — and say so when you report. Never use an image of a different stop's subject. **Every stop gets its own photo** — see "One photo per stop" below. |
| Slug ID | text | The stop's id on the site (kebab-case, unique), e.g. `fight-club-mural`. Set it on every new page; don't change it on existing ones. |

### Categories

Twelve categories, with their site keys: Blue plaque (`plaque`), Great building (`grand`), River & sea (`maritime`), Industry & invention (`works`), Museum & gallery (`culture`), Memorial & protest (`memory`), Park & burial ground (`green`), Historic pub (`pub`), Art & artists (`art`), Food & drink (`food`), Notable residents (`resident`), Sport & leisure (`sport`).

- The list lives in `CATS` in `src/app/01-stops.js` and the matching map in `scripts/export-from-notion.js`. If this list and those files disagree, the code is right: update this list.
- "Food & drink" replaced "Brewery". The unused "Brewery" option still exists in Notion — don't use it.
- Each category also has a key in the site code (`app.js` CATS and `scripts/export-from-notion.js`); a new category needs adding there too.
- **New category or Postcode option:** propose the exact name first. The Notion MCP schema tool (`notion-update-data-source`) often fails with "No approval received" — don't keep retrying; use the Notion API from the repo (`dataSources.update`, adding the option alongside the existing ones) or ask the person to add it in the Notion UI. The API **can't rename** an option (the rename is silently ignored): add the new one, move the pages, and ask the person to delete the old option.

## Is the area on the site?

The site covers South East London and, since December 2026, nine East London areas (see "East London coverage checklist"), plus a few boundary stops (Bexleyheath and Bexley in DA5/DA6, one in Croydon). Before researching, check that the area has an area page. The list of area pages is the `.area-chip[data-area]` buttons in `index.html`; the `areas/` folder holds the built pages.

- **An existing area page:** carry on with the workflow below.
- **A new area inside South East London** (an SE or DA postcode with no area page yet, such as Abbey Wood or Thamesmead): say so, and offer to add the area page as well as the stops. See "Adding an area page".
- **East London** (Whitechapel, Spitalfields, Shoreditch, Hoxton, Bow, Stratford, Limehouse, Isle of Dogs, Canary Wharf, and the districts filed under them): go ahead, following "East naming and area rules". These areas are in `UNLISTED_AREAS` in `src/app/00-shared.js`, so they have pages but stay off the homepage.
- **Anywhere else outside South East London** (the rest of north, west or outer London): stop and ask the person before doing anything. Adding a new part of London changes what the site is. It needs new Postcode options and a new area page, and the person may prefer research only, with no writes, or a south-bank area instead.

### Adding an area page

An area page needs entries in four places. Find each by searching for an existing area's key, for example `grep -rn "'penge'\|data-area=\"penge\"" index.html areas.js src scripts`:

1. `index.html`: an `.area-chip` button with `data-area="<key>"` and its colour. The site builds its list of areas from these.
2. `src/app/00-shared.js`: a one-line blurb in `AREA_DESCRIPTIONS`. Add entries to `AREA_TITLES` / `AREA_SLUGS` only if the display name or URL slug differs from the key (as with `elephant` → "Elephant & Castle").
3. `areas.js`: an `AREA_INFO` entry with `name`, `postcodes`, `overview`, `history` and `image`.
4. `scripts/prefill-areas.js`: add the postcode → area mapping if the area owns a postcode.

Propose the key, display name, blurb and postcodes first. Then run `npm run build` and check that `areas/<slug>/index.html` exists and lists the area's stops. A stop only appears on the page if the area's name is in its Name or Area text (see "Areas with another name").

## Workflow for one area

1. **See what's already there.** Query the existing rows before anything else:
   ```
   notion-query-data-sources with data_source_urls: ["collection://01900b20-4657-4f8f-bd14-9fceaa29ec67"],
   query: SELECT url, "Name", "Category", "Address", "Description", "Slug ID" FROM "collection://01900b20-4657-4f8f-bd14-9fceaa29ec67" WHERE "Area" LIKE '%<Area>%'
   ```
   (or read `data.js` in the repo). Don't rely on fetching walkietalkies.warface.co.uk or the public Notion view — both return only a page shell. Skip `notion-ai-search` / `notion-query-multiple-data-sources`; they're gated in this workspace.

   Also query under the area's **other names** (see "Areas with another name" below). Existing stops tagged only "Upper Norwood" never appeared on the Crystal Palace page.

   **Count the existing stops by category before judging coverage.** A healthy total can hide a lopsided mix. Peckham had 64 stops, more than most areas, but 13 were art, film and TV entries, 8 were residents, 4 were pubs and **none were churches**, and its Grade II station was missing. List the counts per category and flag any category that is empty or thin for an area of that age and size. Report this to the person alongside the gaps.

   **Check that existing pins match their addresses.** A wrong pin hides real gaps: "Peckham Rye Park & Common" was pinned at Peckham Rye station, about 1 km north of the park, so `nhle_listings.py` marked the listed station `[on site]` and it was missed. For each existing stop, compare the pin with its address (or OSM Nominatim) and propose a fix when they are more than about 200 m apart.

2. **Read the area's own Wikipedia page end to end** — before any borough-wide list, which is consistently less complete (Brockley's own page named 40+ residents the Lewisham list omits). Go through the History section (a separate pass — see `references/history-events.md`), any landmarks/notable buildings section, the "Notable people" section (`references/people.md`), image captions, and footnote titles.

3. **Run the four sweeps** — they find what the area page never mentions. The listed-buildings search (`nhle_listings.py`) and the landmarks check (`landmarks.py`) are **required for every area**, including areas that already have stops. The listings search is how 549 Lordship Lane, the Grade II Concrete House, was found missing after East Dulwich had been "done"; the landmarks check is how Greenwich Park, London Bridge and the Roman wall were found missing in December 2026:
   ```
   python3 scripts/geosearch.py --area "<Area>"
   python3 scripts/category_sweep.py --area "<Area>" --also "<parent or neighbouring name>"
   python3 scripts/nhle_listings.py --area "<Area>" --new-only
   python3 scripts/landmarks.py --area "<Area>" --full
   ```
   Add `--borough <X> --listed` to the category sweep for the borough's listed-building categories.

   **The category sweep guesses category names** from the area name (`Category:<Area>`, `People from <Area>`, …) and reports "no such category (or empty)" when the guess doesn't exist. That isn't proof the area has no category. `Category:Isle of Dogs` doesn't exist; the real categories are under district names such as Millwall, Cubitt Town and Poplar. When a guess comes back empty, find the real names: look at the categories at the foot of the area's Wikipedia page, or search with `action=query&list=search&srnamespace=14&srsearch=<Area>`. Then re-run with `--also "<real name>"`. Also check the **National Trust** (`site:nationaltrust.org.uk "<Area>"`) — rare in SE London, but a hit (Red House, the George Inn) is excellent source material. Wikipedia's categories don't always match the site's areas (549 Lordship Lane is in `Category:Dulwich` but in East Dulwich, SE22): file every stop by its actual street and postcode.

   **The sweeps miss three kinds of place, so search for these separately:**
   - **Unlisted pubs.** They are not on the heritage list, and most have no Wikipedia article. Do the CAMRA sweep in `references/pubs.md` for every area. Crystal Palace's four Triangle pubs were all missing for this reason.
   - **Places with no Wikipedia article of their own** (a converted cinema, a chain shopfront, a temperance hall). Geosearch can't see them. Look for them in the area page's landmarks section, its image captions and its bibliography, and on local history sites (archiseek, borough photo archives, Cinema Treasures).
   - **Places the sources file under another name.** Re-run the area-page read and the sweeps under each of the area's other names.

4. **Go through all twelve categories**, reading each category's reference file as you reach it, and asking "what do the area page, the sweeps or a quick search surface here?" Don't skip the less obvious ones.

   **An empty category is a valid result.** Check every category, but don't stretch to fill one the area can't support. A business district built since the 1990s has no historic residents or blue plaques, and a post-war estate may have no historic pub. Report the category as empty and say why ("searched People from X and the area page; none"), rather than adding a weak or borderline candidate.

5. **Check for the same thing under two names** — "Catford Constitutional Club" is the existing "Catford House"; a person may already be a Blue plaque. Search existing rows for name variants and nearby addresses. If it's already there, **update** that page (and enrich it) rather than adding a duplicate.

   - **Check again just before writing.** Another session may be adding stops to the same area: an "RNVR memorial bell" was created while an "RNVR Trophy" was being researched. Match on the subject (coordinates within ~100 m, key words), not only the exact name.
   - **Same name, different place.** "The White Hart" was already the Borough pub. Give the new stop a distinguishing name ("The White Hart, Crystal Palace") rather than skipping it.
   - **Check existing stops' pins against their text.** The Paxton stop said Rockhills but was pinned to Westwood Hill. Call out mismatches like this as corrections.

6. **Present the proposal before writing**, grouped by category, one line each on why it matters. Call out corrections to existing entries, conflicting or thin sources (keep the caveat in the description), category gaps you couldn't fill, and — for long candidate lists like people — the tiers and how many were left out.

7. **Write.** Via `notion-create-pages` with `parent: {"data_source_id": "01900b20-4657-4f8f-bd14-9fceaa29ec67", "type": "data_source_id"}` (it's async — poll `notion-get-async-task` until it succeeds), plus `notion-update-page` for corrections. If a call fails with "No approval received", retry it once. For larger batches, a small Node script using the repo's `.env` and `@notionhq/client` (dry run first, then `--write`, ~3 requests/sec) is more reliable. Fill every field above, including Short description, Sources, Image URL, coordinates, Slug ID and — for a venue — Website.

8. **Export and verify.** Run `node scripts/export-from-notion.js` and read its output (stops without coordinates, possible duplicate names), then the stop-entries checks (required fields, no duplicate ids, image URLs return 200) and `python3 scripts/check_images.py --area "<Area>"` (no photo shared with another stop). Report what was added, which stops use a street photo, and which were left without a photo for the person to supply.

   - **Read the export diff.** Run `git diff data.js | grep "^[+-]    { id:"`. The export writes the whole database, so it also brings in anything another session added. Expect only your own IDs, and ask about any others before committing.
   - **Run `check_images.py` from inside `scripts/`.** It imports `_common.py` from that folder.
   - **Recount the area page by category before reporting.** Count every stop that appears on the area page (area name as a whole word in Name or Area), not just the new ones, against all twelve categories, and put the table in your report with each empty category marked either "searched, none" (with what you searched) or "not yet searched". Don't call an area done while a category is "not yet searched". After the Kennington, Abbey Wood and Thamesmead batch (6 Dec 2026), Kennington had no residents, plaques or food and drink, and Thamesmead covered 2 of 12 categories, because people had been left for "a separate shortlist" and only buildings, pubs and events were written.
   - **People and blue plaques are part of the area, not a follow-up.** Search them (`references/people.md`) in the same pass as buildings and pubs, and include them in the proposal. For a new area page, the plaque and resident search is required before the area is reported done.
   - **Check that existing stops reach the area page.** A stop tagged with a borough or neighbour's name won't appear: Crossness Pumping Station (Abbey Wood, SE2) was tagged only "Bexley" with no postcode, so the Abbey Wood page missed it. Look for stops within the area's box whose Area text lacks the area name, and propose retagging them (for example "Crossness, Abbey Wood").
   - **Turn passing mentions into stops when they're strong enough.** Films, music videos and events mentioned only inside another stop's text (A Clockwork Orange inside Southmere Lake) can fill an empty category as their own Art & artists or Memorial & protest stop, if properly sourced.

9. **Narrate.** New stops have no audio until a clip is made. Run `node scripts/kokoro/plan.js`, then `scripts/kokoro/run.sh`. This runs locally, costs nothing and takes about 20 seconds per clip.
   - **Pronunciation first.** Before narrating, list unusual names in the new text and ask the person how they're said.
   - **Adding a respelling.** Add each one to `PRONOUNCE` in `scripts/kokoro/narrate.py`. Use `scripts/kokoro/phonemes.py <Name> <Respelling>` to pick a respelling that sounds right. Examples: Anerley → Annerlee, Haslehurst → Hazelhurst, Streatfeild → Stretfield.
   - **Re-narrating older stops.** Re-narrate every existing stop that uses the name: `plan.js --match=<Name>`, then `run.sh --force`. Each `plan.js` run replaces the last plan, so do one name at a time.

10. **Commit only when asked.** Run `npm run build` first, because the `npm run dev` watcher leaves a development `build/app.js`. "Push" means branch, commit, push, open a PR, merge it, then pull `main`.

## London landmarks

The places everyone has heard of are the easiest to miss, because each sweep looks for something else: listings, plaques, pubs, people. **Every landmark in Wikipedia's "London landmarks" navbox (`Template:London landmarks`, shown at the foot of pages such as Leadenhall Market) that sits inside an area page's patch gets a stop.** Run `landmarks.py` for the area, and site-wide (no `--area`) whenever a new area page is added.

- **Read the area's own navboxes too.** Borough and district pages carry their own boxes (for example `Template:London Borough of Southwark` or `Template:City of London`). Pass each one with `--template` so its landmarks are checked the same way.
- **The navbox's groups cut across the twelve categories.** File each one like this:

  | Navbox group | Category |
  |---|---|
  | Bridges, stations, the cable car, airports | River & sea (bridges, piers) or Industry & invention (stations, transport) |
  | Skyscrapers, government buildings, palaces, other structures | Great building |
  | Theatres, cinemas, concert halls, arenas | Museum & gallery for venues with a building story; Art & artists for a film or show tied to the place |
  | Football stadia and other sports venues | Sport & leisure |
  | Museums and galleries | Museum & gallery |
  | Places of worship | Great building |
  | Markets, shopping centres and historic shops | Food & drink for food markets; Great building for halls and arcades |
  | Royal parks, parks and commons | Park & burial ground |
  | Memorials and monuments (Cenotaph, the Monument) | Memorial & protest |
  | Squares, streets and public spaces | the category that fits the street's story (Fleet Street: Industry & invention, for the press) |

- **Skyscrapers, structures and transport are required, not optional.** The navbox lists only a handful of each, so always run with `--full`. That adds Wikipedia's list of the tallest buildings and structures in London, every National Rail, Underground and DLR station, and the River Services piers.
  - **Towers:** every completed tower in the area over about 150 metres gets a stop, and so does any shorter one with a story: a famous architect, a first (Citypoint was the first City building taller than St Paul’s), a bombing or a famous tenant. Leave out proposals and towers still being built, and report them.
  - **Stations:** a station gets a stop when it is listed, among the first of its kind (Deptford, 1836, is London’s oldest working station), a celebrated design (the Jubilee Line Extension stations) or the scene of an event. Ordinary suburban stations don’t, but name them in the report as checked.
  - **Piers** rarely have a story of their own; report them as checked.
  - **Structures** include masts and transmitters (Croydon, Crystal Palace), obelisks and memorials as well as towers.
- **Streets and squares count.** Fleet Street, Cheapside, Cornhill and Lombard Street are landmarks in their own right, not only the buildings on them. Give a famous street its own stop when the area page has no stop telling its story.
- **A landmark split across stops still needs its own.** Greenwich Park had stops for its Roman temple and Anglo-Saxon cemetery but none for the park itself. The medieval London Bridge was a stop, the bridge that stands there today was not.
- **Check MISSING against nearby stops before proposing.** A stop within 120 m may already be the same place under another name (the O2 is the `millennium-dome` stop). Then add the landmark's Wikipedia URL to that stop's Sources, so the next run marks it covered.
- **Out of the site's patch, leave it out.** Site-wide runs list Westminster and the West End because South Bank stops are across the river. Report them as out of scope rather than adding them.

## Areas with another name

Many area pages use a name the sources don't. The Crystal Palace Triangle is officially **Upper Norwood**: Wikipedia, CAMRA and Historic England file its pubs, churches, library and shops under that name. Gipsy Hill and Dulwich Wood overlap it too.

- **Before researching, list the area's other names.** Use the "contiguous with" or "forms part of" line on the area's Wikipedia page, the names the area's pubs use in CAMRA, and the ward names Historic England gives.
- **Run the area-page read, the category sweep (`--also "<other name>"`) and the CAMRA search under each name.**
- **Tag stops so they appear on the area page.** An area page lists a stop only when the area's name appears as a whole word in the stop's **Name or Area** text (`stopInArea` in `src/app/00-shared.js`). The postcode doesn't count. Write Area as "<local name>, <site area>", for example "Upper Norwood, Crystal Palace" or "Sydenham Hill, Sydenham". A stop tagged just "Upper Norwood" belongs to no area page.

## Working alongside other sessions

More than one Claude session may be working on the WalkieTalkies database at once. On 22 November 2026, two sessions added Crystal Palace stops within half an hour of each other.

- **Look for other sessions first.** At the start, and before writing, run `ListAgents`. If another walkietalkies session is busy, message it with the area you're working on and agree who covers what.
- **Agree duplicates before removing anything.** If you find a duplicate of another session's stop, message that session and agree which one stays before trashing or moving either page. Both sessions once removed their own copy of the RNVR stop at the same moment, leaving neither on the site.
- **Narration uses one shared folder.** `plan.js` empties `scripts/kokoro/work/` every time it runs, so a second session planning its own clips stops yours partway (on 5 Dec 2026 a 54-clip run lost 40 clips this way). Message the other sessions before `run.sh`, and tell them when it's finished.
- **Leave other sessions' work alone.** Don't commit, rebuild or regenerate audio for their stops without saying so. If a pronunciation fix makes you re-narrate one of their stops, tell them.

## Listed buildings across every area

### Listed-building audit (required, every area)

**Every listed building with its own Wikipedia page gets a stop, whatever its grade.** Don't leave one out for being minor, plain, a pub, a church, closed, converted or private. The December 2026 East London pass missed more than 80 by treating Grade II as optional. Run all four checks, because each finds things the others miss:

1. **Historic England's register**, by map box, at all grades. If the scripts can't reach the network, open this in a browser: `https://services-eu1.arcgis.com/ZOdPfBS3aqqDYPUQ/arcgis/rest/services/National_Heritage_List_for_England_NHLE_v02_VIEW/FeatureServer/0/query?where=1%3D1&geometry=<west>,<south>,<east>,<north>&geometryType=esriGeometryEnvelope&inSR=4326&spatialRel=esriSpatialRelIntersects&outFields=Name,ListEntry,Grade&returnGeometry=false&f=json`
2. **Wikipedia's listed-building categories** for the borough: Grade I, II* and II, plus the separate categories for listed churches, listed pubs, hospitals, schools, cemeteries, theatres and railway stations.
3. **Wikipedia articles near the area that mention a listing:** search `nearcoord:1200m,<lat>,<lon> "listed"` for each district. This finds pages missing from the categories.
4. **Compare every hit with the existing stops** by name, address and list entry number, not by name alone.

A listed building may be left out only if its postcode isn't an option in Notion, an existing stop already covers it, or it has no Wikipedia page. Name each one left out, and why, in the report to the person. Never drop one silently.

**When reviewing East London buildings, a Wikipedia page is a must.** Put it first in Sources, with the building's own Historic England entry after it. Report good candidates that have no page instead of adding them.

**Name a stop by the name people search for.** The Truman Brewery was filed as "Black Eagle Brewery", so it looked missing. Put the common name first and the historic one in brackets, and keep the Slug ID unchanged when renaming.

Historic England's list is the one source that covers every area evenly, so check it **site-wide**, not only for the area in hand:

- **When asked to check listed buildings, heritage or "what's missing" without a single area named**, or when starting research on any area, run `python3 scripts/nhle_listings.py --all-areas --new-only --out <scratch dir>/nhle` first. The summary table shows how many designations in each area have no stop near them; the per-area files list them with grade, postcode and Historic England link.
- **Triage only what has no Wikipedia page.** Listed buildings with their own page always go in (see the audit above). Of the rest, a busy area can show 100+ Grade II entries, mostly terraces. Shortlist every Grade I and II* entry, every scheduled monument, registered park and World Heritage Site, and Grade II entries with a story (their own Wikipedia article — cross-check `geosearch.py` — an early building method, a famous architect, a first of its kind, a pub or war memorial). Read the Historic England entry before writing; its "Reasons for designation" and "History" sections are good Sources.
- **"Already on site" is a heuristic.** A stop within 50 m counts, so a plaque on the same corner can hide a different building; skim the hidden count when a famous building seems to be missing. Read the `[on site: <id>]` ids in the full output (without `--new-only`): if the matched stop is about something else (Peckham Rye station matched `peckham-rye-park-common`), the listing is a gap and the stop's pin may be wrong. Equally, a listed entry may match a stop by a different name (“NUMBER 549 AND GATE PIERS” is the Concrete House) — check before proposing a duplicate.
- **`[names stop: <id>]` is not "done".** It means a nearby stop's name sits inside the listing's name. Sometimes the stop covers it; often the listing is the bigger thing. Denmark Hill station was skipped because the Phoenix pub, its old booking hall, was already a stop; it got its own entry later. Ask whether the listing has a story the stop doesn't tell.
- Use the postcode the script prints for the Postcode field, and the list entry URL in Sources. This applies to every stop that is on the list, including existing stops you edit: if a listed stop's Sources has no Historic England entry, add it.
- **"Locally listed" is not "listed".** Council local lists, such as Anerley Town Hall's, aren't on the National Heritage List. Don't call those buildings Grade II, and don't expect `nhle_listings.py` to find them.
- **A listing's name can be out of date.** The Greek Orthodox church on Westow Street is still listed as the "Church of St Andrew". Search Commons and the web under both names.

## Websites

Every stop someone can visit gets its official website in the **Website** field (the stop page shows it under "Visit"). Fill it when writing a new venue stop, and when an area is researched, run `python3 scripts/websites.py --area "<Area>"` for the stops already there that have none.

- **Venues only.** Pubs, restaurants, breweries and taprooms, museums, galleries, theatres, cinemas, working churches, parks, cemeteries and attractions. Not people, plaques, events, films, murals with no venue, demolished buildings, or places the description says have closed (Meantime Brewing closed in 2024, so no Visit link even though its site still loads).
- **Read every candidate.** OSM matches by name and distance, so it often picks the business next door (the Camberwell Arms for Camberwell College, a dentist for the Royal Arsenal). Wikidata can be stale or wrong (St Paul's Deptford pointed at St Paul's Cathedral; St Luke's Charlton's domain had expired and was for sale). Accept a URL only when the page title shows it is this place.
- **Prefer, in order:** the venue's own site; the operator's page for this venue (a pub group's page for the pub, English Heritage or the National Trust for a property, Royal Museums Greenwich for the Cutty Sark); the council's page for a park or library; A Church Near You for a church with no site of its own. Not Wikipedia, Atlas Obscura, Art UK, review or listings sites, or the owner's generic homepage (a hospital trust, a brand like Heinz or Guinness).
- **Use the address it ends up at** (the URL after redirects), and only one that loaded. A 403 or a dead link may just be a bot block — leave the field blank and list it in your report for the person to check, rather than guessing.
- **The script never writes.** Write accepted websites to Notion yourself (only where Website is empty), then export.

## One photo per stop

Each stop needs a photo no other stop uses. On Honor Oak's page, one street view of the Honor Oak Park shops was reused for five stops (a church, a gun emplacement, two plaques and Walter's Way) and again for Babur — the page looked broken, and none of those photos showed the subject.

- **Check every proposed photo before writing:** `python3 scripts/check_images.py --url <image url>` (matches the Commons file at any size). If it's taken, find another.
- **Street or site photos are a last resort, used once.** Before falling back, search Commons more widely: the exact address and the street name, the building's other names, geograph.org.uk uploads (titles like "<Street>, <Area> - geograph.org.uk"), the Flickr-sourced sets, other angles or eras of the same building, and photos of the plaque itself for plaque stops. Two stops on the same street need two different photos of that street.
- **Related stops still need different photos.** One Tree Hill and the One Tree Hill enclosure protest can show the hill and the oak, or the view and the summit — not the same file.
- **If nothing unique exists, leave Image URL blank** and list the stop in your report for the person to photograph, rather than reusing a photo. (The site requires an image, so a blank one is a visible to-do, not a silent fudge.)
- **A shared photo can mean a duplicate stop.** "dyson-plaque" and "sir-frank-watson-dyson", or "paragon" and "the-paragon-blackheath", share photos because they're the same subject entered twice — check before "fixing" the photo.
- After writing, `python3 scripts/check_images.py --area "<Area>"` should list nothing involving the new stops.
- **Look at the photo before using it.** A file named after the place is often of something else there: the first "Peckham Rye station" results were platforms and a passing train, and "Our Lady of Sorrows" was a memorial plaque inside. Download the 330px thumbnail and view it, and check its description, before writing it.
- **Find photos by location, not only by name.** Commons' geosearch lists every photo taken near a point: `action=query&list=geosearch&gscoord=<lat>|<lon>&gsradius=60&gsnamespace=6`. Name searches missed the Rockhills gate piers; a 60 m geosearch found them.
- **Pace Commons requests.** The API returns HTTP 429 after about a dozen quick searches. Leave about 4 seconds between requests, and wait about 20 seconds before retrying after a 429.

## Writing

Match the existing entries — they're read on a walking tour (and aloud by the narration), not skimmed as a spec sheet.

- **Description: 3–5 sentences.** Lead with what it is, then why it's notable, then any twist, correction, or genuine connection to another stop (same architect, same street, one building replacing another).
- **State ambiguity plainly** rather than picking a side ("Despite the strong local association, Milligan is actually recorded as having lived in neighbouring Honor Oak…"). Never upgrade a disputed claim to a confident one.
- **Don't invent** an address, coordinate or date — leave it blank or describe the location loosely ("Doggett Road area").
- **Don't refer to the site itself** ("already covered on WalkieTalkies", "elsewhere in this dataset").
- House style: plain Unicode in Notion (curly quotes ’ “ ”, en/em dashes) — the export converts them; British spelling; dry, factual, curious, no marketing fluff.

**Short description:** up to 40 words (aim for 20–35), one or two sentences — what it is plus the single most interesting fact, using only facts in the Description. It must stand alone, and shouldn't just repeat the Era, which already leads the card ("Built 1935." then "Built in 1935…"). If the Description is already 40 words or fewer, reuse it.

## East London coverage checklist

When working on or reviewing East London, confirm that each of these has a row, searching by name first to avoid duplicates. The first 25, all buildings and places, were added on 24 December 2026:

- **Poplar:** Balfron Tower (its entry also covers Carradale House and Glenkerry House), Robin Hood Gardens (site), Chrisp Street Market and the Lansbury Estate, Financial Times print works (East India Dock House), Poplar Baths
- **Bethnal Green:** Keeling House, Sivill House, Sulkin House and Trevelyan House, Cranbrook Estate, Bethnal Green Town Hall, York Hall, E. Pellicci, Stairway to Heaven memorial
- **Bow and Bow Common:** St Paul's Bow Common, Kingsley Hall, Poplar Town Hall (Bow House)
- **Isle of Dogs:** Samuda Estate and Kelson House
- **Shadwell:** Cable Street Mural and St George's Town Hall, Wilton's Music Hall, St George in the East
- **Whitechapel and Mile End:** Trinity Green Almshouses, People's Palace, Wickhams and the Spiegelhalter shop, Idea Store Whitechapel
- **Stratford:** Olympic Velodrome (don't put "Lee" in the name: see "East naming and area rules" below)

Still to research: Gwynne House, Whitechapel (1930s flats), left out so far because no good source had been found.

**People, places and events, all 69 added on 24 December 2026:**

- **Blue plaques:** Edith Cavell, Isaac Rosenberg, Sir Jack Cohen, Mary Hughes, Anna Maria Garthwaite, Mark Gertler, Bud Flanagan, Sir Thomas Fowell Buxton, James Parkinson, Dr Thomas Barnardo, Israel Zangwill, Captain James Cook, Kamal Chunchie
- **Notable residents:** Rudolf Rocker, Jack Sheppard, Samuel Gompers, Charles Bradlaugh, Barbara Windsor, the Kray twins, Daniel Mendoza, Peter Green, Dizzee Rascal with Wiley and Tinchy Stryder, Lionel Bart, Tommy Flowers, Will Crooks, Sir William Henry Perkin, Thomas Rainsborough
- **History:** the Peasants' Revolt at Mile End, Ben Jonson's duel, the Gunpowder Plot letter, Execution Dock, the coal-heavers' hangings, the weavers' hangings, the Ratcliff Highway murders, London's first cholera case, the Whitechapel murders, the Siege of Sidney Street, Upper North Street School bombing, the Poplar Rates Rebellion, the first V-1, the Battle of Wapping, how the Isle of Dogs got its name
- **Buildings:** St Dunstan's Stepney, Tobacco Dock, St Matthias Old Church, St John on Bethnal Green, Young V&A, St George's German Lutheran Church, St Paul's Shadwell, Bromley Hall, Raine's House, Spratt's Complex, Royal Foundation of St Katharine
- **Pubs and breweries:** Prospect of Whitby, Town of Ramsgate, the Palm Tree, the Widow's Son, Crate Brewery, Howling Hops
- **Other:** Tower Hamlets Cemetery Park, King Edward Memorial Park, Shadwell Basin, Stratford Langthorne Abbey, Samuel Gurney obelisk, the Rex, Thames Ironworks, House by Rachel Whiteread, Columbia Road Flower Market, Thames River Police Museum

**Already covered by a South East stop, so don't add an East one:** Mary Wollstonecraft, Marie Lloyd, William Booth, the Thames Tunnel, the Greenwich Foot Tunnel.

**Buildings and listed buildings, 94 added on 24 December 2026 after the Wikipedia and Historic England audit:**

- **Grade I and II\*:** 56 Artillery Lane, St Peter's London Docks, St Chad's Haggerston, All Saints West Ham, St Michael's Shoreditch, Wesley's Chapel, Bunhill Fields, St Luke's Old Street, St Matthew's Bethnal Green, St Augustine with St Philip's, Wapping Hydraulic Power Station, Burdett-Coutts Drinking Fountain, The Blind Beggar and His Dog, University House Stratford, St Mary of Eton, Trinity Independent Chapel
- **Modern:** Haggerston School, Lakeview Estate, Dorset Estate, Lansbury Lawrence School, Donnybrook Quarter, Blizard Building, Sadler's Wells East, Here East, Stratford Market Depot
- **Churches:** All Saints Poplar, St John's Wapping, English Martyrs, St Mary and St Michael, St Monica's Hoxton, St Michael and All Angels Poplar, Guardian Angels, St Boniface's, Holy Trinity Hoxton, St Peter's and St James-the-Less Bethnal Green, St Paul's Old Ford, St Mary and St Joseph Poplar
- **Civic and social:** Passmore Edwards Museum, Oxford House, London Buddhist Centre, East London Central Synagogue, Queens' Building, Leopold Buildings, Mildmay, St Clement's, London Chest, Mile End and St Leonard's hospitals, Vagina Museum, Courtyard Theatre, Malplaquet House, Arbour Square, Davenant Centre, Meridian House, Old Poplar Town Hall, St Margaret's House, Tower Hamlets Local History Library, Tower Hamlets Town Hall, Bethnal Green Library, Haggerston Baths, Old Dispensary, Central Foundation Girls' School, Bow Road and Wapping stations
- **Docks and industry:** Trinity Buoy Wharf, St Katharine Docks, East India Docks, Oliver's Wharf, Twelvetrees Crescent gasholders, Hertford Union Canal, Wool House
- **Lost playhouses:** Red Lion, Boar's Head, Goodman's Fields
- **Cemeteries and memorials:** Alderney Road, Velho and Novo cemeteries, Virginia Quay Settlers Monument, North London Railway war memorial
- **Pubs:** George Tavern, Gun, Commercial Tavern, Royal Oak, Stag's Head, King Edward VII, Black Horse, Brown Bear, Captain Kidd, Duke of Wellington, Knave of Clubs, Queen's Head, Rose and Crown, Joiners Arms

**Also added on 24 December 2026, once E8 and EC3 became postcode options:** Tower of London, Royal Mint Court, the Hoop and Grapes in Aldgate, All Saints Haggerston.

**Left out, with reasons:** the rest of EC3 and E8 (the City and Hackney), which have had no sweep because neither has an area page. Sutton House and the French Hospital, because Hackney has no area page. St Columba's Haggerston (Grade I), Phoenix School, 91–101 Worship Street and 16 Charles Square (all Grade II\*), because they have no Wikipedia page. Blackwall Basin (Grade I), because Wikipedia covers it only within West India Docks.

**Not yet added:** Nicholas Culpeper (birthplace needs a better source). Canary Wharf and the Isle of Dogs are thin on people and events.

Every East district has now had a full category sweep. When one is named again, look for what these lists miss.

### East naming and area rules

- The site has East pages only for Whitechapel, Spitalfields, Shoreditch, Hoxton, Bow, Stratford, Limehouse, Isle of Dogs and Canary Wharf. End every East stop's Area with one of these, as "Street, District, Nearest page": "Wapping Lane, Wapping, Whitechapel" or "Abbott Road, Poplar, Canary Wharf". Otherwise the stop shows up on the South East homepage.
- The site matches area names as whole words in the stop's Name as well as its Area. A name containing Lee, Bow, Borough or another area name files the stop there too, so reword it.
- There is no E1W option, so use E1 for Wapping. E8 and EC3 are for places on the edge of an East area page: file E8 under Hoxton, and Tower Hill and Aldgate under Whitechapel.
- Breweries go under **Food & drink**. There is no Brewery option in the database.
- If a person has a plaque, use Blue plaque, not Notable residents.

## Scaling to further areas

- Reuse the exact category list; don't invent area-specific variants. A genuinely new category follows the pattern above (propose → add the option → add its key in the site code → write).
- Neighbouring areas share sweep results (the East Dulwich extent covers much of Dulwich, Herne Hill and Peckham Rye). File a find under the area it's actually in, by postcode and street, and mention it so the neighbouring area's research doesn't duplicate it.
- Flag people or landmarks credited broadly ("Lewisham") rather than to a specific area as boundary cases rather than filing them confidently.
