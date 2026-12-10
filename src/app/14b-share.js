  /* ---------------------------------------------------------------
     Share route (route ⋯ menu) — copies a link to this route (its stops and areas, in
     order) as ?route=id1,id2,… on the homepage. Opening that link loads
     the route in place of the visitor's own (02-state-geography.js), and
     boot (18-boot.js) opens Your route to show it.
  --------------------------------------------------------------- */
  var routeMoreBtns = document.querySelectorAll('.route-more');
  var sharedNoticeEl = document.getElementById('sharedNotice');

  function shareURL() {
    // The homepage, from any page: every page has <base href="/">. Ids are
    // slugs (and area:<slug>), so the commas and colons stay readable.
    return new URL('.', document.baseURI).href + '?route=' + route.join(',');
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    // Older browsers / plain http: a throwaway textarea and execCommand.
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { /* unsupported */ }
      document.body.removeChild(ta);
      ok ? resolve() : reject();
    });
  }

  /* Toast: a short message that slides in under the header (above the
     page on desktop, clear of the phone route sheet) and goes by itself.
     One shared element in <body>, read out politely by screen readers. */
  var toastEl = document.createElement('div');
  toastEl.id = 'toast';
  toastEl.setAttribute('role', 'status');
  toastEl.setAttribute('aria-live', 'polite');
  toastEl.hidden = true;
  document.body.appendChild(toastEl);
  var toastTimer = null;
  var TOAST_ICON_OK = '<svg class="lucide lucide-circle-check" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
  var TOAST_ICON_ERR = '<svg class="lucide lucide-circle-alert" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>';

  function showToast(text, ok) {
    clearTimeout(toastTimer);
    toastEl.innerHTML = (ok === false ? TOAST_ICON_ERR : TOAST_ICON_OK) + '<span>' + text + '</span>';
    toastEl.hidden = false;
    // Next frame, so the slide-in runs from the hidden state.
    requestAnimationFrame(function () { toastEl.classList.add('is-on'); });
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-on');
      toastTimer = setTimeout(function () { toastEl.hidden = true; }, 200);
    }, 2600);
  }

  /* Share dialog (#shareDialog): the route ⋯ menu's Share route opens
     it with a card for the route (first few thumbnails, first and last
     stop, count and distance) and the link in a read-only box to copy. */
  var shareDialog = document.getElementById('shareDialog');
  var shareCardEl = document.getElementById('shareCard');
  var shareLinkEl = document.getElementById('shareLink');
  var shareCopyBtn = document.getElementById('shareCopyBtn');
  var shareTrigger = null, shareCopyTimer = null;

  function renderShareCard() {
    var items = route.map(function (id) { return byId[id]; });
    var nAreas = items.filter(function (s) { return s.isArea; }).length;
    var nStops = items.length - nAreas;
    var count = (nStops || !nAreas ? nStops + (nStops === 1 ? ' stop' : ' stops') : '') +
      (nStops && nAreas ? ' &middot; ' : '') + (nAreas ? nAreas + (nAreas === 1 ? ' area' : ' areas') : '');
    var first = items[0], last = items[items.length - 1];
    var title = items.length === 1 ? first.name : first.name + ' <span class="share-card__to">to</span> ' + last.name;
    shareCardEl.innerHTML =
      '<div class="share-card__thumbs" aria-hidden="true">' +
        items.slice(0, 3).map(function (s) { return stopThumbHTML(s, 'w-14 h-14', false, true); }).join('') +
      '</div>' +
      '<div class="min-w-0">' +
        '<p class="eyebrow opacity-60">Your route</p>' +
        '<p class="share-card__title">' + title + '</p>' +
        '<p class="share-card__meta">' + count + (nStops > 1 ? ' &middot; ' + fmtDist(routeKm()) : '') + '</p>' +
      '</div>';
  }

  function openShare(trigger) {
    if (!route.length) return;
    shareTrigger = trigger;
    renderShareCard();
    shareLinkEl.value = shareURL();
    clearTimeout(shareCopyTimer);
    shareCopyBtn.textContent = 'Copy link';
    // The dialog takes over from the route drawer, which closes behind it.
    openSheet(false);
    if (typeof shareDialog.showModal === 'function') shareDialog.showModal();
    else shareDialog.setAttribute('open', '');
    shareCopyBtn.focus();
  }

  // Focus goes back to the ⋯ if it's still on screen (the phone bar's
  // is, with the drawer closed), otherwise to the button that opens the
  // route (the desktop header's, whose ⋯ closed with the dropdown).
  shareDialog.addEventListener('close', function () {
    var back = shareTrigger && shareTrigger.isConnected && shareTrigger.getClientRects().length ? shareTrigger : routeHeaderBtn;
    if (back.getClientRects().length) back.focus();
    shareTrigger = null;
  });

  document.addEventListener('click', function (e) {
    // Share route in the route ⋯ menu (11-route-menu.js), which has
    // already closed and put focus back on its ⋯ by now.
    if (e.target.closest('[data-share-route]')) { openShare(document.activeElement); return; }
    if (e.target.closest('[data-share-close]')) { shareDialog.close(); return; }
    // A click on the backdrop lands on the <dialog> itself.
    if (e.target === shareDialog) shareDialog.close();
  });

  // The whole link, ready to copy by hand.
  shareLinkEl.addEventListener('focus', function () { shareLinkEl.select(); });

  shareCopyBtn.addEventListener('click', function () {
    copyText(shareLinkEl.value).then(function () {
      shareCopyBtn.textContent = 'Copied';
    }, function () {
      // No clipboard: select the link so Ctrl/Cmd+C does it.
      shareLinkEl.focus();
      shareCopyBtn.textContent = 'Press Ctrl+C';
    }).then(function () {
      clearTimeout(shareCopyTimer);
      shareCopyTimer = setTimeout(function () { shareCopyBtn.textContent = 'Copy link'; }, 2200);
    });
    if (typeof window.gtag === 'function') {
      try { window.gtag('event', 'share_route', { route_length: route.length }); } catch (err) { /* analytics never breaks the app */ }
    }
  });

  // Called from renderRoute(): no route ⋯ for an empty route (nothing to
  // share), and the restore offer goes once the route has been changed.
  function renderShare() {
    Array.prototype.forEach.call(routeMoreBtns, function (btn) { btn.classList.toggle('hidden', route.length === 0); });
    if (previousRoute && sharedNoticeEl.hidden === false && sharedRouteKey !== route.join('|')) {
      previousRoute = null;
      sharedNoticeEl.hidden = true;
    }
  }

  var sharedRouteKey = null;
  if (previousRoute) {
    sharedRouteKey = route.join('|');
    sharedNoticeEl.hidden = false;
  }

  document.getElementById('restoreRouteBtn').addEventListener('click', function () {
    if (!previousRoute) return;
    route = previousRoute;
    previousRoute = null;
    sharedNoticeEl.hidden = true;
    persist(); renderRoute(); renderList(); refreshPopToggles();
  });
