/* ==========================================================================
   chat.js — chat dua pemain di room online (termasuk tantangan dan turnamen).
   Server: supabase/migrations/28_…. Keadaan room membawa nomor pesan terakhir
   (st.chat); isinya baru diambil kalau nomor itu naik. null = chat tidak ada
   (penonton, belum ada lawan). Dipakai game.js lewat window.ChessChat.
   ========================================================================== */
(function (w) {
"use strict";
const $ = id => document.getElementById(id), wide = matchMedia("(min-width:1024px)");
const get = (k, d) => { try { return JSON.parse(localStorage.getItem("chibi_chess_" + k)) || d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem("chibi_chess_" + k, JSON.stringify(v)); } catch (e) {} };
const QUICK = [T("Halo! 👋"), T("Semoga seru! 🍀"), T("Langkah bagus! 👏"), T("Ups 😅"), T("Sebentar ya ⏳"), T("GG! 🤝"), T("Makasih 🙏")];
const uuid = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; return [...b].map((x, i) => (/^(4|6|8|10)$/.test(i) ? "-" : "") + x.toString(16).padStart(2, "0")).join(""); };

let ui = null, cur = null, opened = false, bubT = 0;
let muted = get("muted", []); if (!Array.isArray(muted)) muted = [];
const isMuted = () => !!cur && muted.includes(cur.foe);
// Terbaca = panelnya tampak dan tidak tertutup dialog
const seen = () => !!cur && (wide.matches || opened) && !document.hidden && !document.querySelector("dialog[open]");
const unread = () => !cur || isMuted() ? 0 : cur.msgs.filter(m => !m.me && m.id > cur.read).length;

function drawBadge() {
  if (seen() && cur.last > cur.read) {
    cur.read = cur.last;
    const r = get("chat_read", {}); delete r[cur.code]; r[cur.code] = cur.read;
    const ks = Object.keys(r); while (ks.length > 8) delete r[ks.shift()];
    put("chat_read", r);
  }
  const n = unread();
  for (const id of ["hNum", "oNum"]) { $(id).hidden = !n; $(id).textContent = n > 9 ? "9+" : n; }
  $("bChat").setAttribute("aria-label", n ? T`Chat, ${n} pesan baru` : "Chat");
}
function draw() {
  const box = $("hList"), mute = isMuted();
  $("bChat").hidden = $("oChat").hidden = !cur;
  $("chat").hidden = !cur || !(wide.matches || opened);
  $("bChat").setAttribute("aria-expanded", opened);
  if (!cur) { bubble(""); return; }
  $("hFoe").textContent = T`💬 Chat dengan ${cur.foe}`;
  $("hMute").textContent = mute ? T("Tampilkan") : T("Bisukan");
  const list = cur.msgs.filter(m => m.me || !mute);
  box.textContent = "";
  if (mute || !list.length) {
    const p = document.createElement("p"); p.className = "mut mid"; box.appendChild(p);
    p.textContent = mute ? T`Pesan dari ${cur.foe} disembunyikan.` : T("Belum ada pesan. Sapa lawanmu!");
  }
  for (const m of list) {
    const p = document.createElement("p"), who = document.createElement("span");
    p.className = "msg" + (m.me ? " mine" : ""); who.className = "sr"; who.textContent = (m.me ? T("Kamu") : cur.foe) + ": ";
    p.append(who, m.text); box.appendChild(p);
  }
  box.scrollTop = box.scrollHeight;
  drawBadge();
}
/* Balon singkat di bilah nama lawan, supaya pesan terlihat tanpa menutupi papan */
function bubble(text) {
  const b = $("hBub"); clearTimeout(bubT); b.hidden = !text; if (!text) return;
  ui.foeBar().appendChild(b); b.textContent = "💬 " + text; bubT = setTimeout(() => { b.hidden = true; }, 6000);
}
function take(list, quiet) {
  const news = list.filter(m => m.id > cur.last); if (!news.length) return;
  cur.msgs = cur.msgs.concat(news).slice(-300); cur.last = news[news.length - 1].id; draw();
  const m = news.filter(x => !x.me).pop();
  if (quiet || !m || isMuted()) return;
  ui.sound();
  if (seen()) return;
  if (document.querySelector("dialog[open]")) ui.toast("💬 " + cur.foe + ": " + (m.text.length > 70 ? m.text.slice(0, 70) + "…" : m.text), 4000); else bubble(m.text);
}
async function pull() {
  const c = cur; if (c.pulling) return; c.pulling = true;
  try { const l = await c.room.chat(c.last); if (c === cur) { take(l, c.first); c.first = false; } }
  catch (e) {}   // dicoba lagi pada kabar room berikutnya
  c.pulling = false;
}
async function send(text) {
  const c = cur; text = text.trim(); if (!c || !text || c.sending) return;
  if (!c.draft || c.draft.text !== text) c.draft = { text, key: uuid() };   // kiriman ulang memakai kunci yang sama
  c.sending = true; $("hSend").disabled = true;
  try {
    const l = await c.room.say(text, c.draft.key, c.last); c.draft = null;
    if (c === cur) { take(l); if ($("hText").value.trim() === text) $("hText").value = ""; }
  } catch (e) { if (c === cur) ui.toast(e.message, 3500); }
  c.sending = false; $("hSend").disabled = false;
}
function show(on) {
  opened = on; draw(); if (on) bubble("");
  if (on && matchMedia("(hover:hover)").matches) $("hText").focus();   // di HP jangan langsung memunculkan papan ketik
}

w.ChessChat = {
  init(o) {
    ui = o;
    for (const q of QUICK) { const b = document.createElement("button"); b.type = "button"; b.className = "btn sm"; b.textContent = q; b.onclick = () => send(q); $("hQuick").appendChild(b); }
    $("bChat").onclick = () => show(!opened);
    $("oChat").onclick = () => { $("dOver").close(); show(true); };
    $("hBub").onclick = () => show(true);
    $("hX").onclick = () => { show(false); $("bChat").focus(); };
    $("chat").addEventListener("keydown", e => { if (e.key === "Escape" && !wide.matches) $("hX").onclick(); });
    $("hForm").onsubmit = e => { e.preventDefault(); send($("hText").value); };
    $("hMute").onclick = () => { if (isMuted()) muted = muted.filter(x => x !== cur.foe); else { muted = muted.concat(cur.foe).slice(-100); bubble(""); } put("muted", muted); draw(); };
    wide.addEventListener("change", draw);
    document.addEventListener("close", () => { if (cur) drawBadge(); }, true);   // dialog ditutup: panel tampak lagi
    document.addEventListener("visibilitychange", () => { if (cur) drawBadge(); });
    // Papan ketik HP menutupi bagian bawah layar: naikkan panelnya
    const vv = w.visualViewport, fit = () => { const s = $("chat").style; s.setProperty("--kb", Math.max(0, innerHeight - vv.height - vv.offsetTop) + "px"); s.setProperty("--vh", vv.height + "px"); };
    if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); fit(); }
  },
  /* n = {code, room, st} dari game.js, atau null saat meninggalkan room */
  update(n) {
    const st = n && n.st, me = st && st.you;
    if (!me || typeof st.chat !== "number") { if (cur) { cur = null; opened = false; $("hText").value = ""; draw(); } return; }
    const foe = st[me === "w" ? "b" : "w"];
    if (!cur || cur.code !== n.code) { cur = { code: n.code, foe, msgs: [], last: 0, read: get("chat_read", {})[n.code] || 0, first: st.chat > 0 }; opened = false; $("hText").value = ""; draw(); }
    cur.room = n.room;
    if (cur.foe !== foe) { cur.foe = foe; draw(); }
    if (st.chat > cur.last) pull();
  },
};
})(window);
