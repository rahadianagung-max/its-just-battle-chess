/* ==========================================================================
   push.js — notifikasi HP: nyalakan / matikan di perangkat ini, dan membuka
   halaman yang tepat saat notifikasinya diketuk. Pesan dikirim server hanya
   kalau pemain sedang tidak melihat game: supabase/migrations/30_….
   Dipakai game.js dan online.js lewat window.ChessPush.
   ========================================================================== */
(function (w) {
"use strict";
const Net = w.ChessNet, Rank = w.ChessRank, KEY = "chibi_chess_push", WEEK = 7 * 864e5;
const can = "serviceWorker" in navigator && "PushManager" in w && "Notification" in w;
let ui = null, key = null, busy = false, saved = null;
try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
const save = v => { saved = v; try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY); } catch (e) {} };
const cards = document.querySelectorAll("[data-push]");

const P = w.ChessPush = {
  get on() { return !!saved && can && Notification.permission === "granted"; },
  init(o) {
    ui = o; cards.forEach(b => { b.onclick = click; });
    if (can) navigator.serviceWorker.addEventListener("message", e => { if (e.data && typeof e.data.go === "string") ui.go(new URL(e.data.go, location.origin).searchParams); });
    document.addEventListener("visibilitychange", clear); clear(); P.account();
  },
  /* Dipanggil saat dibuka dan setiap ganti akun: samakan pendaftaran di server dengan akun & bahasa sekarang */
  async account() {
    if (saved && (!Rank.token || saved.who !== Rank.me.name)) { Net.rpc("chess_push_off", { p_endpoint: saved.ep }).catch(() => {}); save(null); }   // notifikasi akun lama jangan muncul di sini
    draw(); if (!Rank.token || !can) return;
    try { key = await Net.rpc("chess_push_key", {}); } catch (e) {}
    if (key && saved && Notification.permission === "granted") try { await register(); } catch (e) {} else if (saved && Notification.permission !== "granted") save(null);
    draw();
  },
};

// Membuka game berarti kabarnya sudah dilihat
function clear() { if (can && !document.hidden) navigator.serviceWorker.getRegistration().then(r => r && r.getNotifications().then(l => l.forEach(n => n.close()))).catch(() => {}); }

function draw() {
  const pasang = !can && w.ChessApp.needed, show = Rank.me && (can ? key : pasang);
  cards.forEach(b => {
    const on = P.on, where = b.dataset.push;   // home: hanya kalau kartu "Pasang aplikasi" sedang tidak tampil; akun: juga untuk mematikan
    b.hidden = !show || on && where !== "akun" || where === "home" && (pasang || !document.getElementById("bApp").hidden);
    b.querySelector("b").textContent = on ? T("🔔 Notifikasi aktif") : T("🔔 Notifikasi");
    b.querySelector("small").textContent = pasang ? T("Di iPhone, pasang aplikasinya dulu") : on ? T("Di perangkat ini") : T("Saat ditantang atau tiba giliranmu");
    b.querySelector("i").textContent = pasang ? T("Pasang") : on ? T("Matikan") : T("Nyalakan"); b.disabled = busy;
  });
}
async function click() {
  if (!can) return w.ChessApp.show();
  if (busy) return; busy = true;
  try {
    if (P.on) { await stop(); ui.toast(T("Notifikasi dimatikan di perangkat ini.")); }
    else {
      const p = Notification.requestPermission(); draw();   // harus langsung saat tombol diketuk
      if (await p !== "granted") return ui.toast(T("Notifikasi diblokir. Izinkan lewat setelan situs di browser, lalu coba lagi."), 6000);
      await register(true); ui.toast(T("Notifikasi menyala! Pesan percobaan segera masuk 🔔"), 4000);
    }
  } catch (e) { ui.toast(e.status || e.server ? e.message : T("Notifikasi belum bisa dinyalakan. Coba lagi sebentar lagi."), 5000); }
  finally { busy = false; draw(); }
}
async function register(fresh) {
  const reg = await navigator.serviceWorker.ready, opt = { userVisibleOnly: true, applicationServerKey: key }, who = Rank.me.name, token = Rank.token;
  let s = await reg.pushManager.getSubscription();
  if (s && fresh) { await s.unsubscribe().catch(() => {}); s = null; }   // sisa pendaftaran lama bisa memakai kunci lain
  if (!s) s = await reg.pushManager.subscribe(opt);
  if (!fresh && saved && saved.ep === s.endpoint && saved.lang === LANG && Date.now() - saved.at < WEEK) return;
  const k = s.toJSON().keys, old = saved && saved.ep;
  await Net.rpc("chess_push_on", { p_player: token, p_endpoint: s.endpoint, p_p256dh: k.p256dh, p_auth: k.auth, p_lang: LANG });
  if (token !== Rank.token) return Net.rpc("chess_push_off", { p_endpoint: s.endpoint });   // keluar akun di tengah jalan
  if (old && old !== s.endpoint) Net.rpc("chess_push_off", { p_endpoint: old }).catch(() => {});
  save({ who, ep: s.endpoint, lang: LANG, at: Date.now() });
}
async function stop() {
  await Net.rpc("chess_push_off", { p_endpoint: saved.ep }); save(null);
  const reg = await navigator.serviceWorker.getRegistration(), s = reg && await reg.pushManager.getSubscription(); if (s) await s.unsubscribe().catch(() => {});
}
w.addEventListener("installready", draw); w.addEventListener("appinstalled", () => setTimeout(draw));
})(window);
