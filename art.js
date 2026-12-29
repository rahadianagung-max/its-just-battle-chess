/* ==========================================================================
   chess/art.js — gambar bidak, efek suara, dan animasi pertarungan.
   Bidak dari set Cburnett (lisensi di bawah).
   ========================================================================== */
(function (w) {
"use strict";

// Animasi makan bidak: lama total, jeda tepat saat kena, dan saat kena (0..1 dari PLAY)
const DURATION = 1200, FREEZE = 70, PLAY = DURATION - FREEZE;
const HIT = { b: 0.4, q: 0.45, p: 0.33, n: 0.42, r: 0.4, k: 0.35 };

const SoundFX = {
    enabled: true,
    ctx: null,
    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) this.ctx = new AudioCtx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },
    playTone(freq, type = 'sine', duration = 0.12, gainVal = 0.15, slideTo = null) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        if (slideTo) {
            osc.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + duration);
        }
        gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    },
    playNoise(duration = 0.2, gainVal = 0.18) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 1000;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start();
    },
    move() {
        this.playTone(320, 'triangle', 0.08, 0.12, 460);
    },
    select() {
        this.playTone(520, 'sine', 0.06, 0.08, 620);
    },
    note() {   // pesan chat masuk
        this.playTone(880, 'sine', 0.09, 0.1);
        setTimeout(() => this.playTone(1175, 'sine', 0.12, 0.1), 90);
    },
    check() {
        this.playTone(440, 'sawtooth', 0.15, 0.12, 660);
        setTimeout(() => this.playTone(660, 'sawtooth', 0.2, 0.12, 880), 120);
    },
    boom() {
        this.playNoise(0.3, 0.34);
        this.playTone(150, 'sine', 0.38, 0.4, 38);
    },
    battle(pieceType) {
        const hit = HIT[pieceType] * PLAY, at = (ms, f) => setTimeout(() => f(), ms);
        switch (pieceType) {
            case 'b': // Sniper
                this.playTone(700, 'sine', hit / 1000, 0.07, 1500);
                at(hit, () => { this.playNoise(0.25, 0.3); this.playTone(1400, 'sawtooth', 0.22, 0.16, 60); });
                break;
            case 'q': // Sihir
                this.playTone(300, 'sine', hit / 1000, 0.14, 1100);
                at(hit, () => this.playTone(1320, 'triangle', 0.4, 0.16, 330));
                at(620, () => this.playTone(880, 'sine', 0.3, 0.12, 1560));
                break;
            case 'p': // Tebasan
                at(150, () => this.playNoise(0.16, 0.14));
                at(hit - 40, () => { this.playNoise(0.14, 0.24); this.playTone(1500, 'sawtooth', 0.12, 0.13, 300); });
                at(hit + 130, () => this.playTone(1800, 'triangle', 0.16, 0.12, 400));
                break;
            case 'n': // Lompat lalu hantam
                at(120, () => this.playTone(240, 'triangle', 0.28, 0.16, 720));
                break;
            case 'r': // Seruduk
                this.playTone(70, 'sawtooth', hit / 1000, 0.14, 260);
                at(hit, () => this.playTone(900, 'square', 0.4, 0.07, 140));
                break;
            case 'k': // Petir
                for (const ms of [0.12, 0.23]) at(ms * PLAY, () => { this.playNoise(0.12, 0.22); this.playTone(950, 'sawtooth', 0.08, 0.14, 160); });
                at(hit, () => this.playTone(1200, 'sawtooth', 0.3, 0.2, 60));
                break;
        }
        at(hit, () => this.boom());
    }
};

/* Bidak klasik Staunton (set "Cburnett", sama dengan yang dipakai Wikipedia dan Lichess),
   digambar pada petak 45x45.
   Copyright (c) Colin M.L. Burnett, https://en.wikipedia.org/wiki/User:Cburnett
   Berlisensi rangkap tiga: GFDL, BSD, dan GPL. Di sini dipakai dengan lisensi BSD:

   Redistribution and use in source and binary forms, with or without modification, are
   permitted provided that the following conditions are met: (1) Redistributions of source
   code must retain the above copyright notice, this list of conditions and the following
   disclaimer. (2) Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation and/or other
   materials provided with the distribution. (3) Neither the name of the author nor the names
   of its contributors may be used to endorse or promote products derived from this software
   without specific prior written permission.
   THIS SOFTWARE IS PROVIDED BY THE AUTHOR "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES ARE
   DISCLAIMED. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY DAMAGES ARISING IN ANY WAY OUT
   OF THE USE OF THIS SOFTWARE. */
const PIECES = {
  wp: '<g><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#000" stroke-width="1.5" stroke-linecap="round"/></g>',
  wn: '<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22,10C32.5,11 38.5,18 38,39L15,39C15,30 25,32.5 23,18" fill="#fff" stroke="#000"/><path d="M24,18C24.38,20.91 18.45,25.37 16,27C13,29 13.18,31.34 11,31C9.958,30.06 12.41,27.96 11,28C10,28 11.19,29.23 10,30C9,30 5.997,31 6,26C6,24 12,14 12,14C12,14 13.89,12.1 14,10.5C13.27,9.506 13.5,8.5 13.5,7.5C14.5,6.5 16.5,10 16.5,10L18.5,10C18.5,10 19.28,8.008 21,7C22,7 22,10 22,10" fill="#fff" stroke="#000"/><path d="M9.5 25.5A0.5 0.5 0 1 1 8.5,25.5A0.5 0.5 0 1 1 9.5 25.5z" fill="#000" stroke="#000"/><path d="M15 15.5A0.5 1.5 0 1 1 14,15.5A0.5 1.5 0 1 1 15 15.5z" transform="matrix(0.866,0.5,-0.5,0.866,9.693,-5.173)" fill="#000" stroke="#000"/></g>',
  wb: '<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#fff" stroke-linecap="butt"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2zM15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2zM25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z"/></g><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke-linejoin="miter"/></g>',
  wr: '<g fill="#fff" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" stroke-linecap="butt"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/><path d="M11 14h23" fill="none" stroke-linejoin="miter"/></g>',
  wq: '<g fill="#fff" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM24.5 7.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM41 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM16 8.5a2 2 0 1 1-4 0 2 2 0 1 1 4 0zM33 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0z"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2-12-7 11V11l-5.5 13.5-3-15-3 15-5.5-14V25L7 14l2 12zM9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none"/></g>',
  wk: '<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#fff" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#fff"/><path d="M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0"/></g>',
  bp: '<g><path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#000" stroke="#000" stroke-width="1.5" stroke-linecap="round"/></g>',
  bn: '<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22,10C32.5,11 38.5,18 38,39L15,39C15,30 25,32.5 23,18" fill="#000" stroke="#000"/><path d="M24,18C24.38,20.91 18.45,25.37 16,27C13,29 13.18,31.34 11,31C9.958,30.06 12.41,27.96 11,28C10,28 11.19,29.23 10,30C9,30 5.997,31 6,26C6,24 12,14 12,14C12,14 13.89,12.1 14,10.5C13.27,9.506 13.5,8.5 13.5,7.5C14.5,6.5 16.5,10 16.5,10L18.5,10C18.5,10 19.28,8.008 21,7C22,7 22,10 22,10" fill="#000" stroke="#000"/><path d="M9.5 25.5A0.5 0.5 0 1 1 8.5,25.5A0.5 0.5 0 1 1 9.5 25.5z" fill="#ececec" stroke="#ececec"/><path d="M15 15.5A0.5 1.5 0 1 1 14,15.5A0.5 1.5 0 1 1 15 15.5z" transform="matrix(0.866,0.5,-0.5,0.866,9.693,-5.173)" fill="#ececec" stroke="#ececec"/><path d="M24.55,10.4L24.1,11.85L24.6,12C27.75,13 30.25,14.49 32.5,18.75C34.75,23.01 35.75,29.06 35.25,39L35.2,39.5L37.45,39.5L37.5,39C38,28.94 36.62,22.15 34.25,17.66C31.88,13.17 28.46,11.02 25.06,10.5L24.55,10.4z" fill="#ececec" stroke="none"/></g>',
  bb: '<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2zm6-4c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2zM25 8a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0z" fill="#000" stroke-linecap="butt"/><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" stroke="#fff" stroke-linejoin="miter"/></g>',
  br: '<g fill="#000" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zM12.5 32l1.5-2.5h17l1.5 2.5h-20zM12 36v-4h21v4H12z" stroke-linecap="butt"/><path d="M14 29.5v-13h17v13H14z" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M14 16.5L11 14h23l-3 2.5H14zM11 14V9h4v2h5V9h5v2h5V9h4v5H11z" stroke-linecap="butt"/><path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17M11 14h23" fill="none" stroke="#fff" stroke-width="1" stroke-linejoin="miter"/></g>',
  bq: '<g fill="#000" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><g fill="#000" stroke="none"><circle cx="6" cy="12" r="2.75"/><circle cx="14" cy="9" r="2.75"/><circle cx="22.5" cy="8" r="2.75"/><circle cx="31" cy="9" r="2.75"/><circle cx="39" cy="12" r="2.75"/></g><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26zM9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" stroke-linecap="butt"/><path d="M11 38.5a35 35 1 0 0 23 0" fill="none" stroke-linecap="butt"/><path d="M11 29a35 35 1 0 1 23 0M12.5 31.5h20M11.5 34.5a35 35 1 0 0 22 0M10.5 37.5a35 35 1 0 0 24 0" fill="none" stroke="#fff"/></g>',
  bk: '<g fill="none" fill-rule="evenodd" stroke="#000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6" stroke-linejoin="miter"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" fill="#000" stroke-linecap="butt" stroke-linejoin="miter"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" fill="#000"/><path d="M20 8h5" stroke-linejoin="miter"/><path d="M32 29.5s8.5-4 6.03-9.65C34.15 14 25 18 22.5 24.5l.01 2.1-.01-2.1C20 18 9.906 14 6.997 19.85c-2.497 5.65 4.853 9 4.853 9M11.5 30c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0m-21 3.5c5.5-3 15.5-3 21 0" stroke="#fff"/></g>',
};
// --x/--y = letak bidak ini di gambar tema (tema.js); tema Klasik memakai gambar SVG-nya sendiri
const COL = "kqrbnp";
const pieceSVG = (color, type) => `<svg viewBox="0 0 45 45" aria-hidden="true" style="--x:${COL.indexOf(type) * 20}%;--y:${color === "w" ? 0 : 100}%">${PIECES[color + type]}</svg>`;

const LABEL = { b: T("🎯 HEADSHOT!"), q: T("✨ LENYAP!"), p: T("⚔️ SLASH!"), n: T("💥 SMASH!"), r: T("🔥 KO!"), k: T("⚡ THUNDER!") };
const SPARK = {
  b: ["#EF4444", "#FDE047", "#FFFFFF"], q: ["#E879F9", "#60A5FA", "#FDE047", "#FFFFFF"], p: ["#FFFFFF", "#7DD3FC", "#CBD5E1"],
  n: ["#FFFFFF", "#D6A06A", "#FBBF24"], r: ["#EF4444", "#F97316", "#FDE047"], k: ["#FEF08A", "#FACC15", "#60A5FA", "#FFFFFF"],
};

// Bidak sebagai gambar, supaya bisa digerakkan dan dipecah di canvas
const IMG = {};
for (const k in PIECES) {
  IMG[k] = new Image();
  IMG[k].src = "data:image/svg+xml," + encodeURIComponent(pieceSVG(k[0], k[1]).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" '));
}
function layer(wd, ht, draw) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(wd)); c.height = Math.max(1, Math.ceil(ht)); draw(c.getContext("2d")); return c; }
/* Bidak tema lebih tinggi dari petaknya: gambarnya k kali ukuran petak, alasnya tetap di dasar petak (k = 1 untuk Klasik). */
let SKIN = null;
const skin = sheet => { SKIN = sheet; };
const CW = 360, CH = 408, UNIT = 300;   // satu bidak di gambar tema, dan ukuran petak di skala yang sama
function sprite(key, px) {
  const k = SKIN ? CH / UNIT : 1, i = IMG[key], c = layer(px * k, px * k, g => {
    if (SKIN) g.drawImage(SKIN, COL.indexOf(key[1]) * CW, key[0] === "w" ? 0 : CH, CW, CH, px * (k - CW / UNIT) / 2, 0, px * CW / UNIT, px * k);
    else if (i && i.complete && i.naturalWidth) g.drawImage(i, 0, 0, px, px);
  });
  c.k = k; return c;
}
const tint = (src, color) => { const c = layer(src.width, src.height, g => { g.drawImage(src, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = color; g.fillRect(0, 0, src.width, src.height); }); c.k = src.k; return c; };

/* Potong gambar menurut poligon (koordinat 0..1). Hasilnya dalam satuan petak, dihitung dari tengah petak. */
function cut(src, polys) {
  const P = src.width, k = src.k;
  return polys.map(p => {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys), wd = Math.max(...xs) - x, ht = Math.max(...ys) - y;
    const c = layer(wd * P, ht * P, g => {
      g.beginPath(); p.forEach((q, i) => g[i ? "lineTo" : "moveTo"]((q[0] - x) * P, (q[1] - y) * P)); g.closePath(); g.clip();
      g.drawImage(src, -x * P, -y * P);
    });
    return { c, w: wd * k, h: ht * k, cx: (x + wd / 2 - 0.5) * k, cy: (y + ht / 2 - 1) * k + 0.5, up: y + ht / 2 < 0.5 };
  });
}
function shatter(n) {   // jaring n x n dengan titik digeser acak
  const v = [], out = [], j = i => i === 0 || i === n ? 0 : (Math.random() - 0.5) * 0.7 / n;
  for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) v.push([x / n + j(x), y / n + j(y)]);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = y * (n + 1) + x; out.push([v[a], v[a + 1], v[a + n + 2], v[a + n + 1]]); }
  return out;
}

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));          // kemajuan 0..1 di antara a dan b
const mix = (a, b, k) => a + (b - a) * k;
const eIn = k => k * k * k, eOut = k => 1 - (1 - k) ** 3, arc = k => Math.sin(Math.PI * k);

/* Mainkan pertarungan di atas papan. Bidak aslinya disembunyikan pemanggil; di sini digambar tiruannya.
   o = {type, me, foe, from, to, land, onHit, done}: me/foe = "wp" dst, posisi = {x, y, size} relatif ke canvas,
   to = petak korban, land = petak tujuan (beda hanya saat en passant).
   Durasi 1,2 detik = jeda jam yang diberikan server (p_battle). Mengembalikan fungsi untuk menghentikan. */
function battle(canvas, o) {
  const { type, from, to, land } = o, W = canvas.offsetWidth, H = canvas.offsetHeight, dpr = Math.min(w.devicePixelRatio || 1, 2);
  canvas.width = W * dpr; canvas.height = H * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  const Z = to.size, u = Z / 60, px = Z * dpr * 1.5, hitAt = HIT[type];
  const me = sprite(o.me, px), foe = sprite(o.foe, px);
  const len = Math.hypot(to.x - from.x, to.y - from.y) || 1, dx = (to.x - from.x) / len, dy = (to.y - from.y) / len;
  const lift = Math.min(Z * 0.45, Math.max(Z * 0.08, to.y - Z * 0.72));   // tinggi angkat korban sihir, tetap di dalam papan
  const parts = [], bits = [], rings = [], cracks = [];
  let t0 = 0, last = 0, hit = false, stop = false;
  SoundFX.battle(type);

  // ── Alat gambar ──
  const line = (...p) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.stroke(); };
  const glow = (x, y, r, c, a = 1) => {
    if (r <= 0 || a <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = clamp(a);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "#fff"); g.addColorStop(0.3, c); g.addColorStop(1, c + "00");
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  };
  const put = (img, p) => {   // p = {x, y, s: skala, r: putaran, a: alfa, q: gepeng}
    const s = p.s == null ? 1 : p.s, q = p.q || 0, a = p.a == null ? 1 : p.a;
    if (a <= 0 || s <= 0) return;
    ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(p.x, p.y + Z * s * q / 2); ctx.rotate(p.r || 0); ctx.scale(s * (1 + q * 0.6), s * (1 - q));
    ctx.drawImage(img, -Z * img.k / 2, Z * (0.5 - img.k), Z * img.k, Z * img.k); ctx.restore();
  };
  const shade = (x, y, s, a) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = "#000"; ctx.beginPath(); ctx.ellipse(x, y + Z * 0.4, Z * 0.32 * s, Z * 0.1 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); };
  const burst = (x, y, colors, n, power = 1, up = 0) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = (1 + Math.random() * 6) * u * power;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up * u, g: 0.14, life: 1, decay: 0.02 + Math.random() * 0.03, r: (1.5 + Math.random() * 4) * u, c: colors[Math.random() * colors.length | 0] });
    }
  };
  const ember = (x, y, colors, g = -0.05) => parts.push({ x: x + (Math.random() - 0.5) * Z * 0.6, y: y + (Math.random() - 0.5) * Z * 0.6, vx: (Math.random() - 0.5) * u, vy: (Math.random() - 0.5) * u, g, life: 1, decay: 0.04 + Math.random() * 0.03, r: (2 + Math.random() * 4) * u, c: colors[Math.random() * colors.length | 0] });
  const ring = (c, r, wd, flat) => rings.push({ c, r: r * Z, w: wd * u, k: 0, flat });
  // Pecahkan korban; vel(kepingan) menentukan arah terbangnya
  const smash = (img, polys, vel, decay = 0.022, g = 0.32) => { for (const s of cut(img, polys)) bits.push(Object.assign({ s, x: to.x + s.cx * Z, y: to.y + s.cy * Z, r: 0, life: 1, decay, g }, vel(s))); };
  const rnd = v => (Math.random() - 0.5) * 2 * v;

  // Melompat kecil ke petak tujuan lalu mendarat
  const arrive = (t, a, b, x, y, s = 1) => {
    const k = seg(t, a, b), e = 1 - (1 - k) ** 2, sq = arc(seg(t, b, b + 0.1));
    return { x: mix(x, land.x, e), y: mix(y, land.y, e) - arc(k) * Z * 0.35, s: mix(s, 1, e), q: sq * 0.16 };
  };

  const move = {
    p(t) {   // mundur, melesat, menebas
      const back = Z * 0.3, near = Z * 0.62, k = eIn(seg(t, 0.14, 0.32)), b = eOut(seg(t, 0, 0.14));
      if (t < 0.6) { const d = mix(-back * b, len - near, k) + arc(seg(t, 0.32, 0.5)) * Z * 0.22; return { x: from.x + dx * d, y: from.y + dy * d, s: 1 + 0.15 * b, r: arc(seg(t, 0.3, 0.55)) * 0.35 * (dx < 0 ? -1 : 1) }; }
      return arrive(t, 0.6, 0.84, to.x - dx * near, to.y - dy * near, 1.15);
    },
    n(t) {   // lompat tinggi lalu menghantam
      if (t < 0.12) return { x: from.x, y: from.y, q: 0.28 * arc(seg(t, 0, 0.14)) };
      const k = seg(t, 0.12, hitAt), e = k * k * (1.6 - 0.6 * k);
      return { x: mix(from.x, to.x, e), y: mix(from.y, to.y, e) - arc(k ** 0.8) * Z * 1.5, s: 1 + arc(k ** 0.8) * 0.75, r: arc(k) * 0.3 * (dx < 0 ? -1 : 1), q: 0.32 * arc(seg(t, hitAt, hitAt + 0.16)) };
    },
    b(t) {   // membidik, menembak (terdorong), lalu maju
      if (t < 0.58) { const r = t < hitAt ? seg(t, 0, 0.12) * 0.06 : -0.32 * (1 - seg(t, hitAt, 0.58)); return { x: from.x + dx * Z * r, y: from.y + dy * Z * r, s: 1.12 }; }
      return arrive(t, 0.58, 0.86, from.x, from.y, 1.12);
    },
    r(t) {   // ambil ancang-ancang lalu menyeruduk
      const a = eOut(seg(t, 0, 0.18)), k = eIn(seg(t, 0.18, hitAt)), d = mix(-Z * 0.4 * a, len, k), j = t < 0.2 ? rnd(1.6 * u * a) : 0;
      if (t < hitAt) return { x: from.x + dx * d + j, y: from.y + dy * d, s: 1.15 };
      const f = arc(seg(t, hitAt, hitAt + 0.24)) * Z * 0.22; return { x: to.x + dx * f, y: to.y + dy * f, s: mix(1.15, 1, seg(t, hitAt, 0.7)) };
    },
    q(t) {   // menghilang, muncul lagi di petak tujuan
      if (t < 0.55) { const k = seg(t, 0.04, 0.3); return { x: from.x, y: from.y - k * Z * 0.25, s: 1 + k * 0.2, a: 1 - k }; }
      const k = eOut(seg(t, 0.55, 0.78)); return { x: land.x, y: land.y - (1 - k) * Z * 0.5, s: mix(1.7, 1, k), a: k, q: 0.14 * arc(seg(t, 0.78, 0.9)) };
    },
    k(t) {   // memanggil petir
      const b = eOut(seg(t, 0, 0.18));
      if (t < 0.62) return { x: from.x, y: from.y - b * Z * 0.14, s: 1 + 0.18 * b };
      return arrive(t, 0.62, 0.88, from.x, from.y - Z * 0.14, 1.18);
    },
  }[type];

  // Korban sebelum kena
  const victim = t => {
    if (type === "q") { const k = eOut(seg(t, 0.1, hitAt)); put(foe, { x: to.x + rnd(1.5 * u * k), y: to.y - k * lift, s: 1 + k * 0.15, r: Math.sin(t * 26) * 0.12 * k }); return; }
    const j = (0.4 + 2 * seg(t, 0, hitAt)) * u * (t > 0.12 ? 1 : 0); put(foe, { x: to.x + rnd(j), y: to.y + rnd(j * 0.5) });
  };

  // Senjata & efek khas tiap bidak
  let bolts = -1;
  const fx = {
    p(t) {
      if (t < 0.28 || t > 0.62) return;
      const slash = (a, sx) => { const k = eOut(seg(t, a, a + 0.1)), f = 1 - seg(t, a + 0.08, a + 0.24), r = Z * 0.85; if (k <= 0 || f <= 0) return;
        ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
        for (const [wd, c] of [[15, "rgba(56,189,248,.45)"], [6, "#E0F2FE"]]) { ctx.lineWidth = wd * u * f; ctx.strokeStyle = c; line(to.x - r * sx, to.y - r * 0.75, to.x - r * sx + 2 * r * k * sx, to.y - r * 0.75 + 1.5 * r * k); }
        ctx.restore(); };
      slash(0.29, 1); slash(0.4, -1);
    },
    n(t) {
      if (!cracks.length) return;
      ctx.save(); ctx.globalAlpha = 0.7 * (1 - seg(t, 0.6, 0.85)); ctx.strokeStyle = "#2b1508"; ctx.lineWidth = 2 * u; ctx.lineJoin = "round"; for (const c of cracks) line(...c); ctx.restore();
    },
    b(t) {
      if (t < hitAt) {
        const k = seg(t, 0.02, hitAt), r = mix(1.5, 0.42, eOut(k)) * Z, a = t * 5;
        ctx.save(); ctx.strokeStyle = "#EF4444"; ctx.lineWidth = 3 * u; ctx.globalAlpha = clamp(k * 4);
        for (let i = 0; i < 4; i++) { const b = a + i * Math.PI / 2; ctx.beginPath(); ctx.arc(to.x, to.y, r, b + 0.25, b + Math.PI / 2 - 0.25); ctx.stroke(); line(to.x + Math.cos(b) * r * 0.65, to.y + Math.sin(b) * r * 0.65, to.x + Math.cos(b) * r * 1.2, to.y + Math.sin(b) * r * 1.2); }
        ctx.globalAlpha = 0.35 + 0.35 * k; ctx.lineWidth = 1.5 * u; line(from.x, from.y, to.x, to.y); ctx.restore();
        glow(from.x + dx * Z * 0.35, from.y + dy * Z * 0.35, Z * 0.55 * k, "#EF4444", k);
      } else if (t < 0.66) {
        const f = 1 - seg(t, hitAt, 0.66), e = 4 * W;   // sinar menembus sampai tepi papan
        ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
        for (const [wd, c] of [[26, "rgba(239,68,68,.4)"], [13, "rgba(253,224,71,.8)"], [5, "#fff"]]) { ctx.lineWidth = wd * u * f; ctx.strokeStyle = c; line(from.x + dx * Z * 0.3, from.y + dy * Z * 0.3, from.x + dx * e, from.y + dy * e); }
        ctx.restore(); glow(from.x + dx * Z * 0.35, from.y + dy * Z * 0.35, Z * f, "#FDE047", f);
      }
    },
    r(t, p) {
      if (t > 0.1 && t < hitAt) for (let i = 0; i < 4; i++) ember(p.x - dx * Z * 0.3, p.y - dy * Z * 0.3 + Z * 0.15, SPARK.r);
      if (t >= hitAt && t < 0.9) {   // korban terpental ke arah layar
        const k = seg(t, hitAt, 0.88), e = eOut(k), s = 1 + e * 2.4, tx = clamp(to.x + dx * Z * 2.6, Z * 1.4, W - Z * 1.4), ty = clamp(to.y + dy * Z * 2.6 - Z * 0.4, Z * 1.4, H - Z * 1.4);
        const x = mix(to.x, tx, e), y = mix(to.y, ty, e) - arc(k) * Z * 0.8;
        if (k < 0.6) ember(x, y, SPARK.r);
        put(foe, { x, y, s, r: (dx < 0 ? -1 : 1) * e * 7.5, a: 1 - seg(k, 0.62, 1) });
      }
    },
    q(t) {
      const a = Math.min(seg(t, 0.05, 0.2), 1 - seg(t, 0.62, 0.9));
      if (a > 0) {
        ctx.save(); ctx.translate(to.x, to.y + Z * 0.3); ctx.scale(1, 0.5); ctx.rotate(t * 9); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = a;
        ctx.strokeStyle = "#C084FC"; ctx.lineWidth = 4 * u; const r = Z * (0.95 + 0.06 * Math.sin(t * 40));
        for (const q of [1, 0.8]) { ctx.beginPath(); ctx.arc(0, 0, r * q, 0, Math.PI * 2); ctx.stroke(); }
        ctx.strokeStyle = "#60A5FA"; for (let i = 0; i < 6; i++) { const b = i * Math.PI / 3, c = b + Math.PI * 2 / 3, d = r * 0.8; line(Math.cos(b) * d, Math.sin(b) * d, Math.cos(c) * d, Math.sin(c) * d); }
        ctx.restore();
      }
      if (t < hitAt) { ember(to.x, to.y + Z * 0.2, SPARK.q, -0.16); if (t < 0.3) ember(from.x, from.y, SPARK.q, -0.12); glow(to.x, to.y - lift * seg(t, 0.1, hitAt), Z * 0.9 * seg(t, 0.15, hitAt), "#A855F7", 0.8 * seg(t, 0.15, hitAt)); }
      const b = arc(seg(t, 0.52, 0.86));   // pilar cahaya saat menteri muncul
      if (b > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = b * 0.75; const g = ctx.createLinearGradient(land.x - Z / 2, 0, land.x + Z / 2, 0); g.addColorStop(0, "#D8B4FE00"); g.addColorStop(0.5, "#D8B4FE"); g.addColorStop(1, "#D8B4FE00"); ctx.fillStyle = g; ctx.fillRect(land.x - Z / 2, 0, Z, land.y + Z * 0.4); ctx.restore(); }
    },
    k(t, p) {
      if (t < 0.62) glow(p.x, p.y - Z * 0.25, Z * 0.8 * seg(t, 0, 0.18) * (1 - seg(t, 0.45, 0.62)), "#FACC15", 0.6);
      for (const [i, a] of [0.12, 0.23, hitAt].entries()) {
        const f = 1 - seg(t, a, a + (i === 2 ? 0.24 : 0.09)); if (t < a || f <= 0) continue;
        if (bolts < i) { bolts = i; if (i < 2) burst(to.x, to.y, SPARK.k, 10, 0.7); }
        const n = i === 2 ? 3 : 1;
        ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineJoin = "round";
        for (let z = 0; z < n; z++) {
          const p = [to.x + rnd(Z), 0], top = Math.max(to.y, Z), y0 = to.y < Z ? to.y - Z : 0; p[1] = y0;
          for (let s = 1; s <= 8; s++) p.push(s === 8 ? to.x : mix(p[0], to.x, s / 8) + rnd(Z * 0.35), y0 + (to.y - y0) * s / 8);
          for (const [wd, c] of [[14, "rgba(96,165,250,.45)"], [5, "#FEF9C3"]]) { ctx.lineWidth = wd * u * f * (i === 2 ? 1.2 : 0.8) * Math.min(1, top / Z); ctx.strokeStyle = c; line(...p); }
        }
        ctx.restore(); glow(to.x, to.y, Z * (i === 2 ? 1.7 : 0.9) * f, "#FACC15", f);
      }
    },
  }[type];

  const impact = () => {
    burst(to.x, to.y, SPARK[type], type === "r" ? 46 : 34, type === "n" || type === "r" ? 1.35 : 1.1);
    ring(SPARK[type][0], 1.5, 9);
    if (type === "p") {   // terbelah dua mengikuti tebasan
      const h = 0.125; smash(foe, [[[0, h], [1, 1 - h], [1, 0], [0, 0]], [[0, h], [1, 1 - h], [1, 1], [0, 1]]], s => s.up ? { vx: 2 * u, vy: -2.6 * u, vr: 0.045 } : { vx: -1.8 * u, vy: 0.2 * u, vr: -0.03 }, 0.021, 0.1);
    } else if (type === "n") {
      smash(foe, shatter(5), s => ({ vx: (s.cx * 16 + rnd(1.5)) * u, vy: (-2.5 + s.cy * 5 + rnd(2)) * u, vr: rnd(0.35) }));
      ring("#D6A06A", 2.3, 13, true); ring("#fff", 1.7, 5, true);
      for (let i = 0; i < 11; i++) {   // retakan papan, mulai dari luar kaki kuda
        const a = i * Math.PI * 2 / 11 + rnd(0.2), c = [], far = 0.7 + Math.random() * 0.6;
        for (let s = 0; s <= 3; s++) { const b = a + rnd(0.16), d = Z * mix(0.5, far, s / 3); c.push(to.x + Math.cos(b) * d, to.y + Z * 0.25 + Math.sin(b) * d * 0.7); }
        cracks.push(c);
      }
      for (let i = 0; i < 18; i++) { const a = Math.random() * Math.PI * 2; parts.push({ x: to.x, y: to.y + Z * 0.35, vx: Math.cos(a) * 4.5 * u, vy: Math.sin(a) * 1.6 * u, g: -0.02, life: 0.75, decay: 0.022, r: (7 + Math.random() * 7) * u, c: "rgba(214,180,140,.5)" }); }
    } else if (type === "b") {
      smash(foe, shatter(5), s => ({ vx: (dx * (4 + Math.random() * 7) + s.cx * 5 + rnd(1)) * u, vy: (dy * (4 + Math.random() * 7) + s.cy * 5 - 1.5 + rnd(1)) * u, vr: rnd(0.4) }));
    } else if (type === "q") {
      for (const b of cut(tint(foe, "rgba(192,132,252,.45)"), shatter(6))) bits.push({ s: b, x: to.x + b.cx * Z, y: to.y - lift + b.cy * Z, r: 0, life: 1, decay: 0.018 + Math.random() * 0.014, g: -0.07, vx: (b.cx * 9 + rnd(1.5)) * u, vy: (b.cy * 6 - 1 + rnd(1.5)) * u, vr: rnd(0.25), shrink: true });
      ring("#60A5FA", 2.1, 5);
    } else if (type === "k") {   // hangus lalu rontok jadi abu
      smash(tint(foe, "rgba(15,10,10,.85)"), shatter(6), s => ({ vx: (s.cx * 4 + rnd(0.8)) * u, vy: (-1.4 - Math.random() * 1.2) * u, vr: rnd(0.12) }), 0.02, 0.16);
      ring("#60A5FA", 2, 5);
    } else ring("#FDE047", 2.2, 6);
    o.onHit();
  };

  function frame(now) {
    if (stop) return;
    if (!t0) t0 = last = now;
    // Jeda sekejap tepat saat kena supaya hantamannya terasa
    const ms = now - t0, h = hitAt * PLAY, t = clamp((ms < h ? ms : Math.max(h, ms - FREEZE)) / PLAY), froze = ms >= h && ms < h + FREEZE, k = froze ? 0.15 : Math.min((now - last) / 16.7, 3);
    last = now;
    ctx.clearRect(0, 0, W, H);

    const dim = 0.62 * Math.min(seg(t, 0, 0.12), 1 - seg(t, 0.78, 1));   // papan meredup, sorot ke korban
    if (dim > 0) { const g = ctx.createRadialGradient(to.x, to.y, Z * 0.7, to.x, to.y, Z * 3.6); g.addColorStop(0, "rgba(5,3,20,0)"); g.addColorStop(1, `rgba(5,3,20,${dim})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }

    if (!hit && t >= hitAt) { hit = true; impact(); }
    if (type === "n") fx(t);   // retakan di bawah segalanya

    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i];
      b.x += b.vx * k; b.y += b.vy * k; b.vy += b.g * u * k; b.r += b.vr * k; b.life -= b.decay * k;
      if (b.life <= 0) { bits.splice(i, 1); continue; }
      const s = b.shrink ? b.life : 1;
      ctx.save(); ctx.globalAlpha = clamp(b.life * 2); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.scale(s, s); ctx.drawImage(b.s.c, -b.s.w * Z / 2, -b.s.h * Z / 2, b.s.w * Z, b.s.h * Z); ctx.restore();
    }
    const p = move(t);
    if (!hit) victim(t);
    if (type === "n" && t < hitAt) shade(mix(from.x, to.x, seg(t, 0.12, hitAt)), mix(from.y, to.y, seg(t, 0.12, hitAt)), 1, 0.35);
    if (type === "k" || type === "q") fx(t, p);
    if ((type === "p" && t > 0.16 && t < 0.36) || (type === "r" && t > 0.2 && t < hitAt)) for (let i = 3; i > 0; i--) put(me, Object.assign(move(t - i * 0.022), { a: 0.34 - i * 0.08 }));   // bayangan gerak
    put(me, p);
    if (type === "p" || type === "b" || type === "r") fx(t, p);

    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i]; r.k += 0.045 * k; if (r.k >= 1) { rings.splice(i, 1); continue; }
      const e = eOut(r.k); ctx.save(); ctx.globalAlpha = 1 - r.k; ctx.strokeStyle = r.c; ctx.lineWidth = Math.max(0.5, r.w * (1 - r.k)); ctx.beginPath(); ctx.ellipse(to.x, to.y + (r.flat ? Z * 0.3 : 0), r.r * e, r.r * e * (r.flat ? 0.45 : 1), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i];
      q.x += q.vx * k; q.y += q.vy * k; q.vy += q.g * u * k; q.life -= q.decay * k;
      if (q.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = q.life; ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (0.4 + 0.6 * q.life), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (hit) { const f = 1 - seg(ms, h, h + 130); if (f > 0) { const g = ctx.createRadialGradient(to.x, to.y, 0, to.x, to.y, Z * 2.6); g.addColorStop(0, `rgba(255,255,255,${0.95 * f})`); g.addColorStop(0.35, `rgba(255,255,255,${0.45 * f})`); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } }

    if (hit && t < 0.97) {
      const a = seg(ms, h, h + 170), s = a < 0.6 ? mix(0.3, 1.25, a / 0.6) : mix(1.25, 1, (a - 0.6) / 0.4);
      ctx.save(); ctx.globalAlpha = 1 - seg(t, 0.8, 0.97);
      ctx.font = `700 ${Math.max(21, 30 * u)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.lineJoin = "round"; ctx.lineWidth = 7; ctx.strokeStyle = "#1E1B4B"; ctx.fillStyle = "#FDE047";
      const half = ctx.measureText(LABEL[type]).width * 0.55 + 8, up = to.y > Z * 1.9 ? -1.15 : 1.5;
      ctx.translate(clamp(to.x, half, W - half), to.y + up * Z - (t - hitAt) * 14 * u); ctx.rotate(-0.09); ctx.scale(s, s);
      ctx.strokeText(LABEL[type], 0, 0); ctx.fillText(LABEL[type], 0, 0);
      ctx.restore();
    }
    if (ms < DURATION) requestAnimationFrame(frame);
    else { ctx.clearRect(0, 0, W, H); o.done(); }
  }
  requestAnimationFrame(frame);
  return () => { stop = true; ctx.clearRect(0, 0, W, H); };
}

w.ChessArt = { pieceSVG, skin, SoundFX, battle };
})(window);
