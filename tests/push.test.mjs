/* Enkripsi & tanda tangan notifikasi. Jalankan: node tests/push.test.mjs */
import assert from "node:assert";
import { encrypt, vapid, message, run, setup, b64, un64 } from "../supabase/functions/chess-push/push.js";
const S = crypto.subtle, EC = { name: "ECDH", namedCurve: "P-256" };

// Contoh resmi RFC 8291, lampiran A
const pub = "BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8", raw = un64(pub);
const jwk = { kty: "EC", crv: "P-256", x: b64(raw.slice(1, 33)), y: b64(raw.slice(33)) };
const keys = { publicKey: await S.importKey("jwk", jwk, EC, true, []), privateKey: await S.importKey("jwk", { ...jwk, d: "yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw" }, EC, true, ["deriveBits"]) };
const out = await encrypt("When I grow up, I want to be a watermelon", "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4", "BTBZMqHH6r4Tts7J_aSIgg", { salt: un64("DGv6ra1nlYgDCS1FRnbzlw"), keys });
assert.strictEqual(b64(out), "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN");

// Kunci dibuat sekali, dan tanda tangannya bisa diperiksa dengan kunci publiknya
let conf = null; const rpc = async (f, a) => f === "chess_push_key" ? conf && conf.p_pub : (conf = a).p_pub;
const k1 = await setup(rpc); assert.strictEqual(await setup(rpc), k1);
const v = await vapid("https://fcm.googleapis.com/fcm/send/x", k1, conf.p_priv), [, h, c, s] = v.match(/^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=/);
assert(await S.verify({ name: "ECDSA", hash: "SHA-256" }, await S.importKey("raw", un64(k1), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]), un64(s), new TextEncoder().encode(h + "." + c)));
const claim = JSON.parse(Buffer.from(c, "base64url")); assert.strictEqual(claim.aud, "https://fcm.googleapis.com"); assert(claim.exp < Date.now() / 1000 + 86400);

// Setiap jenis pesan ada dalam dua bahasa, tanpa isian kosong
const d = { foe: "Budi", base: 600, inc: 5, seat: "w", room: "ABCDEF", name: "Piala", cup: true, round: 2 };
for (const kind of ["hello", "duel", "start", "turn", "tour", "ready"]) for (const l of ["id", "en"]) {
  const m = message(kind, kind === "tour" || kind === "ready" ? { ...d, tour: "QWERTY" } : d, l);
  assert(m.title && m.body && m.tag && m.url[0] === "/" && !/undefined|null|NaN/.test(JSON.stringify(m)), kind + l);
}

// Menunggu, mengulang sekali saat layanan sibuk, dan melupakan perangkat yang sudah tidak ada
const calls = [], naps = []; let turn = 0, busy = 0;
const to = ["a", "b"].map(x => ({ endpoint: "https://fcm.googleapis.com/" + x, p256dh: "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4", auth: "BTBZMqHH6r4Tts7J_aSIgg", lang: "id" }));
const r = await run("x", { sleep: async ms => naps.push(ms), fetch: async u => ({ status: u.endsWith("a") ? (busy++ ? 201 : 503) : 410 }), rpc: async (f, a) => { calls.push([f, a]); return f === "chess_push_take" ? (turn++ ? { kind: "turn", data: d, pub: k1, priv: conf.p_priv, to } : { wait: 20 }) : null; } });
assert.strictEqual(r, "turn 201,410"); assert.deepStrictEqual(naps, [20300, 2000]); assert.deepStrictEqual(calls.at(-1), ["chess_push_gone", { p_endpoints: [to[1].endpoint] }]);
console.log("notifikasi: enkripsi RFC 8291, tanda tangan, pesan, dan pengiriman ulang sah");
