// Client-side cache for Independent Review: page + its catalogue slice.
// Stale-while-revalidate: visitors see the cached dashboard instantly,
// the fresh slice replaces it in the background. Works the same on the
// main site and on the github.io fallback mirror (relative paths only).
const CACHE = "review-v1";
const ASSETS = ["./", "./index.html", "./data/review-slice.json", "./data/manifest.json"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(e.request);
    const fresh = fetch(e.request).then(r => {
      if (r.ok) cache.put(e.request, r.clone());
      return r;
    }).catch(() => hit);
    return hit || fresh;
  }));
});
