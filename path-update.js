/* 練耳路線 2.0.0 — service worker registration and update prompt. */
(function () {
  'use strict';
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  var banner = document.getElementById('updateBanner');
  var btn = document.getElementById('updateBtn');
  var requested = false;
  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (requested) location.reload();
  });
  navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).then(function (reg) {
    function refresh() {
      if (banner) banner.hidden = !(reg.waiting && navigator.serviceWorker.controller);
    }
    function watch(w) {
      if (w) w.addEventListener('statechange', function () { setTimeout(refresh, 50); });
    }
    watch(reg.installing);
    reg.addEventListener('updatefound', function () { watch(reg.installing); });
    refresh();
    if (btn) btn.addEventListener('click', function () {
      var w = reg.waiting;
      if (!w) return;
      requested = true;
      btn.disabled = true;
      w.postMessage({ type: 'ACTIVATE_UPDATE' });
    });
  }).catch(function () {});
})();
