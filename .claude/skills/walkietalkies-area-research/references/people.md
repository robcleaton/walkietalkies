# Notable residents and Blue plaque

People who were born, grew up, lived or worked in the area. A person with a plaque usually belongs under **Blue plaque** (the plaque gives an exact address); everyone else under **Notable residents**. If both exist for one person, keep the plaque and drop the resident entry (see the stop-entries skill on duplicates).

## Where to look

The area page's "Notable people" section is a starting point, not the whole list — `Category:People from Dulwich` alone has ~129 people (`People from East Dulwich` another ~25), most never mentioned on either area page.

1. **The area's own Wikipedia page**, read end to end — before any borough-wide "List of people from the London Borough of X", which is consistently less complete (Brockley's page named 40+ residents, including Parnell and Edgar Wallace, that the Lewisham list omits). Use borough lists only as a cross-check.
2. **"People from" categories** — `scripts/category_sweep.py --area "<Area>" --people --also "<Parent>"`. Try spelling variants and parent/neighbouring names (East Dulwich *and* Dulwich; Sydenham *and* Upper Sydenham). Where an area has no category (there's no `People from Forest Hill`), sweep the borough's (`--cat "Category:People from the London Borough of Lewisham"`) and keep only people whose article names this area.
3. **Plaque schemes** — English Heritage blue plaques (search their site by area), the borough schemes (Southwark's blue plaques, Lewisham's maroon plaques, Greenwich's), Nubian Jak, and the community records at openplaques.org and londonremembers.com.
4. **Wikidata (optional cross-check)** — people whose place of birth (P19) or residence (P551) is the area's Wikidata item, via `query.wikidata.org/sparql`. Catches people with no "People from" category.
5. **Skip blanket institutional categories** like `People educated at Dulwich College` (~445 entries) — going to school somewhere isn't living there. Take a name from one only if it's independently notable *and* the article ties them to the area beyond the school.

## Choosing who to add

A sweep can return 100+ names for one area — don't add them all. Read each candidate's article and keep people who meet **both**:

1. **Genuinely notable to a general reader** — someone a walker might recognise or find interesting (a well-known writer, performer, scientist, politician, sportsperson, campaigner), not merely someone with a Wikipedia article (minor officials, county cricketers, local councillors).
2. **A real, specific tie to the area in the article text** — born, grew up, lived or worked there, ideally with a street, house or period. "Born in Dulwich" is enough for a short entry; a category tag with nothing in the article is not.

Present the shortlist in tiers: **(a)** has a plaque or exact address, **(b)** clearly notable with a specific local tie, **(c)** borderline — notable but a thin link, or a thin link and modest fame. Say how many names the sweeps returned so the person knows what was left out, and note anyone already in the dataset under another category.

## Writing people entries

- One row per person, except **inseparable groups** (bandmates who grew up together and are always cited together) can share a row — flag the choice.
- Pull whatever the sources give, even if thin (a name and one clause) — don't pad with invented biography. Some entries will be shorter than others.
- `Era` for birth–death years or the years they lived there; `Year` only for one confident year.
- Read terse source text carefully ("X, mistress of Y, hanged for the murder of his wife" — work out who was actually hanged before restating it).
- **Image:** a portrait of the person on Commons; for a plaque, the portrait first, else the plaque or building. Never a generic street view shared with other stops — a local resident with no portrait and no plaque photo is better left for the person to photograph.
