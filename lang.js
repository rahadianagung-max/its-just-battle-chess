/* ==========================================================================
   lang.js — dua bahasa. Kode dan HTML ditulis dalam bahasa Indonesia; teks itu
   sekaligus jadi kunci terjemahan di en.js (hanya dimuat kalau LANG = "en").
   T("Teks") atau T`Halo ${nama}` → kunci "Halo {0}".
   ========================================================================== */
(function (w) {
"use strict";
const D = w.LANG === "en" ? w.EN || {} : null;
w.T = (s, ...v) => {
  const key = typeof s === "string" ? s : s.reduce((a, x, i) => a + "{" + (i - 1) + "}" + x);
  return ((D && D[key]) || key).replace(/\{(\d)\}/g, (m, i) => i in v ? v[i] : m);
};
if (!D) return;
// Teks di index.html: diterjemahkan sekali sebelum skrip lain berjalan
const tr = s => { const k = s.trim(); return D[k] ? s.replace(k, () => D[k]) : s; };
const it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (it.nextNode()) { const n = it.currentNode; if (!/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) { const t = tr(n.data); if (t !== n.data) n.data = t; } }
for (const a of ["aria-label", "placeholder", "label"]) document.querySelectorAll("[" + a + "]").forEach(x => x.setAttribute(a, tr(x.getAttribute(a))));
})(window);
