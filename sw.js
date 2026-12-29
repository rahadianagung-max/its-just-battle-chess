/* Service worker: syarat pasang sebagai aplikasi + tetap terbuka saat sinyal putus.
   Selalu ambil dari jaringan dulu, jadi versi baru langsung terpakai; salinan hanya cadangan. */
"use strict";
const CACHE = "battle-chess-2";
// "/" (halaman depan) ikut disimpan: aplikasi yang dipasang sebelum catur pindah masih dibuka dari sana, lalu diteruskan ke /catur
const FILES = ["/", "/catur", "/lang.js", "/en.js", "/duel.js", "/tour.js", "/chat.js", "/engine.js", "/art.js", "/tema.js", "/tema/pilihan.webp", "/online.js", "/rank.js", "/openings.js", "/coach.js", "/learn.js", "/review.js", "/pwa.js", "/push.js", "/game.js", "/ai.js", "/manifest.webmanifest", "/icon-192.png"];
const LAZY = ["/stockfish/stockfish.js", "/stockfish/stockfish.wasm",   // mesin game review dan gambar tema: disimpan setelah pertama kali dipakai
  "/tema/hero.webp", "/tema/hero-papan.webp", "/tema/wayang.webp", "/tema/wayang-papan.webp", "/tema/marmer.webp", "/tema/marmer-papan.webp"];
const FONT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))));   // satu gagal tidak membatalkan yang lain
});
self.addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith("battle-chess-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

// Notifikasi (push.js). Browser mewajibkan setiap pesan ditampilkan.
self.addEventListener("push", e => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || "Just Battle Chess", { body: d.body || "", tag: d.tag || "chess", renotify: true, icon: "/icon-192.png", badge: "/badge-96.png", data: d.url || "/catur" }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  // Pesan dari server masih memakai "/?room=…"; caturnya ada di /catur
  const u = new URL(e.notification.data || "/", location.origin), go = u.origin !== location.origin ? "/catur" : (u.pathname === "/" ? "/catur" : u.pathname) + u.search;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => {
    l = l.filter(x => /^\/catur\/?$/.test(new URL(x.url).pathname));   // bukan tab halaman depan atau game lain
    if (!l.length) return self.clients.openWindow(go);
    const c = l.find(x => x.focused) || l[0]; c.postMessage({ go }); return c.focus();
  }));
});

self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), font = FONT.test(u.href), path = u.pathname === "/catur/" ? "/catur" : u.pathname;
  if (e.request.method !== "GET" || !font && (u.origin !== location.origin || !FILES.includes(path) && !LAZY.includes(path))) return;
  const key = font ? u.href : path;   // tanpa ?room= / ?code=: rahasia tidak ikut tersimpan
  const net = () => fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy))); }
    return r;
  });
  if (font) return e.respondWith(caches.match(key).then(r => r || net()));
  // Ditolak server (403 pemeriksaan bot, 429, 5xx) diperlakukan seperti sinyal putus. Dua yang tetap diteruskan apa adanya:
  // pengalihan (status 0) dan 403 untuk halaman, karena halaman pemeriksaan harus tampil supaya bisa dilewati.
  const refused = r => r.status >= 400 && !(r.status === 403 && e.request.mode === "navigate");
  e.respondWith(net().then(r => refused(r) ? caches.match(key).then(c => c || r) : r, () => caches.match(key).then(c => c || Response.error())));
});
