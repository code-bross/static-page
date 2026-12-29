// Offline support for the 2027-02 Paris·Barcelona trip page.
const SW_VERSION = "2027-02-v1";
const CORE_CACHE = "trip-2027-02-core";
const MEDIA_CACHE = "trip-2027-02-media";
const CDN_CACHE = "trip-2027-02-cdn";
const KEEP = [CORE_CACHE, MEDIA_CACHE, CDN_CACHE];
const CORE_FILES = ["./", "index.html", "data.js", "data.json", "images_base64.js", "ticket.html", "tickets_base64.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];
const CDN_HOSTS = ["unpkg.com", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CORE_CACHE);
    await Promise.all(CORE_FILES.map(u => fetch(u, { cache: "reload" })
      .then(res => res.ok && cache.put(u, res)).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("trip-2027-02-") && !KEEP.includes(key)) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

async function rangeResponse(request, cached) {
  const buf = await cached.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(request.headers.get("range") || "");
  const size = buf.byteLength;
  let start = m && m[1] ? Number(m[1]) : 0;
  let end = m && m[2] ? Number(m[2]) : size - 1;
  if (m && !m[1] && m[2]) { start = Math.max(0, size - Number(m[2])); end = size - 1; }
  end = Math.min(end, size - 1);
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": cached.headers.get("Content-Type") || "audio/mp4",
      "Content-Range": `bytes ${start}-${end}/${size}`,
      "Content-Length": String(end - start + 1),
      "Accept-Ranges": "bytes"
    }
  });
}

async function networkFirst(request, cacheKey) {
  try {
    const res = await fetch(request);
    if (res.ok) (await caches.open(CORE_CACHE)).put(cacheKey, res.clone());
    return res;
  } catch {
    const cached = await caches.match(cacheKey, { ignoreSearch: true });
    return cached || caches.match("index.html") || Response.error();
  }
}

async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const res = await fetch(request);
  if (res.ok || res.type === "opaque") (await caches.open(cacheName)).put(request, res.clone());
  return res;
}

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    if (!url.pathname.startsWith(new URL("./", self.registration.scope).pathname)) return;
    if (request.mode === "navigate") {
      event.respondWith(networkFirst(request, url.origin + url.pathname));
      return;
    }
    if (/\/audio\//.test(url.pathname)) {
      event.respondWith((async () => {
        const cached = await caches.match(url.origin + url.pathname);
        if (cached) return request.headers.has("range") ? rangeResponse(request, cached) : cached;
        return fetch(request);
      })());
      return;
    }
    if (/\.(html|js|json|webmanifest)$/.test(url.pathname)) {
      event.respondWith(networkFirst(request, url.origin + url.pathname));
      return;
    }
    event.respondWith(cacheFirst(request, MEDIA_CACHE));
    return;
  }

  if (CDN_HOSTS.includes(url.hostname)) {
    event.respondWith(cacheFirst(request, CDN_CACHE).catch(() => Response.error()));
  }
});
