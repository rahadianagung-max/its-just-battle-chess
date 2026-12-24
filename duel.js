/* ==========================================================================
   duel.js — tantangan antar pemain terdaftar: daftar pemain, kotak tantangan,
   dan kabar saat ditantang / diterima. Server: supabase/migrations/26_….
   Dipakai game.js lewat window.ChessDuel.
   ========================================================================== */
(function (w) {
"use strict";
const Net = w.ChessNet, Rank = w.ChessRank, $ = id => document.getElementById(id), KEY = "chibi_chess_duel_told";
const EMPTY = { in: [], out: [], play: [] };
let ui = null, box = EMPTY, timer = 0, askNo = 0, findT = 0, findNo = 0;

// Kabar yang sudah disampaikan, supaya tidak muncul lagi setelah halaman dimuat ulang
let told = []; try { told = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
function tell(id, on) {
  told = told.filter(x => x !== id); if (on !== false) told.push(id);
  told = told.slice(-80); try { localStorage.setItem(KEY, JSON.stringify(told)); } catch (e) {}
}
const isNew = c => !told.includes(c.id);

const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };
const btn = (text, cls, fn, label) => {
  const b = el("button", "btn sm " + cls, text); b.type = "button"; if (label) b.setAttribute("aria-label", label);
  b.onclick = async () => { b.disabled = true; try { await fn(); } catch (e) { ui.toast(e.message, 4000); if (e.server) tick(); } b.disabled = false; };
  return b;
};
const shown = () => $("dMenu").open && !$("dMenu").querySelector('[data-v="players"]').hidden;
const mySide = c => c.side === "w" ? T("Putih ♔") : c.side === "b" ? T("Hitam ♚") : T("warna acak 🎲");

const D = w.ChessDuel = {
  el, btn, isNew, tell,   // dipakai juga oleh tour.js
  init(o) { ui = o; document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); }); tick(); },
  account() { if (ui) { box = EMPTY; draw(); w.ChessTour.count(); w.ChessTour.account(); tick(); } },                 // ganti akun / keluar
  show() { $("cQ").value = ""; draw(); find(); tick(); },
  async send(name, base, inc, side) { take(await call("chess_challenge", { p_to: name, p_base: base, p_inc: inc, p_side: side })); },
  // Partai tantangan yang lawannya belum datang boleh ditinggal dulu tanpa menyerah
  park(code) { const c = box.play.find(x => x.code === code); if (c) tell(c.id, false); return !!c; },
};
const call = (fn, a) => Net.rpc(fn, Object.assign({ p_player: Rank.token }, a));

function take(d) { askNo++; if (d && d.in) { box = d; draw(); w.ChessTour.count(d.tour); } }
async function tick() {
  clearTimeout(timer); timer = setTimeout(tick, shown() ? 4000 : ui.room() ? 30000 : 15000);
  if (!Rank.token || document.hidden) return;
  const no = ++askNo, who = Rank.token; let d;
  try { d = await call("chess_inbox"); } catch (e) { return; }
  if (no !== askNo || who !== Rank.token) return;
  take(d); news();
}

/* Sampaikan kabar baru. Sedang main lawan AI atau belajar: cukup pesan singkat. Partai online tidak diganggu. */
async function news() {
  if (ui.quiet() || $("dAsk").open) return;
  const no = box.out.find(c => c.status === "declined" && isNew(c)), go = box.play.find(c => isNew(c) && (c.mine || c.online)), inn = box.in.find(isNew);
  if (no) { tell(no.id); if (!go && !inn) ui.toast(T`${no.name} menolak tantanganmu.`, 3500); }
  const c = go || inn; if (!c) return w.ChessTour.news(box.tour);
  tell(c.id); ui.sound();
  if (ui.busy()) return ui.toast(go ? T`${c.name} siap main! Buka Menu, lalu Tantang pemain.` : T`${c.name} menantangmu! Buka Menu, lalu Tantang pemain.`, 5000);
  if (go) {
    if (shown() || await ui.ask(c.mine ? T`${c.name} menerima tantanganmu! ⚔️` : T`${c.name} sudah online! ⚔️`, T`${ui.time(c.base, c.inc)} · kamu main ${mySide(c)}`, T("Main sekarang"), T("Nanti"))) ui.open(c.code, c.token).catch(e => ui.toast(e.message, 4000));
  } else if (!shown() && await ui.ask(T`${c.name} menantangmu! ⚔️`, T`${ui.time(c.base, c.inc)} · kamu main ${mySide(c)}`, T("Lihat"), T("Nanti"))) ui.menu("players");
}

function row(c, small, ...btns) {
  const x = el("div", "rr"), t = el("div"), a = el("div", "act"); a.append(...btns);
  t.append(el("b", "", c.name), el("small", "", small));
  const dot = el("span", "dot2" + (c.online ? " on" : "")); dot.title = c.online ? T("Online") : T("Sedang tidak online");
  x.append(dot, t, a); return x;
}
function draw() {
  const n = box.in.length + box.play.filter(c => c.code !== ui.room()).length, wait = box.out.filter(c => c.status === "pending");
  $("cNum").textContent = n || ""; $("cNum").hidden = !n;
  const b = $("cBox"); b.textContent = ""; b.hidden = !(box.in.length + box.play.length + wait.length);
  for (const c of box.play) b.append(row(c, T`Partai berjalan · ${ui.time(c.base, c.inc)}`, btn(T("Lanjut"), "go", () => { tell(c.id); return ui.open(c.code, c.token); })));
  for (const c of box.in) b.append(row(c, `ELO ${c.elo} · ${ui.time(c.base, c.inc)} · ${mySide(c)}`,
    btn(T("Terima"), "go", () => accept(c)), btn("✕", "bad", async () => take(await call("chess_answer", { p_id: c.id, p_action: "decline" })), T`Tolak tantangan ${c.name}`)));
  for (const c of wait) b.append(row(c, T`Menunggu jawaban · ${ui.time(c.base, c.inc)}`, btn(T("Batalkan"), "", async () => take(await call("chess_answer", { p_id: c.id, p_action: "cancel" })))));
  lock();
}
/* Yang sudah ditantang, menantang, atau sedang bermain denganmu tidak perlu ditantang lagi */
function lock() {
  const has = new Set([...box.in, ...box.play, ...box.out.filter(c => c.status === "pending")].map(c => c.name));
  $("cList").querySelectorAll("[data-n]").forEach(b => { b.disabled = has.has(b.dataset.n); });
}
async function accept(c) {
  if (!await ui.leave()) return;
  const st = await call("chess_answer", { p_id: c.id, p_action: "accept" });
  tell(c.id); ui.enter(st, st.token);
  if (!c.online) ui.toast(T`${c.name} belum online. Partainya tersimpan, dan jam baru jalan setelah kalian berdua melangkah.`, 6000);
  tick();
}

// ── Daftar pemain ──────────────────────────────────────────────────────────
async function find() {
  const no = ++findNo, q = $("cQ").value.trim(), list = $("cList"), say = (t, ...x) => { list.textContent = ""; list.append(el("p", "mut mid", t), ...x); };
  if (!list.children.length) say(T("Memuat…"));
  let d; try { d = await call("chess_find", { p_q: q }); }
  catch (e) { if (no === findNo) say(e.message, btn(T("Coba lagi"), "", find)); return; }
  if (no !== findNo) return;
  if (!d.length) return say(q ? T("Tidak ada pemain dengan nama itu.") : T("Belum ada pemain lain. Ajak temanmu mendaftar!"));
  list.textContent = "";
  for (const p of d) {
    const b = btn(T("⚔️ Tantang"), "pri", null, T`Tantang ${p.name}`); b.dataset.n = p.name; b.onclick = () => ui.rival(p.name);
    list.append(row(p, `ELO ${p.elo}` + (p.online ? " · " + T("Online") : ""), b));
  }
  lock();
}
$("cQ").oninput = () => { clearTimeout(findT); findT = setTimeout(find, 300); };
})(window);
