/* Map Room service worker v1.10.0 — client-side cache (owner federated
   architecture, 27 Dec 2026). Cache-first for the dashboard shell and
   this webapp's catalogue slice, so the dashboard still opens when
   bucklerfamily.estate is down (Cloudflare quota) or the visitor is
   offline. Versioned cache: bump VERSION with every release; old
   caches are deleted on activate. Same-origin GET only; the shared
   header script and catalogue links stay network-only. */
"use strict";
var VERSION = "maps-v1.10.0";
var SHELL = [
  "./",
  "index.html",
  "style.css?v=1.10.0",
  "dashboard.js?v=1.10.0",
  "data/catalogue-slice.json",
  "data/parcels.geojson",
  "acreage-1939/"
];
self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      return c.addAll(SHELL).then(function () {
        /* Banner image is optional: never fail install over it. */
        return c.add("img/os1947.webp").catch(function () {});
      });
    }).then(function () { return self.skipWaiting(); })
  );
});
self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});
self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: false }).then(function (hit) {
      var network = fetch(e.request).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      /* Cache-first for speed/offline; network refreshes behind it.
         The modal as-of line tells the visitor how old the data is. */
      return hit || network;
    })
  );
});
