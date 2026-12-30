// Macht die App offline nutzbar. Wird von tools/build.py erzeugt, nicht von Hand ändern.
const CACHE = "ausschnitte-50c3678106";
const CORE = ["./", "app.js", "apple-touch-icon.png", "data.js", "dayezo.js", "emoji.js", "favicon-32.png", "fonts/fonts.css", "fonts/fredoka-latin-600-normal.woff2", "fonts/nunito-latin-600-normal.woff2", "fonts/nunito-latin-800-normal.woff2", "icon-192.png", "icon-512.png", "index.html", "lokal.js", "manifest.webmanifest", "style.css", "symbole.js"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("ausschnitte-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(e.request);
    if (res.ok) c.put(e.request, res.clone());
    return res;
  }));
});
