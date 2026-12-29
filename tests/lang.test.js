/* Setiap teks Indonesia (T(...) di kode, teks & atribut di index.html, jalur opening, pesan server) harus punya
   terjemahan di en.js, dengan isian {0} yang sama. Jalankan: node tests/lang.test.js */
"use strict";
const fs = require("fs"), path = require("path"), root = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(root, f), "utf8");
global.window = {}; require("../en.js"); const EN = window.EN, need = new Map(), add = (k, from) => need.has(k) || need.set(k, from);
for (const f of ["game", "online", "rank", "duel", "tour", "chat", "coach", "learn", "review", "pwa", "push", "art", "tema"]) {
  const s = read(f + ".js");
  for (const m of s.matchAll(/\bT\("((?:[^"\\]|\\.)*)"\)/g)) add(JSON.parse(`"${m[1]}"`), f);
  // T`...${...}...`: isian boleh memuat kurung dan tanda kutip
  for (const m of s.matchAll(/\bT`/g)) {
    let i = m.index + 2, k = "", n = 0;
    while (s[i] !== "`") {
      if (s[i] !== "$" || s[i + 1] !== "{") { k += s[i++]; continue; }
      let d = 1; i += 2; while (d) { if (s[i] === "{") d++; if (s[i] === "}") d--; i++; } k += `{${n++}}`;
    }
    add(k, f);
  }
}
const body = read("catur/index.html").replace(/<!--[^]*?-->/g, "").replace(/<(script|style)\b[^]*?<\/\1>/g, "").replace(/^[^]*<body[^>]*>/, "");
const dec = s => s.replace(/&amp;/g, "&").replace(/&nbsp;/g, "\u00a0").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
const SAME = new Set(["Just Battle Chess", "Trekkr", "Bahasa / Language", "ID", "EN", "ELO", "AI", "Player ID", "WhatsApp", "Email", "Online", "Undo", "Blitz", "Rapid", "Bullet", "trekkr.online", "Menu", "Opening", "Gambit", "Defense", "Battle Chess", "Chat", "Total", "💬 Chat", "Sniper 🎯", "Superhero", "Wayang", "A Beautiful Game", "© ASWF, Moeen Sayed & Mujtaba Sayed,", "CC BY 4.0"]); // sama di kedua bahasa
const html = t => { t = dec(t); if (/[a-zA-Z]{2}/.test(t) && !/^(Bullet|Blitz|Rapid) \d/.test(t) && !SAME.has(t)) add(t, "catur/index.html"); };
for (const m of body.matchAll(/>([^<]+)</g)) html(m[1]);
for (const m of body.matchAll(/\s(?:aria-label|placeholder|label)="([^"]*)"/g)) html(m[1]);
for (const o of require("../openings.js")) { for (const k of [o.idea, o.plan, o.risk, o.lvl, ...o.why]) if (k) add(k, "openings"); }
for (const f of fs.readdirSync(path.join(root, "supabase"), { recursive: true })) if (f.endsWith(".sql"))
  for (const m of read(path.join("supabase", f)).matchAll(/raise exception\s+'((?:[^']|'')*)'/g)) add(m[1].replace(/''/g, "'"), f);
const holes = s => (s.match(/\{\d\}/g) || []).sort().join(), bad = [];
for (const [k, f] of need) { if (EN[k] === undefined) bad.push(`belum ada [${f}] ${JSON.stringify(k)}`); else if (holes(k) !== holes(EN[k])) bad.push(`isian beda [${f}] ${k}`); }
for (const k in EN) if (!need.has(k)) bad.push(`tidak dipakai lagi ${JSON.stringify(k)}`);
if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
console.log(need.size + " teks, semuanya punya terjemahan Inggris.");
