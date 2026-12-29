# banta.web.id

Halaman depan `index.html` (gambar di `depan/`) berisi tiga game, masing-masing dibuka di tab baru:

- **Just Battle Chess** di `/catur` (repo ini, dijelaskan di bawah)
- **Juragan Padel** di https://juragan.trekkr.online (repo sendiri)
- **Detektif Sosmed** di `/detektif` (folder `detektif/`)

Dulu catur ada di `/`. Tautan lama (`/?room=`, `/?tour=`, `/?pasang=1`, …), kembali dari login Google (`/?code=`), dan aplikasi yang dipasang dari `/` diteruskan ke `/catur` lewat `vercel.json` dan skrip di awal `index.html`. Jangan hapus pengalihan itu.

Pencarian: halaman depan, `/catur`, dan `/detektif` dibuka untuk Google (`index,follow`, data terstruktur di tiap halaman, `robots.txt`, `sitemap.xml`). `/cinema` masih `noindex`; kalau dibuka, ubah meta robots-nya dan tambahkan alamatnya ke `sitemap.xml`.

# Just Battle Chess

Game catur dengan animasi pertarungan: lawan AI, berdua di satu layar, atau online lewat tautan undangan.
Alamat resmi: https://banta.web.id/catur (alamat `its-just-battle-chess.vercel.app` dialihkan ke sana).
HTML/CSS/JS statis, tanpa proses build. Framework Preset di Vercel: **Other**.

- `catur/index.html` halaman dan gaya · `game.js` alur game · `engine.js` aturan catur · `ai.js` lawan AI
- `review.js` game review setelah partai selesai · `coach.js` penilaian dan penjelasan langkah (tanpa DOM) · `stockfish/` mesin catur Stockfish 10 (GPL-3, diunduh saat game review pertama dibuka)
- `openings.js` isi pelajaran opening · `learn.js` mode belajar dan latihan
- `pwa.js` pasang sebagai aplikasi (tautan langsung: `/pasang`) · `sw.js` cadangan offline · `manifest.webmanifest`. Berkas baru yang dimuat halaman harus ditambahkan ke `FILES` di `sw.js`
- `push.js` notifikasi HP: trigger database (migration 30) → Edge Function `supabase/functions/chess-push` → HP. Kunci pengirimnya dibuat sekali oleh Edge Function lewat `{"setup": true}`
- `lang.js` + `en.js` bahasa Inggris (`/en`). Teks Indonesia di kode adalah kuncinya: tulis `T("Teks")` atau ``T`Teks ${isi}` ``, lalu tambahkan terjemahannya di `en.js`; `tests/lang.test.js` menandai yang terlewat
- `duel.js` tantangan antar pemain terdaftar (daftar pemain, terima/tolak, kabar)
- `tour.js` turnamen: daftar, buat, bagan/klasemen (bagan dihitung server, migration 27)
- `chat.js` chat antar dua pemain di room online (pesan terhapus bersama room-nya, migration 28)
- `tema.js` + `tema/` tema papan (Klasik, Superhero, Wayang, Marmer). Gambarnya disimpan browser seminggu: kalau diganti, beri nama berkas baru (di `tema.js`, CSS `catur/index.html`, dan `sw.js`)
- `online.js` room online · `rank.js` akun, leaderboard, histori · `art.js` bidak, suara, animasi
- Bermain wajib punya akun: Google (Supabase Auth) atau nama + email. Alamat situs harus ada di Supabase → Authentication → URL Configuration → Redirect URLs.
- `supabase/migrations/` tabel dan fungsi database (sudah terpasang di Supabase)

Uji: `node tests/chess-engine.test.js` , `node tests/openings.test.js`, `node tests/coach.test.js`, `node tests/lang.test.js`, dan `node tests/push.test.mjs`

Bidak Klasik: set Cburnett karya Colin M.L. Burnett (lisensi di `art.js`). Bidak dan papan Marmer: render dari model 3D [A Beautiful Game](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ABeautifulGame) © ASWF / MaterialX Project, karya Moeen Sayed & Mujtaba Sayed, konversi glTF oleh Ed Mackey, CC BY 4.0; keterangannya wajib tetap tampil di menu. Superhero dan Wayang: karakter asli buatan AI (Canva), bukan tokoh berlisensi.
