/* ==========================================================================
   chess/rank.js — akun pemain (email atau Google), leaderboard, dan histori partai.
   Data & perhitungan ELO ada di server (supabase/migrations/24_… dan 25_…);
   perangkat hanya menyimpan token akun. Dipakai game.js lewat window.ChessRank.
   ========================================================================== */
(function (w) {
"use strict";
const Net = w.ChessNet, KEY = "chibi_chess_account", $ = id => document.getElementById(id);
let ui = null, tab = "all", loadNo = 0;
const LOCALE = LANG === "en" ? "en-GB" : "id-ID";
let next = null;   // yang mau dilakukan pemain sebelum diminta daftar; dilanjutkan setelah punya akun
let jwt = null;    // sesi Google sementara, hanya sampai akun catur didapat

const R = w.ChessRank = {
  me: null,        // {name, email, code, elo, wins, …, ai_elo, …}; null = tamu
  token: null,
  get returning() { return !!(back && back.code); },   // baru kembali dari Google, akun masih diambil
  init(o) { ui = o; paint(); R.refresh(); if (back) googleBack(); },
  openRank, openReg,

  // Bermain wajib punya akun. false = diminta daftar dulu, lalu ui.onReady(go) dipanggil.
  need(go) { if (R.me) return true; openReg("reg"); next = go; return false; },

  /* Ambil data akun terbaru. Akun yang sudah tidak ada di server dilupakan. */
  async refresh() {
    if (!R.token) return;
    const t = R.token; let me;
    try { me = await Net.rpc("chess_me", { p_player: t }); } catch (e) { return; }
    if (t !== R.token) return;
    if (me) save(Object.assign(me, { token: t })); else { save(null); ui.toast(T("Akunmu tidak ditemukan di server. Silakan daftar atau masuk lagi."), 5000); }
  },

  // Partai lawan AI: dicatat sejak mulai, dinilai server saat selesai.
  aiStart(level, side, base, inc) {
    if (!R.token) return null;
    const p = retry(() => Net.rpc("chess_ai_start", { p_player: R.token, p_level: level, p_side: side, p_base: base, p_inc: inc }));
    const rec = { token: R.token, id: p, got: null }; p.then(id => { rec.got = id; }, () => {});
    return rec;
  },
  async aiFinish(rec, moves, result, reason, undo) {
    const id = await rec.id;
    const r = await retry(() => Net.rpc("chess_ai_finish", { p_player: rec.token, p_game: id, p_moves: moves, p_result: result, p_reason: reason, p_undo: undo }));
    R.refresh();
    return r;
  },
};

const wait = ms => new Promise(r => setTimeout(r, ms));
async function retry(fn) {   // sinyal putus dicoba lagi; penolakan server tidak
  for (let n = 0; ; n++) try { return await fn(); } catch (e) { if (e.server || n >= 3) throw e; await wait(800 * 2 ** n); }
}
function save(a) {
  R.me = a; R.token = a ? a.token : null;
  try { a ? localStorage.setItem(KEY, JSON.stringify(a)) : localStorage.removeItem(KEY); } catch (e) {}
  if (ui) paint();
}
try { const a = JSON.parse(localStorage.getItem(KEY)); if (a && a.token) { R.me = a; R.token = a.token; } } catch (e) {}

const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };
const btn = (text, cls, fn) => { const b = el("button", "btn sm " + cls, text); b.type = "button"; b.onclick = fn; return b; };
const signed = d => (d > 0 ? "+" : d < 0 ? "−" : "±") + Math.abs(d);

function paint() {
  const box = $("rMe"), a = R.me; box.textContent = "";
  if (a) {
    const t = el("div"); t.append(el("b", "", a.name), el("small", "", T`Total ${a.elo + a.ai_elo - 1200} · Online ${a.elo} · AI ${a.ai_elo}`));
    box.append(t, btn(T("Akun"), "", () => openReg("code")));
  } else {
    const t = el("div"); t.append(el("strong", "", T("Mau namamu ada di sini?")), el("small", "", T("Daftar dengan Google atau email. Partaimu ikut tercatat.")));
    box.append(t, btn(T("Daftar"), "pri", () => openReg("reg")));
  }
  ui.onAccount();
}

// ── Leaderboard & histori ──────────────────────────────────────────────────
function openRank(t) {
  if (t) tab = t;
  document.querySelector(`[name="rk"][value="${tab}"]`).checked = true;
  if (!$("dRank").open) $("dRank").showModal();
  $("dRank").scrollTop = 0; load(); R.refresh();
}
document.querySelectorAll('[name="rk"]').forEach(x => { x.onchange = () => { tab = x.value; load(); }; });

const NOTE = {
  all: T("Semua pemain terdaftar. ELO total = 1200 ditambah semua naik-turun ELO online dan lawan AI."),
  online: T("Dihitung dari partai online antara dua pemain terdaftar. Semua mulai dari ELO 1200."),
  ai: T("Dihitung dari partai lawan AI tanpa Undo. Semua mulai dari ELO 1200."),
  hist: T("50 partai terakhirmu. Yang tanpa angka ELO tidak masuk peringkat."),
};
async function load() {
  const no = ++loadNo, box = $("rList"), say = (t, ...x) => { box.textContent = ""; const p = el("p", "mut mid", t); box.append(p, ...x); };
  $("rNote").textContent = NOTE[tab];
  if (tab === "hist" && !R.token) return say(T("Daftar dulu supaya partaimu tercatat di sini."));
  say(T("Memuat…"));
  let d;
  try { d = await Net.rpc(...(tab === "hist" ? ["chess_history", { p_player: R.token }] : ["chess_top", { p_kind: tab, p_player: R.token }])); }
  catch (e) { if (no === loadNo) { const b = btn(T("Coba lagi"), "", load); b.style.alignSelf = "center"; say(e.message, b); } return; }
  if (no !== loadNo) return;
  if (tab === "hist") {
    if (!d.length) return say(T("Belum ada partai. Main satu, nanti muncul di sini."));
    box.textContent = ""; d.forEach(g => box.append(gameRow(g)));
  } else {
    if (!d.rows.length) return say(tab !== "online" ? T("Belum ada yang bermain. Jadilah yang pertama!") : T("Belum ada partai berperingkat. Ajak teman yang juga terdaftar!"));
    if (tab === "all") $("rNote").textContent = T`${d.total} pemain.` + " " + NOTE.all;
    box.textContent = ""; d.rows.forEach(r => box.append(rankRow(r)));
  }
}
function rankRow(r) {
  const x = el("div", "rr" + (r.me ? " me" : "")), t = el("div");
  t.append(el("b", "", r.name + (r.me ? T(" (kamu)") : "")), el("small", "", !(r.w + r.d + r.l) ? T("Belum bertanding") : T`${r.w + r.d + r.l} main · ${r.w} menang · ${r.d} seri · ${r.l} kalah`.replace(/(\d) | (?=·)/g, "$1\u00a0")));   // pindah baris hanya sesudah titik
  x.append(el("span", "no", ["", "🥇", "🥈", "🥉"][r.rank] || r.rank || "–"), t, el("span", "pt", r.elo));
  if (!r.me) { const b = btn("⚔️", "", () => { $("dRank").close(); ui.rival(r.name); }); b.title = T`Tantang ${r.name}`; b.setAttribute("aria-label", b.title); x.classList.add("c4"); x.append(b); }
  return x;
}
const WHY = { checkmate: T("skakmat"), stalemate: T("stalemate"), material: T("materi kurang"), repetition: T("posisi berulang"), fifty: T("50 langkah"), agreement: T("sepakat remis"), timeout: T("waktu habis"), resign: T("menyerah") };
function gameRow(g) {
  const x = el("div", "rr"), t = el("div"), when = new Date(g.at);
  t.append(el("b", "", "vs " + g.opp), el("small", "", `${{ w: T("Menang"), d: T("Seri"), l: T("Kalah") }[g.score]}, ${WHY[g.reason] || g.reason} · ${g.side === "w" ? T("Putih") : T("Hitam")} · ${when.toLocaleDateString(LOCALE, { day: "numeric", month: "short" })} ${when.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" })}`));
  const p = el("span", "pt " + (g.diff > 0 ? "up" : g.diff < 0 ? "dn" : "na"), g.rated ? signed(g.diff) : "–");
  if (!g.rated) p.title = T("Tidak masuk peringkat");
  x.append(el("span", "no", { w: "🏆", d: "🤝", l: "💥" }[g.score]), t, p);
  return x;
}

// ── Masuk dengan Google ────────────────────────────────────────────────────
// Google menolak login dari browser di dalam aplikasi ini.
const inApp = /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|; wv\)/i.test(navigator.userAgent), GKEY = "chibi_chess_google";
document.querySelectorAll(".gbox").forEach(x => {
  if (inApp) { x.append(el("p", "box", T("Mau pakai Google? Buka halaman ini di Chrome atau Safari lewat menu aplikasi ini."))); return; }
  const b = el("button", "btn wide", T("Lanjutkan dengan Google")); b.type = "button"; b.onclick = googleGo;
  b.insertAdjacentHTML("afterbegin", '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.7 7.2l7.7 6C44.4 38 47 31.8 47 24.6z"/><path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-8-6.2a24 24 0 0 0 0 21.6l8-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.4-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z"/></svg>');
  x.append(b); if (x.closest("#fLogin")) x.append(el("p", "mut", T("Daftar lewat Google? Tekan tombol di atas, tidak perlu kode.")));
  x.append(el("div", "or", T("atau pakai email")));
});
const b64 = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
async function googleGo() {
  const v = b64(crypto.getRandomValues(new Uint8Array(32))), q = new URLSearchParams(location.search), room = q.get("room"), tour = q.get("tour");
  const c = b64(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v))));
  try { localStorage.setItem(GKEY, JSON.stringify({ v, room, tour, next })); }
  catch (e) { return ui.toast(T("Browser ini memblokir penyimpanan, jadi tidak bisa memakai Google. Coba daftar dengan email."), 5000); }
  location.href = Net.googleUrl(c);
}
/* Baru kembali dari Google? Rapikan URL (kembalikan ?room= atau ?tour=) sebelum game.js membacanya. */
const back = (() => {
  const q = new URLSearchParams(location.search), code = q.get("code"), error = q.get("error"); if (!code && !error) return null;
  let s = null; try { s = JSON.parse(localStorage.getItem(GKEY)); localStorage.removeItem(GKEY); } catch (e) {}
  s = s || {}; history.replaceState(null, "", "/catur" + (/^[a-z0-9]{6}$/i.test(s.room || "") ? "?room=" + s.room : /^[a-z0-9]{6}$/i.test(s.tour || "") ? "?tour=" + s.tour : ""));
  return { code, error, v: s.v, next: s.next };
})();
async function googleBack() {
  if (back.error === "access_denied") return ui.toast(T("Masuk dengan Google dibatalkan."), 4000);
  if (!back.code || !back.v) return ui.toast(T("Masuk dengan Google belum berhasil. Coba sekali lagi."), 5000);
  ui.toast(T("Masuk dengan Google…"), 9000);
  try {
    jwt = (await Net.googleSession(back.code, back.v)).access_token;
    const a = await retry(() => Net.rpc("chess_google", {}, jwt));
    if (a.token) { googleIn(a); if (back.next) ui.onReady(back.next); return; }
    $("gName").value = a.new; openReg("name"); next = back.next; ui.toast(T("Satu langkah lagi!"));
  } catch (e) { jwt = null; ui.toast(e.status ? T("Masuk dengan Google belum berhasil. Coba sekali lagi.") : e.message, 5000); }
}
function googleIn(a) { save(a); Net.googleEnd(jwt); jwt = null; ui.toast(T`Halo, ${a.name}! 👋`); }

// ── Daftar / masuk / akun ──────────────────────────────────────────────────
function openReg(v) {
  if (v !== "code" && R.me) v = "code"; else if (v === "reg" && jwt) v = "name";
  document.querySelectorAll("#dReg [data-r]").forEach(x => { x.hidden = x.dataset.r !== v; });
  document.querySelectorAll("#dReg .err").forEach(x => { x.hidden = true; });
  if (v === "code") { $("cName").textContent = R.me.name; $("cMail").textContent = R.me.email; $("cCode").textContent = R.me.code.replace(/(.{4})/, "$1-"); $("cG").hidden = !R.me.google; }
  if (!$("dReg").open) $("dReg").showModal();
  $("dReg").scrollTop = 0; document.querySelector(`#dReg [data-r="${v}"] h2`).focus({ preventScroll: true });
}
async function submit(form, fn) {
  const b = form.querySelector(".pri"), err = form.querySelector(".err"); if (b.disabled) return;
  b.disabled = true; err.hidden = true;
  try { save(await fn()); form.reset(); if ($("dRank").open) load(); return true; }
  catch (e) { err.textContent = e.message; err.hidden = false; }
  finally { b.disabled = false; }
}
$("fReg").onsubmit = async e => {
  e.preventDefault();
  if (await submit(e.target, () => Net.rpc("chess_register", { p_name: $("rName").value, p_email: $("rMail").value }))) { ui.toast(T`Selamat datang, ${R.me.name}! 🎉`); openReg("code"); }
};
$("fLogin").onsubmit = async e => {
  e.preventDefault();
  if (await submit(e.target, () => Net.rpc("chess_login", { p_email: $("lMail").value, p_code: $("lCode").value }))) { $("dReg").close(); ui.toast(T`Halo lagi, ${R.me.name}! 👋`); }
};
$("fGoogle").onsubmit = async e => {
  e.preventDefault();
  const ok = await submit(e.target, () => Net.rpc("chess_google", { p_name: $("gName").value }, jwt).catch(x => { if (x.status === 401) { jwt = null; x.message = T("Sesi Google habis. Tutup, lalu masuk dengan Google lagi."); } throw x; }));
  if (ok) { googleIn(R.me); $("dReg").close(); }
};
$("dReg").addEventListener("close", () => { const go = next; next = null; if (go && R.me) ui.onReady(go); });
document.querySelectorAll("[data-reg]").forEach(b => { b.onclick = () => openReg(b.dataset.reg); });
$("bCopyCode").onclick = () => ui.copy(R.me.code, T("Kode masuk disalin."));
$("bOut").onclick = async () => {
  if (!await ui.ask(T("Keluar dari akun?"), R.me.google ? T("Kamu bisa masuk lagi kapan saja dengan akun Google yang sama.") : T("Untuk masuk lagi kamu butuh email dan kode masuk. Pastikan kodenya sudah disimpan."), T("Keluar"))) return;
  save(null); $("dReg").close(); if ($("dRank").open) load();
};
})(window);
