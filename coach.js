/* ==========================================================================
   coach.js — menilai dan menjelaskan langkah, tanpa DOM (diuji tests/coach.test.js).
   Angka datang dari mesin catur (review.js menjalankan Stockfish); berkas ini
   mengubahnya jadi label, akurasi, dan alasan yang bisa dimengerti pemain.
   Setiap alasan diperiksa di papan: lebih baik kalimat umum daripada penjelasan yang salah.

   Nilai posisi: {cp} atau {mate}, dari sudut pandang Putih, + best (uci) dan pv (uci[]).
   ========================================================================== */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./engine.js"));
  else root.ChessCoach = factory(root.ChessEngine);
})(typeof self !== "undefined" ? self : this, function (E) {
"use strict";
const UP = ["", T("Pion"), T("Kuda"), T("Gajah"), T("Benteng"), T("Ratu"), T("Raja")], LOW = ["", T("pion"), T("kuda"), T("gajah"), T("benteng"), T("ratu"), T("raja")];
const VAL = [0, 1, 3, 3, 5, 9, 0];
const { from, to, flag, promo, name, CAP, EP, OO, OOO } = E;

function words(g, m) {   // "Gajah ke c4"
  const f = flag(m); if (f & (OO | OOO)) return f & OO ? T("Rokade pendek") : T("Rokade panjang");
  const p = UP[Math.abs(g.b[from(m)])], t = name(to(m)); return f & CAP ? T`${p} makan ${t}` : T`${p} ke ${t}`;
}

// ── Nilai → peluang menang, label, akurasi ─────────────────────────────────
// Rumus peluang menang dan akurasi sama dengan yang dipakai Lichess.
function win(e) {   // peluang menang Putih, 0..100
  if (e.mate != null) return e.mate > 0 ? 100 : 0;
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1000, Math.min(1000, e.cp)))) - 1);
}
const accuracy = drop => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * drop) - 3.1669));
function average(a) {   // rata-rata biasa digabung rata-rata harmonik: satu blunder tetap terasa
  if (!a.length) return null;
  const mean = a.reduce((x, y) => x + y, 0) / a.length, harm = a.length / a.reduce((x, y) => x + 1 / Math.max(1, y), 0);
  return Math.round((mean + harm) / 2);
}
const BAD = { inacc: 1, mist: 2, blun: 3 };

// ── Fakta papan ────────────────────────────────────────────────────────────
function attackers(g, s, by) {   // langkah pihak `by` yang bisa memakan bidak di s
  const t = g.turn; g.turn = by;
  const a = g.pseudo(true).filter(m => to(m) === s && g.push(m) && (g.pop(), true)); g.turn = t; return a;
}
function threatened(g, s) {   // bidak di s bisa hilang dengan rugi
  const p = g.b[s], c = Math.sign(p), a = attackers(g, s, -c); if (!a.length || Math.abs(p) === E.K) return false;
  return !g.attacked(s, c) || a.some(m => VAL[Math.abs(g.b[from(m)])] < VAL[Math.abs(p)] && Math.abs(g.b[from(m)]) !== E.K);
}
function targets(g, s) {   // bidak lawan berharga yang diserang bidak di s
  const p = g.b[s], c = Math.sign(p), t = g.turn, out = []; g.turn = c;
  for (const m of g.pseudo(true)) {
    if (from(m) !== s || !g.b[to(m)]) continue;
    const q = Math.abs(g.b[to(m)]);
    if (q === E.K || VAL[q] > VAL[Math.abs(p)] || q !== E.P && !g.attacked(to(m), -c)) if (!out.some(x => x.s === to(m))) out.push({ s: to(m), p: q });
  }
  g.turn = t; return out.sort((a, b) => (b.p === E.K) - (a.p === E.K) || VAL[b.p] - VAL[a.p]);
}
const balance = (g, c) => { let n = 0; for (let s = 0; s < 120; s++) if (!(s & 0x88) && g.b[s]) n += VAL[Math.abs(g.b[s])] * Math.sign(g.b[s]) * c; return n; };
/* Selisih material untuk pihak c setelah jalur langkah, dibaca di titik tenang terakhir (bukan di tengah tukar-menukar). */
function swing(g, line, c) {
  const b0 = balance(g, c); let n = 0, net = 0, hot = false;
  for (const u of line.slice(0, 10)) {
    const m = g.parse(u); if (m === null) break;
    const noisy = flag(m) & CAP || promo(m);
    if (!noisy && !hot) net = balance(g, c) - b0;
    hot = !!noisy && g.attacked(to(m), -g.turn);   // masih bisa dimakan balik
    g.move(m); n++;
    if (!hot) net = balance(g, c) - b0;
  }
  while (n--) g.undo();
  return net;
}
const worth = n => n >= 8 ? T("seharga ratu") : n >= 5 ? T("seharga benteng") : n >= 3 ? T("seharga kuda atau gajah") : n >= 2 ? T("seharga dua pion") : T("seharga satu pion");
const at = x => x.p === E.K ? LOW[E.K] : T`${LOW[x.p]} di ${name(x.s)}`;

/* Manfaat sebuah langkah, sebagai lanjutan "Langkah ini …". null = tidak ada yang pasti. */
function purpose(g, m, ply, line) {
  const c = g.turn, f = from(m), t = to(m), fl = flag(m), p = Math.abs(g.b[f]), cap = fl & EP ? E.P : Math.abs(g.b[t]);
  if (fl & (OO | OOO)) return T("mengamankan raja dan mengaktifkan benteng");
  const gain = line ? swing(g, line, c) : 0, had = balance(g, c), risk = threatened(g, f), before = [];
  for (let s = 0; s < 120; s++) if (!(s & 0x88) && s !== f && g.b[s] * c > 1 && threatened(g, s)) before.push(s);
  const undone = g.stack.length, was = g.stack[undone - 5], back = cap && was !== undefined && flag(was) & CAP && to(was) === t; g.move(m);
  try {
    const st = g.status(), hit = targets(g, t), safe = !threatened(g, t);
    if (st && st.reason === "checkmate") return T("mengakhiri partai dengan skakmat");
    if (promo(m)) return T`mengubah pion jadi ${LOW[promo(m)]}`;
    if (back) return T`memakan balik ${LOW[cap]}`;
    if (cap && gain >= 1) return had < 0 ? T`memakan ${LOW[cap]} dan merebut kembali material` : T`memakan ${LOW[cap]} dan untung material`;
    if (safe && hit.length > 1) return T`menyerang ${at(hit[0])} dan ${at(hit[1])} sekaligus`;
    if (gain >= 2) return T`berujung untung material ${worth(gain)}`;
    if (cap) return gain === 0 && g.attacked(t, -c) ? T`menukar ${LOW[p]} dengan ${LOW[cap]}` : T`memakan ${LOW[cap]}`;
    if (risk && safe && p !== E.P) return T`menyelamatkan ${LOW[p]} yang terancam`;
    if (g.check()) return T("memberi skak dan memaksa raja lawan bereaksi");
    const kept = before.find(s => !threatened(g, s)); if (kept !== undefined && safe) return T`melindungi ${at({ s: kept, p: Math.abs(g.b[kept]) })}`;
    if (safe && hit.length) return T`menyerang ${at(hit[0])}`;
    const home = c === 1 ? 7 : 0;
    if ((p === E.N || p === E.B) && f >> 4 === home && t >> 4 !== home && ply < 30) return T`mengeluarkan ${LOW[p]} ke petak yang lebih aktif`;
    if (p === E.P && ply < 16 && ["d4", "e4", "d5", "e5"].includes(name(t))) return T("menguasai pusat papan");
    const pawns = (cols, ok) => { for (let s = 0; s < 120; s++) if (!(s & 0x88) && Math.abs(g.b[s]) === E.P && cols.includes(s & 7) && ok(s)) return true; return false; };
    if (p === E.R && (f & 7) !== (t & 7) && !pawns([t & 7], () => true)) return T("menempatkan benteng di lajur terbuka");
    if (p === E.P && (c === 1 ? t >> 4 <= 3 : t >> 4 >= 4) && !pawns([(t & 7) - 1, t & 7, (t & 7) + 1], s => g.b[s] === -c && (s >> 4) * c < (t >> 4) * c)) return T("mendorong pion bebas menuju promosi");
    return null;
  } finally { while (g.stack.length > undone) g.undo(); }
}

/* Kenapa langkah m buruk? {kind, text}. a = nilai sebelum, b = nilai sesudah langkah. */
function fault(g, m, a, b, ply) {
  const c = g.turn, uci = g.uci(m), f = from(m), p = Math.abs(g.b[f]), home = c === 1 ? 7 : 0, calm = !(flag(m) & CAP) && !threatened(g, f);
  const early = ply < 14 && p === E.Q && f >> 4 === home && calm ? T("Ratu keluar terlalu awal, jadi mudah dikejar bidak lawan.")   // kebiasaan yang jelas terlihat di papan
    : p === E.K && !(flag(m) & (OO | OOO)) && g.cas & (c === 1 ? 3 : 12) && !g.check() ? T("Raja bergerak, jadi tidak bisa rokade lagi.")
    : ply < 16 && calm && (p === E.N || p === E.B) && f >> 4 !== home ? T("Bidak yang sama melangkah lagi, padahal bidak lain belum keluar.") : "";
  if (a.mate != null && a.mate * c > 0 && !(b.mate != null && b.mate * c > 0)) {
    const n = Math.abs(a.mate); return { kind: "miss", text: n === 1 ? T("Ada skakmat langsung yang terlewat.") : T`Ada skakmat dalam ${n} langkah yang terlewat.` };
  }
  const mine = swing(g, [uci, ...b.pv], c), could = swing(g, a.pv, c), depth = g.stack.length;
  g.move(m);
  try {
    const r = b.best && g.parse(b.best); if (r == null) return { kind: "pos", text: T("Posisinya jadi lebih sulit setelah ini.") };
    const say = words(g, r);
    if (b.mate != null && b.mate * c < 0) {
      const n = Math.abs(b.mate); return { kind: "mate", text: n === 1 ? T`Setelah ini lawan langsung skakmat: ${say}.` : T`Ini membuka jalan skakmat dalam ${n} langkah, dimulai dari ${say}.` };
    }
    if (mine <= -1 && could <= -mine) {   // kalau yang terlewat lebih besar daripada yang hilang, itu yang diceritakan
      if (flag(r) & CAP) {
        const s = to(r), cs = flag(r) & EP ? s - 16 * c : s, p = Math.abs(g.b[cs]), by = LOW[Math.abs(g.b[from(r)])];
        g.move(r); const free = !g.moves().some(x => to(x) === s); g.undo();
        return { kind: "hang", text: T`${UP[p]} di ${name(cs)} bisa dimakan ${by}.` + " " + (free ? T("Tidak ada yang bisa membalas.") : T`Akhirnya hilang material ${worth(-mine)}.`) };
      }
      g.move(r); const hit = targets(g, to(r)); g.undo();
      if (hit.length > 1) return { kind: "fork", text: T`Balasan ${say} menyerang ${at(hit[0])} dan ${at(hit[1])} sekaligus. Ini disebut garpu.` };
      return { kind: "hang", text: T`Balasan ${say} merebut material ${worth(-mine)}.` };
    }
    g.move(r); const hit = threatened(g, to(r)) ? [] : targets(g, to(r)); g.undo();
    if (could - mine >= 1 && could >= 1) return { kind: "miss", text: T`Ada kesempatan merebut material ${worth(could)} yang terlewat.` };
    return { kind: "pos", text: early || (hit.length ? T`Balasan ${say} menyerang ${at(hit[0])}, jadi lawan yang memegang kendali.` : T("Belum ada bidak yang hilang, tapi posisinya jadi lebih sulit.")) };
  } finally { while (g.stack.length > depth) g.undo(); }
}

// ── Opening yang dikenal ───────────────────────────────────────────────────
function bookOf(list) {   // kunci posisi → nama semua opening yang melewatinya
  const map = new Map();
  for (const o of list) {
    const g = new E.Game();
    for (const s of o.san) { const m = g.moves().find(x => g.san(x).replace(/[+#]/, "") === s); if (m === undefined) break; g.move(m); const k = g.key(); map.set(k, (map.get(k) || []).concat(o.name)); }
  }
  return map;
}

const better = (g, m, ply, a) => { const p = purpose(g, m, ply, a.pv); return { u: a.best, san: g.san(m), say: words(g, m), why: p ? T`Langkah ini ${p}.` : T("Ini langkah terkuat di posisi itu.") }; };
/* moves = uci[], ev = nilai posisi 0..n, me = 1/-1/0 (0 = ulas kedua pihak) */
function review(moves, ev, me, openings) {
  const g = new E.Game(), book = bookOf(openings || []), out = [], king = { 1: false, "-1": false }; let inBook = true, opening = "";
  moves.forEach((u, i) => {
    const m = g.parse(u), c = g.turn, a = ev[i], b = ev[i + 1], wb = win(b), best = a.best ? g.parse(a.best) : null, top = best === m, drop = top ? 0 : Math.max(0, (win(a) - wb) * c);
    // di awal partai banyak pilihan yang sama baiknya, jadi lebih longgar
    const x = { i, c, u, san: g.san(m), say: words(g, m), drop, w: wb, e: b, k: top ? "best" : drop < (i < 12 ? 8 : 5) ? "good" : drop < 10 ? "inacc" : drop < 20 ? "mist" : "blun", why: "", tag: "", better: null, gift: false, sure: false };
    const wins = e => e.mate != null && e.mate * c > 0;
    if (x.k === "good" && wins(a) && Math.abs(a.mate) <= 5 && !wins(b)) x.k = "inacc";   // skakmat dekat terlewat walau masih menang
    if (flag(m) & (OO | OOO)) king[c] = true;
    if (inBook) {
      g.move(m); const names = book.get(g.key()); g.undo();
      if (!names || drop >= 20) inBook = false; else { x.k = "book"; if (i > 1 && names.length <= 4) opening = names[0]; }
    }
    if (x.k !== "book" && g.moves().length === 1) x.k = "only";
    if (BAD[x.k]) {
      const f = fault(g, m, a, b, i); x.tag = f.kind; x.why = f.text;
      if (best != null) x.better = better(g, best, i, a);
    } else if (x.k === "only") x.why = T("Satu-satunya langkah yang boleh di posisi ini.");
    else {
      const p = purpose(g, m, i, [u, ...b.pv]), prev = out[i - 1]; x.sure = !!p; x.gift = x.k === "best" && !!prev && prev.drop >= 10;
      x.why = p ? T`Langkah ini ${p}.` : x.k === "book" ? T("Langkah opening yang umum dimainkan.") : top ? T("Ini langkah terkuat di posisi ini.") : T("Langkah yang aman dan masuk akal.");
      if (x.k === "good" && drop >= 2 && best != null) { x.better = better(g, best, i, a); if (!p) x.why = T("Masih aman, tapi ada yang lebih kuat."); }
      if (x.gift) x.why += " " + T("Kesalahan lawan langsung dimanfaatkan.");
    }
    g.move(m); out.push(x);
  });
  const side = c => {
    const l = out.filter(x => x.c === c), n = {}; for (const x of l) n[x.k] = (n[x.k] || 0) + 1;
    const acc = average(l.filter(x => x.k !== "only" && x.k !== "book").map(x => accuracy(x.drop))); return { acc: acc == null && l.length ? 100 : acc, n };
  };
  const mine = out.filter(x => !me || x.c === me), bad = mine.filter(x => BAD[x.k]).sort((x, y) => BAD[y.k] - BAD[x.k] || y.drop - x.drop);
  const good = mine.filter(x => x.k === "best" && (x.gift || x.sure)).sort((x, y) => y.gift - x.gift || y.i - x.i);
  return { moves: out, w: side(1), b: side(-1), opening, bad, good, tips: tips(mine, bad, king, me) };
}

/* Kebiasaan yang paling membantu, dari jenis kesalahan yang paling merugikan */
function tips(mine, bad, king, me) {
  const sum = {}, out = []; for (const x of bad) sum[x.tag] = (sum[x.tag] || 0) + x.drop;
  const TIP = {
    hang: T("Sebelum melangkah, cek dulu: bidak mana yang bisa dimakan lawan setelah ini?"), fork: T("Waspadai garpu. Lihat petak tempat satu bidak lawan bisa menyerang dua bidakmu, terutama kuda."),
    mate: T("Jaga raja. Setiap giliran, tanyakan: skak apa saja yang bisa diberikan lawan?"), miss: T("Di setiap giliran, periksa dulu semua skak dan bidak lawan yang bisa dimakan."),
  };
  for (const k of Object.keys(sum).sort((a, b) => sum[b] - sum[a])) if (TIP[k]) out.push(TIP[k]);
  if (me && !king[me] && mine.length >= 15 && out.length < 2) out.push(T("Usahakan rokade di sepuluh langkah pertama supaya raja aman."));
  if (!out.length && bad.length) out.push(bad[0].i < 24 ? T("Keluarkan kuda dan gajah lebih dulu, lalu cari petak yang membuat bidakmu aktif.") : T("Bandingkan dua atau tiga pilihan sebelum melangkah, lalu bayangkan balasan terbaik lawan."));
  return out.slice(0, 2);
}

// ── Menjalankan mesin ──────────────────────────────────────────────────────
/* Balasan mesin (baris UCI) → nilai posisi dari sudut pandang Putih */
function read(lines, turn) {
  const best = (lines.find(l => /^bestmove/.test(l)) || "").split(" ")[1], all = [];
  for (const l of lines) { const m = /\bscore (cp|mate) (-?\d+)(?! (?:lower|upper)bound).* pv (.+)$/.exec(l); if (m) all.push({ [m[1]]: m[2] * turn, pv: m[3].split(" bmc ")[0].trim().split(" ") }); }
  const last = all[all.length - 1]; if (!last) return null;
  const full = all.filter(x => x.pv[0] === best && x.pv.length > 4).pop() || all.filter(x => x.pv[0] === best).pop();   // jalur terakhir sering terpotong
  return Object.assign(last, { best, pv: full ? full.pv : [best] });
}
/* search(moves, ms, baru) → nilai posisi. Semua posisi dinilai cepat dari belakang (ingatan mesin ikut membantu),
   lalu setiap langkah yang dicurigai salah dihitung ulang lebih lama supaya tidak salah tuduh. */
async function analyse(moves, search, tell) {
  const n = moves.length, ms = Math.max(90, Math.min(180, 9000 / n)), ev = [], g = new E.Game(), end = []; let done = 0;
  for (let i = 0; i <= n; i++) {
    const s = g.status(); if (s && i === n || s && !g.moves().length) end[i] = { best: null, pv: [], ...s.result === "draw" ? { cp: 0 } : { mate: s.result === "w" ? 1 : -1 } };
    if (i < n) { const m = g.parse(moves[i]); if (m === null) throw new Error("langkah " + moves[i]); g.move(m); }
  }
  const look = async (i, t, fresh) => end[i] || search(moves.slice(0, i), t, fresh);
  for (let i = n; i >= 0; i--) { ev[i] = await look(i, ms); tell(++done / (n + 1) * 0.7); }
  const drop = i => (win(ev[i]) - win(ev[i + 1])) * (i % 2 ? -1 : 1);
  const doubt = moves.map((u, i) => i).filter(i => ev[i].best !== moves[i] && drop(i) >= 4).sort((a, b) => drop(b) - drop(a)).slice(0, 10), again = new Set(doubt.flatMap(i => [i, i + 1]));
  done = 0; for (const i of again) { ev[i] = await look(i, ms * 2.5, true); tell(0.7 + ++done / again.size * 0.3); }
  tell(1); return ev;
}

return { read, analyse, words, win, accuracy, average, swing, purpose, fault, threatened, targets, review, BAD };
});
