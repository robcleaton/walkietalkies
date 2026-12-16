// Curated tours: a named set of stops, in walking order, with its own page
// at /tours/<id>/ (src/app/09c-tour-page.js in the app; scripts/build-pages.js
// for the static page). Each stop id must exist in data.js.
//
// Optional: set, the id of a group in TOUR_SETS (below). Its tours are
// listed on the group's own page, /tours/<set id>/, and /tours/ shows one
// card for the group instead. A set id must not match a tour id.
//
// Optional: cover, the stop whose photo stands for the tour on cards and
// when shared (otherwise the first stop with a photo).
//
// Optional: openPubs, a highlighted box of pubs open on a given day:
// { title, note, pubs: [{ id, hours }] }. Each id must exist in data.js.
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
  },
  {
    id: 'boxing-day-walk-se13-se4',
    set: 'boxing-day',
    name: 'Boxing Day walk: Ladywell to Crofton Park',
    intro: 'A walk to shake off Christmas dinner, over a hill with a National Trust story and on to a ballroom that opened on Boxing Day. Start beside the River Ravensbourne in Ladywell Fields, then climb to Hilly Fields for the stone circle and the views across to the City. Octavia Hill and Robert Hunter led the campaign that saved these fields from building, a few years before they helped to found the National Trust. Go down through the Victorian cemeteries of Brockley and Ladywell, where the older parts are run as a nature reserve, and find the memorial to a murdered girl that was paid for by the public. Next is the Rivoli Ballroom, an old cinema that reopened as a dance hall on Boxing Day 1959. Finish at the Brockley Jack, a pub of 1898 named after a highwayman. Cemetery gates can close early over Christmas and few trains run on Boxing Day, so check both before you go.',
    stops: [
      'ladywell-fields',
      'hilly-fields',
      'brockley-cemeteries',
      'tomb-of-jane-mary-clouston',
      'rivoli-ballroom',
      'brockley-jack'
    ],
    openPubs: {
      title: 'Pub open on Boxing Day 2026',
      note: 'Checked on 16 December 2026. Hours can change, so ring or book before you go.',
      pubs: [
        { id: 'brockley-jack', hours: 'Taking Boxing Day bookings; hours not published' }
      ]
    }
  },
  {
    id: 'boxing-day-walk-se10-se3',
    set: 'boxing-day',
    name: 'Boxing Day walk: Greenwich Park to Blackheath',
    intro: 'A walk up through Greenwich Park and out across the heath, with a pub at each end. Start at the Mitre, next to Nicholas Hawksmoor&rsquo;s St Alfege Church, where the infant Henry VIII was baptised in an earlier building. Pass Yinka Shonibare&rsquo;s giant ship in a bottle, then climb the hill to the Royal Observatory for the view over the Queen&rsquo;s House and the river. Close by are the low mounds of an Anglo-Saxon cemetery, saved in part by a public protest in 1844. Leave the park for Blackheath, where Wat Tyler&rsquo;s rebels gathered in 1381, and finish at the Princess of Wales on the edge of the heath. All of it can be enjoyed from outside; check opening times if you want to go into the church or the Observatory.',
    stops: [
      'mitre-pub-greenwich',
      'st-alfege-greenwich',
      'nelsons-ship-in-a-bottle',
      'royal-observatory',
      'greenwich-park-anglo-saxon-cemetery',
      'blackheath',
      'princess-of-wales-blackheath'
    ],
    openPubs: {
      title: 'Pubs open on Boxing Day 2026',
      note: 'Checked on 16 December 2026. Hours can change, so ring or book before you go.',
      pubs: [
        { id: 'mitre-pub-greenwich', hours: '12 noon to 11pm' },
        { id: 'princess-of-wales-blackheath', hours: '12 noon to 11pm' }
      ]
    }
  },
  {
    id: 'boxing-day-walk-se21',
    set: 'boxing-day',
    name: 'Boxing Day walk: Dulwich Park and the village',
    intro: 'A short, gentle walk through two parks, with the pub in Dulwich Village at the end. Start at Belair Park, then walk up to Dulwich Picture Gallery, designed by Sir John Soane and opened in 1817 as England&rsquo;s first purpose-built public art gallery. Next to it is the chapel where the Elizabethan actor Edward Alleyn, who founded Dulwich College, is buried. Cross into Dulwich Park, opened in 1890, for a lap of the paths and Thierry Noir&rsquo;s bright mural by the playground. Finish at the Crown and Greyhound, which replaced two rival village inns around 1900 and is known to locals as the Dog. Southwark&rsquo;s parks open every day of the year but close around dusk, so set off in good time.',
    stops: [
      'belair-house',
      'dulwich-gallery',
      'christs-chapel-dulwich',
      'dulwich-park',
      'thierry-noir-dulwich-park',
      'crown-greyhound-dulwich'
    ],
    openPubs: {
      title: 'Pub open on Boxing Day 2026',
      note: 'Checked on 16 December 2026. Hours can change, so ring or book before you go.',
      pubs: [
        { id: 'crown-greyhound-dulwich', hours: '12 noon to 11pm' }
      ]
    }
  },
  {
    id: 'boxing-day-walk-se1',
    cover: 'george-inn',
    set: 'boxing-day',
    name: 'Boxing Day walk: Bankside to the National Trust&rsquo;s pub',
    intro: 'A riverside walk that ends at a pub owned by the National Trust. Start by the Thames at the Ferryman&rsquo;s Seat, where watermen once waited for customers, and follow the river past Clink Street to Southwark Cathedral. Then head south to Red Cross Garden, which Octavia Hill made in 1887 for families living in the slums around it, eight years before she helped to found the National Trust. Round the corner, stop at the railings of Cross Bones, the burial ground of Bankside&rsquo;s outcasts. Finish at the George Inn, rebuilt in 1677 and London&rsquo;s only surviving galleried coaching inn, which the Trust has owned since 1937. This one is mostly pavement, so it suits a muddy or wet Boxing Day.',
    stops: [
      'ferrymans-seat',
      'clink-street',
      'southwark-cathedral',
      'red-cross-garden',
      'cross-bones',
      'george-inn'
    ],
    openPubs: {
      title: 'Pub open on Boxing Day 2026',
      note: 'Checked on 16 December 2026. Hours can change, so ring or book before you go.',
      pubs: [
        { id: 'george-inn', hours: 'Open; the pub hasn&rsquo;t published its hours for the day' }
      ]
    }
  },
  {
    id: 'boxing-day-walk-se19',
    set: 'boxing-day',
    name: 'Boxing Day walk: Crystal Palace Park',
    area: 'crystal palace',
    intro: 'A green walk uphill through Crystal Palace Park, past dinosaurs, a maze and the remains of a lost glass palace, to a pub at the top. Start near the Penge side with the statue of Guy the Gorilla, then circle the lakes to see the Crystal Palace Dinosaurs, unveiled in 1854 and newly restored in 2026. Cross the park to the Great Maze, first planted around 1870 and linked to the beginnings of the Girl Guides. Climb past the giant marble head of Joseph Paxton to the terraces, where sphinxes still guard the steps of the palace that burned down in 1936. At the top is the Victorian subway that once took first-class passengers from their trains into the palace; you may only be able to see it from outside. Finish in Upper Norwood at the White Hart. The park closes at 4.30pm in December, so set off in good time.',
    stops: [
      'penge-gorilla',
      'dinosaurs',
      'crystal-palace-maze',
      'joseph-paxton-bust',
      'crystal-palace-terraces',
      'crystal-palace-subway',
      'white-hart-upper-norwood'
    ],
    openPubs: {
      title: 'Pub open on Boxing Day 2026',
      note: 'Checked on 16 December 2026. Hours can change, so ring or book before you go.',
      pubs: [
        { id: 'white-hart-upper-norwood', hours: '12 noon to 11pm' }
      ]
    }
  },
  {
    id: 'boxing-day-walk-se23-se26',
    set: 'boxing-day',
    name: 'Boxing Day walk: Sydenham Hill Wood',
    intro: 'A walk through the largest surviving part of the Great North Wood, the old oak forest that once covered the hills of south London, with a pub at the top. Start at the Horniman in Forest Hill, then take Cox&rsquo;s Walk, an oak-lined path cut in the 18th century, into Sydenham Hill Wood. Look out for the footbridge over the old Crystal Palace railway, where the painter Camille Pissarro is believed to have stood in 1871. Carry on into Dulwich Wood, home of Samuel Matthews, the Dulwich Hermit, who was found murdered near his cave at Christmas 1802. Climb to Crescent Wood Road, where the television pioneer John Logie Baird lived near Six Pillars, a Modernist house of the 1930s. The Wood House is just round the corner. The woodland paths are steep and can be muddy, so wear boots and finish before dark.',
    stops: [
      'horniman',
      'sydenham-hill-wood',
      'samuel-matthews-dulwich-hermit',
      'john-logie-baird-sydenham',
      'six-pillars-house',
      'wood-house-sydenham-hill'
    ],
    openPubs: {
      title: 'Pub open on Boxing Day 2026',
      note: 'Checked on 16 December 2026. Hours can change, so ring or book before you go.',
      pubs: [
        { id: 'wood-house-sydenham-hill', hours: '12 noon to 11pm' }
      ]
    }
  }
];

var TOUR_SETS = [
  {
    id: 'boxing-day',
    name: 'Boxing Day walks',
    intro: 'Walks for the day after Christmas, through parks, woods and along the river, each ending at a historic pub that plans to open on Boxing Day 2026. Pick one near you: few trains run on the day and buses are reduced, so check your journey first. It gets dark early, and some parks and cemeteries close before 4.30pm, so start in good time.'
  }
];
