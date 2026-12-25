/* Service worker: syarat pasang sebagai aplikasi + tetap terbuka saat sinyal putus.
   Selalu ambil dari jaringan dulu, jadi versi baru langsung terpakai; salinan hanya cadangan. */
"use strict";
const CACHE = "battle-chess-1";
const FILES = ["/", "/lang.js", "/en.js", "/duel.js", "/tour.js", "/chat.js", "/engine.js", "/art.js", "/online.js", "/rank.js", "/openings.js", "/learn.js", "/pwa.js", "/game.js", "/ai.js", "/manifest.webmanifest", "/icon-192.png"];
const FONT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))));   // satu gagal tidak membatalkan yang lain
});
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith("battle-chess-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), font = FONT.test(u.href);
  if (e.request.method !== "GET" || !font && (u.origin !== location.origin || !FILES.includes(u.pathname))) return;
  const key = font ? u.href : u.pathname;   // tanpa ?room= / ?code=: rahasia tidak ikut tersimpan
  const net = () => fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy))); }
    return r;
  });
  e.respondWith(font ? caches.match(key).then(r => r || net()) : net().catch(() => caches.match(key).then(r => r || Response.error())));
});
