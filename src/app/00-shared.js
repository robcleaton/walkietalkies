  /* ---------------------------------------------------------------
     Shared helpers — pure data and functions with no DOM access, used by
     the app AND by scripts/build-pages.js (which loads this file, with
     data.js, areas.js and 01-stops.js, in a Node vm to build the static
     area and stop pages). Keep anything added here DOM-free.
  --------------------------------------------------------------- */
  var SITE_URL = 'https://walkietalkies.warface.co.uk';
  var SITE_NAME = 'WalkieTalkies';
  // The homepage's <title> (index.html has the same), and what the app
  // goes back to on the homepage.
  var HOME_TITLE = 'WalkieTalkies — South East London’s blue plaques, old pubs & hidden history';

  function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  var AREA_DESCRIPTIONS = {
    'bankside': 'The stretch of Thames path between Southwark Cathedral and the old power station, still trading on eight centuries of theatres, taverns and reformers.',
    'bermondsey': 'Warehouses and wharves turned over from the spice docks to design studios, with the river never far from view.',
    'bexley': 'Where the suburbs give way to the Cray valley, a Tudor manor house included.',
    'bexleyheath': 'A Victorian railway suburb that grew up around the Arts and Crafts movement’s founding project, the Red House.',
    'blackheath': 'An open heath with a history of gathering crowds for rebellion and plague burials, and fireworks these days.',
    'brockley': 'Terraced Victorian streets around a cemetery that quietly holds more history than its size suggests.',
    'canary wharf': 'Across the river from Rotherhithe: the West India Docks of 1802, rebuilt from the 1980s as a forest of towers.',
    'camberwell': 'Art-school grit meets Georgian squares, a few minutes from Peckham and a world from the postcard version of London.',
    'catford': 'Best known for a fibreglass cat the size of a bus, perched over a 1970s shopping centre.',
    'charlton': 'A riverside village swallowed by the docks, still centred on one of London’s oldest Jacobean houses.',
    'crystal palace': 'Named for a glass palace that burned down in 1936, leaving concrete dinosaurs and a view across half the city.',
    'deptford': 'Henry VIII’s royal dockyard, now flea markets and studios built into the same old wharves.',
    'dulwich': 'A private estate that kept its village feel and its picture gallery &mdash; Britain’s oldest public one &mdash; running since 1817.',
    'east dulwich': 'Dulwich’s less formal neighbour, all Victorian terraces and a high street that never settled on one identity.',
    'elephant': 'A roundabout that gave its name to a whole quarter, rebuilt more times than almost anywhere else in London.',
    'eltham': 'A medieval royal palace and an Art Deco mansion sit streets apart, both stranger than the suburb around them.',
    'forest hill': 'Steep streets above the Honor Oak ridge, anchored by a museum built on the tea trade and its odd collections.',
    'gipsy hill': 'A steep, leafy stretch between Dulwich and Crystal Palace, named for the Romani camps once recorded on its common land.',
    'greenwich': 'The Old Royal Naval College, the meridian line and a tea clipper in dry dock &mdash; UNESCO’s stretch of the river.',
    'herne hill': 'Terraced Victorian streets around Brockwell Park, home to one of the oldest cycling tracks still in use anywhere in the world.',
    'honor oak': 'A hilltop park with a history of mass trespass, ringed by streets that grew up around the railway.',
    'lee': 'A quiet suburb between Lewisham and Eltham, mostly known for who used to live there rather than what still stands.',
    'lewisham': 'The borough’s own high street and transport hub, rebuilt hard after the Blitz and again more recently.',
    'new cross': 'Goldsmiths’ postcode &mdash; squat culture, music history and a fire that changed British race relations.',
    'nunhead': 'One of London’s Magnificent Seven cemeteries, wild enough in places to forget it’s inside the M25.',
    'peckham': 'A market street and a multi-storey car park turned rooftop bar &mdash; Camberwell’s louder, younger neighbour.',
    'penge': 'A fashionable Victorian suburb in the shadow of the relocated Crystal Palace, briefly notorious for two 19th-century murders.',
    'kennington': 'Georgian terraces, the Oval cricket ground and the common where the Chartists massed in 1848, on the old road into London from the south.',
    'abbey wood': 'The ruins of a 12th-century abbey in woodland above the Thames marshes, and the eastern end of the Elizabeth line.',
    'thamesmead': 'A 1960s new town built on the old Arsenal marshes, its concrete terraces and lakes long used as a film set.',
    'south norwood': 'A Croydon canal-and-railway suburb built on brickfields, now best known as the home of Crystal Palace FC at Selhurst Park.',
    'borough': 'Old Southwark’s high street south of London Bridge, lined with coaching inns, debtors’ prisons and London’s oldest food market.',
    'south bank':'Old Lambeth Marsh, cleared for the 1951 Festival of Britain and now London’s biggest stretch of concert halls and theatres.',
    'west norwood': 'A Victorian railway suburb in a bowl of hills, home to one of London’s Magnificent Seven cemeteries.',
    'rotherhithe': 'Where Brunel dug the first tunnel under a navigable river, and the Mayflower is said to have set sail.',
    'sydenham': 'The hill above Crystal Palace Park, still trading on the shadow of the palace that once stood there.',
    'walworth': 'Dense Victorian streets off the Old Kent Road &mdash; working-class London the guidebooks tend to skip.',
    'woolwich': 'The Royal Arsenal turned riverside flats, with a free ferry that’s been crossing the Thames since 1889.',
    'whitechapel': 'The East End’s old high road, where a century of newcomers &mdash; Huguenot, Irish, Jewish, Bengali &mdash; left their mark on the same streets.',
    'spitalfields': 'Georgian weavers’ houses and a Victorian market in the shadow of Hawksmoor’s Christ Church.',
    'shoreditch': 'Where London’s first playhouses stood, long before the warehouses filled with studios and street art.',
    'hoxton': 'Almshouses, music halls and a square that became the centre of 1990s British art.',
    'limehouse': 'London’s first Chinatown, a Hawksmoor church and a basin where the canal meets the Thames.',
    'isle of dogs': 'The loop of the Thames around Canary Wharf: docks, ship-building yards and the foot tunnel to Greenwich.',
    'stratford': 'Railway works and industrial marshes, cleared and rebuilt for the 2012 Olympic Games.',
    'bow': 'The match factory where the matchgirls struck in 1888, by the tide mills on the River Lea.',
    'clerkenwell': 'Priories, wells and radicals on the City’s northern edge, from St John’s Gate to Smithfield’s meat market.',
    'barbican': 'Concrete towers on a Blitz bomb site, around a medieval church, the Roman wall and Smithfield’s ancient priory.',
    'monument': 'Where the Great Fire began: the Bank of England, coffee-house trading, Wren churches and the towers of the Square Mile.',
    'st paul’s': 'Wren’s cathedral on Ludgate Hill, among livery halls, the Guildhall, the Old Bailey and the Roman temple of Mithras.',
    'fleet street': 'Newspapers, taverns and the lawyers of the Temple, from St Bride’s to the Royal Courts of Justice.',
    'holborn': 'Inns of Court, Georgian squares and Dickens’s house, from Lincoln’s Inn Fields to Great Ormond Street.'
  };
  // Areas with a page that's reached only through search: no homepage
  // chip, hero tile or Discover card. Each value is the chip's style, as
  // the homepage chips write it.
  var UNLISTED_AREAS = {
    'canary wharf': 'background:var(--verdigris);color:#fff',
    // East London: pages of their own, kept off the homepage.
    'whitechapel': 'background:var(--tomato);color:#fff',
    'spitalfields': 'background:var(--marigold);color:#171717',
    'shoreditch': 'background:var(--violet);color:#fff',
    'hoxton': 'background:#A6C83A;color:#171717',
    'limehouse': 'background:#4AA8E0;color:#171717',
    'isle of dogs': 'background:#0B7477;color:#fff',
    'stratford': 'background:var(--bubblegum);color:#fff',
    'bow': 'background:#A1262E;color:#fff',
    // City fringe: also kept off the homepage.
    'clerkenwell': 'background:#5C4B8B;color:#fff',
    'barbican': 'background:#6B6B66;color:#fff',
    // The City and Holborn: also kept off the homepage.
    'monument': 'background:#C9A227;color:#171717',
    'st paul’s': 'background:#3E5C76;color:#fff',
    'fleet street': 'background:#8C2F39;color:#fff',
    'holborn': 'background:#2F6B4F;color:#fff'
  };
  function areaListed(area) { return !UNLISTED_AREAS[area]; }
  // A stop on an unlisted area's page. Nothing on the homepage shows these:
  // not the hero, the random carousel, the map, Near you or Recently added.
  function inUnlistedArea(s) {
    return Object.keys(UNLISTED_AREAS).some(function (a) { return stopInArea(s, a); });
  }
  var AREA_TITLES = { elephant: 'Elephant & Castle', 'st paul’s': 'St Paul’s' };
  var AREA_SLUGS = { elephant: 'elephant-and-castle', 'st paul’s': 'st-pauls' };
  var AREA_SLUGS_REVERSE = {};
  Object.keys(AREA_SLUGS).forEach(function (k) { AREA_SLUGS_REVERSE[AREA_SLUGS[k]] = k; });

  function areaSlug(area) {
    var key = area.toLowerCase().trim();
    return AREA_SLUGS[key] || key.replace(/\s+/g, '-');
  }
  function areaFromSlug(slug) {
    var key = slug.toLowerCase().trim();
    return AREA_SLUGS_REVERSE[key] || key.replace(/-+/g, ' ');
  }
  function areaTitle(area) {
    var key = area.toLowerCase().trim();
    if (AREA_TITLES[key]) return AREA_TITLES[key];
    return area.replace(/\b\w/g, function (c) { return c.toUpperCase(); });
  }

  // Stops whose name happens to contain an area's name but which are
  // somewhere else: "The Hoxton, Southwark" is on Blackfriars Road,
  // Limehouse Studios stood at Canary Wharf, St Mary-le-Bow is in the City,
  // the Whitechapel Threads sculpture is on Bethnal Green Road in Shoreditch
  // and the other St Paul's churches and monuments are nowhere near them.
  var NOT_IN_AREA = {
    'hoxton': ['hoxton-southwark'],
    'limehouse': ['limehouse-studios'],
    'whitechapel': ['whitechapel-threads'],
    'bow': ['st-mary-le-bow'],
    'monument': ['sir-john-call-monument', 'national-windrush-monument', 'virginia-quay-settlers-monument'],
    'st paul’s': ['deptford-war-memorial', 'st-pauls-deptford', 'st-pauls-herne-hill', 'the-space-isle-of-dogs',
      'st-paul-s-bow-common', 'st-paul-s-shadwell', 'st-paul-s-old-ford']
  };
  function stopInArea(s, area) {
    if (NOT_IN_AREA[area] && NOT_IN_AREA[area].indexOf(s.id) !== -1) return false;
    if (Array.isArray(s.areas)) {
      var title = plainLower(areaTitle(area));
      for (var i = 0; i < s.areas.length; i++) { if (plainLower(s.areas[i]) === title) return true; }
      return false;
    }
    return new RegExp('\\b' + escapeRegExp(plainLower(area)) + '\\b').test(plainLower(s.name + ' ' + s.area));
  }
  // Apostrophes, straight, curly or as entities, all become ’ so that
  // an area key such as "st paul’s" matches however the text spells it.
  function plainLower(str) {
    return String(str).replace(/&rsquo;|&lsquo;|&#0?39;|&#x27;|&apos;|['‘]/g, '’').replace(/&amp;/g, '&').replace(/&[a-z]+;/g, ' ').toLowerCase();
  }

  // Page paths (no leading slash: index.html has <base href="/">, so they
  // resolve from the site root on every page).
  function areaPath(area) { return 'areas/' + areaSlug(area) + '/'; }
  function stopPath(id) { return 'stops/' + id + '/'; }
  function tourPath(id) { return 'tours/' + id + '/'; }
  var TOURS_PATH = 'tours/'; // the index of every tour

  // Which page a URL path is: { area } for /areas/<slug>/, { stop } for
  // /stops/<id>/, { tour } for /tours/<id>/, { tours: true } for the
  // /tours/ index, or {} for anything else (the homepage and its ?q= /
  // ?view=discover states).
  function parsePagePath(pathname) {
    var m = /^\/areas\/([^\/]+)\/?$/.exec(pathname);
    if (m) return { area: areaFromSlug(decodeURIComponent(m[1])) };
    m = /^\/stops\/([^\/]+)\/?$/.exec(pathname);
    if (m) return { stop: decodeURIComponent(m[1]) };
    m = /^\/tours\/([^\/]+)\/?$/.exec(pathname);
    if (m) return { tour: decodeURIComponent(m[1]) };
    if (/^\/tours\/?$/.test(pathname)) return { tours: true };
    return {};
  }

  function areaStops(area) {
    return STOPS.filter(function (s) { return stopInArea(s, area); });
  }

  // Page titles, shared so a static page and the app agree on them.
  function areaPageTitle(area) {
    return areaTitle(area) + ': ' + areaStops(area).length + ' historic sites to walk | ' + SITE_NAME;
  }
  // Curated tours (tours.js), by id, with their stops resolved in order.
  // Stop ids that aren't in data.js are skipped.
  function tourById(id) {
    var list = typeof TOURS !== 'undefined' ? TOURS : [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  // A group of tours with its own page at /tours/<id>/ (TOUR_SETS in tours.js).
  function tourSetById(id) {
    var list = typeof TOUR_SETS !== 'undefined' ? TOUR_SETS : [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function toursInSet(id) {
    return (typeof TOURS !== 'undefined' ? TOURS : []).filter(function (t) { return t.set === id; });
  }
  function tourSetTitle(set) {
    return htmlToPlain(set.name) + ': ' + toursInSet(set.id).length + ' walking tours in South East London | ' + SITE_NAME;
  }
  function tourStops(tour) {
    return tour.stops.map(function (id) {
      for (var i = 0; i < STOPS.length; i++) if (STOPS[i].id === id) return STOPS[i];
      return null;
    }).filter(Boolean);
  }
  // The tours a stop is on, as links for its stop page ("Bermondsey Beer
  // Mile · Stop 3 of 7"). They're how search engines reach the tour pages,
  // which aren't linked from the homepage (09c SHOW_HOME_TOURS).
  function stopToursHTML(s) {
    var list = typeof TOURS !== 'undefined' ? TOURS : [];
    var links = list.filter(function (t) { return t.stops.indexOf(s.id) !== -1; }).map(function (t) {
      return '<li><a href="' + tourPath(t.id) + '" data-tour-link="' + t.id + '" class="inline-flex items-baseline gap-2 hover:opacity-70">' +
        '<span class="font-semibold underline decoration-1 underline-offset-2">' + t.name + '</span>' +
        '<span class="font-mono text-[11px] text-muted num">Stop ' + (t.stops.indexOf(s.id) + 1) + ' of ' + t.stops.length + '</span></a></li>';
    });
    return links.length ?
      '<div class="mt-8">' +
        '<p class="eyebrow text-faint mb-2">' + (links.length === 1 ? 'Tour' : 'Tours') + '</p>' +
        '<ul class="flex flex-col gap-1.5">' + links.join('') + '</ul>' +
      '</div>' : '';
  }
  // The stop whose photo stands for the tour: its cover, else the first
  // stop with a photo.
  function tourCover(tour) {
    var withImg = tourStops(tour).filter(function (s) { return s.img; });
    return withImg.filter(function (s) { return s.id === tour.cover; })[0] || withImg[0];
  }
  // A tour's walking distance: its own km, or else the straight lines
  // between its mapped stops, in order (and back to the first on a loop).
  function tourKm(tour) {
    if (tour.km) return tour.km;
    var stops = tourStops(tour);
    if (tour.loop) stops = stops.concat(stops[0]);
    var m = stops.filter(function (s) { return s.lat != null && s.lon != null; }), km = 0;
    for (var i = 1; i < m.length; i++) km += haversine(m[i - 1], m[i]);
    return km;
  }
  function tourPageTitle(tour) {
    return htmlToPlain(tour.name) + ': ' + (/^(8|11|18)$/.test(tour.stops.length) ? 'an ' : 'a ') + tour.stops.length + '-stop walking tour | ' + SITE_NAME;
  }
  var TOURS_PAGE_TITLE = 'Walking tours of South East London | ' + SITE_NAME;
  var TOURS_PAGE_INTRO = 'Themed walks through South East London, each a set of stops in walking order.';

  // About 5 km/h, rounded to 5 minutes.
  function walkMinutes(km) { return Math.max(5, Math.round(km * 12 / 5) * 5); }
  function tourMetaText(tour) {
    var km = tourKm(tour);
    return tourStops(tour).length + ' stops' + (km ? ' &middot; ' + fmtDist(km) + (tour.loop ? ' loop' : '') + ' &middot; about ' + walkMinutes(km) + ' min walk' : '');
  }

  // A tour's highlighted list of pubs open on a given day (openPubs in
  // tours.js). Shared by the app and the static page.
  function tourPubsHTML(tour) {
    var box = tour.openPubs;
    if (!box) return '';
    return '<section class="bg-surface border border-ink rounded-[16px] px-5 py-4 mt-5 max-w-[620px]">' +
      '<h2 class="font-semibold text-[16px] leading-snug">' + box.title + '</h2>' +
      '<ul class="flex flex-col gap-2 mt-2">' +
        box.pubs.map(function (p) {
          var s = STOPS.filter(function (x) { return x.id === p.id; })[0];
          return s ? '<li><a href="' + stopPath(s.id) + '" data-stop-link="' + s.id + '" class="font-semibold underline decoration-1 underline-offset-2 hover:opacity-70">' + s.name + '</a>' +
            '<span class="block font-mono text-[12px] text-muted num mt-0.5">' + p.hours + '</span></li>' : '';
        }).join('') +
      '</ul>' +
      '<p class="text-[13px] text-muted mt-3">' + box.note + '</p>' +
    '</section>';
  }

  // A tour as a card: its cover photo, the name, distance and
  // intro. inGrid fills its grid cell (the /tours/ index); otherwise it's
  // a fixed width for the homepage's sideways-scrolling row.
  function tourCardHTML(tour, inGrid) {
    var stops = tourStops(tour);
    var cover = tourCover(tour);
    return '<a href="' + tourPath(tour.id) + '" data-tour-link="' + tour.id + '" class="' + (inGrid ? 'w-full' : 'w-[300px] sm:w-[340px] shrink-0') + ' tour-card block bg-surface border border-rule rounded-[16px] overflow-hidden">' +
      (cover ? '<img src="' + bigImg(cover.img) + '" alt="" loading="lazy" class="w-full h-[180px] object-cover border-b border-rule">' : '') +
      '<span class="block px-5 pt-4 pb-6">' +
        '<span class="block eyebrow text-faint mb-1">Tour' + (tour.area ? ' &middot; ' + areaTitle(tour.area) : '') + '</span>' +
        '<span class="block font-display text-[28px] leading-[1.1]">' + tour.name + '</span>' +
        '<span class="block font-mono text-[11px] text-muted num mt-1">' + tourMetaText(tour) + '</span>' +
        '<span class="font-serif text-[16px] leading-[1.5] mt-3 line-clamp-3">' + tour.intro + '</span>' +
        (tour.openPubs ? '<span class="block border-t border-rule mt-4 pt-3">' +
          '<span class="block font-semibold text-[14px]">' + tour.openPubs.title + '</span>' +
          tour.openPubs.pubs.map(function (p) {
            var s = STOPS.filter(function (x) { return x.id === p.id; })[0];
            return s ? '<span class="block text-[14px] mt-1">' + s.name + '</span><span class="block font-mono text-[11px] text-muted num">' + p.hours + '</span>' : '';
          }).join('') +
        '</span>' : '') +
      '</span>' +
    '</a>';
  }

  // A group of tours as one card on the /tours/ index.
  function tourSetCardHTML(set) {
    var tours = toursInSet(set.id);
    var cover = tours.map(tourCover).filter(Boolean)[0];
    return '<a href="' + tourPath(set.id) + '" data-tour-set-link="' + set.id + '" class="w-full tour-card block bg-surface border border-rule rounded-[16px] overflow-hidden">' +
      (cover ? '<img src="' + bigImg(cover.img) + '" alt="" loading="lazy" class="w-full h-[180px] object-cover border-b border-rule">' : '') +
      '<span class="block px-5 pt-4 pb-6">' +
        '<span class="block eyebrow text-faint mb-1">' + tours.length + ' tours</span>' +
        '<span class="block font-display text-[28px] leading-[1.1]">' + set.name + '</span>' +
        '<span class="font-serif text-[16px] leading-[1.5] mt-3 line-clamp-3">' + set.intro + '</span>' +
      '</span>' +
    '</a>';
  }

  // A letter from the hand-drawn alphabet (assets/alphabet/<L>.svg) set
  // into display type: shown through a mask so it takes the text colour,
  // larger than the caps it sits among (.hero-glyph in styles.css). Used
  // by the homepage hero's word tiles and the tour-set header panel.
  // The SVGs' viewBox widths; they're all 511 high.
  var ALPHABET_W = { A:393, B:328, C:296, D:358, E:350, F:302, G:371, H:464, I:277, J:381, K:405, L:432, M:485,
    N:365, O:384, P:347, Q:390, R:404, S:311, T:387, U:376, V:421, W:454, X:409, Y:318, Z:406 };
  function drawnGlyph(letter) {
    var url = 'url(assets/alphabet/' + letter + '.svg)';
    return '<span class="hero-glyph hero-glyph--' + letter.toLowerCase() + '" style="aspect-ratio:' + ALPHABET_W[letter] + '/511;-webkit-mask-image:' + url + ';mask-image:' + url + '"></span>';
  }
  // Display text with {X} marking a drawn letter: 'B{O}xing' → B, drawn O, xing.
  function withDrawnGlyphs(text) {
    return text.replace(/\{([A-Z])\}/g, function (m, l) { return drawnGlyph(l); });
  }

  // A group's own page (/tours/<set id>/): its intro and its tours as cards.
  // A group with a `panel` (tours.js) gets its name as a header panel in
  // the style of the homepage hero's word tiles ("Blue plaques"): a block
  // of colour with two lines of display type and drawn letters.
  function tourSetHTML(set) {
    var p = set.panel;
    var title = p
      ? '<div class="set-panel-wrap"><div class="set-panel" style="background:' + p.bg + ';color:' + p.fg + '">' +
          '<h1 class="set-panel__title"><span class="sr-only">' + set.name + '</span>' +
            '<span aria-hidden="true">' + p.lines.map(withDrawnGlyphs).join('<br>') + '</span></h1>' +
          (p.sub ? '<p class="eyebrow set-panel__sub">' + p.sub + '</p>' : '') +
        '</div></div>'
      : '<h1 class="font-display tracking-[-0.02em] text-[40px] sm:text-[56px] leading-none">' + set.name + '</h1>';
    // The "Tours" breadcrumb only above a plain heading; a panel stands alone.
    return (p ? '' : '<p class="eyebrow text-faint mb-2"><a href="' + TOURS_PATH + '" data-tours-link class="hover:text-ink">Tours</a></p>') +
      title +
      '<p class="font-serif text-[18px] sm:text-[19px] leading-[1.55] mt-3 max-w-[62ch]">' + set.intro + '</p>' +
      '<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-6">' +
        toursInSet(set.id).map(function (t) { return tourCardHTML(t, true); }).join('') +
      '</div>';
  }

  // The /tours/ index: a card per group, then every tour that isn't in
  // one, in tours.js order. Shared by the app and the static page
  // (scripts/build-pages.js), like tourSetHTML.
  function toursIndexHTML() {
    var list = typeof TOURS !== 'undefined' ? TOURS : [];
    return '<h1 class="font-display tracking-[-0.02em] text-[40px] sm:text-[56px] leading-none">Tours</h1>' +
      '<p class="font-serif text-[18px] sm:text-[19px] leading-[1.55] mt-3 max-w-[62ch]">' + TOURS_PAGE_INTRO + '</p>' +
      '<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-6">' +
        (typeof TOUR_SETS !== 'undefined' ? TOUR_SETS : []).map(tourSetCardHTML).join('') +
        list.filter(function (t) { return !tourSetById(t.set); }).map(function (t) { return tourCardHTML(t, true); }).join('') +
      '</div>';
  }
  function stopPageTitle(s) {
    return htmlToPlain(s.name) + ', ' + htmlToPlain(s.area) + ' | ' + SITE_NAME;
  }

  // Stored text is HTML (entities, the odd <em>); this gives plain text
  // for titles, meta descriptions and structured data.
  var NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–',
    rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', middot: '·', eacute: 'é', egrave: 'è',
    times: '×', pound: '£', deg: '°', frac12: '½', aacute: 'á', oacute: 'ó', iacute: 'í', uuml: 'ü', ouml: 'ö', auml: 'ä', ccedil: 'ç' };
  // Stop text can point at another stop with [[stop-id|Label]]. The stop
  // page renders that as a link to the other stop; everywhere else (cards,
  // rows, search, meta descriptions, narration) shows just the label.
  var STOP_REF_RE = /\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g;
  function stopRefsPlain(text) {
    return String(text || '').replace(STOP_REF_RE, '$2');
  }
  function stopRefsHTML(text) {
    return String(text || '').replace(STOP_REF_RE, function (m, id, label) {
      var known = STOPS.some(function (s) { return s.id === id; });
      if (!known) return label;
      return '<a href="' + stopPath(id) + '" data-stop-link="' + id + '" class="underline decoration-1 decoration-[color-mix(in_srgb,var(--marigold)_70%,transparent)] underline-offset-2 hover:text-marigold hover:decoration-[2.5px]">' + label + '</a>';
    });
  }

  function htmlToPlain(html) {
    return stopRefsPlain(html)
      .replace(/<[^>]*>/g, '')
      .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(+n); })
      .replace(/&#x([0-9a-f]+);/gi, function (_, n) { return String.fromCharCode(parseInt(n, 16)); })
      .replace(/&([a-z0-9]+);/gi, function (m, name) { return NAMED_ENTITIES.hasOwnProperty(name) ? NAMED_ENTITIES[name] : m; })
      .replace(/\s+/g, ' ').trim();
  }
  // Plain text cut to about `max` characters at a word break, with an ellipsis.
  function clipText(text, max) {
    if (text.length <= max) return text;
    var cut = text.slice(0, max - 1);
    return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:—–-]+$/, '') + '…';
  }

  /* Geography and formatting (also used by the stop pages) */
  // Whether a stop has a pinned location (so can go on a map).
  function hasLoc(s) {
    return !!s && s.lat !== null && s.lat !== undefined && s.lon !== null && s.lon !== undefined;
  }

  function haversine(a, b) {
    var R = 6371, toRad = Math.PI / 180;
    var dLat = (b.lat - a.lat) * toRad, dLon = (b.lon - a.lon) * toRad;
    var la1 = a.lat * toRad, la2 = b.lat * toRad;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }


  // A distance as HTML: the unit gets a hairline gap from the number via
  // CSS (.dist-u in styles.css) — tighter than any space character — and
  // .dist keeps the two on one line.
  function distHTML(n, unit) {
    return '<span class="dist">' + n + '<span class="dist-u">' + unit + '</span></span>';
  }

  function fmtDist(km) {
    if (km <= 0) return distHTML(0, 'm'); // a one-stop route, or two stops on one spot
    if (km < 0.995) return distHTML(Math.max(10, Math.round(km * 1000 / 10) * 10), 'm'); // not "1000 m"
    return distHTML(km < 10 ? km.toFixed(1) : Math.round(km), 'km');
  }


  // The line under a card's title: the street address with a full postcode
  // cut to its district ("100 London Road, SE23 3PQ" → "…, SE23"), the
  // district added when the address has none, or the area when there's no
  // address at all.
  function cardAddress(s) {
    var addr = (s.addr || '').trim().replace(/\b([A-Z]{1,2}\d[A-Z\d]?) ?\d[A-Z]{2}\b/g, '$1');
    if (!addr) return s.area + ', ' + s.pc;
    return new RegExp('\\b' + s.pc + '\\b').test(addr) ? addr : addr + ', ' + s.pc;
  }


  // Every stop image is a Wikimedia Commons "/330px-Filename.ext" thumbnail
  // (see the stop-entries skill). Commons serves other widths at the same
  // path with that prefix swapped — but only its standard widths (…, 330,
  // 500, 960, 1280, 1920 …): anything else, like 1200, is refused with a
  // 400. Anything not matching the pattern is returned unchanged.
  function bigImg(url) {     // lightbox, structured data, social previews
    return url.replace(/\/330px-/, '/1280px-');
  }
  function mediumImg(url) {  // the stop page's photo
    return url.replace(/\/330px-/, '/960px-');
  }

  // The `n` mapped stops nearest to stop `s` (not counting itself), each
  // as { s, km }, nearest first.
  function nearestTo(s, n) {
    if (s.lat == null || s.lon == null) return [];
    return STOPS.filter(function (o) { return o !== s && o.lat != null && o.lon != null; })
      .map(function (o) { return { s: o, km: haversine(s, o) }; })
      .sort(function (a, b) { return a.km - b.km; })
      .slice(0, n);
  }

  // Homepage "Recently added": the newest stops, newest first. data.js
  // keeps stops in the order they were added (the Notion export appends
  // new ones at the end), so the newest are the last. The same markup is
  // written into the static homepage (scripts/build-pages.js, so search
  // engines reach new stop pages from the homepage) and by the app
  // (07-stop-lists.js) when it comes back to the homepage.
  var HOME_RECENT_COUNT = 12;
  function recentStops(n) { return STOPS.filter(function (s) { return !inUnlistedArea(s); }).slice(-n).reverse(); }
  function recentStopsHTML(n) {
    return '<ul class="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">' + recentStops(n).map(function (s) {
      return '<li><a href="' + stopPath(s.id) + '" data-stop-link="' + s.id + '" class="block h-full bg-surface border border-rule rounded-[16px] px-4 py-3 hover:border-ink">' +
        '<span class="block font-semibold leading-snug">' + s.name + '</span>' +
        '<span class="block font-mono text-[11px] text-muted mt-0.5">' + s.area + '</span>' +
      '</a></li>';
    }).join('') + '</ul>';
  }

  /* ---------------------------------------------------------------
     Stop page — the one template for /stops/<id>/, used for the static
     page (scripts/build-pages.js, what search engines read) and by the
     app (09b-stop-page.js), each passing in its own parts:
       o.areas         the areas the stop belongs to, in display order
       o.areaChipHTML  area → its chip link
       o.actionsHTML   Listen / Add to route (app only)
       o.nearbyHTML    the nearby stops block
       o.nearbyMap     true for a map of the stop and its nearby stops above
                       that block (app only: 09b-stop-page.js fills it in)
  --------------------------------------------------------------- */
  // A stop's Sources (data.js refs) as a list of links. Wikipedia and
  // Historic England links read as the article or list entry; anything
  // else as its site name.
  function refLabel(url) {
    var m = /^https?:\/\/([^\/?#]+)([^?#]*)/.exec(url);
    if (!m) return url;
    var host = m[1].replace(/^www\./, ''), path = m[2];
    var esc = function (t) { return t.replace(/&(?![a-z#0-9]+;)/gi, '&amp;').replace(/</g, '&lt;'); };
    var wiki = /^\/wiki\/(.+)/.exec(path);
    if (/(^|\.)wikipedia\.org$/.test(host) && wiki) {
      var title = wiki[1];
      try { title = decodeURIComponent(title); } catch (e) {}
      return 'Wikipedia: ' + esc(title.replace(/_/g, ' '));
    }
    var entry = /list-entry\/(\d+)/.exec(path);
    if (host === 'historicengland.org.uk' && entry) return 'Historic England: list entry ' + entry[1];
    return esc(host);
  }

  function refsHTML(s) {
    if (!s.refs || !s.refs.length) return '';
    return '<div class="lg:col-span-12 border-t border-rule pt-5">' +
      '<p class="eyebrow text-faint mb-3">References</p>' +
      '<ol class="text-[14px] leading-snug text-muted space-y-1.5 list-decimal pl-5">' +
        s.refs.map(function (url) {
          return '<li><a href="' + url + '" target="_blank" rel="noopener" class="underline decoration-rule underline-offset-2 hover:text-ink break-words">' + refLabel(url) + '</a></li>';
        }).join('') +
      '</ol>' +
    '</div>';
  }

  // The venue's own website and Instagram (data.js web / ig), as a "Visit"
  // row under the Area chips. Nothing at all when a stop has neither.
  function visitHTML(s) {
    // Each link has its icon before it (Lucide's globe and Instagram marks,
    // the latter as in the footer); only the label is underlined.
    var svg = function (body) {
      return '<svg aria-hidden="true" class="shrink-0" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
    };
    var ICON_WEB = svg('<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>');
    var ICON_IG = svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none"/>');
    var link = function (url, icon, label) {
      return '<a href="' + url + '" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 hover:text-ink">' + icon +
        '<span class="underline decoration-rule underline-offset-2">' + label + '</span></a>';
    };
    var links = [];
    if (s.web) links.push(link(s.web, ICON_WEB, 'Website'));
    if (s.ig) links.push(link(s.ig, ICON_IG, 'Instagram'));
    if (!links.length) return '';
    return '<div class="mt-6">' +
      '<p class="eyebrow text-faint mb-2">Visit</p>' +
      '<p class="text-[15px] text-muted flex flex-wrap gap-x-4 gap-y-1">' + links.join('') + '</p>' +
    '</div>';
  }

  function stopPageHTML(s, o) {
    var sep = '<span aria-hidden="true">/</span>';
    var paras = stopRefsHTML(s.text).split('\n\n').map(function (p) { return '<p>' + p + '</p>'; }).join('');
    var meta = (s.era ? s.era + ' &middot; ' : '') + cardAddress(s);
    var name = htmlToPlain(s.name);
    return '' +
      '<nav aria-label="Breadcrumb" class="eyebrow text-faint mb-4 flex flex-wrap items-center gap-x-2 gap-y-1">' +
        '<a href="./" class="hover:text-ink">Home</a>' +
        (o.areas[0] ? sep + '<a href="' + areaPath(o.areas[0]) + '" data-area="' + o.areas[0] + '" class="hover:text-ink">' + areaTitle(o.areas[0]) + '</a>' : '') +
        sep + '<span aria-current="page" class="text-muted">' + s.name + '</span>' +
      '</nav>' +
      // The stop itself sits in a card, like the stop cards elsewhere
      // (same surface, hairline border and corner radius as .stop).
      '<article class="bg-surface border border-rule rounded-[16px] p-5 sm:p-8 grid gap-6 lg:grid-cols-12 lg:gap-10 items-start">' +
        (s.img ?
          '<figure class="lg:col-span-5">' +
            '<button type="button" data-lightbox="' + bigImg(s.img) + '" data-lightbox-fallback="' + s.img + '" data-lightbox-alt="' + name + '" class="block w-full rounded-[12px] overflow-hidden border border-rule" aria-label="View larger image of ' + name + '">' +
              '<img src="' + mediumImg(s.img) + '" data-fallback="' + s.img + '" onerror="this.onerror=null;this.src=this.getAttribute(\'data-fallback\')" alt="' + name + '" width="1200" height="900" class="block w-full h-auto aspect-[4/3] object-cover">' +
            '</button>' +
            // The map that the app's Map button swaps in for the photo
            // (09b-stop-page.js), the same size.
            '<div data-stop-map class="hidden w-full aspect-[4/3] rounded-[12px] overflow-hidden border border-rule"></div>' +
            // Photo credit (author · licence · Commons), filled in by the app.
            '<figcaption data-photo-credit class="mt-2 text-[12px] leading-snug text-faint min-h-[1.25em]"></figcaption>' +
          '</figure>' : '') +
        '<div class="' + (s.img ? 'lg:col-span-7' : 'lg:col-span-12') + ' min-w-0">' +
          '<div class="mb-1">' + catChip(s.cat) + '</div>' +
          '<h1 class="font-display text-[34px] sm:text-[48px] leading-[1.05] tracking-[-0.01em]">' + s.name + '</h1>' +
          '<p class="font-mono text-[12px] text-muted num mt-3">' + meta + '</p>' +
          (o.actionsHTML ? '<div class="flex flex-wrap items-center gap-2 mt-5">' + o.actionsHTML + '</div>' : '') +
          '<div class="font-serif text-[18px] leading-[1.6] mt-6 max-w-[62ch] space-y-4">' + paras + '</div>' +
          (o.areas.length ?
            '<div class="mt-8">' +
              '<p class="eyebrow text-faint mb-2">Area</p>' +
              '<div class="flex flex-wrap gap-2">' + o.areas.map(o.areaChipHTML).join('') + '</div>' +
            '</div>' : '') +
          stopToursHTML(s) +
          visitHTML(s) +
        '</div>' +
        refsHTML(s) +
      '</article>' +
      (o.nearbyHTML ?
        '<section class="mt-12" aria-labelledby="nearbyTitle">' +
          '<h2 id="nearbyTitle" class="font-display text-[28px] leading-none mb-5">Nearby</h2>' +
          (o.nearbyMap ?
            '<div data-nearby-map role="region" aria-label="Map of ' + name + ' and the stops near it" class="w-full h-[280px] sm:h-[380px] rounded-[18px] border border-rule overflow-hidden mb-6"></div>' : '') +
          o.nearbyHTML +
        '</section>' : '');
  }
