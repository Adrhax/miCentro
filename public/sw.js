const CACHE_NAME = "micentro-v2";
const BASE_URL = new URL("./", self.location.href);
const BASE_PATH = BASE_URL.pathname.replace(/\/$/, "");

const APP_SHELL = [
  "./",
  "./finanzas/",
  "./videojuegos/",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
].map((relPath) => new URL(relPath, BASE_URL).toString());

const FALLBACK_URL = new URL("./finanzas/", BASE_URL).toString();

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes("/_next/webpack-hmr")) return;

  // Network-first para navegaciones HTML, con fallback offline a caché local
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((res) => res || caches.match(FALLBACK_URL))
        )
    );
    return;
  }

  // Stale-while-revalidate para assets estáticos (soporta subruta en GitHub Pages)
  const staticPrefix = `${BASE_PATH}/_next/static/`;
  const iconsPrefix = `${BASE_PATH}/icons/`;
  const manifestPath = `${BASE_PATH}/manifest.webmanifest`;

  if (
    url.pathname.startsWith(staticPrefix) ||
    url.pathname.startsWith(iconsPrefix) ||
    url.pathname === manifestPath
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetched = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
          .catch(() => cached);
        return cached || fetched;
      })
    );
  }
});
