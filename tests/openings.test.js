/* Setiap jalur opening harus legal, penjelasannya lengkap, dan berakhir di langkah pemain. */
const assert = require("assert"), E = require("../engine.js"), LIST = require("../openings.js");
assert.strictEqual(new Set(LIST.map(o => o.id)).size, LIST.length);
for (const o of LIST) {
  const g = new E.Game();
  o.san.forEach((s, i) => {
    const m = g.moves().filter(x => g.san(x).replace(/[+#]/, "") === s);
    assert.strictEqual(m.length, 1, `${o.id} langkah ${i + 1}: ${s}`);
    assert(o.why[i] && o.why[i].length <= 95, `${o.id} ${s}: penjelasan kosong atau terlalu panjang`);
    g.move(m[0]);
  });
  assert.strictEqual(o.san.length % 2, o.side === "w" ? 1 : 0, o.id + " harus berakhir di langkah pemain");
}
console.log(LIST.length + " opening sah");
