const bundles = [];
const cacheName = "folio-v1";
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((c) =>
        c.addAll([
          ...bundles,
          "/",
          "/grain.svg",
          "/folio-mincho.woff2",
          "/icon.svg",
          "/manifest.webmanifest",
        ]),
      ),
  ),
);
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method === "GET" && new URL(r.url).origin === location.origin)
    e.respondWith(
      fetch(r)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(cacheName).then((c) => c.put(r, copy));
          }
          return res;
        })
        .catch(() => caches.match(r)),
    );
});
