const CACHE = "kvadratura-v1";
const CACHE_FIRST = ["/_next/static/", "/fonts/", "/textures/", "/models/"];

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type !== "cache-urls") return;
  const urls = event.data.urls.filter(
    (url) => new URL(url).origin === self.location.origin,
  );
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.all(
          urls.map((url) =>
            cache
              .match(url)
              .then((hit) => hit || cache.add(url).catch(() => undefined)),
          ),
        ),
      ),
  );
});

const fromNetwork = async (request) => {
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
};

const networkFirst = async (request) => {
  try {
    return await fromNetwork(request);
  } catch (error) {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    throw error;
  }
};

const cacheFirst = async (request) =>
  (await caches.match(request)) ?? fromNetwork(request);

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  const immutable = CACHE_FIRST.some((prefix) =>
    url.pathname.startsWith(prefix),
  );
  event.respondWith(immutable ? cacheFirst(request) : networkFirst(request));
});
