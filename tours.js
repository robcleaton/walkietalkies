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
// Optional, for a walk along real paths: path, its line on the map as an
// encoded polyline (precision 5), and km, that line's length; without them
// the map and distance use straight lines between the stops. loop: true
// means the walk finishes back at its first stop (don't list it twice).
// The paths are OpenStreetMap foot routes (routing.openstreetmap.de),
// so changing a tour's stops means making its path and km again.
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
    id: 'baroque-se10-se8-se14',
    cover: 'old-royal-naval-college-domes',
    name: 'Baroque SE10, SE8 and SE14: Greenwich to New Cross',
    intro: 'Baroque buildings set out to impress, with domes, giant columns and a sense of theatre. This tour begins with something calmer: Inigo Jones&rsquo;s Queen&rsquo;s House, begun in 1616 and the first consciously classical building in the country. Beside it are Christopher Wren&rsquo;s twin-domed hospital for sailors and the Painted Hall, where James Thornhill spent nineteen years covering the walls and ceiling. Nicholas Hawksmoor&rsquo;s St Alfege and Thomas Archer&rsquo;s St Paul&rsquo;s, Deptford, were both begun in 1712 under the same Act for fifty new churches, and nearby Albury Street shows the carved doorcases of the same years. The tour ends two centuries later, when the style came back for Deptford Town Hall in 1905 and the library on Lewisham Way in 1914. The Painted Hall is ticketed.',
    stops: [
      'queens-house',
      'painted-hall',
      'old-royal-naval-college-domes',
      'st-alfege-greenwich',
      'st-pauls-deptford',
      'albury-street-doorcases',
      'deptford-town-hall',
      'lewisham-arthouse'
    ]
  },
  {
    id: 'jacobean-se7',
    name: 'Jacobean SE7: Charlton Village',
    area: 'charlton',
    intro: 'Jacobean architecture takes its name from James I, and its great houses are known for red brick, turrets and busy skylines. Charlton House, built between 1607 and 1612 for the tutor to the king&rsquo;s eldest son, is the only complete Jacobean mansion left in Greater London. The same man, Sir Adam Newton, left his mark on St Luke&rsquo;s Church, rebuilt in red brick with his money in 1630. The Assembly Rooms of 1881 show the Victorians borrowing the style again, paid for by a later owner of the house. This is a very short tour, all within a few minutes&rsquo; walk in the middle of the village.',
    stops: [
      'charlton-house',
      'st-lukes-charlton',
      'charlton-assembly-rooms'
    ]
  },
  {
    id: 'georgian-se5',
    name: 'Georgian SE5: Camberwell',
    area: 'camberwell',
    intro: 'Georgian and Regency builders liked order: plain brick terraces, tall sash windows, arched doorways and a little stucco. Camberwell filled up with them from the 1770s as London spread south. This tour starts on Camberwell New Road, where at least 24 groups of early 19th-century houses are listed, and goes north to the terraces of Urlwin Street and Camberwell Road. Addington Square was begun in 1810 beside a canal terminus, and in the 1960s was home to the Richardson Gang and two dancing bears. The walk then climbs Camberwell Grove, a long, leafy street laid out from the 1770s, and finishes at Champion Lodge near the top of the hill. Most of the houses are private homes, so this one is for looking at from the street.',
    stops: [
      'camberwell-new-road-terraces',
      'urlwin-street-camberwell',
      'cambridge-house-camberwell',
      'addington-square',
      'camberwell-grove',
      'champion-lodge'
    ]
  },
  {
    id: 'gothic-se1-se11',
    name: 'Gothic SE1 and SE11: Lambeth Palace to Kennington',
    intro: 'Gothic is the style of pointed arches, rib vaults and tall windows, and it had two lives: one in the Middle Ages and another when the Victorians revived it. Lambeth Palace has both, with a 13th-century chapel and large Gothic Revival wings added in the 19th century. From there the tour is Victorian. St Peter&rsquo;s, Vauxhall, of 1863&ndash;64 is plain brick outside and vaulted throughout inside, on land that was once Vauxhall Pleasure Gardens. The Durning Library of 1889 adds Italian and Flemish touches, a steep roof and a carved griffin, and the former magistrates&rsquo; court of 1869 shows the style put to work for the law.',
    stops: [
      'lambeth-palace',
      'st-peters-vauxhall',
      'durning-library',
      'lambeth-magistrates-court'
    ]
  },
  {
    id: 'art-deco-se1',
    cover: 'st-olaf-house',
    name: 'Art Deco SE1: Oxo Tower to London Bridge',
    intro: 'Art Deco was the glamorous style of the 1920s and 1930s, all clean lines, geometric patterns and confident lettering. This short tour follows the river past three examples. The Oxo Tower was rebuilt in 1928&ndash;29 for a stock cube company that was refused permission for an illuminated sign, so its windows just happen to spell out the name. Borough Market is mostly Victorian, but its Southwark Street entrance is Art Deco, added in 1932. The finish is St Olaf House of 1928&ndash;32, with a Portland stone river front, terracotta panels and a black and gold mosaic of the Norwegian king who helped to defend London.',
    stops: [
      'oxo-tower',
      'borough-market',
      'st-olaf-house'
    ]
  },
  {
    id: 'art-deco-se24',
    name: 'Art Deco SE24: Herne Hill',
    area: 'herne hill',
    intro: 'In the 1930s Art Deco went streamlined. The look was called Moderne, and Herne Hill has three listed examples within a short walk. No. 10 Dorchester Drive is one of only three houses built to the design that won the Daily Mail&rsquo;s Ideal House Competition in 1934, and it was listed in 2022 after a threat of demolition. Next door is Dorchester Court, 96 flats by the same architects around a garden with an Art Deco fountain. The tour ends at Brockwell Lido, opened in July 1937, closed in 1990 and brought back by two former council employees. The house and flats are private homes; check the lido&rsquo;s times if you want to swim.',
    stops: [
      '10-dorchester-drive',
      'dorchester-court',
      'brockwell-lido'
    ]
  },
  {
    id: 'modern-se15',
    name: 'Modern SE15: Peckham from the 1930s to now',
    area: 'peckham',
    intro: 'Peckham has been trying out new architecture for ninety years. This tour starts with two Modernist buildings on St Mary&rsquo;s Road: Maxwell Fry&rsquo;s Sassoon House of 1934, early working-class flats in concrete, and the glass-fronted Pioneer Health Centre of 1935, built for an experiment in keeping people well. It then jumps to Peckham Levels, a 1982 car park given a second life as studios, and to Will Alsop&rsquo;s Peckham Library, the upside-down L that won the Stirling Prize in 2000. Mountview&rsquo;s drama school and Peter Barber&rsquo;s brick flats at 95 Peckham Road, both winners of a RIBA London Award in 2021, bring the story up to date.',
    stops: [
      'sassoon-house-peckham',
      'pioneer-health',
      'peckham-levels',
      'peckham-library',
      'mountview-peckham',
      '95-peckham-road'
    ]
  },
  {
    id: 'postmodern-e14',
    name: 'Postmodern E14 and after: Canary Wharf',
    area: 'canary wharf',
    intro: 'By the 1980s many architects were tired of plain concrete boxes, and Postmodernism brought back colour, jokes and references to the past. Cascades, finished in 1988, is one of its British landmarks: a block of flats with a sloping side and details borrowed from ships. This tour starts there and follows what came next. Landmark Pinnacle and the diamond-framed Newfoundland are much taller towers of flats. One Canada Square, with its pyramid roof, was the tallest building in the UK from 1991 until the Shard passed it. Crossrail Place has a roof garden under a timber canopy, and the round One Park Drive is by Herzog &amp; de Meuron, the architects of Tate Modern.',
    stops: [
      'cascades-isle-of-dogs',
      'landmark-pinnacle',
      'newfoundland-canary-wharf',
      'one-canada-square',
      'crossrail-place-roof-garden',
      'one-park-drive'
    ]
  },
  {
    id: 'high-tech-se10',
    name: 'High-tech SE10: Greenwich Peninsula',
    intro: 'High-tech architecture puts the engineering on show, with masts, cables and steel doing the work of decoration. Richard Rogers was one of its best-known architects, and his Millennium Dome of 1999 is really a giant tent, hung from twelve yellow masts. A short walk away, the Design District is a newer cluster of 16 buildings by eight practices; Buildings C1 and D1 swap solid balconies for wire mesh. The tour ends at the London Cable Car of 2012, which carries passengers up to 90 metres above the Thames. All three stops are close together, so there is time for the ride across.',
    stops: [
      'millennium-dome',
      'design-district-c1-d1',
      'london-cable-car'
    ]
  },
  {
    id: 'contemporary-se1',
    cover: 'the-shard',
    name: 'Contemporary SE1: Bankside to the Shard',
    intro: 'Architecture since the 1990s has no single style, and Bankside shows the range. Some of it is new: the Hoxton hotel, the &ldquo;blade of light&rdquo; Millennium Bridge, which wobbled so much that it closed two days after opening, and a slender tower on Southwark Street with just nine flats. Some of it is reuse: Tate Modern inside a power station, a medical college made by joining a Victorian warehouse to a 1980s office block, and the railway arches of Borough Yards. The walk ends under Renzo Piano&rsquo;s Shard, the tallest building in the United Kingdom, which began as a sketch on a restaurant menu.',
    stops: [
      'hoxton-southwark',
      'millennium-bridge',
      'tate-modern',
      '67-southwark-street',
      'rcog-union-street',
      'borough-yards',
      'the-shard'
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
    id: 'london-bridges',
    cover: 'tower-bridge',
    name: 'London&rsquo;s bridges: Vauxhall to Tower Bridge',
    intro: 'There are ten bridges you can walk across between Vauxhall and Tower Bridge, and this tour crosses all of them, zigzagging from bank to bank as it heads downstream. Start on the south side at Vauxhall Bridge, where eight bronze figures stand on the piers, facing the water. Lambeth Bridge is red for the House of Lords and Westminster Bridge green for the Commons. After the Golden Jubilee footbridges comes Waterloo Bridge, known as the Ladies&rsquo; Bridge after the women who helped build it in the Second World War. Then it&rsquo;s Blackfriars, the Millennium Bridge, which wobbled so much that it closed two days after opening, and quiet Southwark Bridge. Cross London Bridge to St Magnus the Martyr, where stones from the medieval bridge survive in the churchyard, and finish on Tower Bridge, which still lifts for ships. It&rsquo;s a long walk, but you can stop at any bridge and pick it up another day.',
    km: 10.3,
    path: 'w~fyHxpWGKOUCA?BQ^Sh@yAhEuCnIAB?B?\\?`@KZYz@GEKKKI?ADQ?AEEGGCCCCEHOMACACk@cACIEIa@eAOg@g@gB[kA]k@sFiEi@a@_@Yc@YeDkAc@Ms@C}ABqEJUCCAEEMKACAECEEOAK?G?EB]\\}G^{HBS@MB?FBRDHCGGMAIAo@MQEI@cAQ}@OiBYs@EaH}@OAaHu@o@IyEm@@MQCC?C?CAC?CAE?CAKAE??V?BIvJIpI?VC?C?OAK?ECAHCHGLOAw@EuAOUAWGkB[e@Ky@Qc@Ii@KE?uAU}AWGAOAOEA?g@KyBo@e@OoA]g@YCAAFAD?B?@OI?BCNCJCDEAECCACA?AAAE?ELABKt@AXAH?HCLAAGAFw@Ly@tDgQjAwFEEAACJCAw@k@@MACGE@GBUDICQF[|@uDJa@FW]_@q@w@FO]c@SO@UUq@EKOa@EQEMAEbAy@@G@CbA}@BCHAB?AC?ECCG@EDoAfAkAbAQN{@t@SJQN_JxHiB|Ac@\\UZeDtCGJu@j@KJ_@VULa@RKHEBCIAEAICI?A^U@Ch@a@BC@?BA@Cl@c@BCBA@A@A`@YDEROUmAs@cEEUJI@?BCKc@SoASmADIBG@E?GEK?ACM?EAEIaAQ{BUaD?CB?JCJA@?AW@?@AB?BAGiAGeBAWA_AE_D?_FBkD@sC?a@?Q?kA?_@@i@?oA?eA?}@DO?}@?MA]?]?WG{BCu@AEBA?E?EAQJANAX?F?`BB`A?P?dCBh@@r@@LAHKBARCRAHA?M?Ei@CE@?YAAO?C??K?aA@MDI@G?E?w@?c@KgAAI@E?_CJQLc@@M?y@?_@AGGMCI?c@CIGOAG?_@H_F@Y@u@BGDm@?M@KD@@?j@@?LuAOEC{AEcFMYAqCIE?DK@?h@@R@B}@Du@VaDUI@Ec@M]MAAACAE?i@?EBc@?C?EDc@Bi@@G@G?E@IDc@?MHw@Ba@@E@ABA@?B@@C?Eb@L\\Lr@^`@gCTOPqBIg@@CYOAEB?HD`Ad@JF~Av@ZN^R~@d@jAh@RLDB?DQIC?ETFCJDHEL}@MWCMT}A\\}BDIFEJEFEXaA@Ed@?F@?U?{@@m@A[?ODc@B]Fc@Hy@J}@?MBM@OBCFI\\JJGDOFKXMHC?CAM?AAC}@_@CCCE?EAE?EDY@IJaADi@T}B@IA?KE?Eq@QYG}A_@kCq@a@MwA]gBe@GAa@MC@OCACRDFeA?IOEKC?GHcADa@@@?E@EB@D@EACAAD?DAA@W@IH_A?C@I@I@a@HqA?C@I@I?EFeAXyE@M@M?C?CBWViERkDDg@@I@A?ABKACVyA@MJm@Jq@n@wD?G?Cc@]BADATc@PJDD@C@@F[@@FBD?BAHC\\JCVBBD@DO@@DEJNFMCEEGFOFF@BHMZgB?I?AMI@C@CHFB?@?D[CIHu@Fo@Ho@XsBJ{@Po@Ni@BQJiAReBYU@GHo@?A@AJD?BGVCRHF@ERRdCzACP@HBFDBD?DCDQlBhACLHDBHDBDABKj@XrBjARLj@Z',
    stops: [
      'vauxhall-bridge',
      'lambeth-bridge',
      'westminster-bridge',
      'hungerford-golden-jubilee-bridges',
      'waterloo-bridge',
      'blackfriars-bridge',
      'millennium-bridge',
      'southwark-bridge',
      'london-bridge',
      'old-london-bridge',
      'tower-bridge'
    ]
  },
  {
    id: 'boxing-day-walk-se13-se4',
    set: 'boxing-day',
    name: 'Boxing Day walk: Ladywell and Crofton Park',
    intro: 'A circular walk to shake off Christmas dinner, over a hill with a National Trust story and on to a ballroom that opened on Boxing Day. Start beside the River Ravensbourne in Ladywell Fields, then climb to Hilly Fields for the stone circle and the views across to the City. Octavia Hill and Robert Hunter led the campaign that saved these fields from building, a few years before they helped to found the National Trust. Go down through the Victorian cemeteries of Brockley and Ladywell, where the older parts are run as a nature reserve, and find the memorial to a murdered girl that was paid for by the public. Stop at the Brockley Jack, a pub of 1898 named after a highwayman. The way back passes the Rivoli Ballroom, an old cinema that reopened as a dance hall on Boxing Day 1959, and the tall brick water tower at Ladywell, before you finish where you started. Cemetery gates can close early over Christmas and few trains run on Boxing Day, so check both before you go.',
    loop: true,
    km: 5.0,
    path: 'i}`yHlnBi@OmBzAO|GK?@^a@@@LaAFe@TCKgIxELt@_@t@Gj@FlCCbAaAvBcBtAi@nCSfEhAlAfDxBr@aApAyCrAA`Ao@?mAUe@?i@MBISIJHKHRLC?h@Td@Ax@XVkChH`BpA_@~A_ApCi@z@g@~AIrA^rLC~LfAr@bEdF`DfCENNPhNhJlBlAFOLLDOGIfBaH`BmInAeJKCBQkCDjCE@OL?bBoHBe@qFoEMB}CmBqCmXlAg@h@Bi@CmAf@WcA_MeSMGImHDAYqEPkHlB{Ah@N',
    stops: [
      'ladywell-fields',
      'hilly-fields',
      'brockley-cemeteries',
      'tomb-of-jane-mary-clouston',
      'brockley-jack',
      'rivoli-ballroom',
      'ladywell-water-tower'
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
    name: 'Boxing Day walk: Greenwich Park and Blackheath',
    intro: 'A circular walk up through Greenwich Park, out across the heath and back, with a pub at each end. Start at the Mitre, next to Nicholas Hawksmoor&rsquo;s St Alfege Church, where the infant Henry VIII was baptised in an earlier building. Pass Yinka Shonibare&rsquo;s giant ship in a bottle, then climb the hill to the Royal Observatory for the view over the Queen&rsquo;s House and the river. Cross the heath to the Princess of Wales, the halfway stop. Blackheath is where Wat Tyler&rsquo;s rebels gathered in 1381. Head back over the grass to Ranger&rsquo;s House, a Georgian villa on the edge of the park, and return past the low mounds of an Anglo-Saxon cemetery, saved in part by a public protest in 1844. Then it is downhill all the way to the Mitre. All of it can be enjoyed from outside; check opening times if you want to go into the church or the Observatory.',
    loop: true,
    km: 5.6,
    path: 'mueyHz{@DYy@y@GA@l@Am@k@BYXGWD_@gAmEHOKUI?cBeHxDqC|@`EGF`@dBlCyBEOJYrAeQtC_CLcEj@iBh@y@lAeAhZ}V@[XGN_@pBaBCYzE}CvDch@rCnDNDJb@jAxAzHpEMr@FWVHDL^A?Ll@nA`@lBo@~ADn@PVkDrJaAjFFBC\\_@nC}AhIqAhFaBnFuBdJqCjKwDuMDc@u@M@YiBz@}AeCQIYNEOaJzJUk@g@?EKDs@IeCHdCEr@yBhCg@`Ac@tAgBxBs@b@iC|@gBjE]d@B\\cDrCwBdF?Nr@n@Kf@s@a@ER',
    stops: [
      'mitre-pub-greenwich',
      'st-alfege-greenwich',
      'nelsons-ship-in-a-bottle',
      'royal-observatory',
      'princess-of-wales-blackheath',
      'blackheath',
      'rangers-house',
      'greenwich-park-anglo-saxon-cemetery'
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
    intro: 'A gentle circular walk through two parks, with a pub in Dulwich Village on the way round. Start at Belair Park and go south to Pond Cottages, a row of 18th-century houses beside a pond. Then cross into Dulwich Park, opened in 1890, for Thierry Noir&rsquo;s bright mural by the playground. Leave by Court Lane and walk down to the Crown and Greyhound, which replaced two rival village inns around 1900 and is known to locals as the Dog. The way back passes the chapel where the Elizabethan actor Edward Alleyn, who founded Dulwich College, is buried, and Dulwich Picture Gallery, designed by Sir John Soane and opened in 1817 as England&rsquo;s first purpose-built public art gallery. Belair Park is just beyond. Southwark&rsquo;s parks open every day of the year but close around dusk, so set off in good time.',
    loop: true,
    km: 4.4,
    path: 'cp~xHbmPHSOs@L_AqBwAFYN@m@eQlKyBCQz@WAMdFoB@Ln@WAIe@{@f@dAo@VAMeFnBQGk@gQU}DQB[sEmHe@k@i@QoAE`@g@B]XK[s@_AeAWiALJ|AK}ABkB`@oBLCWl@Gx@NXl@Tm@UOYFy@Vg@MAa@nBCjBsAh@y@Jm@[m@y@[aAYG_@Ze@JkDmBc@m@dAdAeFdXIl@FPYpBgGjOZh@vA_AbAClMjAnFB@b@{ACKrCMKGXfD`CzA^`Bt@nFrCvBzAM~@Nr@IR',
    stops: [
      'belair-house',
      'pond-cottages',
      'dulwich-park',
      'thierry-noir-dulwich-park',
      'crown-greyhound-dulwich',
      'christs-chapel-dulwich',
      'dulwich-gallery'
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
    name: 'Boxing Day walk: Bankside and the National Trust&rsquo;s pub',
    intro: 'A short circular walk from the river to a pub owned by the National Trust, and back. Start by the Thames at the Ferryman&rsquo;s Seat, where watermen once waited for customers, and follow the river past Clink Street to Southwark Cathedral. Then head down Borough High Street to the George Inn, rebuilt in 1677 and London&rsquo;s only surviving galleried coaching inn, which the Trust has owned since 1937. Round the corner, stop at the railings of Cross Bones, the burial ground of Bankside&rsquo;s outcasts. Next is Red Cross Garden, which Octavia Hill made in 1887 for families living in the slums around it, eight years before she helped to found the National Trust. Return by the site of the Rose, the first playhouse on Bankside, to finish back at the river. This one is mostly pavement, so it suits a wet Boxing Day.',
    loop: true,
    km: 2.5,
    path: 'gekyHjtQIEd@mC`@AL}@Qe@r@{E`@[ZgAl@@?mDl@gGJM\\JXc@p@Wh@FDc@KIJHEb@dAPb@U|@{BLDPe@nE~GfDhCjA_FLH?LMWc@|Ac@`CJLMh@OK[rBNFOGZsBzElCeAdGPZCGe@dCg@a@ERUQU|@e@MWxAiB{@i@rCgD]IFiE}@Cj@e@Cy@lGKHeCs@qEi@LuCHD',
    stops: [
      'ferrymans-seat',
      'clink-street',
      'southwark-cathedral',
      'george-inn',
      'cross-bones',
      'red-cross-garden',
      'rose-theatre'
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
    intro: 'A green circular walk up through Crystal Palace Park and back, past a maze, the remains of a lost glass palace and some very old dinosaurs. Start near the Penge side with the statue of Guy the Gorilla, then cross the park to the Great Maze, first planted around 1870 and linked to the beginnings of the Girl Guides. Climb past the giant marble head of Joseph Paxton to the terraces, where sphinxes still guard the steps of the palace that burned down in 1936. At the top, in Upper Norwood, stop at the White Hart. On the way back down, pass the Crystal Palace Museum and the Victorian subway that once took first-class passengers from their trains into the palace; both may only be visible from outside. Save the Crystal Palace Dinosaurs for last: unveiled in 1854 and newly restored in 2026, they stand by the lakes, a few steps from where you began. The park closes at 4.30pm in December, so leave the pub in good time.',
    loop: true,
    km: 4.4,
    path: 'wuyxHlrKGpCHd@]tAOR{@WsADc@]}@nE_JcEkFJF|A\\`BSbBF`@Y|@u@hAYfCSt@_AdB]pDPb@bAa@f@?jCvC`FpC`@qBj@\\RETuAG{AFzAUtASDOK}@~EUESnAILqBgApBfAHM^^EVIEm@xDVj@ERJDCRJFCJpB|CHZGZHBm@tDr@Zp@rAhB|@X?RfBNb@`@QJV@b@~CfEbE`DbB|Bz@h@{@i@cB}BcEaD_DgEAc@KWOFAUP_Cx@_Ee@[d@ZlA{DBg@TgAIyCIo@b@gAZiBVcDf@yB@uDP_Bt@eCXLf@K\\_Cb@A\\_AoA}B[cAs@eAXsBa@m@Do@m@cBHO?a@QQ[Jc@_@Cs@F{B',
    stops: [
      'penge-gorilla',
      'crystal-palace-maze',
      'joseph-paxton-bust',
      'crystal-palace-terraces',
      'white-hart-upper-norwood',
      'crystal-palace-museum',
      'crystal-palace-subway',
      'dinosaurs'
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
    intro: 'A circular walk through part of the Great North Wood, the old oak forest that once covered the hills of south London, with a pub at the top. Start at the Horniman in Forest Hill, then take Cox&rsquo;s Walk, an oak-lined path cut in the 18th century, into Sydenham Hill Wood. Look out for the footbridge over the old Crystal Palace railway, where the painter Camille Pissarro is believed to have stood in 1871. Neighbouring Dulwich Wood was home to the Dulwich Hermit, Samuel Matthews, who was found murdered near his cave at Christmas 1802. Climb to Crescent Wood Road for Six Pillars, a Modernist house of the 1930s, and the house where the television pioneer John Logie Baird lived. The Wood House is at the end of the road. Go back through Sydenham Wells Park, named after the springs that once drew fashionable visitors, and along Kirkdale past the old lecture hall to the Horniman. The woodland paths are steep and can be muddy, so wear boots and finish before dark.',
    loop: true,
    km: 5.1,
    path: 'y~}xHf|JOlHiAhJ[fADTo@nA_FbG}CxEd@bC?cBxVeFXB`DdBnAbAbAXNELi@rCx@P_@z@MKgA~@c@_Ab@Nx@@n@DRNBM^rElBEz@Bb@HPd@m@vAfATAd@}BZQb@j@L?Bn@NT]bIBlBP|AJd@HIp@dCl@fAr@n@z@A?P_@Ha@G[Yd@\\n@AFC?QdAaAd@f@nAiDJuBSsFH_Ax@kEVBZj@PHb@YTX^i@hAm@v@QxEW|@eAL{@IuAe@{A}@y@_AWDg@q@GL{CIwA[}CWM@cAq@GDgAaAIIc@u@MD}@MIsBUFyA{@QWFmAgCy@Om@kAqFbDyFnCaDd@yDRiAh@o@x@OKaB~@e@FaAAI]qFyFwBoCe@K@{BKAAT',
    stops: [
      'horniman',
      'sydenham-hill-wood',
      'six-pillars-house',
      'john-logie-baird-sydenham',
      'wood-house-sydenham-hill',
      'sydenham-wells',
      'sydenham-lecture-hall'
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
    // Header panel on the set's page (tourSetHTML in src/app/00-shared.js):
    // two lines of display type, {X} a drawn letter from assets/alphabet.
    panel: {
      lines: ['B{O}xing day', 'W{A}lks'],
      bg: 'var(--christmas)', fg: '#fff',
      sub: '6 walks &bull; Saturday 26 December'
    },
    intro: 'Circular walks for the day after Christmas, through parks, woods and along the river. Each ends where it began and passes a historic pub that plans to open on Boxing Day 2026. Pick one near you: few trains run on the day and buses are reduced, so check your journey first. It gets dark early, and some parks and cemeteries close before 4.30pm, so start in good time.'
  }
];
