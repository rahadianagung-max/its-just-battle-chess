/* ==========================================================================
   chess/game.js — alur permainan & tampilan Just Battle Chess.
   Aturan: engine.js · gambar/suara: art.js · AI: ai.js (worker) · online: online.js
   Akun, leaderboard, histori: rank.js · belajar opening: learn.js + openings.js
   Game review: review.js + coach.js (penilai: stockfish/)
   Warna di dalam kode: 1 = putih, -1 = hitam.
   ========================================================================== */
(function () {
"use strict";
const E = window.ChessEngine, { pieceSVG, SoundFX, battle } = window.ChessArt, Net = window.ChessNet, Rank = window.ChessRank, Learn = window.ChessLearn, Duel = window.ChessDuel, Tour = window.ChessTour, Chat = window.ChessChat, Push = window.ChessPush, Review = window.ChessReview;
const $ = id => document.getElementById(id);
const LS = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem("chibi_chess_" + k)); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("chibi_chess_" + k, JSON.stringify(v)); } catch (e) {} },
};
const cc = c => c === 1 ? "w" : "b", sideOf = s => s === "w" ? 1 : s === "b" ? -1 : 0, warna = c => c === 1 ? T("Putih") : T("Hitam");
const PNAME = ["", T("pion"), T("kuda"), T("gajah"), T("benteng"), T("ratu"), T("raja")], PVAL = [0, 1, 3, 3, 5, 9, 0], GLYPH = ["", "♟", "♞", "♝", "♜", "♛", "♚"];
const timeName = (b, i) => { const v = b + "|" + i, o = [...$("iTime").options].find(x => x.value === v); return o ? o.textContent : b / 60 + "+" + i; };
const calm = matchMedia("(prefers-reduced-motion: reduce)");

// ── Data di perangkat ──────────────────────────────────────────────────────
const stats = Object.assign({ elo: 1200, wins: 0, draws: 0, losses: 0 }, LS.get("stats", {}));
let friends = LS.get("friends", []);
if (!Array.isArray(friends)) friends = [];
let myId = LS.get("player_id", "");
if (!myId) {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  myId = "CHIBI-" + [...crypto.getRandomValues(new Uint8Array(6))].map(x => abc[x % 32]).join("");
  LS.set("player_id", myId);
}
const seats = LS.get("seats", {});   // kode room → token kursi, supaya bisa kembali setelah refresh
function saveSeat(code, token) {
  delete seats[code]; if (token) seats[code] = token;
  const ks = Object.keys(seats); while (ks.length > 8) delete seats[ks.shift()];
  LS.set("seats", seats);
}

// ── Keadaan permainan ──────────────────────────────────────────────────────
const S = {
  mode: "ai", elo: 1200, me: 1, game: new E.Game(), hist: [], over: null, busy: false, usedUndo: false,
  sel: -1, hints: [], pre: null, flip: false, base: 0, inc: 0, ms: { 1: 0, "-1": 0 }, at: 0, started: false,
};
let net = null;       // {room, code, token, st, gameNo, pending, link}
let stopFx = () => {};   // menghentikan animasi makan bidak yang sedang jalan
let gen = 0;          // naik setiap papan diganti; animasi lama yang selesai belakangan diabaikan

// ── Pesan ──────────────────────────────────────────────────────────────────
let toastT, shoutT;
function toast(text, ms) {
  const t = $("toast"); t.textContent = text;
  try { t.hidePopover(); } catch (e) {} try { t.showPopover(); } catch (e) {}
  clearTimeout(toastT); toastT = setTimeout(() => { try { t.hidePopover(); } catch (e) {} }, ms || 2600);
}
function shout(text) { const s = $("shout"); s.hidden = true; s.textContent = text; void s.offsetWidth; s.hidden = false; clearTimeout(shoutT); shoutT = setTimeout(() => s.hidden = true, 1100); }
const open = id => { if (!$(id).open) $(id).showModal(); }, close = id => { if ($(id).open) $(id).close(); };
let askDone = null;
function ask(title, text, yes, no) {
  $("aT").textContent = title; $("aP").textContent = text; $("aYes").textContent = yes; $("aNo").textContent = no || T("Batal"); $("aYes").className = "btn " + (no ? "go" : "badf"); open("dAsk");
  return new Promise(r => { askDone = r; });
}
$("aYes").onclick = () => { const f = askDone; askDone = null; close("dAsk"); if (f) f(true); };
$("aNo").onclick = () => close("dAsk");
$("dAsk").addEventListener("close", () => { const f = askDone; askDone = null; if (f) f(false); });
async function copy(text, ok) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) {
    const t = document.createElement("textarea"), host = document.querySelector("dialog[open]") || document.body;
    t.value = text; host.appendChild(t); t.select(); const done = document.execCommand("copy"); t.remove();
    if (!done) return toast(T("Gagal menyalin. Tekan lama tautannya untuk menyalin."));
  }
  toast(ok);
}

// ── Papan ──────────────────────────────────────────────────────────────────
const cells = {};
function buildGrid() {
  const g = $("grid"); g.textContent = "";
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
    const rr = S.flip ? 7 - r : r, cf = S.flip ? 7 - c : c, s = rr * 16 + cf, el = document.createElement("button");
    el.type = "button"; el.dataset.s = s; el.tabIndex = r === 7 && c === 0 ? 0 : -1;
    if (c === 0) el.insertAdjacentHTML("beforeend", `<small class="rk">${8 - rr}</small>`);
    if (r === 7) el.insertAdjacentHTML("beforeend", `<small class="fl">${"abcdefgh"[cf]}</small>`);
    cells[s] = { el, piece: 0, dark: (rr + cf) % 2 === 1 };
    g.appendChild(el);
  }
}
$("grid").addEventListener("click", e => { const b = e.target.closest("button"); if (b) tap(+b.dataset.s); });
$("grid").addEventListener("keydown", e => {
  const d = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!d) return;
  const all = [...$("grid").children], i = all.indexOf(document.activeElement), n = i + d;
  e.preventDefault(); if (i < 0 || n < 0 || n > 63 || (Math.abs(d) === 1 && n >> 3 !== i >> 3)) return;
  all[i].tabIndex = -1; all[n].tabIndex = 0; all[n].focus();
});
function drawBoard() {
  const b = S.game.b, chk = S.game.check() ? S.game.king[S.game.turn] : -1, last = S.hist[S.hist.length - 1];
  for (const k in cells) {
    const s = +k, c = cells[s], p = b[s], hint = S.hints.find(m => E.to(m) === s);
    if (c.piece !== p || c.pc && !S.busy && c.pc.classList.contains("ko")) {
      if (c.pc) { c.pc.remove(); c.pc = null; }
      if (p) { c.pc = document.createElement("div"); c.pc.className = "pc"; c.pc.innerHTML = pieceSVG(p > 0 ? "w" : "b", E.LET[Math.abs(p)]); c.el.appendChild(c.pc); }
      c.piece = p;
    }
    c.el.className = "sq" + (c.dark ? " d" : "") + (last && (last.from === s || last.to === s) ? " last" : "") + (chk === s ? " chk" : "") +
      (S.pre && (S.pre.from === s || S.pre.to === s) ? " pre" : "") + (S.sel === s ? " sel" : "") + (hint !== undefined ? E.flag(hint) & E.CAP ? " cap" : " dot" : "");
    c.el.setAttribute("aria-label", E.name(s) + (p ? ", " + T`${PNAME[Math.abs(p)]} ${warna(Math.sign(p)).toLowerCase()}` : "") + (hint !== undefined ? T(", bisa ke sini") : ""));
  }
}
function slide(a, b) {
  const pc = cells[b].pc; if (!pc || calm.matches || document.hidden) return;
  const x = cells[a].el.getBoundingClientRect(), y = cells[b].el.getBoundingClientRect();
  cells[b].el.style.zIndex = 4;
  pc.animate([{ transform: `translate(${x.left - y.left}px,${x.top - y.top}px)` }, { transform: "none" }], { duration: 190, easing: "ease-out" }).finished.catch(() => {}).then(() => { cells[b].el.style.zIndex = ""; });
}

// ── Bilah pemain, jam, riwayat, status ─────────────────────────────────────
function nameOf(c) {
  if (S.mode === "local") return warna(c);
  if (S.mode === "ai") return c === S.me ? T("Kamu") : `AI (${S.elo})`;
  const st = net && net.st, n = st && st[cc(c)];
  return (n || T("Menunggu lawan…")) + (c === S.me ? T(" (kamu)") : "");
}
function left(c) {
  const run = S.started && !S.over && !S.busy && S.base && S.hist.length >= 2 && S.game.turn === c;
  return Math.max(0, S.ms[c] - (run ? performance.now() - S.at : 0));
}
function fmt(ms) {
  if (!S.base) return "∞";
  if (ms < 10000) return "0:0" + (Math.floor(ms / 100) / 10).toFixed(1);
  const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}
function drawClocks() {
  for (const [id, c] of [["plTop", S.flip ? 1 : -1], ["plBot", S.flip ? -1 : 1]]) {
    const el = $(id).querySelector(".clk"), ms = left(c), t = fmt(ms);
    if (el.textContent !== t) el.textContent = t;
    el.classList.toggle("low", !!S.base && ms < 20000 && !S.over);
  }
}
function drawBars() {
  const lost = { 1: [], "-1": [] };
  for (const h of S.hist) if (h.cap) lost[h.c].push(h.cap);
  const sum = a => a.reduce((x, p) => x + PVAL[p], 0), diff = sum(lost[1]) - sum(lost[-1]);
  for (const [id, c] of [["plTop", S.flip ? 1 : -1], ["plBot", S.flip ? -1 : 1]]) {
    const el = $(id), adv = diff * c;
    el.classList.toggle("w", c === 1); el.classList.toggle("on", S.started && !S.over && S.game.turn === c);
    const av = el.querySelector(".ava"); if (av.dataset.c !== String(c)) { av.dataset.c = c; av.innerHTML = pieceSVG(cc(c), "k"); }
    const elo = S.mode === "online" ? net && net.st[cc(c) + "_elo"] : S.mode === "ai" && c === S.me && Rank.me && Rank.me.ai_elo;
    el.querySelector("b").textContent = nameOf(c) + (elo ? ` · ${elo}` : "");
    const caps = el.querySelector(".caps"); caps.textContent = lost[c].slice().sort((a, b) => PVAL[b] - PVAL[a]).map(p => GLYPH[p]).join("");
    if (adv > 0) { const i = document.createElement("i"); i.textContent = "+" + adv; caps.appendChild(i); }
  }
}
function drawHist() {
  if (Review.walking) return;   // riwayat langkah sedang dipakai game review
  const h = $("hist"); h.textContent = "";
  if (!S.hist.length) { const p = document.createElement("p"); p.className = "mut"; p.textContent = T("Belum ada langkah."); h.appendChild(p); return; }
  const ol = document.createElement("ol");
  for (let i = 0; i < S.hist.length; i += 2) {
    const li = document.createElement("li");
    for (const t of [i / 2 + 1 + ".", S.hist[i].san, S.hist[i + 1] ? S.hist[i + 1].san : ""]) { const s = document.createElement("span"); s.textContent = t; li.appendChild(s); }
    ol.appendChild(li);
  }
  h.appendChild(ol); h.scrollTop = h.scrollHeight;
}
let statKey = "";
function drawStatus() {
  const st = net && net.st, el = $("stat"); let text, btns = [];
  const foe = st && S.me ? st[cc(-S.me)] || T("Lawan") : "";
  if (!S.started) text = net ? T("Menunggu lawan bergabung…") : T("Pilih mode permainan di Menu.");
  else if (S.over) { text = S.over.title; if (canReview()) btns = [[T("🎓 Game review"), Review.open, "pri"]]; }
  else if (S.mode === "online") {
    const away = S.me && st[cc(-S.me) + "_away"];
    if (net.link === false) text = T("📡 Menyambung ulang…");
    else if (st.draw_offer && S.me && st.draw_offer !== cc(S.me)) { text = T`🤝 ${foe} menawarkan remis`; btns = [[T("Terima"), () => act("draw_accept"), "go"], [T("Tolak"), () => act("draw_decline"), ""]]; }
    else if (!S.me) text = T`👀 Kamu menonton. Giliran ${nameOf(S.game.turn)}`;
    else if (S.game.turn === S.me) text = S.hist.length ? T("Giliranmu!") : away > 40 ? T`💤 ${foe} belum di sini. Kamu boleh jalan duluan.` : T("Lawan sudah siap. Kamu jalan duluan!");
    else text = away > 40 ? T`💤 ${foe} sedang tidak di halaman ini` : st.draw_offer ? T`Tawaran remis terkirim. Giliran ${foe}` : T`Giliran ${foe}…`;
  } else if (S.mode === "ai") text = S.game.turn === S.me ? T("Giliranmu!") : T("AI sedang berpikir…");
  else text = T`Giliran ${warna(S.game.turn)}`;
  if (S.started && !S.over && S.game.check()) text = "SKAK! " + text;
  if (statKey !== text) {
    statKey = text; el.textContent = ""; const s = document.createElement("span"); s.textContent = text; el.appendChild(s);
    for (const [t, f, k] of btns) { const b = document.createElement("button"); b.className = "btn sm " + k; b.textContent = t; b.onclick = f; el.appendChild(b); }
  }
  const play = S.started && !S.over, mine = play && (S.mode !== "online" || S.me);
  $("bUndo").hidden = S.mode === "online"; $("bUndo").disabled = !play || !S.hist.length; $("bDraw").disabled = !mine || S.hist.length < 2; $("bResign").disabled = !mine;
  document.title = (document.hidden && S.mode === "online" && play && S.me === S.game.turn ? T("● Giliranmu! ") : "") + (play ? "Just Battle Chess" : T("Just Battle Chess: Main Catur Online Gratis Lawan Teman"));
}
function draw() { drawBoard(); drawBars(); drawClocks(); drawHist(); drawStatus(); }

// ── Partai lawan AI yang belum selesai ─────────────────────────────────────
// Disimpan di perangkat setiap langkah, supaya bisa dilanjutkan setelah aplikasi tertutup.
// done = sudah selesai tapi hasilnya belum diterima server (sinyal putus).
let saving = null;   // pengiriman hasil yang sedang berjalan
function savedAI() { const g = LS.get("ai_save", null); return g && Rank.me && g.who === Rank.me.name && Array.isArray(g.moves) ? g : null; }
function dropSave(key) { const g = LS.get("ai_save", null); if (g && (key == null || g.key === key)) LS.set("ai_save", null); }
function keepAI(done) {
  if (S.mode !== "ai" || !S.started || S.over && !done || !Rank.me) return;
  if (!done && S.hist.length < 2) return dropSave(S.key);
  LS.set("ai_save", {
    key: S.key, who: Rank.me.name, id: S.rec && S.rec.got || null, elo: S.elo, me: S.me, base: S.base, inc: S.inc, undo: S.usedUndo, practice: S.practice, done: done || null,
    moves: S.hist.map(h => h.uci), ms: [left(1), left(-1)], at: S.base ? S.hist.map(h => [h.ms[1], h.ms[-1]]) : null,
  });
}
function sendAI(g, result, reason) { return Rank.aiFinish({ token: Rank.token, id: g.id }, g.moves, result, reason, g.undo); }
/* Partai AI baru menggantikan yang lama: yang sudah berjalan dihitung menyerah. false = batal. */
async function dropAI() {
  keepAI();
  const soon = p => Promise.race([p, new Promise(r => setTimeout(r, 4000))]).catch(() => {});   // server lambat tidak menahan partai baru
  if (saving) await soon(saving);
  const g = savedAI(); if (!g) return true;
  if (g.done) { if (g.id) await soon(sendAI(g, g.done.result, g.done.reason)); }
  else if (!g.practice && !g.undo && g.moves.length >= 4) {
    if (!await ask(T("Tinggalkan partai lama?"), T`Partaimu lawan AI level ${g.elo} belum selesai. Kalau mulai yang baru, kamu dianggap menyerah dan ELO bisa turun.`, T("Ya, mulai baru"))) return false;
    if (g.id) await soon(sendAI(g, cc(-g.me), "resign"));
  }
  dropSave(g.key); return true;
}
function drawResume() {
  const g = savedAI(), b = $("bResAI"); b.hidden = !g || !!g.done || !!net || S.mode === "ai" && S.started && !S.over;
  if (!b.hidden) b.textContent = T`▶️ Lanjut lawan AI ${g.elo} · langkah ${Math.ceil(g.moves.length / 2)}`;
}
$("bResAI").onclick = async () => {
  if (!Rank.need("home") || !await mayLeave()) return;
  const g = savedAI(); if (!g || g.done) return drawResume();
  reset({ mode: "ai", me: g.me, base: g.base, inc: g.inc, elo: g.elo, flip: g.me === -1, practice: g.practice, usedUndo: g.undo, key: g.key,
    rec: g.practice ? null : g.id ? { token: Rank.token, id: g.id, got: g.id } : Rank.aiStart(g.elo, cc(g.me), g.base, g.inc) });
  for (const [i, u] of g.moves.entries()) {
    const m = S.game.parse(u); if (m === null) break;
    if (g.at) S.ms = { 1: g.at[i][0], "-1": g.at[i][1] };
    play(m, { remote: true, quick: true });
  }
  S.ms = { 1: g.ms[0], "-1": g.ms[1] }; S.at = performance.now();
  close("dMenu"); draw(); keepAI(); toast(T`Lanjut lawan AI level ${S.elo}!`); aiTurn();
};
async function sendLate() {   // hasil yang dulu gagal terkirim
  const g = savedAI(); if (!g || !g.done || saving) return;
  if (!g.id) return dropSave(g.key);
  saving = sendAI(g, g.done.result, g.done.reason);
  try { await saving; dropSave(g.key); toast(T("Hasil partaimu lawan AI yang tadi sudah tercatat.")); } catch (e) { if (e.server) dropSave(g.key); }
  saving = null;
}
addEventListener("pagehide", () => keepAI());
addEventListener("online", sendLate);

// ── Mulai / ulang papan ────────────────────────────────────────────────────
function reset(o) {
  Review.leave(); keepAI(); gen++; Object.assign(S, { key: Date.now(), game: new E.Game(), hist: [], over: null, busy: false, usedUndo: false, practice: false, rec: null, sel: -1, hints: [], pre: null, started: true }, o);
  S.ms = { 1: S.base * 1000, "-1": S.base * 1000 }; S.at = performance.now();
  stopFx(); $("frame").classList.remove("shake"); close("dOver"); close("dPromo");
  document.body.classList.toggle("learn", S.mode === "learn"); if (S.mode !== "learn") Learn.leave();
  if (S.mode === "ai" && S.started && !S.practice && !S.rec) S.rec = Rank.aiStart(S.elo, cc(S.me), S.base, S.inc);
  buildGrid(); draw();
}
function startLocal(mode, side) {
  const [base, inc] = $("iTime").value.split("|").map(Number), me = mode === "local" ? 0 : side === "r" ? (Math.random() < 0.5 ? 1 : -1) : sideOf(side);
  reset({ mode, me, base, inc, elo: +$("iElo").value, flip: me === -1 });
  close("dMenu"); aiTurn();
}

// ── Memilih & melangkah ────────────────────────────────────────────────────
const controls = c => S.mode === "local" || c === S.me;
function deselect() { S.sel = -1; S.hints = []; }
async function tap(s) {
  if (!S.started) return open("dMenu");
  if (S.over || (S.mode === "online" && !S.me)) return;
  const p = S.game.b[s], turn = S.game.turn;

  if (S.busy || !controls(turn)) {   // giliran lawan: siapkan premove
    if (S.mode === "local" || S.mode === "learn") return;
    if (S.sel >= 0 && S.sel !== s) { S.pre = { from: S.sel, to: s }; deselect(); SoundFX.select(); }
    else if (p * S.me > 0 && S.sel !== s) { S.pre = null; S.sel = s; S.hints = []; SoundFX.select(); }
    else { S.pre = null; deselect(); }
    return drawBoard();
  }
  const options = S.hints.filter(m => E.to(m) === s);
  if (options.length) {
    let m = options[0];
    if (E.promo(m)) { const g = gen, t = await askPromo(turn); if (!t || g !== gen || S.over || S.game.turn !== turn) return; m = options.find(x => E.promo(x) === t); }
    if (S.mode === "learn" && !Learn.allow(m)) { deselect(); return drawBoard(); }
    return play(m);
  }
  if (p * turn > 0 && S.sel !== s) { S.sel = s; S.hints = S.game.moves(s); SoundFX.select(); } else deselect();
  drawBoard();
}
let promoDone = null;
function askPromo(c) {
  const box = $("promo"); box.textContent = "";
  for (const t of [E.Q, E.R, E.B, E.N]) {
    const b = document.createElement("button"); b.innerHTML = pieceSVG(cc(c), E.LET[t]) + ["", "", T("Kuda"), T("Gajah"), T("Benteng"), T("Ratu")][t];
    b.onclick = () => { const f = promoDone; promoDone = null; close("dPromo"); f(t); }; box.appendChild(b);
  }
  open("dPromo"); return new Promise(r => { promoDone = r; });
}
$("dPromo").addEventListener("close", () => { const f = promoDone; promoDone = null; if (f) f(0); });

/* Jalankan langkah legal. o.remote = dari server; o.quick = tanpa animasi. */
function play(m, o) {
  o = o || {};
  const g = S.game, c = g.turn, from = E.from(m), to = E.to(m), fl = E.flag(m), type = Math.abs(g.b[from]);
  const vs = fl & E.EP ? to + 16 * c : to, cap = Math.abs(g.b[vs]), uci = g.uci(m), san = g.san(m), ply = S.hist.length;
  if (S.base && !o.remote) S.ms[c] = left(c) + S.inc * 1000;
  deselect(); if (controls(c)) S.pre = null;

  let fought = false;
  const commit = () => {
    g.move(m); S.hist.push({ from, to, cap, c, uci, san, ms: Object.assign({}, S.ms) });
    S.busy = false; S.at = performance.now();
    if (o.quick) return;
    draw(); keepAI(); if (!fought) slide(from, to);   // sesudah bertarung bidaknya sudah di petak tujuan
    if (fl & E.OO) slide(to + 1, to - 1); else if (fl & E.OOO) slide(to - 2, to + 1);
    const end = g.status();
    if (end) finish(end.result, end.reason);
    else if (g.check()) { SoundFX.check(); shout(T("SKAK!")); }
    if (S.mode === "learn") return Learn.moved();
    if (S.mode === "online") { sync(); }
    if (S.over) return;
    if (S.pre && controls(g.turn)) {
      const p = S.pre, x = g.moves(p.from).find(y => E.to(y) === p.to); S.pre = null;
      if (x !== undefined) { const id = gen; setTimeout(() => { if (id === gen && !S.over && !S.busy && controls(S.game.turn) && S.hist.length === ply + 1) play(x); }, 90); }
      drawBoard();
    }
    aiTurn();
  };

  if (S.mode === "online" && !o.remote) {   // tampil dulu, kirim bersamaan
    g.move(m); const end = g.status(); g.undo();
    sendMove(ply, uci, end && end.reason, !!cap);
  }
  if (!cap || o.quick || document.hidden || calm.matches) { if (!o.quick) cap ? SoundFX.battle(E.LET[type]) : SoundFX.move(); return commit(); }
  S.busy = true; drawBoard(); drawClocks();
  const id = gen, fr = $("frame").getBoundingClientRect(), at = s => { const r = cells[s].el.getBoundingClientRect(); return { x: r.left - fr.left + r.width / 2, y: r.top - fr.top + r.height / 2, size: r.width }; };
  const key = p => (p > 0 ? "w" : "b") + E.LET[Math.abs(p)];
  $("frame").classList.remove("shake"); fought = true;
  stopFx = battle($("fx"), {
    type: E.LET[type], me: key(g.b[from]), foe: key(g.b[vs]), from: at(from), to: at(vs), land: at(to),
    onHit() { $("frame").classList.add("shake"); },
    done() { $("frame").classList.remove("shake"); if (id === gen) commit(); },
  });
  for (const s of [from, vs]) if (cells[s].pc) cells[s].pc.classList.add("ko");   // digantikan tiruannya di canvas
}

// ── Akhir partai ───────────────────────────────────────────────────────────
const WHY = {
  checkmate: [T("Skakmat! 👑")], stalemate: [T("Stalemate! 🤝"), T("Tidak ada langkah legal tersisa.")], material: [T("Remis 🤝"), T("Bidak yang tersisa tidak cukup untuk skakmat.")],
  repetition: [T("Remis 🤝"), T("Posisi yang sama terjadi tiga kali.")], fifty: [T("Remis 🤝"), T("50 langkah tanpa makan bidak atau gerak pion.")], agreement: [T("Remis 🤝"), T("Kedua pemain sepakat seri.")],
  timeout: [T("Waktu habis! ⏰")], resign: [T("Menyerah 🏳️")], foul: [T("Partai dihentikan ⚠️"), T("Langkah atau hasil dari lawan tidak sesuai aturan.")],
};
function finish(result, reason) {
  if (S.over) return;
  stopFx(); $("frame").classList.remove("shake");
  const win = sideOf(result), w = WHY[reason] || WHY.agreement, iWon = S.me && win === S.me;
  S.over = { result, reason, title: w[0] }; S.busy = false; S.pre = null; deselect();
  const who = c => S.mode === "local" || !S.me ? nameOf(c) : c === S.me ? T("Kamu") : S.mode === "ai" ? "AI" : nameOf(c);
  $("oE").textContent = reason === "foul" ? "⚠️" : !win ? "🤝" : !S.me || iWon ? "🏆" : "💪";
  $("oT").textContent = w[0];
  $("oP").textContent = w[1] || (reason === "resign" ? T`${who(-win)} menyerah. ` : reason === "timeout" ? T`${who(-win)} kehabisan waktu. ` : "") + T`${who(win)} menang!`;
  $("oElo2").hidden = S.mode !== "ai"; $("oReg").hidden = S.mode !== "ai" || !!Rank.me;
  if (S.mode === "ai") {
    S.practice || !S.rec || !S.hist.length ? dropSave(S.key) : keepAI({ result, reason });
    if (S.practice) $("oElo2").textContent = T("Latihan dari opening, jadi ELO tidak berubah.");
    else if (S.rec) saveAI(result, reason);
    else if (S.usedUndo) $("oElo2").textContent = T("Kamu memakai Undo, jadi ELO tidak berubah.");
    else {
      const sc = !win ? 0.5 : iWon ? 1 : 0, old = stats.elo;
      stats.elo = Math.max(100, old + Math.round(32 * (sc - 1 / (1 + 10 ** ((S.elo - old) / 400)))));
      stats[sc === 1 ? "wins" : sc ? "draws" : "losses"]++; LS.set("stats", stats); drawStats();
      showElo(T("ELO di perangkat ini"), old, stats.elo - old);
    }
  }
  drawAgain(); draw();
  const id = gen; setTimeout(() => { if (id === gen && S.over) { close("dAsk"); close("dPromo"); open("dOver"); } }, reason === "checkmate" ? 900 : 250);
}
function showElo(label, old, d) { $("oElo2").innerHTML = `${label}<br><b>${old} → ${old + d} (${d >= 0 ? "+" : ""}${d})</b>`; $("oElo2").hidden = false; }
async function saveAI(result, reason) {   // pemain terdaftar: server yang menghitung ELO
  const id = gen, key = S.key, rec = S.rec, undo = S.usedUndo, box = $("oElo2");
  if (!S.hist.length) { box.hidden = true; return; }
  box.textContent = T("Menyimpan hasil…");
  let show;
  const p = saving = Rank.aiFinish(rec, S.hist.map(h => h.uci), result, reason, undo);
  try {
    const r = await p; dropSave(key);
    show = () => r.diff != null ? showElo(T("ELO lawan AI"), r.elo, r.diff) : box.textContent = undo ? T("Tercatat di histori. Kamu memakai Undo, jadi ELO tidak berubah.") : T("Tercatat di histori. Partai terlalu singkat untuk mengubah ELO.");
  } catch (e) {
    const later = !e.server && rec.got, g = LS.get("ai_save", null);   // rec.got = partainya sudah dikenal server
    if (!later) dropSave(key); else if (g && g.key === key) { g.id = rec.got; LS.set("ai_save", g); }
    show = () => { box.textContent = later ? T("Hasilnya belum terkirim karena internet putus. Nanti dikirim otomatis saat kamu membuka game ini lagi.") : T("Partai ini tidak tercatat. ") + e.message; };
  }
  if (saving === p) saving = null;
  if (id === gen) show();
}
const SKIP = {
  guest: T("Partai ini tidak masuk peringkat karena salah satu pemain belum terdaftar."), self: T("Kamu melawan akunmu sendiri, jadi ELO tidak berubah."),
  short: T("Partai terlalu singkat untuk mengubah ELO."), limit: T("Kalian sudah 10 partai berperingkat dalam 24 jam, jadi ELO tidak berubah."),
};
function drawRating() {   // akhir partai online
  const st = net && net.st, r = st && st.status === "ended" && S.me && S.over.reason !== "foul" ? st.rating || { skip: "guest" } : null;
  $("oElo2").hidden = !r; $("oReg").hidden = !r || !!Rank.me; if (!r) return;
  if (r.skip) { $("oElo2").textContent = SKIP[r.skip] || ""; return; }
  showElo(T("ELO online"), ...r[cc(S.me)]);
  if (net.rated !== st.game) { net.rated = st.game; Rank.refresh(); }
}
const canReview = () => !!S.over && S.over.reason !== "foul" && S.hist.length >= 4;
function drawAgain() {
  $("oReview").hidden = !canReview();
  const b = $("oAgain"); b.hidden = false; b.disabled = false; b.textContent = T("Main lagi! ✨");
  if (S.mode !== "online") return;
  drawRating();
  const st = net && net.st;
  if (net && S.me && Tour.of(net.code)) { b.textContent = T("Kembali ke turnamen 🏆"); return; }
  if (!S.me || !st || S.over.reason === "foul") { b.hidden = true; return; }
  if (st.rematch === cc(S.me)) { b.disabled = true; b.textContent = T("Menunggu jawaban lawan…"); }
  else if (st.rematch) b.textContent = T`${st[cc(-S.me)]} mengajak lagi. Gas! 🔥`;
  else b.textContent = T("Tanding ulang (tukar warna) ✨");
}
$("oAgain").onclick = async () => {
  const tour = S.mode === "online" && net && Tour.of(net.code);
  if (tour) { close("dOver"); forget(); return Tour.open(tour); }
  if (S.mode === "online") return act("rematch"); if (!Rank.need(S.mode)) return;
  if (S.mode === "ai") { $("oAgain").disabled = true; const g = gen, ok = await dropAI(); $("oAgain").disabled = false; if (!ok || g !== gen) return; }
  const me = S.me; reset({ flip: S.flip, me }); aiTurn();
};
$("oReview").onclick = Review.open;
$("oReg").onclick = () => Rank.openReg("reg");
$("oView").onclick = () => close("dOver");
$("oMenu").onclick = () => { close("dOver"); openMenu("home"); };

// ── AI ─────────────────────────────────────────────────────────────────────
let worker = null, aiId = 0, aiFail = 0;
function aiTurn() {
  if (S.mode !== "ai" || S.over || S.busy || !S.started || S.game.turn === S.me) return;
  if (!worker) {
    worker = new Worker("/ai.js");
    worker.onmessage = e => { aiFail = 0; if (worker.cb) worker.cb(e.data); };
    worker.onerror = () => {   // berkas AI gagal diambil (sinyal putus): coba lagi sendiri
      worker.terminate(); worker = null;
      if (++aiFail <= 4) setTimeout(aiTurn, 700 * aiFail); else { aiFail = 0; toast(T("AI gagal dimuat. Periksa koneksi, lalu muat ulang halaman ini."), 5000); }
    };
  }
  const id = ++aiId, g = gen, t0 = performance.now(), n = S.hist.length;
  worker.cb = d => {
    if (d.id !== id) return;
    setTimeout(() => { if (g === gen && !S.over && S.mode === "ai" && S.hist.length === n) play(S.game.parse(d.uci)); }, Math.max(0, 450 - (performance.now() - t0)));
  };
  worker.postMessage({ id, moves: S.hist.map(h => h.uci), elo: S.elo });
}

// ── Online ─────────────────────────────────────────────────────────────────
const link = code => location.origin + location.pathname.replace(/index\.html$/, "") + "?room=" + code;
const share = code => link(code) + (LANG === "en" ? "&hl=en" : ""); // teman melihat bahasa yang sama, kecuali sudah punya pilihan sendiri
function setUrl(code) { history.replaceState(null, "", code ? link(code) : location.pathname); }

function enter(st, token) {
  dropRoom();
  if (token) { saveSeat(st.code, token); LS.set("last_room", st.code); }
  net = { code: st.code, token, st, gameNo: -1, pending: false, link: true };
  net.room = new Net.Room(st.code, token, s => { if (net && net.code === s.code) { net.st = s; Chat.update(net); sync(); } }, (up, err) => {
    if (!net) return;
    if (err) { const waiting = net.st.status === "waiting"; toast(err.message, 4000); forget(); if (waiting || !S.over) openMenu("home"); return; }
    net.link = up; drawStatus();
  });
  setUrl(st.code); Chat.update(net); sync();
}
function dropRoom() { if (net) { net.room.stop(); net = null; Chat.update(null); } }
function forget() {   // tinggalkan room sepenuhnya
  if (net) { saveSeat(net.code, null); if (LS.get("last_room") === net.code) LS.set("last_room", ""); }
  dropRoom(); setUrl(null);
  if (S.mode === "online") reset({ mode: "ai", me: 1, base: 0, inc: 0, flip: false, started: false });
}

/* Samakan papan dengan keadaan resmi di server. */
function sync() {
  if (!net) return;
  const st = net.st, me = sideOf(st.you);
  if (st.status === "cancelled") return;
  if (st.status === "waiting") {
    if (net.gameNo !== 0) { net.gameNo = 0; reset({ mode: "online", me, base: st.base, inc: st.inc, flip: me === -1, started: false }); showWait(); }
    return;
  }
  if (net.gameNo !== st.game) {
    const again = net.gameNo > 0; net.gameNo = st.game; net.pending = false;
    reset({ mode: "online", me, base: st.base, inc: st.inc, flip: me === -1 });
    close("dMenu");
    if (!st.moves.length && me) { SoundFX.check(); toast(again ? T`Partai baru! Sekarang kamu ${warna(me)}.` : T`${st[cc(-me)]} siap bertanding. Kamu ${warna(me)}!` + (st.rated ? T(" Partai ini masuk peringkat 🏆") : ""), 3500); }
  }
  if (Review.on) return st.rematch && st.rematch !== st.you && Review.called(st[cc(-me)]);   // papan sedang dipakai game review
  if (S.busy) return drawStatus();   // dipanggil lagi begitu animasi selesai
  const mine = S.hist.map(h => h.uci), srv = st.moves, same = mine.every((u, i) => i >= srv.length || u === srv[i]);
  if (same && mine.length > srv.length && net.pending) return drawStatus();
  if (!same || mine.length > srv.length) {   // langkah kita ditolak server: bangun ulang
    reset({}); mine.length = 0;
  }
  if (srv.length > mine.length) {
    const jump = srv.length - mine.length > 1;
    for (let i = mine.length; i < srv.length; i++) {
      const m = S.game.parse(srv[i]);
      if (m === null) { net.room.stop(); return finish("", "foul"); }
      play(m, { remote: true, quick: jump });
      if (!jump) return;                     // play() memanggil sync() lagi setelah selesai
    }
  }
  S.ms = { 1: st.w_ms, "-1": st.b_ms }; S.at = performance.now();
  if (st.status === "ended" && !S.over) {
    const board = S.game.status(), claims = !["resign", "timeout", "agreement"].includes(st.reason);
    if (claims && (!board || board.result !== st.result) && srv.length < 1000) { net.room.stop(); return finish("", "foul"); }
    finish(st.result, st.reason);
  }
  if (S.over) drawAgain();
  draw();
}
async function sendMove(ply, uci, end, isBattle) {
  const n = net; n.pending = true;
  try { await n.room.move(ply, uci, end || null, isBattle); }
  catch (e) { toast(e.message, 3500); }
  finally { n.pending = false; if (net === n) { sync(); n.room.refresh(); } }
}
async function act(a) { if (!net) return; try { await net.room.act(a); } catch (e) { toast(e.message); } }

function invText() { const s = net.st, me = s[s.you]; return T`${me} mengajakmu tanding Just Battle Chess ⚔️ (${timeName(s.base, s.inc)}). Buka tautan ini untuk langsung main:`; }
function showWait() {
  $("wCode").textContent = net.code; $("wWa").href = "https://wa.me/?text=" + encodeURIComponent(invText() + "\n" + share(net.code));
  $("wShare").hidden = !navigator.share; openMenu("wait");
}
$("wCopy").onclick = () => copy(share(net.code), T("Tautan disalin. Kirim ke temanmu!"));
$("wShare").onclick = () => navigator.share({ title: "Just Battle Chess", text: invText(), url: share(net.code) }).catch(() => {});
$("wCancel").onclick = async () => { const n = net; $("wCancel").disabled = true; await act("cancel"); $("wCancel").disabled = false; if (net === n && n && n.st.status !== "playing") { forget(); openMenu("home"); } };

/* Boleh meninggalkan partai sekarang? (online = menyerah) */
async function mayLeave() {
  Review.leave();
  if (S.mode !== "online" || !net) return true;
  const st = net.st;
  if (st.status === "playing" && S.me && st.moves.length < 2 && st[cc(-S.me) + "_away"] > 90 && Duel.park(net.code)) {
    dropRoom(); setUrl(null); reset({ mode: "ai", me: 1, base: 0, inc: 0, flip: false, started: false }); return true;
  }
  if (net.st.status === "waiting") await act("cancel");
  else if (net.st.status === "playing" && S.me && !S.over) {
    if (!await ask(T("Tinggalkan partai?"), T("Partai online masih berjalan. Kalau keluar, kamu dianggap menyerah."), T("Ya, keluar"))) return false;
    await act("resign");
  }
  forget(); return true;
}

// Dibuka lewat tautan undangan atau kode
let joining = null, jFull = false;
async function openRoom(code) {
  code = code.trim().toUpperCase();
  if (net && net.code === code) return close("dMenu");
  let token = seats[code], st = await Net.peek(code, token);
  if (!st.you && st.status !== "waiting" && Rank.token) {   // kursiku ada di akun ini, tapi dulu dibuka di perangkat lain
    token = await Net.rpc("chess_my_seat", { p_player: Rank.token, p_code: code }).catch(() => null);
    if (token) st = await Net.peek(code, token);
  }
  if (!await mayLeave()) return;
  if (st.you) return enter(st, token);
  joining = code; setUrl(code);
  const host = st.w || st.b, full = st.status !== "waiting";
  $("jTitle").textContent = full ? T("Room sudah penuh") : T`${host} menantangmu! ⚔️`;
  $("jInfo").textContent = full ? T`${st.w} lawan ${st.b}. Kamu tetap bisa menonton.` : T`${timeName(st.base, st.inc)} · kamu main sebagai ${st.w ? T("Hitam ♚") : T("Putih ♔")}`;
  jFull = full; drawAccount(); $("jGo").textContent = full ? T("👀 Tonton") : T("⚔️ Terima tantangan"); joining = { code, full, st };
  $("jErr").hidden = true; openMenu("join");
}
document.querySelector('[data-v="join"]').onsubmit = async e => {
  e.preventDefault();
  if (joining.full) { close("dMenu"); return enter(joining.st, null); }
  if (!Rank.need("join")) return;
  await working($("jGo"), $("jErr"), async () => { const st = await Net.join(joining.code, Rank.me.name, Rank.token); enter(st, st.token); });
};
async function working(btn, err, fn) {
  btn.disabled = true; err.hidden = true;
  try { await fn(); } catch (e) { err.textContent = e.message; err.hidden = false; if (e.server) Rank.refresh(); }
  btn.disabled = false;
}

// ── Menu ───────────────────────────────────────────────────────────────────
let setup = "ai", inviting = null, rival = null, view = "home";   // rival = nama pemain yang mau ditantang
function openMenu(v) {
  if ((v === "ai" || v === "local" || v === "online" || v === "players" || v[0] === "t") && !Rank.need(v)) return;   // t… = layar turnamen
  view = v; if (v !== "online") rival = null;
  if (v === "home") {
    inviting = null; const code = LS.get("last_room", "");
    $("bResume").hidden = !(code && seats[code] && !net); $("bResume").textContent = T`▶️ Lanjutkan room ${code}`; $("bResume").dataset.code = code; drawResume();
  }
  if (v === "ai" || v === "local" || v === "online") {
    setup = v; $("sErr").hidden = true;
    $("sTitle").textContent = { ai: T("Lawan AI"), local: T("Berdua di satu layar"), online: rival ? T`Tantang ${rival}` : T("Main online") }[v];
    $("sGo").textContent = rival ? T("⚔️ Kirim tantangan") : v === "online" ? T("⚔️ Buat room & undang teman") : T("✨ Mulai main");
    document.querySelectorAll("[data-for]").forEach(x => { x.hidden = !x.dataset.for.split(" ").includes(v); });
    $("sInvite").hidden = !inviting && !rival; if (rival) $("sInvite").textContent = T`${rival} melihat tantanganmu begitu membuka game ini. Kamu boleh main yang lain sambil menunggu.`; else if (inviting) $("sInvite").textContent = T`Mengajak ${inviting.name}. Ajakan muncul di layarnya kalau dia sedang membuka game ini.`;
    $("sJoin").hidden = v !== "online" || !!inviting || !!rival;
    drawAccount();
    v = "setup";
  }
  if (v === "openings") Learn.showList();
  document.querySelectorAll("#dMenu [data-v]").forEach(x => { x.hidden = x.dataset.v !== v; });
  open("dMenu"); if (v === "players") Duel.show(); if (v === "tours") Tour.list(); if (v === "tour") Tour.show(); $("dMenu").scrollTop = 0;
  document.querySelector(`#dMenu [data-v="${v}"] h2`).focus({ preventScroll: true });
}
$("dMenu").addEventListener("cancel", e => { if (view === "wait") e.preventDefault(); else if (view === "join") setUrl(net ? net.code : null); });
// Ganti bahasa memuat ulang halaman; room online tersambung lagi sendiri lewat alamatnya
document.querySelectorAll("[data-lang]").forEach(b => {
  b.setAttribute("aria-pressed", b.dataset.lang === LANG);
  b.onclick = async () => {
    if (b.dataset.lang === LANG) return;
    if (S.started && !S.over && S.hist.length && S.mode === "local" && !await ask(T("Ganti bahasa?"), T("Halaman dimuat ulang, jadi partai yang sedang berjalan berakhir."), T("Ya, ganti"))) return;
    const u = new URL(location.href); u.searchParams.set("lang", b.dataset.lang); location.replace(u);
  };
});
document.querySelectorAll("[data-go]").forEach(b => { b.onclick = () => openMenu(rival && b.closest('[data-v="setup"]') ? "players" : b.dataset.go); });
document.querySelectorAll("[data-close]").forEach(b => { b.onclick = () => b.closest("dialog").close(); });
document.querySelector("[data-leave]").onclick = () => { setUrl(net ? net.code : null); openMenu("home"); };
document.querySelector('[data-v="setup"]').onsubmit = async e => {
  e.preventDefault();
  const side = document.querySelector('[name="side"]:checked').value;
  if (document.activeElement === $("iCode") && setup === "online") return $("bCode").click();
  const [b, i] = $("iTime").value.split("|").map(Number), foe = rival;
  if (foe) return working($("sGo"), $("sErr"), async () => { await Duel.send(foe, b, i, side); openMenu("players"); toast(T`Tantangan terkirim ke ${foe}! ⚔️`, 3000); });
  if (!Rank.need(setup) || !await mayLeave()) return;
  if (setup === "ai") { $("sGo").disabled = true; const ok = await dropAI(); $("sGo").disabled = false; if (!ok) return; }
  if (setup !== "online") return startLocal(setup, side);
  await working($("sGo"), $("sErr"), async () => { const st = await Net.create(Rank.me.name, b, i, side, inviting && inviting.id, Rank.token); enter(st, st.token); });
};
$("bCode").onclick = () => {
  const c = $("iCode").value.trim();
  if (!/^[a-z0-9]{6}$/i.test(c)) { $("sErr").textContent = T("Kode room terdiri dari 6 huruf atau angka."); $("sErr").hidden = false; return; }
  working($("bCode"), $("sErr"), () => openRoom(c));
};
$("bResume").onclick = async () => { try { await openRoom($("bResume").dataset.code); } catch (e) { toast(e.message, 4000); if (e.server) { saveSeat($("bResume").dataset.code, null); openMenu("home"); } } };
$("iElo").oninput = () => { $("oElo").textContent = $("iElo").value; };

// ── Tombol permainan ───────────────────────────────────────────────────────
$("bMenu").onclick = () => openMenu(net && net.st.status === "waiting" ? "wait" : "home");
$("bFlip").onclick = () => { if (S.busy) return; S.flip = !S.flip; buildGrid(); draw(); };
$("bUndo").onclick = () => {
  if (S.over || S.busy || S.mode === "online" || !S.hist.length) return;
  let n = 1;
  if (S.mode === "ai") { n = S.game.turn === S.me ? 2 : 1; if (S.hist.length < n) return toast(T("Belum ada langkahmu yang bisa diulang.")); S.usedUndo = true; }
  gen++; aiId++; while (n--) { S.game.undo(); S.hist.pop(); }
  const h = S.hist[S.hist.length - 1]; S.ms = h ? Object.assign({}, h.ms) : { 1: S.base * 1000, "-1": S.base * 1000 };
  S.at = performance.now(); S.pre = null; deselect(); draw(); keepAI(); aiTurn();
};
$("bDraw").onclick = async () => {
  if (S.over) return;
  if (S.mode === "online") { if (net.st.draw_offer === cc(S.me)) return toast(T("Tawaran remismu masih menunggu jawaban.")); await act("draw_offer"); return; }
  const g = gen;
  if (S.mode === "local") { if (await ask(T("Remis?"), T("Kedua pemain setuju mengakhiri partai dengan seri?"), T("Ya, remis")) && g === gen) finish("draw", "agreement"); return; }
  // AI menerima bila tidak unggul materi dan partai sudah berjalan cukup jauh
  let mat = 0; for (let s = 0; s < 120; s++) if (!(s & 0x88)) mat += Math.sign(S.game.b[s]) * PVAL[Math.abs(S.game.b[s])];
  mat *= -S.me;
  if (mat <= -3 || (mat <= 0 && S.hist.length >= 60)) finish("draw", "agreement"); else toast(T("AI menolak remis. Lanjut bertarung!"));
};
$("bResign").onclick = async () => {
  if (S.over) return;
  const g = gen, c = S.mode === "local" ? S.game.turn : S.me;
  if (!await ask(T("Yakin menyerah?"), S.mode === "local" ? T`${warna(c)} menyerah dan lawannya menang.` : T("Lawanmu akan dinyatakan menang."), T("Ya, menyerah")) || g !== gen || S.over) return;
  if (S.mode === "online") return act("resign");
  gen++; finish(cc(-c), "resign");
};
let flagT = 0, keepT = 0;
setInterval(() => {
  if (!S.started || S.over || !S.base || S.busy) return;
  drawClocks(); if (S.mode === "ai" && Date.now() - keepT > 3000) { keepT = Date.now(); keepAI(); }   // jam ikut tersimpan walau aplikasi mati mendadak
  const c = S.game.turn;
  if (left(c) > 0) return;
  if (S.mode !== "online") return finish(cc(-c), "timeout");
  if (S.me && !net.pending && Date.now() - flagT > 1500) { flagT = Date.now(); act("timeout"); }
}, 100);
document.addEventListener("visibilitychange", () => { drawStatus(); if (document.hidden) keepAI(); });

// ── Suara, statistik, teman ────────────────────────────────────────────────
function drawSound() { $("bSound").textContent = SoundFX.enabled ? "🔊" : "🔇"; $("bSound").setAttribute("aria-pressed", SoundFX.enabled); }
SoundFX.enabled = LS.get("sound", true); drawSound();
$("bSound").onclick = () => { SoundFX.enabled = !SoundFX.enabled; LS.set("sound", SoundFX.enabled); drawSound(); };
function drawStats() { const a = Rank.me || stats; $("elo").textContent = a.elo; $("wdl").textContent = T`${Rank.me ? "Online: " : ""}${a.wins} menang · ${a.draws} seri · ${a.losses} kalah`; }
/* Semua bagian yang berbeda antara tamu dan pemain terdaftar */
function drawAccount() {
  const a = Rank.me;
  $("iAs").hidden = setup !== "online"; $("jAs").hidden = jFull;
  for (const id of ["iAs", "jAs", "hAs"]) {
    const p = $(id); p.textContent = "";
    if (a) { const b = document.createElement("b"); b.textContent = a.name; p.append(T("Main sebagai "), b, T` · ELO ${a.elo}`); }
    else { const b = document.createElement("button"); b.type = "button"; b.className = "lnk"; b.textContent = T("Daftar atau masuk"); b.onclick = () => Rank.openReg("reg"); p.append(b, T(" dulu untuk bermain. Gratis, cukup sekali.")); }
  }
  $("mRank").textContent = a ? `${a.name}, ELO ${a.elo}` : "";
  if (a) $("oReg").hidden = true;
  drawStats(); drawBars(); drawResume();
}
function drawFriends() {
  $("nFriends").textContent = friends.length; $("myId").textContent = myId;
  const box = $("friends"); box.textContent = "";
  friends.forEach((f, i) => {
    const row = document.createElement("div"); row.className = "fr";
    row.innerHTML = `<div><b></b><small></small></div><button class="btn sm pri">${T("⚔️ Ajak")}</button><button class="btn sm bad" aria-label="${T("Hapus")}">🗑️</button>`;
    row.querySelector("b").textContent = f.name; row.querySelector("small").textContent = f.id;
    const [go, del] = row.querySelectorAll("button");
    go.onclick = () => { close("dFriends"); inviting = f; openMenu("online"); };
    del.onclick = async () => { if (!await ask(T("Hapus teman?"), T`${f.name} dihapus dari daftar.`, T("Hapus"))) return; friends.splice(i, 1); LS.set("friends", friends); drawFriends(); };
    box.appendChild(row);
  });
}
$("bRank").onclick = $("bRank2").onclick = () => Rank.openRank();
$("bFriends").onclick = () => { LS.set("id_shared", true); drawFriends(); open("dFriends"); };
$("bCopyId").onclick = () => copy(myId, T("Player ID disalin."));
$("fAdd").onsubmit = e => {
  e.preventDefault(); const name = $("fName").value.trim(), id = $("fId").value.trim().toUpperCase();
  if (!name || !/^CHIBI-[A-Z0-9]{4,8}$/.test(id)) return toast(T("Isi nama dan ID teman, contoh CHIBI-A1B2C3."));
  if (id === myId) return toast(T("Itu ID kamu sendiri 😅"));
  if (friends.some(f => f.id === id)) return toast(T("Teman ini sudah ada di daftar."));
  friends.push({ name, id }); LS.set("friends", friends); e.target.reset(); drawFriends(); toast(T`${name} ditambahkan 🎉`);
};
// Ajakan masuk: hanya diperiksa kalau daftar teman pernah dibuka (ID-nya mungkin sudah dibagikan)
const seen = new Set();
async function checkInvites() {
  if (document.hidden || net || !LS.get("id_shared", false) || $("dAsk").open || view === "join" && $("dMenu").open) return;
  let list; try { list = await Net.invites(myId); } catch (e) { return; }
  const v = list.find(x => !seen.has(x.code)); if (!v || net) return;
  seen.add(v.code); SoundFX.check();
  if (await ask(T("Ada tantangan! ⚔️"), T`${v.from} mengajakmu main ${timeName(v.base, v.inc)}.`, T("Lihat"))) openRoom(v.code).catch(e => toast(e.message, 4000));
}
setInterval(checkInvites, 15000);

// ── Mulai ──────────────────────────────────────────────────────────────────
document.querySelectorAll(".pick").forEach(x => { x.innerHTML = pieceSVG(x.dataset.p[0], x.dataset.p[1]); });
$("hero").innerHTML = ["wn", "wk", "bq", "bb"].map(p => `<div>${pieceSVG(p[0], p[1])}</div>`).join("");
drawFriends(); buildGrid(); draw();
/* Mundur n langkah di papan yang sama */
function rewind(n) { gen++; while (n-- > 0 && S.hist.length) { S.game.undo(); S.hist.pop(); } deselect(); draw(); }
Learn.init({
  S, need: Rank.need, menu: openMenu, leave: mayLeave, undo: rewind, sound: () => SoundFX.select(),
  load: () => LS.get("openings", {}), save: d => LS.set("openings", d),
  start(me) { close("dMenu"); reset({ mode: "learn", me, base: 0, inc: 0, flip: me === -1 }); },
  play(m) { deselect(); play(m); },
  async versus(me, moves, name) {   // lanjutkan posisi akhir pelajaran melawan AI, tanpa waktu dan tanpa ELO
    const g = gen; if (!await dropAI() || g !== gen) return;
    reset({ mode: "ai", me, base: 0, inc: 0, elo: +$("iElo").value, flip: me === -1, practice: true });
    for (const u of moves) play(S.game.parse(u), { remote: true, quick: true });
    draw(); toast(T`Lanjutkan ${name} lawan AI level ${S.elo}!`, 3000); aiTurn();
  },
});
Review.init({
  S, cells, grid: $("grid"), toast, sound: () => SoundFX.move(), arrow: Learn.arrow,
  /* Papan pada posisi sesudah langkah-langkah ini. step = maju satu langkah: bidaknya digeser. */
  show(moves, step) {
    S.game = new E.Game(); S.hist = []; deselect();
    for (const u of moves) play(S.game.parse(u), { remote: true, quick: true });
    draw(); const h = S.hist[S.hist.length - 1]; if (step && h) slide(h.from, h.to);
  },
  names: () => ({ w: nameOf(1), b: nameOf(-1) }),
  done() { draw(); drawAgain(); open("dOver"); if (net) sync(); },
});
let opening = null;   // room dari tautan yang sedang dibuka
async function onReady(go) {   // baru punya akun: lanjutkan yang tadi mau dilakukan
  if (go === "learn") { close("dMenu"); return Learn.versus() || openMenu("ai"); }
  if (go !== "join") return openMenu(go);
  await opening; if (view === "join" && $("dMenu").open && !jFull) document.querySelector('[data-v="join"]').requestSubmit();
}
const challenge = name => { if (!Rank.need("players")) return; inviting = null; rival = name; openMenu("online"); };
let who = Rank.token;
Rank.init({ toast, ask, copy, onAccount: () => { drawAccount(); if (who !== Rank.token) { who = Rank.token; Duel.account(); Push.account(); } }, onReady, rival: challenge });
sendLate();
const openSeat = (code, token) => { saveSeat(code, token); ["dRank", "dFriends", "dOver"].forEach(close); return openRoom(code); };
const busy = () => S.started && !S.over || view === "join" && $("dMenu").open;
Chat.init({ toast, sound: () => SoundFX.note(), foeBar: () => $(S.flip === (S.me === 1) ? "plBot" : "plTop") });
Tour.init({ toast, ask, copy, menu: openMenu, time: timeName, sound: () => SoundFX.check(), busy, playing: () => net && !S.over, open: openSeat });
Duel.init({
  toast, ask, enter, leave: mayLeave, menu: openMenu, rival: challenge, time: timeName, sound: () => SoundFX.check(),
  room: () => net && net.code, quiet: () => net && !S.over, busy, open: openSeat,
});
/* Buka yang diminta alamat halaman atau notifikasi yang diketuk: ?room= · ?tour= · ?tantangan= */
const CODE = /^[a-z0-9]{6}$/i;
function go(q, first) {
  const room = q.get("room") || "", tour = q.get("tour") || "";
  if (!first) {
    if (net && !S.over && S.me && net.st.status === "playing" && net.code !== room) return room || tour || q.has("tantangan") ? toast(T("Selesaikan dulu partai online yang sedang berjalan.")) : null;
    ["dRank", "dFriends", "dOver", "dReg"].forEach(close);
  }
  if (CODE.test(room)) {
    const busy = T`Membuka room ${room.toUpperCase()}…`; toast(busy, 9000);
    opening = openRoom(room).then(() => { if ($("toast").textContent === busy) try { $("toast").hidePopover(); } catch (e) {} }, e => { toast(e.message, 5000); if (e.server) setUrl(null); openMenu("home"); });
    return true;
  }
  if (first) openMenu("home");
  if (CODE.test(tour)) Tour.open(tour.toUpperCase());
  else if (q.has("tantangan")) { if (first) setUrl(null); openMenu("players"); }
  else if (first) window.ChessApp.start();
}
Push.init({ toast, go });
if (!go(new URLSearchParams(location.search), true)) checkInvites();
})();
