# River & sea, Park & burial ground, Industry & invention, Museum & gallery, Sport & leisure

## River & sea

The area's namesake river, ford or dock, even as a historical crossing with nothing left (the Ravensbourne at Catford Bridge; the Croydon Canal). Also docks, wharves, piers, ferries and tunnels, and the people and trades of the river (deal porters, watermen). The area-history pass (`history-events.md`) often surfaces origin stories that belong here.

## Park & burial ground

Parks, commons, woods, cemeteries and churchyards — especially with a story: saved from enclosure or development (One Tree Hill, Oxleas Wood, Hilly Fields), Magnificent Seven cemeteries, plague burials, nature reserves on old industrial land. Sources: the area page, the borough's parks pages, Friends-of groups, London Wildlife Trust, `scripts/nhle_listings.py --area "<Area>" --types parks` for Historic England's registered parks and gardens (a registered park or cemetery is a strong candidate), and `scripts/geosearch.py` / `scripts/category_sweep.py` for parks and cemeteries with their own articles. Notable graves can be their own stops if the person is notable (see `people.md`).

## Industry & invention

Factories, mills, works, depots and inventions tied to the area (Peek Frean's "Biscuit Town", Heinz's first UK factory, the Crossness pumping station). Also transport firsts (Thomas Tilling's buses). Sources: the area page, `scripts/nhle_listings.py` for listed industrial buildings, local history society pages. Breweries go under **Food & drink**.

## Museum & gallery

Museums, galleries, artist-run spaces and archives, current or historic (the Horniman, Dulwich Picture Gallery, South London Gallery, Bold Tendencies). Note openings, founders and anything unusual about the building. For closed galleries, say so.

## Sport & leisure

Sports grounds, clubs and leisure places with a history: football grounds old and new (The Den, the Old Den on Cold Blow Lane), velodromes and athletics tracks, lidos and swimming baths, cricket grounds, and the clubs that started in the area. Sources: the area page, the club's own Wikipedia article and history page, `scripts/geosearch.py` (grounds and baths usually have articles), and `scripts/nhle_listings.py` for listed baths, lidos and pavilions. A works team or factory club whose story is really the factory's belongs under Industry & invention instead. Check that the category key `sport` is still in `CATS` in `src/app/01-stops.js` before writing.

## Image

Prefer the site itself on Commons; for a vanished feature (a drained canal, a demolished works), use a photo of what's there now or a historic image, and say which.

- **Website:** every open venue here gets its official site in the Website field — see "Websites" in SKILL.md (`scripts/websites.py`).
