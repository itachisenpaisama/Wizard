/* Wizard v1, Service Worker, Cache nur für diese App */
var CACHE = "wizard-v1";
var FILES = ["./", "./index.html", "./style.css", "./app.js", "./cards.js", "./rules.js", "./manifest.json", "./peerjs.min.js"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); })); });
self.addEventListener("fetch", function (e) { e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request); })); });
