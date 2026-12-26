// Offline support for the installed app. Pages come from the network first, everything else from the cache first.
const V = "mittiverse-5", CORE = ["./", "css/style.css", "manifest.webmanifest", "img/poster.jpg", "img/takoyama.webp", "vendor/three.module.min.js", "vendor/three.core.min.js", "vendor/RoundedBoxGeometry.js", ...["main", "stage", "world", "props", "util", "farms", "state", "audio", "catalogue", "text", "yatra", "desh", "bharat", "ilaka"].map(n => `js/${n}.js`), "khetra/", "khetra/style.css", "khetra/manifest.webmanifest", ...["game", "scene", "models", "rig", "data", "save"].map(n => `khetra/js/${n}.js`)];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("mittiverse-") && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const keep = r => { if (r.ok) { const c = r.clone(); caches.open(V).then(q => q.put(e.request, c)); } return r; };
  e.respondWith(e.request.mode === "navigate" ? fetch(e.request).then(keep).catch(() => caches.match(e.request).then(r => r || caches.match(e.request.url.includes("/khetra/") ? "khetra/" : "./"))) : caches.match(e.request).then(r => r || fetch(e.request).then(keep)));
});
