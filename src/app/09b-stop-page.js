  /* ---------------------------------------------------------------
     Stop page — /stops/<id>/: one stop in full (photo and credit, full
     description, Listen and Add to route, the areas it's part of, and
     the stops nearest to it). Its static version is built by
     scripts/build-pages.js from the same template (stopPageHTML in
     00-shared.js); the app re-renders it here with the live parts.
  --------------------------------------------------------------- */
  var stopPageEl = document.getElementById('stopPage');
  var stopPageId = null; // the stop being shown, or null when not on a stop page
  var stopMapOn = false;  // the Map button's state; kept while re-rendering, reset per stop
  var stopMap = null;     // its Leaflet map, when shown
  var stopMapFor = null;  // the stop that map was built for

  // The areas a stop is part of, in the homepage chips' order.
  function stopPageAreas(s) {
    return Object.keys(AREA_COLORS).filter(function (area) { return stopInArea(s, area); });
  }

  // An area's chip as a link, in the same colours as its homepage chip.
  function areaLinkChipHTML(area) {
    var src = document.querySelector('#areaChips .area-chip[data-area="' + area + '"]');
    var style = src ? src.getAttribute('style') : UNLISTED_AREAS[area];
    return '<a class="area-chip area-chip--compact" href="' + areaPath(area) + '" data-area="' + area + '"' +
      (style ? ' style="' + style + '"' : '') + '>' + areaTitle(area) + '</a>';
  }

  /* Map button: swaps the photo for a map of where the stop is (with its
     nearest stops as smaller dots, for bearings; each pin's popover shows
     its photo, View stop and Add to route, as on the area map), and back. Only for a
     stop with both a photo and a pinned location. */
  var ICON_MAP = '<svg class="lucide lucide-map w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/></svg>';
  var ICON_PHOTO = '<svg class="lucide lucide-image w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';

  // The label is its own span so phones can fold it away while the playbar
  // is open beside it (styles.css .stop-map-label).
  function stopMapButtonInner() {
    return (stopMapOn ? ICON_PHOTO : ICON_MAP) + '<span class="stop-map-label">' + (stopMapOn ? 'Photo' : 'Map') + '</span>';
  }
  function stopMapButtonHTML(s) {
    if (!s.img || s.lat == null || s.lon == null) return '';
    return '<button type="button" data-stop-map-toggle aria-pressed="' + stopMapOn + '" ' +
      'class="shrink-0 inline-flex items-center gap-1.5 text-[12px] font-semibold px-3 py-2 rounded-full border border-rule text-ink hover:border-ink transition-colors">' +
      stopMapButtonInner() +
    '</button>';
  }

  function stopMarker(color, size) {
    return L.divIcon({
      className: '',
      html: '<span style="display:block;width:' + size + 'px;height:' + size + 'px;border-radius:50%;background:' + color + ';border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.4)"></span>',
      iconSize: [size, size], iconAnchor: [size / 2, size / 2]
    });
  }

  // Shows the map (on) or the photo (off) in the stop page's figure.
  function showStopMap(on) {
    var s = byId[stopPageId];
    var mapEl = stopPageEl.querySelector('[data-stop-map]');
    var photo = stopPageEl.querySelector('figure [data-lightbox]');
    var credit = stopPageEl.querySelector('[data-photo-credit]');
    if (!s || !mapEl || !photo) return;
    if (on && typeof L === 'undefined') on = false; // Leaflet failed to load
    photo.classList.toggle('hidden', on);
    if (credit) credit.classList.toggle('invisible', on);
    mapEl.classList.toggle('hidden', !on);
    if (stopMap && stopMap.getContainer() !== mapEl) { stopMap.remove(); stopMap = null; }
    if (!on || stopMap) { if (stopMap) stopMap.invalidateSize(); return; }
    stopMap = L.map(mapEl, { scrollWheelZoom: false });
    stopMapFor = s.id;
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(stopMap);
    nearestTo(s, 8).forEach(function (n) {
      L.marker([n.s.lat, n.s.lon], { icon: stopMarker((CATMARK[n.s.cat] || {}).color || 'var(--ink)', 16), opacity: 0.85 })
        .addTo(stopMap).bindPopup(function () { return stopPopHTML(n.s); }, { closeButton: false, className: 'map-pop-wrap' });
    });
    L.marker([s.lat, s.lon], { icon: stopMarker((CATMARK[s.cat] || {}).color || 'var(--ink)', 22), zIndexOffset: 1000 })
      .addTo(stopMap).bindPopup(function () { return stopPopHTML(s, true); }, { closeButton: false, className: 'map-pop-wrap' });
    stopMap.setView([s.lat, s.lon], 16);
  }

  /* Nearby map: above the Nearby cards, the stop (larger pin) and the
     stops in those cards, framed to fit them all. Pins open the same
     popovers as the other maps. Kept across re-renders, like the photo
     map, so an open popover stays open. */
  var nearbyMap = null;
  var nearbyMapFor = null;
  /* Map and cards follow each other. Tapping a pin scrolls the carousel to
     that stop's card and marks it (.is-active, styles.css): that stop is
     then the selected one. The other way, one pin at a time is enlarged
     and ringed: the card under the pointer or focus while there is one,
     otherwise the selected stop, or after scrolling the carousel by hand,
     the card at its front. Tapping a card selects it the same way and opens
     its pin's popover; tapping the selected card again opens its page. */
  var nearbyMarkers = {};    // stop id → its pin on the nearby map
  var nearbyPinOn = null;    // the stop whose pin is ringed
  var nearbyCardOn = null;   // the selected stop (from a pin tap), its card marked
  var nearbyBasePin = null;  // the pin to ring when no card is hovered or focused
  var nearbyHoverId = null;  // the card under the pointer or focus
  var nearbyAutoScroll = false; // the carousel is scrolling itself to a card
  var nearbyAutoScrollTimer = null;
  var nearbyScrollTimer = null;

  function nearbyPinIcon(s, on) {
    var color = (CATMARK[s.cat] || {}).color || 'var(--ink)';
    var size = on ? 20 : 16;
    return L.divIcon({
      className: '',
      html: '<span style="display:block;width:' + size + 'px;height:' + size + 'px;border-radius:50%;background:' + color + ';border:2px solid #fff;box-shadow:' +
        (on ? '0 0 0 3px var(--marigold),0 1px 4px rgba(0,0,0,.5)' : '0 1px 3px rgba(0,0,0,.4)') + '"></span>',
      iconSize: [size, size], iconAnchor: [size / 2, size / 2]
    });
  }

  function setNearbyPin(id) {
    if (id === nearbyPinOn) return;
    var prev = nearbyMarkers[nearbyPinOn], next = nearbyMarkers[id];
    if (prev && byId[nearbyPinOn]) { prev.setIcon(nearbyPinIcon(byId[nearbyPinOn], false)); prev.setZIndexOffset(0); }
    if (next && byId[id]) { next.setIcon(nearbyPinIcon(byId[id], true)); next.setZIndexOffset(500); }
    nearbyPinOn = next ? id : null;
  }

  // Rings the hovered card's pin, or else the base one.
  function syncNearbyPin() {
    setNearbyPin(nearbyHoverId || nearbyBasePin);
  }

  function markNearbyCard(id) {
    nearbyCardOn = id;
    Array.prototype.forEach.call(stopPageEl.querySelectorAll('[data-nearby-card]'), function (c) {
      c.classList.toggle('is-active', c.getAttribute('data-nearby-card') === id);
    });
  }

  function endNearbyAutoScroll() {
    nearbyAutoScroll = false;
    clearTimeout(nearbyAutoScrollTimer);
  }

  // Selects a stop and scrolls the carousel (sideways only, the page stays
  // put) to its card. Its own scroll events are ignored until it settles
  // (scrollend, or a timeout where that isn't supported), so they aren't
  // taken for a hand scroll; touching or wheeling the carousel ends that.
  function showNearbyCard(id) {
    var row = stopPageEl.querySelector('[data-nearby-row]');
    var card = row && row.querySelector('[data-nearby-card="' + id + '"]');
    if (!card) return;
    markNearbyCard(id);
    nearbyBasePin = id;
    nearbyHoverId = null;
    syncNearbyPin();
    var max = row.scrollWidth - row.clientWidth;
    // On phones the carousel runs to the screen edges, padded back in line
    // with the page; a card is brought to that padded edge.
    var left = Math.max(0, Math.min(max, card.getBoundingClientRect().left - nearbyRowStart(row) + row.scrollLeft));
    if (Math.abs(left - row.scrollLeft) < 2) return; // already there: no scroll will happen
    nearbyAutoScroll = true;
    clearTimeout(nearbyAutoScrollTimer);
    nearbyAutoScrollTimer = setTimeout(endNearbyAutoScroll, 'onscrollend' in window ? 3000 : 1200);
    row.scrollTo({ left: left, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }

  // Where the carousel's cards start: its left edge plus its padding.
  function nearbyRowStart(row) {
    return row.getBoundingClientRect().left + (parseFloat(getComputedStyle(row).paddingLeft) || 0);
  }

  // The first card whose left edge is in view, i.e. the one at the front.
  function frontNearbyCard(row) {
    var rowLeft = nearbyRowStart(row);
    var cards = row.querySelectorAll('[data-nearby-card]');
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].getBoundingClientRect().left >= rowLeft - 8) return cards[i].getAttribute('data-nearby-card');
    }
    return null;
  }

  // Scroll events don't bubble, so these listen in the capture phase; the
  // carousel itself is rebuilt on each render.
  function isNearbyRow(el) { return el && el.matches && el.matches('[data-nearby-row]'); }
  document.addEventListener('scrollend', function (e) {
    if (isNearbyRow(e.target)) endNearbyAutoScroll();
  }, true);
  ['wheel', 'touchstart', 'pointerdown'].forEach(function (type) {
    document.addEventListener(type, function (e) {
      if (nearbyAutoScroll && e.target.closest && e.target.closest('[data-nearby-row]')) endNearbyAutoScroll();
    }, { capture: true, passive: true });
  });
  document.addEventListener('scroll', function (e) {
    var row = e.target;
    if (!isNearbyRow(row) || nearbyAutoScroll) return;
    clearTimeout(nearbyScrollTimer);
    nearbyScrollTimer = setTimeout(function () {
      // The selected card stays selected while it's still fully in view
      // (one near the end can't reach the front of the carousel).
      var marked = nearbyCardOn && row.querySelector('[data-nearby-card="' + nearbyCardOn + '"]');
      if (marked) {
        var r = marked.getBoundingClientRect(), rr = row.getBoundingClientRect();
        if (r.left >= rr.left - 8 && r.right <= rr.right + 8) { nearbyBasePin = nearbyCardOn; syncNearbyPin(); return; }
        markNearbyCard(null);
      }
      nearbyBasePin = frontNearbyCard(row);
      syncNearbyPin();
    }, 120);
  }, true);

  function nearbyCardOf(el) {
    return (el && el.closest && el.closest('[data-nearby-card]')) || null;
  }
  // Hover and focus ring a card's pin while they last, then hand back.
  function nearbyEnter(e) {
    var card = nearbyCardOf(e.target);
    if (!card) return;
    nearbyHoverId = card.getAttribute('data-nearby-card');
    syncNearbyPin();
  }
  function nearbyLeave(e) {
    if (!nearbyCardOf(e.target) || nearbyCardOf(e.relatedTarget)) return; // moving within or between cards
    nearbyHoverId = null;
    syncNearbyPin();
  }
  stopPageEl.addEventListener('mouseover', nearbyEnter);
  stopPageEl.addEventListener('focusin', nearbyEnter);
  stopPageEl.addEventListener('mouseout', nearbyLeave);
  stopPageEl.addEventListener('focusout', nearbyLeave);

  /* First tap on a card (its stretched name link or its photo) selects it
     on the map; the next tap on the same card follows the link. Runs in the
     capture phase, ahead of the page-wide data-stop-link handler. Its
     Listen and Add to route buttons are left alone, as are modified clicks
     (new tab etc.). */
  stopPageEl.addEventListener('click', function (e) {
    var link = e.target.closest('.stop-link, [data-thumb-link]');
    var card = link && nearbyCardOf(link);
    if (!card || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var id = card.getAttribute('data-nearby-card');
    var marker = nearbyMarkers[id];
    if (id === nearbyCardOn || !marker || !nearbyMap) return; // already selected (or no map): open the page
    e.preventDefault();
    e.stopPropagation();
    markNearbyCard(id);
    nearbyBasePin = id;
    syncNearbyPin();
    // Bring the map into view if it's scrolled away, then show the popover.
    var mapEl = nearbyMap.getContainer(), r = mapEl.getBoundingClientRect();
    if (r.bottom < 80 || r.top > window.innerHeight) {
      mapEl.scrollIntoView({ block: 'nearest', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }
    marker.openPopup();
  }, true);
  function showNearbyMap() {
    var s = byId[stopPageId];
    var mapEl = stopPageEl.querySelector('[data-nearby-map]');
    if (nearbyMap && (!mapEl || nearbyMap.getContainer() !== mapEl)) { nearbyMap.remove(); nearbyMap = null; }
    if (!s || !mapEl) return;
    if (nearbyMap) { nearbyMap.invalidateSize(); return; }
    // Leaflet's script is deferred; wait for it if the app got here first.
    if (typeof L === 'undefined') {
      window.addEventListener('load', function () { if (typeof L !== 'undefined') showNearbyMap(); }, { once: true });
      return;
    }
    nearbyMap = L.map(mapEl, { scrollWheelZoom: false });
    nearbyMapFor = s.id;
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(nearbyMap);
    var near = nearestTo(s, 8);
    nearbyMarkers = {};
    nearbyPinOn = null;
    nearbyBasePin = nearbyCardOn;
    nearbyHoverId = null;
    near.forEach(function (n) {
      var m = L.marker([n.s.lat, n.s.lon], { icon: nearbyPinIcon(n.s, false) })
        .addTo(nearbyMap).bindPopup(function () { return stopPopHTML(n.s); }, { closeButton: false, className: 'map-pop-wrap' });
      // Tapping a pin brings its card into view in the carousel below.
      m.on('click', function () { showNearbyCard(n.s.id); });
      nearbyMarkers[n.s.id] = m;
    });
    L.marker([s.lat, s.lon], { icon: stopMarker((CATMARK[s.cat] || {}).color || 'var(--ink)', 22), zIndexOffset: 1000 })
      .addTo(nearbyMap).bindPopup(function () { return stopPopHTML(s, true); }, { closeButton: false, className: 'map-pop-wrap' })
      // The page's own stop has no card: tapping it clears the selection.
      .on('click', function () {
        markNearbyCard(null);
        nearbyBasePin = null;
        nearbyHoverId = null;
        syncNearbyPin();
      });
    var pts = [[s.lat, s.lon]].concat(near.map(function (n) { return [n.s.lat, n.s.lon]; }));
    if (pts.length === 1) nearbyMap.setView(pts[0], 16);
    else nearbyMap.fitBounds(pts, { padding: [32, 32], maxZoom: 17 });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-stop-map-toggle]');
    if (!btn) return;
    stopMapOn = !stopMapOn;
    btn.setAttribute('aria-pressed', String(stopMapOn));
    btn.innerHTML = stopMapButtonInner();
    showStopMap(stopMapOn);
  });

  function renderStopPage() {
    var s = byId[stopPageId];
    if (!s) return;
    var keep = stopPageEl.querySelector('[data-nearby-row]');
    var keepScroll = keep ? keep.scrollLeft : 0;
    // Re-rendering (e.g. after a pin popover's + button adds a stop to
    // the route) keeps the live map rather than rebuilding it, so an open
    // popover stays open and only its button changes (refreshPopToggles).
    var keepMap = stopMap && stopMapFor === stopPageId && stopMap.getContainer();
    if (keepMap && keepMap.parentNode) keepMap.parentNode.removeChild(keepMap);
    var keepNearbyMap = nearbyMap && nearbyMapFor === stopPageId && nearbyMap.getContainer();
    if (keepNearbyMap && keepNearbyMap.parentNode) keepNearbyMap.parentNode.removeChild(keepNearbyMap);
    var near = nearestTo(s, 8);
    stopPageEl.innerHTML = stopPageHTML(s, {
      areas: stopPageAreas(s),
      areaChipHTML: areaLinkChipHTML,
      actionsHTML: playbarHTML(s, 'inline') + listenButtonHTML(s) + routeButtonHTML(s) + stopMapButtonHTML(s),
      nearbyMap: near.length > 0 && s.lat != null && s.lon != null,
      // The nearest stops as the homepage carousel's cards.
      nearbyHTML: near.length ?
        '<div data-nearby-row class="min-w-0 scroll-hide flex flex-nowrap gap-4 overflow-x-auto pb-2">' +
          near.map(function (n) {
            // No id: the same stop's card can be elsewhere on the page.
            var card = stopHTML(n.s, true, fmtDist(n.km)).replace(' id="stop-' + n.s.id + '"', '');
            return '<div data-nearby-card="' + n.s.id + '" class="w-[300px] sm:w-[340px] h-[400px] shrink-0' + (n.s.id === nearbyCardOn ? ' is-active' : '') + '">' + card + '</div>';
          }).join('') +
        '</div>' : ''
    });
    var row = stopPageEl.querySelector('[data-nearby-row]');
    if (row) row.scrollLeft = keepScroll;
    var freshMap = stopPageEl.querySelector('[data-stop-map]');
    if (keepMap && freshMap) freshMap.replaceWith(keepMap);
    var freshNearbyMap = stopPageEl.querySelector('[data-nearby-map]');
    if (keepNearbyMap && freshNearbyMap) freshNearbyMap.replaceWith(keepNearbyMap);
    if (s.img) loadPhotoCredit(stopPageEl.querySelector('[data-photo-credit]'), s.img);
    showStopMap(stopMapOn);
    showNearbyMap();
    setTimeout(function () { adjustCardClamps(stopPageEl); }, 0);
  }

  function applyStopPage(id) {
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
    // Every area as chips at the bottom, as on area pages.
    document.getElementById('areaChipsBottom').classList.remove('hidden');
    if (stopPageId !== id) { stopMapOn = false; nearbyCardOn = null; }
    stopPageId = id;
    document.documentElement.classList.add('stop-page');
    stopPageEl.classList.remove('hidden');
    renderList(); // renders the stop page too (see renderList)
    document.title = stopPageTitle(byId[id]);
  }

  function leaveStopPage() {
    if (!stopPageId) return;
    stopPageId = null;
    stopMapOn = false;
    if (stopMap) { stopMap.remove(); stopMap = null; }
    if (nearbyMap) { nearbyMap.remove(); nearbyMap = null; }
    nearbyCardOn = null;
    document.documentElement.classList.remove('stop-page');
    stopPageEl.classList.add('hidden');
    stopPageEl.innerHTML = '';
    document.getElementById('areaChipsBottom').classList.add('hidden');
  }

  // The skip link targets #main, but with <base href="/"> its "#main"
  // would mean the homepage's — so jump within this page instead.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#main"]');
    if (!a) return;
    e.preventDefault();
    var target = stopPageId ? stopPageEl : document.getElementById('main');
    target.setAttribute('tabindex', '-1');
    target.focus();
    target.scrollIntoView({ block: 'start' });
  });
