// Curated tours: a named set of stops, in walking order, with its own page
// at /tours/<id>/ (src/app/09c-tour-page.js in the app; scripts/build-pages.js
// for the static page). Each stop id must exist in data.js.
//
// Text is HTML, like data.js: use &rsquo; &ndash; &mdash; for curly quotes
// and dashes.
var TOURS = [
  {
    id: 'beer-mile',
    name: 'The Beer Mile',
    area: 'bermondsey',
    intro: 'Bermondsey&rsquo;s railway arches, a short walk from London Bridge, hold one of the densest clusters of breweries and taprooms in Britain. It began when the Kernel started brewing on Druid Street in 2010; others followed into the arches along Druid Street, Stanworth Street and Enid Street. This tour takes in the breweries still pouring, from Southwark Brewing at the London Bridge end out to the Kernel. Most taprooms open only on certain days, so check before you go.',
    stops: [
      'southwark-brewing',
      'kanpai-london',
      'hiver-beers',
      'anspach-and-hobday',
      'cloudwater-bermondsey',
      'bianca-road-brewery',
      'kernel-brewery'
    ]
  },
  {
    id: 'brutalist-se1-se17',
    name: 'Brutalist SE1 and SE17: South Bank to the Elephant',
    intro: 'In the 1960s and 1970s, architects across London built in raw, board-marked concrete, for arts centres, government offices and huge council estates. The style became known as Brutalism, from the French <i>b&eacute;ton brut</i>, or raw concrete. This tour starts on the South Bank, at Denys Lasdun&rsquo;s IBM Building and National Theatre and the Southbank Centre&rsquo;s Hayward Gallery and Queen Elizabeth Hall. It then heads south to the Elephant and Castle, where Perronet House, Ernő Goldfinger&rsquo;s former Ministry of Health and the 25-storey Draper House still ring the roundabouts, then on to the site of the demolished Heygate Estate and on to the Aylesbury, once one of the largest estates in Europe. Some of these buildings are now listed, and some have been knocked down.',
    stops: [
      'ibm-building-south-bank',
      'national-theatre',
      'hayward-gallery',
      'southbank-undercroft',
      'perronet-house',
      'alexander-fleming-house-metro-central-heights',
      'draper-house',
      'heygate-estate',
      'aylesbury-estate'
    ]
  },
  {
    id: 'brutalist-se6',
    name: 'Brutalist SE6: Catford',
    area: 'catford',
    intro: 'In the 1960s and early 1970s the architects Owen Luder and Rodney Gordon remade the middle of Catford in concrete. Their Eros House went up first, in 1960&ndash;63, and the critic Ian Nairn praised it; the shopping centre behind it, with its giant fibreglass cat, followed in 1974, and Luder&rsquo;s Milford Towers estate, nicknamed the &ldquo;Barbican of the South&rdquo;, rose beside it. A short walk away, Ralph Covell&rsquo;s St Laurence&rsquo;s of 1968 shows what Brutalism did for the parish church. This is a short tour, and much of it faces redevelopment, so go while it is still standing.',
    stops: [
      'the-catford-cat',
      'eros-house',
      'milford-towers',
      'st-laurence-s-church'
    ]
  },
  {
    id: 'brutalist-se2-se28',
    name: 'Brutalist SE2 and SE28: Thamesmead',
    area: 'thamesmead',
    intro: 'Thamesmead was the Greater London Council&rsquo;s new town on the marshes east of Woolwich, begun in the late 1960s. The land had flooded in 1953, so the architects raised the homes up on concrete blocks linked by overhead walkways and kept the ground for garages, and the architect Robert Rigg added lakes and canals in the hope of calming the place. Its raw concrete soon drew film-makers, beginning with Stanley Kubrick&rsquo;s A Clockwork Orange in 1971. Parts of the original town, including much of Tavy Bridge, have since been rebuilt, so this short tour is about what is left and the stories behind it.',
    stops: [
      'thamesmead-estate',
      'southmere-lake',
      'thamesmead-on-screen'
    ]
  },
  {
    id: 'arts-and-crafts-se23-se26',
    name: 'Arts and Crafts SE23 and SE26: Forest Hill to Sydenham',
    intro: 'Around 1900, Forest Hill and Sydenham were growing fast, and some of their best new buildings were in the Arts and Crafts style, which favoured honest materials, craftsmanship and decoration with a story to tell. This tour starts at Charles Harrison Townsend&rsquo;s Horniman Museum of 1901, with its clock tower and great mosaic, and goes downhill to Alexander Hennell&rsquo;s library of the same year. It then heads south to the streets where the builder Ted Christmas spelled out words with the names of his houses, and ends at St Bartholomew&rsquo;s, Sydenham, where Henry Wilson designed the high altar in 1904.',
    stops: [
      'horniman',
      'forest-hill-library',
      'the-christmas-houses-perry-vale-acrostic-estate',
      'st-bartholomews-sydenham'
    ]
  },
  {
    id: 'modern-homes-se22-se23-se26',
    name: 'Modern homes SE22, SE23 and SE26: Dulwich hills to Honor Oak',
    intro: 'The hills between East Dulwich, Sydenham and Honor Oak hold half a century of new ideas about how people should live. This tour starts at Kate Macintosh&rsquo;s Dawsons Heights, two ziggurat-stepped council blocks finished in 1972 on an old spoil tip. It then goes south to Six Pillars, a Tecton house of 1932&ndash;34, and to Donald McMorran&rsquo;s Lammas Green of the 1950s, a council estate deliberately built to look like a Kent village. Next comes Taymount Grange, a streamlined Moderne block of 1935, and the tour ends at Walters Way, where families built their own timber houses in the 1980s using Walter Segal&rsquo;s self-build method.',
    stops: [
      'dawsons-heights',
      'six-pillars-house',
      'lammas-green',
      'taymount-grange',
      'walters-way'
    ]
  },
  {
    id: 'parks-and-playgrounds-se15-se21',
    name: 'Parks and playgrounds: Peckham Rye to Belair',
    intro: 'A day out for children through three Victorian and Georgian parks, each with a playground. Start at Peckham Rye Park, which has an adventure playground as well as a children&rsquo;s playground, and where the young William Blake said he saw a tree full of angels. Walk on to Dulwich Park, with a large playground for children up to 14 and a boating lake with pedalos and rowing boats in season. A colourful mural by Thierry Noir is on a park building beside the playground. Finish at Belair Park, which has another playground and a lake. All three parks are run by Southwark Council; check the council&rsquo;s website for opening times, cafés and toilets before you go.',
    stops: [
      'peckham-rye-park-common',
      'dulwich-park',
      'thierry-noir-dulwich-park',
      'belair-house'
    ]
  }
];
