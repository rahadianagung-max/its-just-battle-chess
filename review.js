/* ==========================================================================
   review.js — game review setelah selesai: ringkasan (dialog dRev) dan
   telusuri langkah di papan (panel #review). Penilaian & penjelasan: coach.js.
   Mesinnya Stockfish 10 (folder stockfish/, GPL) di Web Worker, baru diunduh saat
   game review pertama kali dibuka. Semua dihitung di perangkat; tidak ada yang dikirim ke server.
   ========================================================================== */
(function (w) {
"use strict";
const C = w.ChessCoach, E = w.ChessEngine, $ = id => document.getElementById(id);
const KIND = {   // [lambang, nama]
  best: ["★", T("Terbaik")], good: ["✓", T("Bagus")], book: ["📖", T("Buku")], only: ["□", T("Terpaksa")],
  inacc: ["?!", T("Kurang tepat")], mist: ["?", T("Kesalahan")], blun: ["??", T("Blunder")],
};
let ui = null, S = null, eng = null, job = 0, last = null;   // last = {key, res}: game review terakhir, supaya bisa dibuka lagi tanpa menghitung ulang
let keep = null, at = 0, alt = false, told = false;          // keep = papan asli selama menelusuri; at = jumlah langkah yang tampil; alt = sedang melihat langkah terbaik

const el = (tag, cls, text) => { const x = document.createElement(tag); if (cls) x.className = cls; if (text != null) x.textContent = text; return x; };
const btn = (text, cls, fn) => { const b = el("button", "btn " + cls, text); b.type = "button"; b.onclick = fn; return b; };
const chip = k => { const c = el("i", "kc " + k, KIND[k][0]); c.setAttribute("aria-hidden", "true"); return c; };
const no = x => (x.i >> 1) + 1 + (x.c === 1 ? ". " : "… ") + x.san;

const R = w.ChessReview = {
  on: false, get walking() { return !!keep; },
  init(o) { ui = o; S = o.S; },
  open() {
    ["dOver", "dMenu"].forEach(id => { if ($(id).open) $(id).close(); });
    R.on = true; told = false; $("dRev").showModal(); start();
  },
  /* Papan mau dipakai hal lain: tutup tanpa membuka apa pun */
  leave() { if (!R.on) return; R.on = false; stop(); restore(); if ($("dRev").open) $("dRev").close(); },
  called(name) { if (!told) { told = true; ui.toast(T`${name} mengajak tanding ulang. Tutup game review untuk menjawab.`, 5000); } },
};

// ── Mesin ──────────────────────────────────────────────────────────────────
function stop() { job++; if (eng) { eng.w.terminate(); eng = null; } }
async function engine() {
  if (!(await fetch("/stockfish/stockfish.wasm")).ok) throw new Error("gagal");   // cepat ketahuan kalau berkasnya tidak bisa diambil
  const wk = new Worker("/stockfish/stockfish.js"), o = { w: wk, wait: null };
  o.ask = (cmds, end, ms) => new Promise((ok, no) => {
    const lines = [], t = setTimeout(() => { o.wait = null; no(new Error("lambat")); }, ms);
    o.wait = l => { if (l === null) { clearTimeout(t); return no(new Error("gagal")); } lines.push(l); if (l.startsWith(end)) { clearTimeout(t); o.wait = null; ok(lines); } };
    cmds.forEach(c => wk.postMessage(c));
  });
  wk.onmessage = e => { if (o.wait) o.wait(String(e.data)); }; wk.onerror = e => { e.preventDefault(); if (o.wait) o.wait(null); };
  if (eng) eng.w.terminate(); eng = o;
  try { await o.ask(["uci"], "uciok", 25000); await o.ask(["setoption name Contempt value 0", "setoption name Hash value 16", "isready"], "readyok", 15000); }
  catch (e) { wk.terminate(); if (eng === o) eng = null; throw e; }
  return o;
}
async function start() {
  const moves = S.hist.map(h => h.uci), key = S.me + ":" + moves.join(" "); if (last && last.key === key) return summary(last.res);
  stop(); const id = job, box = $("vBody"), fill = el("i"), bar = el("div", "bar"), say = el("p", "mut mid", T("Menyiapkan mesin catur…")); fill.style.width = "0"; bar.append(fill);
  say.setAttribute("role", "status"); box.replaceChildren(say, bar);
  try {
    let e; for (let n = 0; ; n++) try { e = await engine(); break; } catch (x) { if (id !== job) return; if (n >= 2) throw x; await new Promise(r => setTimeout(r, 900 * (n + 1))); if (id !== job) return; }
    if (id !== job) return;
    say.textContent = T`Memeriksa ${moves.length} langkah…`;
    const ev = await C.analyse(moves, async (mv, ms, fresh) => {
      if (id !== job) throw new Error("batal");
      const v = C.read(await e.ask([...fresh ? ["ucinewgame"] : [], "position startpos moves " + mv.join(" "), "go movetime " + Math.round(ms)], "bestmove", ms + 15000), mv.length % 2 ? -1 : 1);
      if (!v) throw new Error("kosong"); return v;
    }, p => { fill.style.width = Math.round(p * 100) + "%"; });
    if (id !== job) return;
    stop(); last = { key, res: C.review(moves, ev, S.me, w.ChessOpenings) }; summary(last.res);
  } catch (x) {
    if (id !== job) return; stop();
    box.replaceChildren(el("p", "err mid", T("Game review gagal dimuat. Periksa koneksi internetmu, lalu coba lagi.")), btn(T("Coba lagi"), "pri wide", start));
  }
}

// ── Ringkasan ──────────────────────────────────────────────────────────────
function summary(r) {
  const box = $("vBody"), n = ui.names(), order = S.me === -1 ? ["b", "w"] : ["w", "b"], acc = el("div", "va"), t = el("table", "vt");
  for (const s of order) { const d = el("div", s === "w" ? "w" : ""); d.append(el("small", "", n[s]), el("b", "", r[s].acc == null ? "–" : r[s].acc + "%"), el("small", "", T("akurasi"))); acc.append(d); }
  for (const k of ["best", "good", "inacc", "mist", "blun"]) {
    const tr = el("tr"), th = el("th"); th.scope = "row"; th.append(chip(k), KIND[k][1]);
    tr.append(el("td", "", r[order[0]].n[k] || 0), th, el("td", "", r[order[1]].n[k] || 0)); t.append(tr);
  }
  const row = x => { const b = el("button", "rr"), d = el("div"); b.type = "button"; b.onclick = () => walk(x.i + 1); d.append(el("b", "", no(x)), el("small", "", x.why)); b.append(chip(x.k), d, el("span", "mut", "›")); return b; };
  const out = [acc, t]; if (r.opening) out.push(el("p", "mut mid", T`Opening: ${r.opening}`));
  if (r.bad.length) out.push(el("h3", "", T("Yang perlu diperbaiki")), ...r.bad.slice(0, 3).map(row));
  else out.push(el("p", "box mid", T("Tidak ada kesalahan berarti. Main yang rapi! 🎉")));
  if (r.good.length) out.push(el("h3", "", T("Yang sudah benar")), ...r.good.slice(0, 2).map(row));
  if (r.tips.length) { const d = el("div", "box tip"); d.append(el("h3", "", T("💡 Ingat di partai berikutnya"))); for (const x of r.tips) d.append(el("p", "", x)); out.push(d); }
  box.replaceChildren(...out); $("vGo").hidden = false; $("dRev").scrollTop = 0; $("dRev").querySelector("h2").focus({ preventScroll: true });
}

// ── Telusuri di papan ──────────────────────────────────────────────────────
function walk(n) {
  if (!keep) keep = { game: S.game, hist: S.hist };
  $("dRev").close(); document.body.classList.add("learn", "rev"); $("review").hidden = false; at = -1; step(n);
  $("review").querySelector("h2").focus({ preventScroll: true });
}
function restore() {
  if (!keep) return;
  S.game = keep.game; S.hist = keep.hist; keep = null; mark(); ui.arrow(null); document.body.classList.remove("learn", "rev"); $("review").hidden = true;
}
function mark(x) { ui.grid.querySelectorAll(".kc").forEach(c => c.remove()); if (x) ui.cells[E.sq(x.u.slice(2))].el.append(chip(x.k)); }
function step(n) {
  const l = last.res.moves, next = n === at + 1 && !alt; if (n < 0 || n > l.length) return;
  at = n; alt = false; const x = l[n - 1]; ui.show(l.slice(0, n).map(m => m.u), next); if (next) ui.sound();
  mark(x); ui.arrow(null); if (x && x.better && C.BAD[x.k]) hint(x);
  paint(); hist();
}
function hint(x) { const g = new E.Game(); for (const m of last.res.moves.slice(0, x.i)) g.move(g.parse(m.u)); ui.arrow(g.parse(x.better.u)); }
function better() {   // tampilkan posisi seandainya langkah terbaik yang dimainkan
  const l = last.res.moves, x = l[at - 1]; if (alt) return step(at);
  alt = true; mark(); ui.arrow(null); ui.show([...l.slice(0, x.i).map(m => m.u), x.better.u], true); ui.sound(); mark({ u: x.better.u, k: "best" }); paint();
}
function verdict(e, wp) {
  if (e.mate != null) { const n = Math.abs(e.mate); return !e.best ? e.mate > 0 ? T("Putih menang") : T("Hitam menang") : e.mate > 0 ? T`Putih bisa skakmat dalam ${n} langkah` : T`Hitam bisa skakmat dalam ${n} langkah`; }
  const d = Math.abs(wp - 50), who = wp > 50; if (d < 6) return T("Seimbang");
  return d < 15 ? who ? T("Putih sedikit unggul") : T("Hitam sedikit unggul") : d < 32 ? who ? T("Putih unggul") : T("Hitam unggul") : who ? T("Putih unggul jauh") : T("Hitam unggul jauh");
}
function paint() {
  const l = last.res.moves, x = l[at - 1], box = $("review"), top = el("div", "top"), h = el("h2", "", x ? alt ? (x.i >> 1) + 1 + (x.c === 1 ? ". " : "… ") + x.better.san : no(x) : T("Awal partai")); h.tabIndex = -1;
  const cl = el("button", "x", "✕"); cl.type = "button"; cl.setAttribute("aria-label", T("Kembali ke ringkasan")); cl.onclick = back;
  top.append(h); if (x) { const b = el("span", "badge " + (alt ? "best" : x.k)); b.append(KIND[alt ? "best" : x.k][1]); top.append(b); } top.append(cl);
  const wp = x ? x.w : 52, e = x ? x.e : { cp: 0 }, ev = el("div", "ev"), f = el("i"); f.style.width = Math.max(3, Math.min(97, wp)) + "%"; ev.append(f);
  const say = el("div", "say");
  if (!x) say.append(el("b", "", T("Tekan ▶ untuk menelusuri langkah.")));
  else if (alt) say.append(el("b", "", x.better.say), el("p", "", x.better.why));
  else {
    say.append(el("b", "", x.say), el("p", "", x.why)); if (x.better && C.BAD[x.k]) say.append(el("p", "okk", T`Lebih baik: ${x.better.say} (${x.better.san}).`));
  }
  say.setAttribute("aria-live", "polite");
  const row = el("div", "row nav"), p = btn("◀", "", () => alt ? step(at) : step(at - 1)), q = btn("▶", "", () => step(at + 1)); p.setAttribute("aria-label", T("Langkah sebelumnya")); q.setAttribute("aria-label", T("Langkah berikutnya")); p.disabled = !at; q.disabled = at === l.length;
  const best = btn(alt ? T("↩︎ Kembali") : T("💡 Langkah terbaik"), alt ? "pri" : "", better); best.disabled = !x || !x.better;
  const key = l.find(m => m.i >= at && C.BAD[m.k] && (!S.me || m.c === S.me)), jump = btn(T("Kesalahan ⏭"), "", () => step(key.i + 1)); jump.disabled = !key; jump.setAttribute("aria-label", T("Ke kesalahan berikutnya"));
  row.append(p, best, jump, q); box.replaceChildren(top, ev, el("small", "mut evt", alt ? "" : x ? verdict(e, wp) : T("Seimbang")), row, say);   // tombol di atas teks: letaknya tetap walau panjang teksnya berubah
 
}
function hist() {   // riwayat langkah jadi daftar yang bisa diketuk
  const h = $("hist"), ol = el("ol"), l = last.res.moves;
  for (let i = 0; i < l.length; i += 2) {
    const li = el("li"); li.append(el("span", "", i / 2 + 1 + "."));
    for (const x of [l[i], l[i + 1]]) if (x) { const b = el("button", x.i + 1 === at ? "now" : "", x.san); b.type = "button"; if (C.BAD[x.k]) b.append(chip(x.k)); b.onclick = () => step(x.i + 1); li.append(b); }
    ol.append(li);
  }
  h.replaceChildren(ol); const now = h.querySelector(".now"); if (now) h.scrollTop = now.offsetTop - h.offsetTop - h.clientHeight / 2;
}
function back() { $("review").hidden = true; $("dRev").showModal(); summary(last.res); }
$("vGo").onclick = () => walk(last.res.bad.length ? last.res.bad.map(x => x.i).sort((a, b) => a - b)[0] + 1 : 1);
$("dRev").addEventListener("close", () => { if ($("review").hidden && R.on) finish(); });
function finish() { R.on = false; stop(); restore(); $("vGo").hidden = true; ui.done(); }
document.addEventListener("keydown", e => {
  if (!keep || document.querySelector("dialog[open]") || e.target.closest && e.target.closest("input,.grid")) return;
  if (e.key === "ArrowLeft") { e.preventDefault(); alt ? step(at) : step(at - 1); } else if (e.key === "ArrowRight") { e.preventDefault(); step(at + 1); } else if (e.key === "Escape") { e.preventDefault(); back(); }
});
})(window);
