/* Isi Edge Function chess-push: menyusun pesan, mengenkripsi (RFC 8291), menandatangani (VAPID, RFC 8292), dan mengirim.
   Hanya memakai WebCrypto, tanpa library. Tidak bergantung pada Deno, jadi bisa diuji dengan Node: tests/push.test.mjs */
const enc = new TextEncoder(), S = crypto.subtle, EC = { name: "ECDH", namedCurve: "P-256" }, SIGN = { name: "ECDSA", namedCurve: "P-256" };
export const b64 = u8 => btoa(String.fromCharCode(...u8)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
export const un64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const join = (...a) => { const r = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length; } return r; };
const hkdf = async (salt, ikm, info, n) => new Uint8Array(await S.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, await S.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), n * 8));

/* fix = {salt, keys} hanya untuk uji dengan contoh resmi RFC 8291 */
export async function encrypt(text, p256dh, auth, fix) {
  const ua = un64(p256dh), salt = fix ? fix.salt : crypto.getRandomValues(new Uint8Array(16)), k = fix ? fix.keys : await S.generateKey(EC, true, ["deriveBits"]);
  const pub = new Uint8Array(await S.exportKey("raw", k.publicKey));
  const shared = new Uint8Array(await S.deriveBits({ name: "ECDH", public: await S.importKey("raw", ua, EC, false, []) }, k.privateKey, 256));
  const ikm = await hkdf(un64(auth), shared, join(enc.encode("WebPush: info\0"), ua, pub), 32);
  const cek = await S.importKey("raw", await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]);
  const body = await S.encrypt({ name: "AES-GCM", iv: await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12) }, cek, join(enc.encode(text), [2]));
  return join(salt, [0, 0, 16, 0, pub.length], pub, new Uint8Array(body));
}
export async function vapid(endpoint, pub, priv, now = Date.now()) {
  const part = o => b64(enc.encode(JSON.stringify(o))), key = await S.importKey("jwk", priv, SIGN, false, ["sign"]);
  const t = part({ typ: "JWT", alg: "ES256" }) + "." + part({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 43200, sub: "https://banta.web.id" });
  return `vapid t=${t}.${b64(new Uint8Array(await S.sign({ name: "ECDSA", hash: "SHA-256" }, key, enc.encode(t))))}, k=${pub}`;
}

// ── Isi pesan ──────────────────────────────────────────────────────────────
const time = (d, en) => !d.base ? (en ? "no clock" : "tanpa waktu") : `${d.base / 60}${d.inc ? "+" + d.inc : ""} ${en ? "min" : "menit"}`;
const TEXT = {
  hello: d => ({ id: ["Notifikasi aktif 🎉", "Kamu dikabari saat ditantang, tiba giliranmu, atau turnamenmu mulai."], en: ["Notifications are on 🎉", "We'll let you know when you're challenged, when it's your turn, or when your tournament starts."] }),
  duel: d => ({ id: [`${d.foe} menantangmu! ⚔️`, `Partai ${time(d)}. Ketuk untuk menjawab.`], en: [`${d.foe} challenged you! ⚔️`, `${time(d, 1)} game. Tap to answer.`] }),
  start: d => ({ id: [`${d.foe} siap bertanding! ⚔️`, d.seat === "w" ? "Partai dimulai, dan kamu melangkah duluan." : "Partai dimulai. Kamu main Hitam."], en: [`${d.foe} is ready to play! ⚔️`, d.seat === "w" ? "The game has started and you move first." : "The game has started. You play Black."] }),
  turn: d => ({ id: ["Giliranmu melangkah ♟️", `${d.foe} sudah melangkah.`], en: ["Your move ♟️", `${d.foe} has moved.`] }),
  tour: d => ({ id: [`${d.name}: ${d.cup && d.round > 1 ? "babak baru" : "turnamen dimulai"} 🏆`, d.cup ? `Lawanmu ${d.foe}. Buka, lalu tekan Siap.` : "Buka untuk melihat daftar lawanmu."], en: [`${d.name}: ${d.cup && d.round > 1 ? "new round" : "tournament started"} 🏆`, d.cup ? `You face ${d.foe}. Open it and tap Ready.` : "Open it to see your opponents."] }),
  ready: d => ({ id: [`${d.foe} menunggumu 🏆`, `Dia sudah siap main di ${d.name}.`], en: [`${d.foe} is waiting for you 🏆`, `They're ready to play in ${d.name}.`] }),
};
export function message(kind, d, lang) {
  const [title, body] = TEXT[kind](d)[lang === "en" ? "en" : "id"];
  const url = kind === "hello" ? "/" : kind === "duel" ? "/?tantangan=1" : d.tour ? "/?tour=" + d.tour : "/?room=" + d.room;
  // tag: kabar baru tentang hal yang sama menggantikan yang lama
  return { title, body, url, tag: kind === "hello" ? "hello" : kind === "duel" ? "duel-" + d.foe : d.tour ? "tour-" + d.tour : "room-" + d.room };
}

// ── Kerja ──────────────────────────────────────────────────────────────────
const nap = ms => new Promise(r => setTimeout(r, ms));
export async function setup(rpc) {   // sekali saja; panggilan berikutnya hanya mengembalikan kunci publik yang sudah ada
  const old = await rpc("chess_push_key", {}); if (old) return old;
  const k = await S.generateKey(SIGN, true, ["sign"]), { kty, crv, x, y, d } = await S.exportKey("jwk", k.privateKey);
  return rpc("chess_push_setup", { p_pub: b64(new Uint8Array(await S.exportKey("raw", k.publicKey))), p_priv: { kty, crv, x, y, d } });
}
export async function run(id, { rpc, fetch, sleep = nap }) {
  let job;
  for (let i = 0; ; i++) {
    job = await rpc("chess_push_take", { p_id: id });
    if (!job) return "dilewati";
    if (!job.wait) break;
    if (i > 2) return "terlalu lama";
    await sleep(Math.min(70, job.wait) * 1000 + 300);
  }
  const gone = [], codes = await Promise.all(job.to.map(async s => {
    const body = await encrypt(JSON.stringify(message(job.kind, job.data, s.lang)), s.p256dh, s.auth);
    const headers = { Authorization: await vapid(s.endpoint, job.pub, job.priv), "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", TTL: job.kind === "duel" || job.kind === "tour" ? "43200" : job.kind === "ready" ? "120" : "3600", Urgency: "high" };
    for (let n = 0; ; n++) {
      let code = 0; try { code = (await fetch(s.endpoint, { method: "POST", headers, body, redirect: "manual", signal: AbortSignal.timeout(10000) })).status; } catch (e) {}
      if (code === 404 || code === 410) gone.push(s.endpoint);   // aplikasinya sudah dihapus atau izinnya dicabut
      if (code && code !== 429 && code < 500 || n) return code;
      await sleep(2000);
    }
  }));
  if (gone.length) await rpc("chess_push_gone", { p_endpoints: gone });
  return job.kind + " " + codes.join(",");
}
