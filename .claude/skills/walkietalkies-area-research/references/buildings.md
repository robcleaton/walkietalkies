# Great building

Churches, civic buildings, notable houses and architecture. Don't skip Brutalist or post-war buildings because they're less picturesque than Georgian ones, and don't skip 21st-century landmarks because they aren't old or listed.

## Where to look

1. **The area's Wikipedia page** — landmarks / notable buildings sections and image captions.
2. **`scripts/geosearch.py --area "<Area>"`** — every Wikipedia article with coordinates across the area. This is how orphan articles turn up: 549 Lordship Lane (the "Concrete House", an 1873 house built entirely of concrete) isn't on the Dulwich or East Dulwich pages and nothing links to it. Skim every title; keep buildings, structures and institutions with history; ignore stations, schools and modern companies unless there's a real story. A modern building is not a modern company: a landmark tower or building with a story is a candidate however new it is. For a small, dense central area (Elephant & Castle, Borough, Bankside), add `--km 0.8`. OSM's extent there can be 4 km wide, and nearly 1,000 titles bury the area's own landmarks (Strata SE1 was result 17 of 979 and was still missed).
3. **`scripts/category_sweep.py --area "<Area>" --also "<Parent>"`**, plus **`--borough <X> --listed`** for `Grade I / II* / II listed buildings in the London Borough of <X>`. Categories catch articles that neither link to nor are linked from the area page.
4. **`scripts/nhle_listings.py --area "<Area>"`** — the National Heritage List for England, the same records as Historic England's search at historicengland.org.uk/listing/the-list (which blocks scripts). It lists every designation in the area, grouped by type:
   - **Scheduled monuments** — nationally important archaeology, ruins and early structures (Bermondsey Abbey's remains, the Royal Observatory). Almost always worth a stop, usually under Great building or Memorial & protest.
   - **Registered parks and gardens** (Grade I, II\*, II — Greenwich Park, Dulwich Park) — see `places.md`.
   - **World Heritage Sites, battlefields and protected wrecks** — rare in SE London (Maritime Greenwich), but always candidates.
   - **Listed buildings** — the bulk. A suburb can return ~300 entries, so:
   - **Grade I and II\*** — always candidates (`--grade II*` lists just these).
   - **Grade II** — **always added when it has its own Wikipedia article** (see "Listed-building audit" in SKILL.md). Without one, a candidate only if it has a genuinely unusual story: an early building method, a famous architect, a first of its kind. Not every listed terrace, wall or lamp post.
   - Names come back as listed, often in capitals ("NUMBER 549 AND GATE PIERS"). The script also matches by location — anything within 50 m of an existing stop is marked `[on site: <id>]`, and `--new-only` hides it — but check by address too before adding.
   - Each entry shows its postcode (for the Postcode field). To see what's missing across the whole site rather than one area, use `--all-areas --new-only --out <dir>` (see "Listed buildings across every area" in SKILL.md).
   - The list entry URL (`https://historicengland.org.uk/listing/the-list/list-entry/<number>`) is a good line for Sources.
   - **Reading the entry text:** historicengland.org.uk returns HTTP 403 to scripts. The same official text (Summary, Description, Reasons for designation, History) is mirrored at `https://britishlistedbuildings.co.uk/10<number>` (the list number with `10` in front), which loads fine. Use it for facts, but still put the Historic England URL in Sources.
   - **Churches are easy to overlook.** Peckham had no church stops at all, despite several listed ones. When skimming the list, pull out every CHURCH, CHAPEL and FRIARY entry and check each against the existing stops.
5. **National Trust** — `site:nationaltrust.org.uk "<Area>"`. Rare in SE London; a hit (Red House, the George Inn) is high-quality source material.
6. **RIBA awards** — the way to find good new buildings, which the heritage list and most Wikipedia sweeps miss. Check every area against:
   - **RIBA London Award winners**, one listing page a year, e.g. `https://www.riba.org/explore/awards/uk-awards/regional-awards/2025/london-awards/` (the path changes a little by year: `2024/london-award-winners/`, `2023/london-award-winners-2023/`, `2022/london/`, `2021/london/`). Each winner has its own page beneath the listing, giving the architect, area and what the building is.
   - **Stirling Prize** winners and shortlists (Wikipedia's "Stirling Prize" article lists every year). SE London winners so far: Peckham Library (2000), Laban, Deptford (2003), John Morden Centre, Blackheath (2023), Appleby Blue Almshouse, Bermondsey (2025).
   - RIBA pages give an area, not an address, so confirm the street and postcode elsewhere (the architect's project page, OSM).
   - **Put the building's own RIBA award page in Sources** (e.g. `…/2025/london-awards/appleby-blue-almshouse/`), not the year's listing. Name the award and year in the Description ("It won a RIBA London Award in 2024").
   - Don't stop at the award page. When the building or the organisation in it has a Wikipedia article or other history, read it end to end and tell that story too (Mountview's 1945 start in a derelict Crouch End house; St John's Waterloo bombed in 1940 and rededicated as the Festival of Britain Church). The award is one line near the end, not the whole entry.
   - Public buildings and housing schemes you can see from the street are candidates. Skip private houses and extensions; they make up a lot of each year's winners.
   - The RIBA Journal (ribaj.com) blocks scripts with HTTP 403, so use riba.org.

## Easily missed

These usually only appear through the sweeps, not the area page:

- **Unusual private houses and early building methods** — 549 Lordship Lane's 1873 concrete house.
- **One-off modernist or architect-designed homes** — Six Pillars House, Meridian West.
- **Self-build and experimental housing** — Walter's Way.
- **Listed houses with an orphan Wikipedia article.**
- **Post-war estates and Brutalist civic buildings** with a story (Central Hill, Dawson's Heights).
- **21st-century landmarks.** Too new for the heritage list, so `nhle_listings.py` never shows them, and easy to dismiss as "just flats" in a geosearch skim. Keep one with a first, a famous award or a controversy. Strata SE1 (2010) was the first building with wind turbines built into its structure, and it won the Carbuncle Cup. It was missing from Elephant & Castle until someone pointed it out.
- **Clusters of towers.** Some areas have dozens of tower articles (Canary Wharf has about 40, mostly office blocks named by address). Keep the few with a real first, record or controversy: the tallest, the first, the award-winner or the one in a court case. Mention the rest in one line of the proposal ("about 35 further towers with articles but no story beyond height and tenant"), and aim for no more than three to five tower stops in an area.

## Image

Prefer a photo of the building itself on Commons; search by exact address first (Commons titles are often "NAME - full address.jpg").
