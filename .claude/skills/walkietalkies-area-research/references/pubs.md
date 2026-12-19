# Historic pub

Pubs with real history: old coaching inns, listed or National Inventory interiors, pubs tied to an event, a person or a music scene, and community-owned rescues.

## Every area needs a CAMRA sweep

Most historic pubs are **not listed buildings** and have **no Wikipedia article**, so the three main sweeps (geosearch, category sweep, `nhle_listings.py`) never find them. Crystal Palace had been researched, yet none of its four Triangle pubs were on the site. Search pubs separately for every area:

1. **Search CAMRA's pub directory** (https://camra.org.uk/pubs, "Search for pubs or places") under each of the area's names (see "Areas with another name" in SKILL.md). Also run a web search: `site:camra.org.uk "<Area>"` and `"<Other name>"`. Crystal Palace's pubs are filed under "Upper Norwood". Each pub page (`camra.org.uk/pubs/<name>-<locality>-<id>`) can be fetched as plain HTML. Read these parts:
   - **Historic Interest:** build and rebuild dates, and the architect (for example, the White Hart: "original pub built in 1824. Rebuilt in 1876 to a design by Sextus Dyball").
   - **Previous Names:** earlier names, for example "Westow House" was the White Swan and the Bluebottle.
   - **Closure notices:** "This Pub is Temporarily Closed" or "Permanently Closed".
   **How to read CAMRA from a script.** The search box is JavaScript, but the area's place page is plain HTML:
   - Find the place page with a web search (`camra.org.uk/pubs/place/<area>-<id>`, e.g. `peckham-13522`) and fetch it with a browser User-Agent. Page through with `?page=2`, `?page=3`… Each page lists 20 venues.
   - **The list is sorted by distance from a fixed point, not filtered to the area.** Peckham's pages mixed in Bermondsey, Rotherhithe and New Cross pubs, and its own SE15 pubs were spread across pages 1–7 (a few per page), with none on pages 8–14. Each list entry shows the address with postcode, so keep only the area's postcodes and keep paging until two pages in a row have none.
   - Each pub page (`camra.org.uk/pubs/<id>`) has a "Description | Additional information" block (history, closure notices such as "This Pub is Closed Long Term"), "Previous Names" and the heritage rating. Don't trust the page's structured address fields: they hold CAMRA's own office address.
   - **CAMRA lists the current business, not the historic building.** Its "Kentish Drovers, Peckham" is the Wetherspoon on Peckham High Street that borrowed the name. The Grade II Kentish Drovers at 720 Old Kent Road, which no longer trades as a pub, wasn't in CAMRA's Peckham results at all. Always cross-check pubs from `nhle_listings.py` ("PUBLIC HOUSE") against the CAMRA list.
2. **pubwiki / pubshistory** (`pubwiki.co.uk/.../<Pub>.shtml`): licensee lists from directories and censuses, which date a pub and confirm its old address. Old street numbers often differ from today's; the Alma was 43 Church Road in 1911 and is 95 now.
3. **`nhle_listings.py`:** listed pubs ("PUBLIC HOUSE" in the name). Grade II\* pubs are always candidates.
4. **CAMRA's National Inventory of Historic Pub Interiors**, plus local pub-crawl guides, pub-history blogs and the area's bibliography (for example, John Coulter's *Norwood Pubs*).
5. **Music and culture history:** venues that hosted notable bands, such as the Half Moon in Herne Hill or the Fellowship Inn in Bellingham.
6. **Great British Pub Awards** (https://greatbritishpubawards.co.uk/live/en/page/homepage), run by the trade paper *The Morning Advertiser*. Each year has a winners page, `greatbritishpubawards.co.uk/live/en/page/<year>-winners` (2024, 2025, 2026…), which fetches as plain HTML. It names each category winner with its town and a short write-up. The categories are national, such as Best Community Pub, Best Pub for Families and Best Pub for Entertainment. None is regional, so search each page for "London" and the area's names. The awards site has winners only, and its pages before 2021 are gone.
   **Finalists** are published by *The Morning Advertiser* each June or July as one "finalists" article covering every category (search `morningadvertiser.co.uk "Great British Pub Awards" finalists <year>`; the lists go back to 2017). Each entry gives the pub with a place and "south-east London" or similar, sometimes just "London" or a street (the Greyhound in Sydenham is listed as "The Greyhound, Kirkdale"), so check the address against the stop. Its September "Meet the finalists in …" articles profile one category each. Bexley pubs are sometimes listed as "Kent". A win or a place on the shortlist is a good line for an existing stop and a source for it: the Perry Hill was Best Pub for Families in 2025, and the Trafalgar Tavern in Greenwich was Best Pub for Entertainment in 2024. A modern pub with no history isn't a stop just because it won.

## Watch for

- **Closed and converted pubs** can still be stops if the building or story matters. Say plainly in the description that it's no longer a pub, so nobody makes a special trip. A pub CAMRA marks "Temporarily Closed" gets "check before visiting" and no Website.
- **Names change.** The same pub may appear under an older name in sources; check existing rows by address.
- **The same name in another area.** There are White Harts, Albions and Royal Alberts across SE London. If an existing stop already has the name, add the area to the new one's name ("The White Hart, Crystal Palace").
- **Rebuilds.** Many "since 1700" pubs are Victorian rebuilds on an old site — say which.
- **Thin or unconfirmed stories** (a tunnel between pubs, a tea garden) can go in, labelled as local stories, with the blog or forum as the source.
- **Hotels with bars** (the Queen's Hotel) usually fit better as Great building than as Historic pub.
- Breweries belong under **Food & drink**, not here.

## Image

Commons has many pub frontages, often uploaded from Flickr or geograph with titles like "NAME, Area, SE19" or "NAME - full address.jpg". Confirm it's the right building and era.

- **Website:** every open venue here gets its official site in the Website field — see "Websites" in SKILL.md (`scripts/websites.py`). If a pub's site blocks scripts (HTTP 403), leave the field blank and list the pub for the person to check.
