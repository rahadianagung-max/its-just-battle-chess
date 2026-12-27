/* ==========================================================================
   tour.js — turnamen: daftar, buat, halaman turnamen (bagan / klasemen), dan
   kabar giliran. Bagan dihitung server: supabase/migrations/27_….
   Dipakai game.js dan duel.js lewat window.ChessTour.
   ========================================================================== */
(function (w) {
"use strict";
const Net = w.ChessNet, Rank = w.ChessRank, Duel = w.ChessDuel, $ = id => document.getElementById(id), ROOMS = "chibi_chess_tour_rooms";
const { el, btn, isNew, tell } = Duel;
let ui = null, cur = null, data = null, ready = false, sig = "", timer = 0, askNo = 0, listNo = 0;

// Room turnamen yang pernah dimasuki, supaya sesudah partai bisa kembali ke turnamennya
let rooms = []; try { rooms = JSON.parse(localStorage.getItem(ROOMS)) || []; } catch (e) {}
const keep = (room, tour) => { rooms = rooms.filter(x => x[0] !== room).concat([[room, tour]]).slice(-10); try { localStorage.setItem(ROOMS, JSON.stringify(rooms)); } catch (e) {} };

const call = (fn, a) => Net.rpc(fn, Object.assign({ p_player: Rank.token }, a));
const seen = v => $("dMenu").open && !$("dMenu").querySelector(`[data-v="${v}"]`).hidden;
const kindName = k => k === "cup" ? T("🏆 Sistem gugur") : T("📊 Liga");
const span = s => s >= 86400 && s < 129600 ? T("1 hari") : s >= 86400 ? T`${Math.round(s / 86400)} hari` : s >= 3600 ? T`${Math.round(s / 3600)} jam` : T`${Math.max(1, Math.ceil(s / 60))} menit`;
const link = code => location.origin + "/catur?tour=" + code + (LANG === "en" ? "&hl=en" : "");

const M = w.ChessTour = {
  init(o) { ui = o; },
  of: room => (rooms.find(x => x[0] === room) || [])[1],
  list, show,
  // wait = langsung siap main (dari kabar "lawanmu sudah menunggu")
  open(code, wait) {
    if (code !== cur) { cur = code; data = null; sig = ""; }
    ready = !!wait && !ui.playing();
    if (!Rank.token && Rank.returning) return;   // dibuka lewat onReady begitu akunnya ada
    if (!Rank.token) { history.replaceState(null, "", "/catur?tour=" + code); ui.toast(T("Daftar atau masuk dulu untuk membuka turnamen ini."), 4000); }
    ui.menu("tour");
  },
  account() { data = null; ready = false; sig = ""; },
  count(n) { const k = new Set((n && n.todo || []).map(x => x.code)).size; $("tNum").textContent = k || ""; $("tNum").hidden = !k; },

  /* Kabar dari kotak masuk (duel.js): lawan sudah di papan, lawan menunggu, giliran baru, turnamen selesai */
  async news(n) {
    if (!n) return;
    const turn = x => x.kind === "league" ? x.code : x.id, all = n.todo;
    if (seen("tour")) { for (const x of all) if (x.code === cur && isNew({ id: turn(x) })) tell(turn(x)); return; }
    const live = all.find(x => x.live && isNew({ id: "l" + x.id })), wait = all.find(x => !x.live && x.ready && isNew({ id: "r" + x.id })), next = all.find(x => !x.live && isNew({ id: turn(x) }));
    const x = live || wait || next;
    if (!x) {
      const d = n.done.find(y => isNew({ id: "d" + y.code })); if (!d) return;
      tell("d" + d.code); ui.toast(!d.winner ? T`Turnamen ${d.name} selesai.` : d.me ? T`Kamu juara ${d.name}! 🏆` : T`${d.winner} juara ${d.name}! 🏆`, 5000); return;
    }
    if (live) tell("l" + x.id); if (live || wait) tell("r" + x.id); if (isNew({ id: turn(x) })) tell(turn(x));
    ui.sound();
    const head = live ? T`${x.foe} sudah di papan! ⚔️` : wait ? T`${x.foe} siap main! ⚔️` : T`Giliranmu di ${x.name} 🏆`;
    if (ui.busy()) return ui.toast(head + " " + T("Buka Menu, lalu Turnamen."), 5000);
    const text = live ? T`Turnamen ${x.name}. Langkah pertama paling lambat 3 menit.` : wait ? T`Dia menunggumu di turnamen ${x.name}.` : x.kind === "league" ? T("Liga sudah dimulai. Kamu bisa melawan siapa pun yang sedang siap.") : T`Lawanmu: ${x.foe}.`;
    if (await ui.ask(head, text, live || wait ? T("Main sekarang") : T("Lihat"), T("Nanti"))) M.open(x.code, live || wait);
  },
};

// ── Daftar turnamen ────────────────────────────────────────────────────────
async function list() {
  const no = ++listNo, box = $("tList"), say = (t, ...x) => { box.textContent = ""; box.append(el("p", "mut mid", t), ...x); };
  if (!box.children.length) say(T("Memuat…"));
  let d; try { d = await call("chess_tours"); } catch (e) { if (no === listNo) say(e.message, btn(T("Coba lagi"), "", list)); return; }
  if (no !== listNo) return;
  if (!d.length) return say(T("Belum ada turnamen. Buat yang pertama, lalu ajak minimal 3 teman!"));
  box.textContent = "";
  for (const [g, head] of [["mine", T("Turnamenmu")], ["open", T("Pendaftaran dibuka")], ["done", T("Baru selesai")]]) {
    const xs = d.filter(x => x.g === g); if (!xs.length) continue;
    box.append(el("h3", "", head));
    for (const x of xs) {
      const b = el("button", "rr op"), t = el("div"); b.type = "button"; b.onclick = () => M.open(x.code);
      t.append(el("b", "", x.name), el("small", "", `${ui.time(x.base, x.inc)} · ${x.status === "open" ? T`${x.n}/${x.max} pemain` : x.status === "playing" ? T`${x.n} pemain, sedang berjalan` : x.winner ? T`Juara: ${x.winner}` : T("Selesai tanpa juara")}`));
      b.append(el("span", "no", x.kind === "cup" ? "🏆" : "📊"), t, el("span", x.todo ? "nb" : "mut", x.todo ? T("Main") : "›")); box.append(b);
    }
  }
}

// ── Buat ───────────────────────────────────────────────────────────────────
for (const g of $("iTime").querySelectorAll("optgroup")) if (![...g.children].some(o => o.value.startsWith("0|"))) $("nTime").append(g.cloneNode(true));   // turnamen wajib pakai jam
$("nTime").value = "300|0";
const explain = () => { $("nHelp").textContent = $("fTour").kind.value === "cup" ? T("Kalah langsung gugur. 4 sampai 16 pemain, cocok untuk acara singkat.") : T("Semua bertemu semua dan poin terbanyak juara. 4 sampai 8 pemain."); };
$("fTour").querySelectorAll('[name="kind"]').forEach(x => { x.onchange = explain; }); explain();
$("fTour").onsubmit = async e => {
  e.preventDefault(); const f = e.target, go = $("nGo"), err = $("nErr"), [base, inc] = $("nTime").value.split("|").map(Number);
  go.disabled = true; err.hidden = true;
  try {
    const d = await call("chess_tour_new", { p_name: $("nName").value, p_kind: f.kind.value, p_base: base, p_inc: inc, p_limit: +$("nLimit").value });
    cur = d.code; data = null; sig = ""; ready = false; take(d); $("nName").value = ""; ui.menu("tour"); ui.toast(T("Turnamen dibuat! Sekarang ajak pemainnya."), 3500);
  } catch (x) { err.textContent = x.message; err.hidden = false; }
  go.disabled = false;
};

// ── Halaman turnamen ───────────────────────────────────────────────────────
function show() {
  if (/[?&]tour=/.test(location.search)) history.replaceState(null, "", "/catur");
  if (!data) { $("tName").textContent = T("Turnamen"); $("tBody").textContent = ""; $("tBody").append(el("p", "mut mid", T("Memuat…"))); }
  tick();
}
async function tick() {
  clearTimeout(timer);
  if (!seen("tour")) { ready = false; return; }
  timer = setTimeout(tick, ready ? 2500 : 4000);
  if (document.hidden) return;
  const no = ++askNo, code = cur, who = Rank.token; let d;
  try { d = await call("chess_tour", { p_code: code, p_ready: ready }); }
  catch (e) {
    if (no !== askNo || code !== cur || data && !e.server) return;
    const b = $("tBody"); b.textContent = ""; b.append(el("p", "mut mid", e.message)); sig = ""; if (e.server) clearTimeout(timer); return;
  }
  if (no === askNo && code === cur && who === Rank.token) take(d);
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && ui && seen("tour")) tick(); });

function take(d) {
  data = d;
  if (d.go && ready) return enter(d.go);
  const s = JSON.stringify([d, ready], (k, v) => k === "left" ? span(v) : v); if (s === sig) return;
  sig = s; draw(d);
}
async function enter(go) {
  ready = false; sig = ""; keep(go.code, cur);
  try { await ui.open(go.code, go.token); if (!$("dMenu").open) ui.toast(T`Lawan ${go.foe}. Langkah pertama paling lambat 3 menit!`, 4000); } catch (e) { ui.toast(e.message, 4000); tick(); }
}
const act = a => async () => { const no = ++askNo, d = await call("chess_tour_act", { p_code: cur, p_action: a }); if (no === askNo) take(d); };
function setReady(on) { if (on && ui.playing()) return ui.toast(T("Selesaikan dulu partaimu yang sedang berjalan."), 3500); ready = on; if (data) take(data); tick(); }

const roundName = (d, r) => {
  if (d.kind === "league") return T`Putaran ${r}`;
  const n = d.games.filter(g => g.r === r).length; return n === 1 ? T("Final") : n === 2 ? T("Semifinal") : n === 4 ? T("Perempat final") : T`${n * 2} besar`;
};
const NOTE = { black: T("Seri dua kali, pemegang Hitam lolos"), bye: T("Lolos otomatis"), absent: T("Menang karena lawan tidak datang"), seed: T("Tidak pernah siap bersamaan, unggulan lolos"), late: T("Tidak pernah siap bersamaan, dihitung seri"), none: T("Keduanya tidak datang") };

function match(g) {
  const x = el("div", "tm" + (g.me ? " me" : "") + (g.live ? " live" : ""));
  for (const [n, name] of [[1, g.a], [2, g.b]]) {
    const y = el("div", g.done && g.win === n ? "won" : g.done ? "lost" : ""); y.append(el("span", "", name || (g.done && g.how === "bye" ? "–" : "?")), el("i", "", !g.done ? "" : g.win === 0 ? "½" : g.win === n ? "✓" : "")); x.append(y);
  }
  const note = g.live ? T("🔴 Sedang main") : g.done ? NOTE[g.how] : g.replay ? T("Seri, main ulang dengan warna ditukar") : ""; if (note) x.append(el("small", "", note));
  return x;
}
function draw(d) {
  const b = $("tBody"), add = (...x) => b.append(...x), wide = (t, c, f) => { const x = btn(t, c, f); x.className = "btn wide " + c; return x; }, n = d.players.length; b.textContent = "";
  $("tName").textContent = d.name;
  add(el("p", "mut", `${kindName(d.kind)} · ${ui.time(d.base, d.inc)} · ` + T`batas ${span(d.limit)} per babak`));

  if (d.status === "cancelled") return add(el("p", "box", T("Turnamen ini dibatalkan pembuatnya.")));
  if (d.status === "open") {
    const short = 4 - n;
    if (!d.joined) add(n < d.max ? wide(T("✋ Ikut turnamen"), "pri", act("join")) : el("p", "box", T("Turnamen ini sudah penuh.")));
    if (d.hosting) {
      const s = wide(short > 0 ? T`Butuh ${short} pemain lagi` : T`▶️ Mulai dengan ${n} pemain`, "go", async () => { if (await ui.ask(T("Mulai turnamen?"), T`Pendaftaran ditutup dan ${n} pemain langsung diadu.`, T("Mulai"), T("Batal"))) await act("start")(); });
      s.disabled = short > 0; add(s);
    } else if (d.joined) add(el("p", "box", short > 0 ? T`Kamu sudah ikut. Butuh ${short} pemain lagi.` : T`Kamu sudah ikut. Menunggu ${d.host || "?"} memulai turnamen.`));
    const text = T`Ikut turnamen catur "${d.name}" yuk! ⚔️ (${ui.time(d.base, d.inc)}) Daftar di sini:`, row = el("div", "two"), wa = el("a", "btn", T("Ajak lewat WhatsApp"));
    wa.href = "https://wa.me/?text=" + encodeURIComponent(text + "\n" + link(d.code)); wa.target = "_blank"; wa.rel = "noopener";
    const cp = btn(T("Salin tautan"), "", () => ui.copy(link(d.code), T("Tautan turnamen disalin."))); cp.className = "btn"; row.append(wa, cp); add(row);
  }
  if (d.status === "playing") mine(d, add, wide);
  if (d.status === "done") { const c = el("div", "box mid champ"); c.append(el("div", "emo", d.winner ? "🏆" : "🤝"), el("b", "", d.winner || T("Selesai tanpa juara"))); if (d.winner) c.append(el("p", "", T`Juara ${d.name}`)); add(c); }

  if (d.table) {
    const t = el("table", "tt"), h = el("tr"); for (const x of ["#", T("Pemain"), T("M"), T("S"), T("K"), T("Poin")]) h.append(el("th", "", x)); t.append(h);
    d.table.forEach((p, i) => { const r = el("tr", p.me ? "me" : ""); for (const x of [i + 1, p.name, p.w, p.d, p.l, String(p.pts).replace(/\.0+$/, "").replace(/^0?\.5$/, "½").replace(".5", "½")]) r.append(el("td", "", x)); t.append(r); });
    add(t, el("p", "mut", T("Menang 1 poin, seri ½. Poin sama: dilihat jumlah menang, lalu mutu lawan yang dikalahkan.")));
  }
  if (d.games.length) {
    const rs = [...new Set(d.games.map(g => g.r))]; if (d.kind === "cup") rs.reverse();
    for (const r of rs) { const grid = el("div", "tms"); d.games.filter(g => g.r === r).forEach(g => grid.append(match(g))); add(el("h3", "", roundName(d, r)), grid); }
  } else {
    add(el("h3", "", T`Pemain (${n}/${d.max})`)); const l = el("div", "col pls");
    for (const p of d.players) { const x = el("div", "rr" + (p.me ? " me" : "")), t = el("div"); t.append(el("b", "", p.name + (p.me ? T(" (kamu)") : "") + (p.name === d.host ? " 👑" : ""))); x.append(el("span", "dot2" + (p.online ? " on" : "")), t, el("span", "pt", p.elo)); l.append(x); }
    add(l);
    if (d.status === "open" && d.joined) add(wide(d.hosting ? T("Aku tidak ikut main") : T("Keluar dari turnamen"), "", act("leave")));
    if (d.status === "open" && d.hosting) add(wide(T("Batalkan turnamen"), "bad", async () => { if (await ui.ask(T("Batalkan turnamen?"), T("Semua pemain yang sudah ikut dikeluarkan."), T("Ya, batalkan"))) await act("cancel")(); }));
  }
  if (d.kind === "cup" && d.status !== "done") add(el("p", "mut", T("Kalau seri, main ulang dengan warna ditukar. Kalau seri lagi, pemegang Hitam lolos.")));
  if (d.status !== "done") add(el("p", "mut", T("Lewat batas: yang tidak pernah siap dianggap kalah. Semua partai masuk peringkat.")));
}
/* Kotak giliranku */
function mine(d, add, wide) {
  if (!d.joined) return;
  if (d.go) return add(wide(T`▶️ Main lawan ${d.go.foe}`, "go", () => enter(d.go)));
  if (!d.todo.length) return add(el("p", "box", d.kind === "league" ? T("Semua partaimu selesai. Menunggu pemain lain.") : d.games.some(g => g.me && g.r === d.round && (g.win === 1 && g.a || g.win === 2 && g.b) === Rank.me.name) ? T("Kamu lolos! 🎉 Menunggu partai lain di babak ini.") : T("Perjalananmu di turnamen ini sudah selesai. Terima kasih sudah bermain!")));
  const x = el("div", "box turn"), f = d.todo[0], here = d.todo.filter(t => t.ready).map(t => t.foe);
  if (d.kind === "cup") x.append(el("strong", "", T`${roundName(d, d.round)}: lawan ${f.foe}`), el("p", "", (f.side === "w" ? T("Kamu main Putih ♔.") : T("Kamu main Hitam ♚.")) + (f.replay ? " " + T("Ini partai ulang setelah seri.") : "")));
  else x.append(el("strong", "", T`${d.todo.length} partai lagi`), el("p", "", T`Lawan: ${d.todo.map(t => t.foe).join(", ")}`));
  if (here.length && !ready) x.append(el("p", "okk", T`✅ ${here.join(", ")} sudah siap dan menunggumu!`));
  x.append(el("p", "mut", T`Batas mulai: ${span(f.left)} lagi`));
  add(x);
  if (ready) {
    const p = el("p", "mid"); p.append(el("span", "spin"), document.createTextNode(d.kind === "cup" ? T`Menunggu ${f.foe}…` : T("Menunggu lawan yang siap…")));
    add(p, el("p", "mut mid", T("Biarkan halaman ini terbuka. Partai mulai sendiri begitu kalian berdua siap.")), wide(T("Batal menunggu"), "", () => setReady(false)));
  } else add(wide(T("⚔️ Siap main"), "pri", () => setReady(true)));
}
})(window);
