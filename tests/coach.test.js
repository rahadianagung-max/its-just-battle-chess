/* Penilaian dan penjelasan ulasan partai. Jalankan: node tests/coach.test.js */
"use strict";
const assert = require("assert"); global.window = global.window || {}; global.LANG = "id"; require("../lang.js"); global.T = global.T || window.T;
const E = require("../engine.js"), C = require("../coach.js"), LIST = require("../openings.js");
let n = 0; const test = (name, f) => { f(); n++; };
const line = s => { const g = new E.Game(), out = []; for (const x of s.split(" ")) { const m = g.moves().find(y => g.san(y).replace(/[+#]/, "") === x); assert(m !== undefined, x); out.push(g.uci(m)); g.move(m); } return { g, out }; };
/* why(partai, balasan terbaik lawan, nilai sebelum, nilai sesudah, langkah terbaik): alasan untuk langkah terakhir */
function why(s, reply, a, b, best) {
  const { g, out } = line(s), p = pv => pv ? pv.split(" ") : []; g.undo();
  const key = g.key(), f = C.fault(g, g.parse(out[out.length - 1]), { ...a, best: p(best)[0], pv: p(best) }, { ...b, best: p(reply)[0], pv: p(reply) }, out.length - 1);
  assert.strictEqual(g.key(), key, "papan harus kembali seperti semula"); return f;
}
test("peluang menang dan akurasi", () => {
  assert.strictEqual(C.win({ cp: 0 }), 50); assert(C.win({ cp: 300 }) > 74 && C.win({ cp: 300 }) < 76); assert.strictEqual(C.win({ mate: -3 }), 0);
  assert(Math.abs(C.win({ cp: 120 }) + C.win({ cp: -120 }) - 100) < 1e-9); assert(C.accuracy(0) > 99.9 && C.accuracy(100) < 1); assert.strictEqual(C.average([]), null); assert.strictEqual(C.average([100, 100]), 100);
});
test("baca balasan mesin", () => {
  const r = C.read(["info depth 1 score cp 20 nodes 9 pv e2e4 e7e5 bmc 1", "info depth 9 score cp 34 lowerbound nodes 9 pv d2d4", "info depth 9 score cp 31 nodes 9 pv e2e4 c7c5 g1f3 d7d6 d2d4", "info depth 10 score cp 28 nodes 9 pv e2e4", "bestmove e2e4 ponder c7c5"], -1);
  assert.deepStrictEqual([r.cp, r.best, r.pv.length], [-28, "e2e4", 5]); assert.strictEqual(C.read(["info depth 3 score mate -2 nodes 1 pv a2a3", "bestmove a2a3"], -1).mate, 2); assert.strictEqual(C.read(["bestmove (none)"], 1), null);
});
test("membuka skakmat", () => { const f = why("e4 e5 Bc4 Nc6 Qh5 Nf6", "h5f7", { cp: 20 }, { mate: 1 }, "d8e7"); assert.strictEqual(f.kind, "mate"); assert(/langsung skakmat: Ratu makan f7/.test(f.text), f.text); });
test("bidak gratis", () => { const h = why("e4 e5 Nf3 Nf6 Nc3 Bc5 Bc4 Ng4 O-O Nxf2 Rxf2 Qh4", "f3h4", { cp: 60 }, { cp: 900 }, "c5f2 f2f2"); assert.strictEqual(h.kind, "hang"); assert(/^Ratu di h4 bisa dimakan kuda\. Tidak ada/.test(h.text), h.text); });
test("garpu", () => { const f = why("d4 c5 a3 cxd4 Bg5", "d8a5 b2b4 a5g5", { cp: 0 }, { cp: -400 }, "d1d4"); assert.deepStrictEqual([f.kind, f.text], ["fork", "Balasan Ratu ke a5 menyerang raja dan gajah di g5 sekaligus. Ini disebut garpu."]); });
test("yang terlewat lebih besar daripada yang hilang", () => { const f = why("e4 e5 Nf3 Nf6 Nc3 Nxe4 a3", "e4c3 d2c3", { cp: 300 }, { cp: 0 }, "c3e4 d7d5 e4c3"); assert.deepStrictEqual([f.kind, f.text], ["miss", "Ada kesempatan merebut material seharga kuda atau gajah yang terlewat."]); });
test("skakmat terlewat", () => { const f = why("f3 e5 g4 d6", "e2e3", { mate: -1 }, { cp: -100 }, "d8h4"); assert.deepStrictEqual([f.kind, f.text], ["miss", "Ada skakmat langsung yang terlewat."]); });
test("manfaat langkah", () => {
  const say = s => { const { g, out } = line(s); g.undo(); const m = g.parse(out[out.length - 1]), k = g.key(), p = C.purpose(g, m, out.length - 1, [out[out.length - 1]]); assert.strictEqual(g.key(), k); return p; };
  assert.strictEqual(say("e4"), "menguasai pusat papan"); assert.strictEqual(say("e4 e5 Nf3"), "mengeluarkan kuda ke petak yang lebih aktif");
  assert.strictEqual(say("e4 e5 Nf3 Nc6 Bc4 Bc5 O-O"), "mengamankan raja dan mengaktifkan benteng"); assert.strictEqual(say("f3 e5 g4 Qh4"), "mengakhiri partai dengan skakmat");
  assert.strictEqual(say("e4 d5 exd5 Qxd5"), "memakan balik pion"); assert.strictEqual(say("e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5"), "menyerang kuda di e5"); assert.strictEqual(say("d4 c5 a3 cxd4 Bg5 Qa5"), "menyerang raja dan gajah di g5 sekaligus");
});
test("label, opening, dan ringkasan", () => {
  const { out } = line("e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7"), ev = [30, 25, 0, 10, 0].map((cp, i) => ({ cp, best: ["e2e4", "e7e5", "g1f3", "g8f6", "b1c3"][i], pv: [["e2e4", "e7e5", "g1f3", "g8f6", "b1c3"][i]] }));
  ev.push({ cp: 0, best: "d8e7", pv: ["d8e7"] }, { mate: 1, best: "h5f7", pv: ["h5f7"] }, { mate: 1, best: null, pv: [] });
  const w = C.review(out, ev, 1, LIST), b = C.review(out, ev, -1, LIST); assert.strictEqual(w.moves[6].k, "best"); assert(w.moves[6].gift); assert.strictEqual(w.bad.length, 0); assert.strictEqual(w.good[0].i, 6);
  assert.strictEqual(b.bad[0].i, 5); assert.strictEqual(b.bad[0].k, "blun"); assert.strictEqual(b.bad[0].better.san, "Qe7"); assert(b.tips[0].startsWith("Jaga raja")); assert.strictEqual(w.w.acc, b.w.acc); assert(b.b.acc < 60);
  const it = line("e4 e5 Nf3 Nc6 Bc4 Bc5"); assert(/Ital|Giuoco/i.test(C.review(it.out, [...it.out, ""].map(() => ({ cp: 20, best: "a2a3", pv: ["a2a3"] })), 1, LIST).opening));
});
test("300 partai acak: tidak pernah gagal, papan utuh, setiap langkah punya penjelasan", () => {
  let r = 7; const rnd = k => (r = (r * 48271) % 2147483647) % k;
  for (let q = 0; q < 300; q++) {
    const g = new E.Game(), mv = [], ev = [];
    for (let i = 0; ; i++) {
      const ms = g.moves(), st = g.status(); if (st && (!ms.length || i >= 60) || i >= 60) { ev.push({ cp: 0, best: null, pv: [] }); break; }
      const pv = []; for (let d = 0; d < 6; d++) { const l = g.moves(); if (!l.length) break; const m = l[rnd(l.length)]; pv.push(g.uci(m)); g.move(m); } for (const _ of pv) g.undo();
      ev.push({ ...rnd(9) ? { cp: rnd(1200) - 600 } : { mate: (rnd(6) + 1) * (rnd(2) ? 1 : -1) }, best: pv[0], pv }); const m = ms[rnd(ms.length)]; mv.push(g.uci(m)); g.move(m);
    }
    const x = C.review(mv, ev, [1, -1, 0][q % 3], LIST); assert.strictEqual(x.moves.length, mv.length); for (const y of x.moves) { assert(y.why && !/undefined|null|NaN/.test(y.why + (y.better ? y.better.say + y.better.why : "")), y.why); if (C.BAD[y.k]) assert(y.better && y.better.u !== y.u); }
  }
});
(async () => {
  let calls = 0, last = 0; const { out } = line("e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7"), ev = await C.analyse(out, async (mv, ms, fresh) => { calls++; return { cp: mv.length === 6 ? 900 : 0, best: "a2a3", pv: ["a2a3"] }; }, p => { assert(p >= last && p <= 1); last = p; });
  assert.strictEqual(ev.length, 8); assert.deepStrictEqual([ev[7].mate, ev[7].best], [1, null]); assert(calls > 7 && calls <= 7 + 8); assert.strictEqual(last, 1); console.log(++n + " passed");
})().catch(e => { console.error(e); process.exit(1); });
