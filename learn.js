/* ==========================================================================
   learn.js — menu Belajar opening: daftar, mode Pelajari, dan mode Latihan.
   Isi pelajaran ada di openings.js; papan & animasi dipinjam dari game.js lewat
   window.ChessLearn.init(). Kemajuan disimpan di perangkat.
   ========================================================================== */
(function (w) {
"use strict";
const LIST = w.ChessOpenings, E = w.ChessEngine, $ = id => document.getElementById(id);
const NAME = ["", T("Pion"), T("Kuda"), T("Gajah"), T("Benteng"), T("Ratu"), T("Raja")];
let ui = null, op = null, S = null, timer = 0;
let quiz = false, miss = 0, helped = 0, tip = false;   // miss = salah di langkah ini; helped = langkah yang perlu bantuan
let done = {};                                          // id → 1 dipelajari, 2 dikuasai

const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };
const btn = (text, cls, fn) => { const b = el("button", "btn " + cls, text); b.type = "button"; b.onclick = fn; return b; };
const mine = () => S.game.turn === S.me, at = () => S.hist.length, over = () => at() >= op.san.length;
const sanOf = m => S.game.san(m).replace(/[+#]/, "");
const wanted = () => S.game.moves().find(m => sanOf(m) === op.san[at()]);
function words(m) {   // "Gajah ke c4"
  const f = E.flag(m); if (f & (E.OO | E.OOO)) return f & E.OO ? T("Rokade pendek") : T("Rokade panjang");
  const p = NAME[Math.abs(S.game.b[E.from(m)])], to = E.name(E.to(m)); return f & E.CAP ? T`${p} makan ${to}` : T`${p} ke ${to}`;
}
function mark(level) { if ((done[op.id] || 0) < level) { done[op.id] = level; ui.save(done); } }

const L = w.ChessLearn = {
  init(o) { ui = o; S = o.S; done = o.load(); list("o"); },
  showList() { list(op ? tab(op) : "o"); },
  get active() { return S && S.mode === "learn"; },

  // Papan memanggil ini sebelum menjalankan langkah pemain
  allow(m) {
    if (over() || !mine()) return false;
    if (m === wanted()) return true;
    miss++; if (quiz && miss === 2) { helped++; tip = true; }
    ui.sound(); paint(miss === 1 ? T("Bukan langkah itu. Coba lagi.") : T("Belum tepat. Ikuti panahnya."));
    return false;
  },
  moved() { miss = 0; tip = false; paint(); reply(); },
  leave() { clearTimeout(timer); $("learn").hidden = true; arrow(null); },
  versus() { if (!op || !L.active || !over()) return false; ui.versus(S.me, S.hist.map(h => h.uci), op.name); return true; },
};

function begin(o, q) {
  op = o; quiz = q; miss = helped = 0; tip = false;
  ui.start(o.side === "w" ? 1 : -1); $("learn").hidden = false; paint(); reply();
  $("learn").querySelector("h2").focus({ preventScroll: true });
}
function reply() {   // langkah lawan jalan sendiri
  clearTimeout(timer); if (over() || mine()) return;
  const n = at(), o = op;
  timer = setTimeout(() => { if (L.active && op === o && at() === n && !S.busy) ui.play(wanted()); }, n ? 650 : 900);
}
function back() {
  if (S.busy) return;
  clearTimeout(timer); const first = S.me === 1 ? 0 : 1;
  let n = at() - 1; while (n > first && (n % 2 === 0) !== (S.me === 1)) n--;
  if (n < first) return;
  miss = 0; tip = false; ui.undo(at() - n); paint(); reply();
}

function arrow(m) {
  const a = $("arr"); a.innerHTML = ""; if (m == null) return;
  const p = s => { const r = s >> 4, c = s & 7; return S.flip ? [7.5 - c, 7.5 - r] : [c + 0.5, r + 0.5]; };
  const [x1, y1] = p(E.from(m)), [x2, y2] = p(E.to(m)), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
  const bx = x2 - ux * 0.42, by = y2 - uy * 0.42;
  a.innerHTML = `<rect x="${x1 - 0.5}" y="${y1 - 0.5}" width="1" height="1"/><path d="M${x1 + ux * 0.3} ${y1 + uy * 0.3}L${bx} ${by}"/><polygon points="${x2 - ux * 0.05},${y2 - uy * 0.05} ${bx - uy * 0.27},${by + ux * 0.27} ${bx + uy * 0.27},${by - ux * 0.27}"/>`;
}

function paint(warn) {
  if (!L.active) return;
  const box = $("learn"), n = at(), own = op.san.map((_, i) => i).filter(i => (i % 2 === 0) === (S.me === 1)), k = own.filter(i => i < n).length;
  const top = el("div", "top"), h = el("h2", "", op.name), say = el("div", "say"), row = el("div", "row"); h.tabIndex = -1;
  const x = el("button", "x", "✕"); x.setAttribute("aria-label", T("Keluar dari pelajaran")); x.onclick = () => ui.menu("openings");
  top.append(h, el("span", "badge", over() ? T("Selesai") : `${quiz ? T("Latihan") : T("Langkah")} ${Math.min(k + 1, own.length)}/${own.length}`), x);
  const bar = el("div", "bar"), fill = el("i"); fill.style.width = 100 * k / own.length + "%"; bar.append(fill);

  if (over()) {
    const top2 = quiz && !helped; mark(top2 ? 2 : 1); arrow(null);
    say.append(el("b", "", quiz ? helped ? T`Hampir! ${helped} langkah masih perlu bantuan.` : T("Sempurna, kamu sudah hafal! ⭐") : T("Bagus, kamu sudah tahu jalurnya! 🎉")), el("p", "", T("Rencana selanjutnya: ") + T(op.plan)));
    row.append(quiz ? helped ? btn(T("🎯 Ulangi latihan"), "pri", () => begin(op, true)) : btn(T("⚔️ Lanjut lawan AI"), "pri", versus) : btn(T("🎯 Latihan"), "pri", () => begin(op, true)),
      quiz && !helped ? btn(T("Opening lain"), "", () => ui.menu("openings")) : btn(T("⚔️ Lawan AI"), "", versus));
  } else {
    if (n && !quiz) say.append(el("p", "mut", `${S.me === 1 ? T("Hitam") : T("Putih")} ${op.san[mine() ? n - 1 : n - 2] || ""}: ${T(op.why[mine() ? n - 1 : n - 2] || "")}`));
    if (!mine()) { if (!quiz && n) { say.textContent = ""; say.append(el("b", "", T("Tepat! ✓")), el("p", "", T(op.why[n - 1]))); } else say.append(el("b", "", n ? T("Tepat! ✓") : T("Putih jalan duluan…"))); arrow(null); }
    else {
      const m = wanted(), show = !quiz || tip;
      say.append(el("b", "", show ? `${words(m)} (${op.san[n]})` : T("Apa langkahmu sekarang?")), el("p", warn ? "err" : "", warn || (show ? T(op.why[n]) : T("Mainkan dari ingatan."))));
      arrow(show ? m : null);
    }
    const bk = btn(T("◀ Mundur"), "", back), help = quiz ? btn(T("💡 Petunjuk"), "pri", () => { if (!tip) { helped++; tip = true; paint(); } }) : btn(T("Mainkan ▶"), "pri", () => { if (mine() && !S.busy) ui.play(wanted()); });
    bk.disabled = n <= (S.me === 1 ? 0 : 1); help.disabled = !mine() || quiz && tip; row.append(bk, help);
  }
  say.setAttribute("aria-live", "polite"); box.replaceChildren(top, bar, say, row);
}
function versus() { if (ui.need("learn")) L.versus(); }

// ── Daftar opening ─────────────────────────────────────────────────────────
const LVL = ["Pemula", "Menengah", "Mahir"], tab = o => o.kind || (o.side === "w" ? "o" : "d");
function list(t) {   // t: o = opening Putih, g = gambit dua warna, d = defense Hitam
  document.querySelector(`[name="os"][value="${t}"]`).checked = true;
  const show = LIST.filter(o => tab(o) === t).sort((a, b) => (a.side < b.side) - (a.side > b.side) || LVL.indexOf(a.lvl) - LVL.indexOf(b.lvl));
  let side = "", now = null;
  $("oList").replaceChildren(...show.flatMap(o => {
    const head = o.side === side ? [] : [el("h3", "", o.side === "w" ? T("♔ Kamu main Putih") : T("♚ Kamu main Hitam"))]; side = o.side;
    const b = el("button", "rr op"), t = el("div"); b.type = "button"; b.onclick = () => detail(o);
    t.append(el("b", "", o.name), el("small", "", o.san.slice(0, 6).map((s, i) => i % 2 ? s : i / 2 + 1 + "." + s).join(" ")));
    b.append(el("span", "no", ["♙", "✓", "⭐"][done[o.id] || 0]), t, el("span", "badge", T(o.lvl))); if (o === op) now = b; return [...head, b];
  }));
  const n = LIST.filter(o => done[o.id] === 2).length;
  $("oNote").textContent = T`✓ sudah dipelajari · ⭐ hafal tanpa bantuan (${n} dari ${LIST.length}). Kemajuan tersimpan di perangkat ini.`;
  $("oList").scrollTop = 0; if (now) requestAnimationFrame(() => now.scrollIntoView({ block: "nearest" }));   // kembali ke tempat semula
}
document.querySelectorAll('[name="os"]').forEach(x => { x.onchange = () => { op = L.active ? op : null; list(x.value); }; });
function detail(o) {
  op = o; $("odName").textContent = o.name; $("odIdea").textContent = T(o.idea);
  $("odRisk").textContent = o.risk ? "⚠️ " + T(o.risk) : "";
  $("odFor").textContent = T`${T(o.lvl)} · kamu main ${o.side === "w" ? T("Putih ♔") : T("Hitam ♚")} · ${Math.ceil(o.san.length / 2)} langkah`;
  $("odLearn").onclick = () => ui.leave().then(ok => { if (ok) begin(o, false); });
  $("odQuiz").onclick = () => ui.leave().then(ok => { if (ok) begin(o, true); });
  ui.menu("opening");
}
})(window);
