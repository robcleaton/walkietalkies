  /* ---------------------------------------------------------------
     State
  --------------------------------------------------------------- */
  var route = [];
  var seeded = false;
  var filters = { q: '', cats: [], sort: 'district', area: null };
  // True on the Discover page (?view=discover), which shows the full stop
  // list instead of the homepage carousel even with no filter applied.
  var discoverMode = false;
  var db = null, docRef = null, adopted = false;

  function loadLocal() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.stops)) return { stops: clean(parsed.stops), seeded: false };
      }
    } catch (e) { /* private mode, blocked storage — fall through */ }
    return { stops: SEED.slice(), seeded: true };
  }

  function saveLocal() {
    try { localStorage.setItem(LS_KEY, JSON.stringify({ stops: route })); } catch (e) { /* private mode, blocked storage — fall through */ }
  }

  function clean(ids) {
    var seen = {};
    return ids.filter(function (id) {
      if (typeof id !== 'string' || !byId[id] || seen[id]) return false;
      seen[id] = 1; return true;
    });
  }

  var initial = loadLocal();
  route = initial.stops;
  seeded = initial.seeded;

  /* A shared route link (?route=id1,id2,…, from Share route) replaces
     this visitor's route, in the link's order. If they had a route of
     their own that differs, it's kept in previousRoute so the panel can
     offer to put it back. sharedImport stays set until the shared route
     has been written to the claude db too (04-route-data.js), so a stored
     route arriving late doesn't overwrite it. */
  var previousRoute = null, sharedImport = false, sharedLoaded = false;
  (function importSharedRoute() {
    var raw = new URLSearchParams(location.search).get('route');
    if (raw === null) return;
    var shared = clean(raw.split(','));
    if (!shared.length) return;
    if (!seeded && route.length && route.join('|') !== shared.join('|')) previousRoute = route.slice();
    route = shared;
    seeded = false;
    sharedImport = true;
    sharedLoaded = true;
    saveLocal();
  })();

  /* ---------------------------------------------------------------
     Geography
  --------------------------------------------------------------- */
  // The route's mapped stops, in order (unmapped ones are left out).
  function mappedRoute() {
    return route.map(function (id) { return byId[id]; }).filter(hasLoc);
  }

  // Walking distance between the mapped stops, in order.
  function routeKm() {
    var m = mappedRoute(), total = 0;
    for (var i = 1; i < m.length; i++) total += haversine(m[i - 1], m[i]);
    return total;
  }
