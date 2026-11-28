const CACHE_NAME = "travelmate-v2";

const APP_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./destinations.json",
    "./data/tripura_districts_wgs84.geojson",
    "./libs/leaflet/dist/leaflet.js",
    "./libs/leaflet/dist/leaflet.css",
    "./icon-192.png",
    "./icon-512.png"
];

// Install and cache the main app files
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(APP_FILES))
    );

    self.skipWaiting();
});

// Remove old caches
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            )
        )
    );

    self.clients.claim();
});

// Serve cached files when available
self.addEventListener("fetch", event => {

    if (event.request.method !== "GET") return;

    const url = new URL(event.request.url);

    if (url.origin !== self.location.origin) return;

    event.respondWith(
        caches.match(event.request).then(cached => {

            if (cached) return cached;

            return fetch(event.request).then(response => {

                if (response.ok) {
                    const copy = response.clone();

                    caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, copy);
                    });
                }

                return response;
            }).catch(() => {

                if (event.request.mode === "navigate") {
                    return caches.match("./index.html");
                }

            });
        })
    );
});