/* ==========================================================================
   tema.js — tema papan: Klasik (bawaan), Superhero, Wayang, Marmer.
   Tampilannya di CSS (html[data-tema] di catur/index.html); gambarnya di tema/:
   <id>.webp       12 bidak: kolom k q r b n p, baris putih lalu hitam, satu petak 360x408
   <id>-papan.webp papan 8x8 · pilihan.webp gambar kecil untuk menu
   Tema dipakai setelah gambarnya selesai diunduh, jadi papan tidak pernah kosong.
   ========================================================================== */
(function (w) {
"use strict";
const { pieceSVG, skin } = w.ChessArt, KEY = "chibi_chess_tema", ids = ["hero", "wayang", "marmer"], box = document.getElementById("tema");
const radio = id => box.querySelector(`input[value="${id}"]`), ready = {};
let now = "", want = "";   // "" = Klasik

const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const load = id => ready[id] = ready[id] || Promise.all([img(`/tema/${id}.webp`), img(`/tema/${id}-papan.webp`)]).then(a => a[0], e => { delete ready[id]; throw e; });

function use(id, sheet) {
  now = id; skin(sheet || null);
  if (id) document.documentElement.dataset.tema = id; else delete document.documentElement.dataset.tema;
}
async function set(id) {
  want = id; radio(id).checked = true;
  box.querySelectorAll("label").forEach(x => x.classList.toggle("wait", !!id && x.contains(radio(id))));
  try { const sheet = id && await load(id); if (want === id) use(id, sheet); return true; }
  catch (e) { if (want === id) { want = now; radio(now).checked = true; } return false; }
  finally { if (want === id || want === now) box.querySelectorAll(".wait").forEach(x => x.classList.remove("wait")); }
}

box.querySelector(".th").innerHTML = pieceSVG("w", "n") + pieceSVG("b", "k");
box.addEventListener("change", async e => {
  const id = e.target.value;
  if (await set(id)) { if (now === id) try { localStorage.setItem(KEY, id); } catch (x) {} }
  else w.dispatchEvent(new CustomEvent("temagagal"));
});
let saved = ""; try { saved = localStorage.getItem(KEY) || ""; } catch (e) {}
if (ids.includes(saved)) set(saved).then(ok => { if (!ok) w.addEventListener("online", () => { if (!now && !want) set(saved); }, { once: true }); });
})(window);
