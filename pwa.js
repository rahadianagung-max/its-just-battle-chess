/* ==========================================================================
   pwa.js — pasang game sebagai aplikasi: tombol di menu awal, tautan /pasang,
   petunjuk untuk HP yang tidak punya tombol pasang otomatis, service worker.
   ========================================================================== */
(function (w) {
"use strict";
const $ = id => document.getElementById(id), ua = navigator.userAgent, KEY = "chibi_chess_app";
const ios = /iPhone|iPad|iPod/.test(ua) || /Macintosh/.test(ua) && navigator.maxTouchPoints > 1, android = /Android/.test(ua);
const inApp = /FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|; wv\)/.test(ua);   // browser di dalam aplikasi lain tidak bisa memasang
const inside = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const SHARE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 6.5 12 3l4 3.5M7 10H5v11h14V10h-2"/></svg>';
const LINK = location.origin + (LANG === "en" ? "/catur?pasang=1&lang=en" : "/pasang");
let had = false; try { had = localStorage.getItem(KEY) === "1"; } catch (e) {}
const remember = v => { had = v; try { v ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch (e) {} };

function steps() {
  if (inApp) return [T`Ketuk menu <b>⋮</b> atau <b>•••</b> di pojok layar.`, T`Pilih <b>Buka di ${ios ? "Safari" : "Chrome"}</b>, atau salin tautan di bawah dan buka di sana.`, T("Ketuk <b>Pasang aplikasi</b> lagi.")];
  if (ios) return [T`Ketuk <b>Bagikan</b> ${SHARE}. Kalau tidak terlihat, ketuk <b>•••</b> dulu.`, T("Gulir, lalu pilih <b>Tambah ke Layar Utama</b> (Add to Home Screen)."), T("Ketuk <b>Tambah</b> (Add).")];
  if (android) return [T("Ketuk menu <b>⋮</b> di pojok browser."), T("Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>."), T("Ketuk <b>Instal</b>. Ikonnya muncul di layar utama.")];
  return [T("<b>Di HP:</b> salin tautan di bawah, kirim ke HP-mu, lalu buka."), T("<b>Di komputer:</b> pakai Chrome atau Edge, lalu klik ikon pasang di ujung kolom alamat.")];
}
function draw() {
  $("bApp").hidden = inside || had && !w.installEvent;
  $("paNow").hidden = !w.installEvent; $("paSteps").hidden = !!w.installEvent;
}
function show() { $("paSteps").innerHTML = steps().map(s => `<li>${s}</li>`).join(""); draw(); if (!$("dApp").open) $("dApp").showModal(); }
async function install() {
  const e = w.installEvent; if (!e) return show();
  w.installEvent = null;   // hanya bisa dipakai sekali
  try { await e.prompt(); if ((await e.userChoice).outcome === "accepted") { remember(true); if ($("dApp").open) $("dApp").close(); } } catch (x) { show(); }
  draw();
}

w.addEventListener("installready", () => { remember(false); draw(); });
w.addEventListener("appinstalled", () => { w.installEvent = null; remember(true); if ($("dApp").open) $("dApp").close(); draw(); });
$("bApp").onclick = $("paNow").onclick = install;
$("paCopy").onclick = () => navigator.clipboard.writeText(LINK).then(() => { $("paCopy").textContent = T("✓ Tautan disalin"); }, () => { $("paCopy").textContent = LINK; });
draw();

w.ChessApp = {
  show, needed: ios && !inside,   // iPhone hanya memberi notifikasi ke aplikasi yang sudah dipasang
  // Tautan /pasang: langsung buka petunjuk pasang di atas menu
  start() {
    if (!new URLSearchParams(location.search).has("pasang")) return;
    history.replaceState(null, "", location.pathname); if (!inside) show();
  },
};
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
})(window);
