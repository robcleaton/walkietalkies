  /* ---------------------------------------------------------------
     Boot
  --------------------------------------------------------------- */
  document.getElementById('footerYear').textContent = new Date().getFullYear();
  renderList();
  renderRoute();

  (function initFromURL() {
    var params = new URLSearchParams(location.search);
    if (params.get('route') !== null) {
      // A shared route link: drop ?route= so a reload doesn't load it over
      // later edits, and open Your route to show what arrived.
      params.delete('route');
      var rest = params.toString();
      history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
      if (sharedLoaded) setTimeout(function () { openSheet(true); }, 0);
    }
    if (params.get('near') === null) applyLocation();
    else {
      // Arrived from Your route's Use my location on another page.
      history.replaceState(null, '', location.pathname);
      setTimeout(goToNearYou, 0);
    }
  })();
