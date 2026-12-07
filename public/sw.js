// Kagoj service worker: offline support. Only caches this site's own files (never user files).
const VERSION = "kagoj-dev"; // replaced with a per-build id by scripts/postbuild.mjs
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("kagoj-") && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const immutable = url.pathname.includes("/_next/static/") || /\.(woff2?|png|svg|ico|mjs)$/.test(url.pathname);
  if (immutable) {
    e.respondWith(
      caches.open(VERSION).then(async (c) => {
        const hit = await c.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) c.put(req, res.clone());
        return res;
      }),
    );
    return;
  }
  // pages & data: network first, fall back to cache when offline
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) caches.open(VERSION).then((c) => c.put(req, res.clone()));
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match(new URL("./", self.registration.scope).href))),
  );
});

// Web Push from the updates Worker: { title, body, url }
self.addEventListener("push", (e) => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch {
    d = { body: e.data && e.data.text() };
  }
  const scope = self.registration.scope;
  e.waitUntil(
    self.registration.showNotification(d.title || "কাগজ — নতুন আপডেট", {
      body: d.body || "",
      icon: new URL("icon-192.png", scope).href,
      badge: new URL("icon-192.png", scope).href,
      data: { url: d.url || new URL("updates/", scope).href },
      tag: d.url || "kagoj-update",
    }),
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.openWindow(url));
});
