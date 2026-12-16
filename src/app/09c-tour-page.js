  /* ---------------------------------------------------------------
     Tours (/tours/<id>/): a curated set of stops from tours.js, in
     walking order. The page shows the tour's intro, its distance, a map
     with the stops numbered along the way, and each stop as a card. One
     button adds every stop on the tour to the visitor's own route.
     /tours/ lists every tour as a card (toursIndexHTML in 00-shared);
     a group of tours (TOUR_SETS) has its own page the same way.
  --------------------------------------------------------------- */
  var tourPageEl = document.getElementById('tourPage');
  var tourPageId = null;
  var toursIndexOn = false; // showing /tours/
  var tourMap = null, tourMapFor = null;
  var ALL_TOURS = typeof TOURS !== 'undefined' ? TOURS : [];

  // How many of the tour's stops are already in the route.
  function tourInRoute(stops) {
    return stops.filter(function (s) { return inRoute(s.id); }).length;
  }

  function tourAddButtonHTML(tour, stops) {
    var all = tourInRoute(stops) === stops.length;
    return '<button type="button" data-tour-add="' + tour.id + '" ' + (all ? 'disabled ' : '') +
      'class="shrink-0 inline-flex items-center gap-1.5 text-[13px] font-semibold px-4 py-2.5 rounded-full border transition-colors ' +
        (all ? 'bg-verdigris text-white border-verdigris' : 'border-rule text-ink hover:border-ink') + '">' +
      (all ? 'Tour in your route <svg class="lucide lucide-check w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'
           : '<svg class="lucide lucide-plus w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg> Add tour to my route') +
    '</button>';
  }

  function tourPageHTML(tour) {
    var stops = tourStops(tour);
    return '' +
      '<p class="eyebrow text-faint mb-2"><a href="' + TOURS_PATH + '" data-tours-link class="hover:text-ink">Tours</a>' +
        (tourSetById(tour.set) ? ' &middot; <a href="' + tourPath(tour.set) + '" data-tour-set-link="' + tour.set + '" class="hover:text-ink">' + tourSetById(tour.set).name + '</a>' : '') +
        (tour.area ? ' &middot; <a href="' + areaPath(tour.area) + '" data-area="' + tour.area + '" class="hover:text-ink">' + areaTitle(tour.area) + '</a>' : '') +
      '</p>' +
      '<h1 class="font-display tracking-[-0.02em] text-[40px] sm:text-[56px] leading-none">' + tour.name + '</h1>' +
      '<p class="font-mono text-[12px] text-muted num mt-3">' + tourMetaText(tour) + '</p>' +
      '<p class="font-serif text-[18px] sm:text-[19px] leading-[1.55] mt-3 max-w-[62ch]">' + tour.intro + '</p>' +
      tourPubsHTML(tour) +
      '<div data-tour-actions class="flex items-center gap-2 mt-4">' + tourAddButtonHTML(tour, stops) + '</div>' +
      '<div data-tour-map class="w-full h-[280px] sm:h-[380px] rounded-[18px] border border-rule mt-6 overflow-hidden"></div>' +
      '<ol class="flex flex-col gap-3 mt-6">' +
        stops.map(function (s, i) {
          // No id: the same stop's card can be elsewhere on the page.
          var card = stopHTML(s).replace(' id="stop-' + s.id + '"', '');
          return '<li class="flex items-start gap-3">' +
            '<span class="shrink-0 mt-5 flex items-center justify-center w-8 h-8 rounded-full bg-ink text-ground font-mono text-[13px] font-semibold" aria-label="Stop ' + (i + 1) + '">' + (i + 1) + '</span>' +
            '<div class="min-w-0 flex-1">' + card + '</div>' +
          '</li>';
        }).join('') +
      '</ol>' +
      tourLoopEndHTML(tour);
  }

  // Encoded polyline (precision 5) to [lat, lon] pairs.
  function decodePath(str) {
    var out = [], i = 0, lat = 0, lon = 0;
    function next() {
      var shift = 0, n = 0, b;
      do { b = str.charCodeAt(i++) - 63; n |= (b & 31) << shift; shift += 5; } while (b >= 32);
      return n & 1 ? ~(n >> 1) : n >> 1;
    }
    while (i < str.length) { lat += next(); lon += next(); out.push([lat / 1e5, lon / 1e5]); }
    return out;
  }

  // The tour's stops, numbered, joined in walking order: along its path if
  // it has one, else by straight lines (closed up on a loop). The map is kept
  // across re-renders (route changes), so an open pin popover stays open.
  function renderTourMap(tour) {
    var el = tourPageEl.querySelector('[data-tour-map]');
    if (!el || typeof L === 'undefined') { if (el) el.classList.add('hidden'); return; }
    if (tourMap && tourMapFor === tour.id) {
      el.replaceWith(tourMap.getContainer());
      tourMap.invalidateSize();
      return;
    }
    if (tourMap) { tourMap.remove(); tourMap = null; }
    var stops = tourStops(tour).filter(hasLoc);
    if (!stops.length) { el.classList.add('hidden'); return; }
    tourMap = L.map(el, { scrollWheelZoom: false });
    tourMapFor = tour.id;
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(tourMap);
    var latlngs = stops.map(function (s) { return [s.lat, s.lon]; });
    var line = tour.path ? decodePath(tour.path) : tour.loop ? latlngs.concat([latlngs[0]]) : latlngs;
    L.polyline(line, { className: 'map-line', color: '#171717', weight: 3, opacity: .55, dashArray: '1 8', lineCap: 'round' }).addTo(tourMap);
    stops.forEach(function (s) {
      var n = tour.stops.indexOf(s.id) + 1;
      var icon = L.divIcon({
        className: '',
        html: '<span class="flex items-center justify-center w-[24px] h-[24px] rounded-full text-white font-mono text-[11px] font-semibold" style="background:#171717;border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.4)">' + n + '</span>',
        iconSize: [24, 24], iconAnchor: [12, 12]
      });
      L.marker([s.lat, s.lon], { icon: icon }).addTo(tourMap)
        .bindPopup(function () { return stopPopHTML(s); }, { closeButton: false, className: 'map-pop-wrap' });
    });
    if (latlngs.length === 1) tourMap.setView(latlngs[0], 16);
    else tourMap.fitBounds(latlngs.concat(line), { padding: [28, 28] });
  }

  function renderTourPage() {
    var tour = tourById(tourPageId);
    if (!tour) return;
    var keepMap = tourMap && tourMapFor === tour.id && tourMap.getContainer();
    if (keepMap && keepMap.parentNode) keepMap.parentNode.removeChild(keepMap);
    tourPageEl.innerHTML = tourPageHTML(tour);
    renderTourMap(tour);
    setTimeout(function () { adjustCardClamps(tourPageEl); }, 0);
  }

  function applyTourPage(id) {
    leaveStopPage();
    setDiscoverMode(false);
    filters.q = '';
    filters.area = null;
    filters.cats = [];
    document.getElementById('search').value = '';
    document.documentElement.classList.remove('area-active');
    areaHeroEl.classList.add('hidden');
    areaMapEl.classList.add('hidden');
    setHomeFurnitureHidden(true);
    document.getElementById('areaChipsBottom').classList.remove('hidden');
    tourPageId = id;
    document.documentElement.classList.add('tour-page');
    tourPageEl.classList.remove('hidden');
    renderList(); // renders the tour page too (see renderList)
    document.title = tourPageTitle(tourById(id));
  }

  // The /tours/ index, or a group's page (setId), in the tour page's place.
  function applyToursIndex(setId) {
    var set = tourSetById(setId);
    leaveStopPage();
    leaveTourPage();
    setDiscoverMode(false);
    filters.q = '';
    filters.area = null;
    filters.cats = [];
    document.getElementById('search').value = '';
    document.documentElement.classList.remove('area-active');
    areaHeroEl.classList.add('hidden');
    areaMapEl.classList.add('hidden');
    setHomeFurnitureHidden(true);
    document.getElementById('areaChipsBottom').classList.remove('hidden');
    toursIndexOn = true;
    document.documentElement.classList.add('tour-page');
    tourPageEl.classList.remove('hidden');
    tourPageEl.innerHTML = set ? tourSetHTML(set) : toursIndexHTML();
    renderList();
    document.title = set ? tourSetTitle(set) : TOURS_PAGE_TITLE;
  }

  function jumpToToursIndex() {
    applyToursIndex();
    history.pushState({ tours: true }, '', '/' + TOURS_PATH);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function jumpToTourSet(id) {
    applyToursIndex(id);
    history.pushState({ tourSet: id }, '', '/' + tourPath(id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function leaveTourPage() {
    if (!tourPageId && !toursIndexOn) return;
    tourPageId = null;
    toursIndexOn = false;
    if (tourMap) { tourMap.remove(); tourMap = null; tourMapFor = null; }
    document.documentElement.classList.remove('tour-page');
    tourPageEl.classList.add('hidden');
    tourPageEl.innerHTML = '';
    document.getElementById('areaChipsBottom').classList.add('hidden');
  }

  function jumpToTour(id) {
    if (!tourById(id)) { location.href = tourPath(id); return; }
    applyTourPage(id);
    history.pushState({ tour: id }, '', '/' + tourPath(id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Adds every stop on the tour that isn't in the route yet, in the
  // tour's order, after whatever is already there.
  function addTourToRoute(id) {
    var tour = tourById(id);
    if (!tour) return;
    var added = 0;
    tourStops(tour).forEach(function (s) {
      if (!inRoute(s.id)) { route.push(s.id); added++; }
    });
    if (!added) return;
    seeded = false;
    if (typeof window.gtag === 'function') window.gtag('event', 'add_tour_to_route', { tour_id: id, stops_added: added });
    persist(); renderRoute(); renderList(); refreshPopToggles();
  }

  var homeToursEl = document.getElementById('homeTours');
  // Tours are hidden from the homepage for now. Set to true to bring the
  // "Tours" row back; the /tours/<id>/ pages work either way.
  var SHOW_HOME_TOURS = false;
  function renderHomeTours(show) {
    if (!homeToursEl) return;
    var on = SHOW_HOME_TOURS && show && ALL_TOURS.length > 0;
    homeToursEl.classList.toggle('hidden', !on);
    if (on && !homeToursEl.dataset.filled) {
      document.getElementById('homeToursList').innerHTML = ALL_TOURS.map(function (t) { return tourCardHTML(t); }).join('');
      homeToursEl.dataset.filled = '1';
    }
  }

  document.addEventListener('click', function (e) {
    var add = e.target.closest('[data-tour-add]');
    if (add) { addTourToRoute(add.getAttribute('data-tour-add')); return; }
    var index = e.target.closest('[data-tours-link]');
    if (index && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      jumpToToursIndex();
      return;
    }
    var setLink = e.target.closest('[data-tour-set-link]');
    if (setLink && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      jumpToTourSet(setLink.getAttribute('data-tour-set-link'));
      return;
    }
    var link = e.target.closest('[data-tour-link]');
    if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      jumpToTour(link.getAttribute('data-tour-link'));
    }
  });
