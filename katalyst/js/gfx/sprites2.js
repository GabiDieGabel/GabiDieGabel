// KATalyst – Pixel-Sprites, Teil 2: Maschinenfamilien des Inhalts-Updates
// Wird nach sprites.js geladen und hängt neue Zeichenfunktionen an K.gfx.FAM an.
// Jede Funktion zeichnet das Grund-Sprite und gibt Meta-Infos für animierte Overlays zurück (siehe overlay2 unten).
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const G = K.gfx, r = G.r, box = G.box, cyl = G.cyl, hcyl = G.hcyl, disc = G.disc, O = G.O, PAL = G.PAL, FAM = G.FAM;
  const shadow = G.shadow, legs = G.legs;

  // Kegel/Trichter: Zeilen von y0 bis y1, halbe Breite linear von hw0 nach hw1
  function taper(x, cx, y0, y1, hw0, hw1, p, body) {
    for (let yy = y0; yy <= y1; yy++) {
      const hw = Math.round(hw0 + (hw1 - hw0) * (yy - y0) / Math.max(1, y1 - y0));
      r(x, p.o, cx - hw, yy, hw * 2, 1);
      if (hw > 1) { r(x, body || p.b, cx - hw + 1, yy, hw * 2 - 2, 1); r(x, p.l, cx - hw + 2, yy, Math.max(1, hw / 3 | 0), 1); r(x, p.d, cx + hw - 1 - Math.max(1, hw / 2 | 0), yy, Math.max(1, hw / 2 | 0), 1); }
    }
  }
  const win = (x, X, Y, w, h) => { r(x, O, X - 1, Y - 1, w + 2, h + 2); r(x, '#10131a', X, Y, w, h); };
  const STONE = { o: O, b: '#8d8f97', l: '#b0b2ba', d: '#6a6c74' };

  Object.assign(FAM, {
    // ------------------------------------------------------------ Mahlen
    mill(x, W, H, p, d) {
      shadow(x, W, H);
      if (d.id === 'mill1') {
        box(x, 2, 20, 28, 10, p); r(x, p.o, 6, 2, 3, 19); r(x, p.b, 7, 3, 1, 17); r(x, p.o, 23, 2, 3, 19); r(x, p.b, 24, 3, 1, 17);
        r(x, p.o, 4, 1, 24, 4); r(x, p.l, 5, 2, 22, 2); r(x, p.o, 10, 17, 12, 4); r(x, '#2a2d36', 11, 18, 10, 2);
        return { stamp: [14, 5, 4, 9, 4] };
      }
      if (d.id === 'mill2') {
        r(x, p.o, 4, 22, 6, 9); r(x, p.o, 32, 22, 6, 9); r(x, p.m, 5, 23, 4, 7); r(x, p.m, 33, 23, 4, 7);
        hcyl(x, 3, 6, 36, 18, p); for (const i of [8, 20, 32]) { r(x, p.o, i, 5, 3, 20); r(x, p.a, i + 1, 6, 1, 18); }
        box(x, 39, 12, 8, 14, p, p.d); r(x, p.a, 41, 15, 4, 1); r(x, p.o, 1, 12, 3, 6);
        return { roll: [5, 8, 32, 14] };
      }
      taper(x, 24, 2, 10, 16, 8, p); box(x, 4, 11, 40, 30, p); r(x, p.o, 2, 40, 44, 6); r(x, p.m, 3, 41, 42, 4);
      win(x, 8, 15, 32, 18); disc(x, 17, 24, 8, p, p.m); disc(x, 31, 24, 8, p, p.m);
      r(x, p.a, 6, 36, 10, 1); r(x, '#4c4', 34, 36, 3, 1);
      return { spins: [[17, 24, 5], [31, 24, 5]], led: [6, 38, 36] };
    },
    // ------------------------------------------------------------ Eindampfen & Kristallisieren
    evap(x, W, H, p, d) {
      shadow(x, W, H);
      if (d.id === 'evap1') {
        r(x, O, 3, 15, 26, 15); r(x, '#8a4a34', 4, 16, 24, 13); for (let yy = 19; yy < 29; yy += 4) r(x, '#5e2f20', 4, yy, 24, 1); r(x, '#a8644a', 4, 16, 24, 1);
        r(x, O, 11, 21, 10, 8); r(x, O, 0, 9, 32, 7); r(x, '#c8733a', 1, 10, 30, 5); r(x, '#eda06a', 1, 10, 30, 1); win(x, 3, 11, 26, 3);
        return { wx: 3, wy: 11, ww: 26, wh: 3, bubbles: true, fx: 12, fy: 22, fw: 8, fh: 6, steam: [16, 7] };
      }
      legs(x, W, H, p);
      const vw = W - 14, vh = H - 22, wh = Math.min(16, vh - 10);
      cyl(x, 4, 10, vw, vh, p); r(x, p.o, 6, 8, vw - 4, 2); r(x, p.b, 7, 9, vw - 6, 1); taper(x, 4 + vw / 2, 10 + vh, H - 6, vw / 2 - 1, 3, p);
      r(x, p.o, 4 + vw / 2 - 1, 2, 3, 7); r(x, p.o, 4 + vw / 2 - 1, 2, W - vw / 2 - 8, 3); r(x, p.o, W - 7, 2, 4, H - 10); r(x, p.m, W - 6, 3, 2, H - 12);
      box(x, W - 10, 14, 9, 14, p, p.d); if (H > 50) box(x, W - 10, 34, 9, 14, p, p.d);
      win(x, 8, 16, vw - 8, wh);
      return { wx: 8, wy: 16, ww: vw - 8, wh, bubbles: true, led: d.style === 2 ? [6, 10 + vh - 3, vw - 4] : null };
    },
    // ------------------------------------------------------------ Extraktion
    extract(x, W, H, p, d) {
      shadow(x, W, H);
      if (d.id === 'extract1') {
        legs(x, W, H, p); box(x, 2, 8, 14, 19, p); box(x, 6, 1, 6, 7, p, p.a); r(x, p.o, 8, 8, 2, 3);
        hcyl(x, 17, 10, 29, 16, p); win(x, 22, 13, 18, 9); r(x, p.o, 15, 16, 3, 3); r(x, p.o, 44, 6, 3, 5); r(x, p.o, 44, 25, 3, 4);
        return { phase: [22, 13, 18, 9] };
      }
      if (d.id === 'extract2') {
        legs(x, W, H, p); cyl(x, 9, 4, 14, H - 10, p); r(x, p.o, 11, 2, 10, 2);
        for (let yy = 9; yy < H - 10; yy += 6) r(x, p.d, 9, yy, 14, 1);
        win(x, 13, 18, 6, 26); r(x, p.o, 3, 8, 6, 3); r(x, p.o, 3, 8, 3, 14); r(x, p.o, 23, H - 16, 6, 3); r(x, p.o, 26, H - 30, 3, 16);
        box(x, 2, H - 16, 8, 10, p, p.a);
        return { phase: [13, 18, 6, 26] };
      }
      box(x, 4, 30, 40, 14, p, p.d); disc(x, 24, 22, 17, p); disc(x, 24, 22, 8, p, p.d); box(x, 19, 0, 10, 8, p, p.a);
      r(x, p.o, 0, 20, 8, 4); r(x, p.m, 0, 21, 7, 2); r(x, p.o, 40, 20, 8, 4); r(x, p.m, 41, 21, 7, 2); r(x, p.a, 8, 36, 12, 1); r(x, '#4c4', 30, 36, 3, 1);
      return { spins: [[24, 22, 12]], led: [8, 40, 32] };
    },
    // ------------------------------------------------------------ Trocknen
    dryer(x, W, H, p, d) {
      shadow(x, W, H);
      if (d.id === 'dryer1') {
        box(x, 3, 6, 26, 24, p); r(x, p.o, 15, 7, 2, 22); r(x, p.d, 6, 10, 7, 1); r(x, p.d, 6, 14, 7, 1); r(x, p.d, 19, 10, 7, 1); r(x, p.d, 19, 14, 7, 1);
        r(x, p.m, 13, 18, 2, 3); r(x, p.m, 17, 18, 2, 3); r(x, p.o, 5, 24, 22, 5); r(x, p.o, 21, 0, 6, 7); r(x, p.d, 22, 1, 4, 6);
        return { fx: 6, fy: 25, fw: 20, fh: 3, steam: [24, 0] };
      }
      if (d.id === 'dryer2') {
        r(x, p.o, 14, H - 8, 4, 7); r(x, p.o, 44, H - 8, 4, 7);
        box(x, 1, 8, 11, 18, p, p.d); r(x, p.o, 3, 14, 7, 7);
        hcyl(x, 11, 8, 40, 15, p); for (const i of [18, 30, 42]) { r(x, p.o, i, 7, 3, 17); r(x, p.a, i + 1, 8, 1, 15); }
        taper(x, 57, 4, 16, 6, 6, p); taper(x, 57, 17, 26, 6, 2, p); r(x, p.o, 51, 8, 2, 4);
        return { roll: [13, 10, 36, 11], fx: 4, fy: 15, fw: 5, fh: 5, steam: [57, 3] };
      }
      if (d.id === 'dryer3') {
        r(x, p.o, 6, 36, 3, 27); r(x, p.o, 39, 36, 3, 27); r(x, p.o, 6, 48, 36, 2);
        cyl(x, 8, 4, 32, 34, p); r(x, p.o, 12, 2, 24, 2); r(x, p.b, 13, 3, 22, 1); taper(x, 24, 38, 56, 15, 3, p); r(x, p.o, 22, 56, 5, 6);
        r(x, p.d, 8, 14, 32, 1); r(x, p.d, 8, 28, 32, 1); r(x, p.o, 22, 0, 4, 3); r(x, p.a, 12, 20, 24, 1);
        r(x, p.o, 40, 10, 6, 3); r(x, p.o, 44, 10, 3, 30); r(x, p.m, 45, 11, 1, 28);
        return { steam: [45, 8], led: [10, 34, 28], drip: [24, 60] };
      }
      box(x, 3, 6, 42, 38, p); win(x, 8, 12, 22, 22); disc(x, 19, 23, 9, p, '#1a2a3a');
      box(x, 34, 12, 8, 22, p, p.d); r(x, '#4c4', 36, 15, 2, 1); r(x, '#f44', 39, 15, 2, 1); r(x, p.a, 36, 19, 4, 1); r(x, p.a, 36, 22, 4, 1);
      r(x, p.o, 5, 38, 38, 1); box(x, 30, 0, 12, 7, p, p.m);
      return { glows: [[14, 18, 10, 10, '#9ad8ff']], led: [6, 41, 36] };
    },
    // ------------------------------------------------------------ Lichtbogen & Plasma
    arc(x, W, H, p, d) {
      shadow(x, W, H);
      if (d.id === 'arc1') {
        box(x, 3, 20, 26, 10, p); r(x, p.o, 5, 6, 3, 15); r(x, p.o, 24, 6, 3, 15); r(x, p.m, 6, 7, 1, 13); r(x, p.m, 25, 7, 1, 13);
        r(x, O, 7, 11, 8, 4); r(x, '#3a3a40', 7, 12, 7, 2); r(x, O, 17, 11, 8, 4); r(x, '#3a3a40', 18, 12, 7, 2);
        r(x, '#c8733a', 9, 24, 14, 1); r(x, '#f2c230', 13, 26, 2, 2); r(x, '#d33', 18, 26, 2, 2);
        return { spark: [16, 13] };
      }
      if (d.id === 'arc2') {
        r(x, p.o, 4, 2, 40, 3); r(x, p.o, 4, 2, 3, 20); r(x, p.o, 41, 2, 3, 20);
        for (const ex of [14, 22, 30]) { r(x, O, ex, 4, 5, 20); r(x, '#3a3a40', ex + 1, 5, 3, 18); r(x, p.a, ex + 1, 5, 3, 1); }
        box(x, 6, 22, 36, 22, p); r(x, p.d, 7, 32, 34, 1); win(x, 14, 26, 20, 4); r(x, p.o, 0, 34, 6, 4); r(x, p.m, 0, 35, 5, 2);
        return { fx: 14, fy: 26, fw: 20, fh: 4, spark: [24, 24], smoke: [24, 2] };
      }
      legs(x, W, H, p); cyl(x, 10, 10, 28, H - 18, p); r(x, p.o, 14, 7, 20, 3); r(x, p.b, 15, 8, 18, 1); box(x, 19, 0, 10, 8, p, p.a);
      for (let yy = 16; yy < H - 14; yy += 8) { r(x, O, 8, yy, 32, 3); r(x, '#c8733a', 9, yy + 1, 30, 1); }
      win(x, 18, 22, 12, 20); r(x, p.o, 2, 30, 8, 4); r(x, p.o, 38, 40, 8, 4);
      return { glows: [[18, 22, 12, 20, '#c06aff']], spark: [24, 32], led: [12, H - 11, 24] };
    },
    // ------------------------------------------------------------ Photochemie
    uv(x, W, H, p, d) {
      shadow(x, W, H);
      if (d.id === 'uv1') {
        box(x, 4, 26, 24, 5, p); r(x, p.o, 5, 3, 2, 24); r(x, p.o, 5, 3, 22, 3); r(x, p.m, 9, 6, 16, 3); r(x, O, 8, 5, 18, 1);
        disc(x, 16, 19, 7, { o: O, b: '#cfe8f5', l: '#ffffff', d: '#9fc4dc' }); r(x, O, 14, 9, 4, 4); r(x, '#cfe8f5', 15, 9, 2, 4);
        return { glows: [[9, 9, 16, 2, '#b06aff']], wx: 12, wy: 18, ww: 8, wh: 6, bubbles: true };
      }
      if (d.id === 'uv2') {
        legs(x, W, H, p); cyl(x, 6, 6, 20, H - 12, p); r(x, p.o, 9, 4, 14, 2); box(x, 12, 0, 8, 5, p, p.a);
        win(x, 13, 11, 6, H - 24); r(x, p.o, 1, 14, 5, 3); r(x, p.o, 26, H - 16, 5, 3);
        return { glows: [[13, 11, 6, H - 24, '#b06aff']] };
      }
      box(x, 2, H - 12, W - 4, 10, p); r(x, p.a, 5, H - 8, 8, 1); r(x, '#4c4', 16, H - 8, 2, 1);
      const g = [];
      for (let i = 0; i < 5; i++) { const X = 5 + i * 11; r(x, O, X, 4, 9, H - 16); r(x, '#1a1830', X + 1, 5, 7, H - 18); r(x, O, X - 1, 2, 11, 3); r(x, p.m, X, 3, 9, 1); g.push([X + 2, 6, 5, H - 20, '#b06aff']); }
      return { glows: g };
    },
    // ------------------------------------------------------------ Formgebung & Montage
    form(x, W, H, p, d) {
      shadow(x, W, H);
      if (d.id === 'form1') {
        box(x, 2, 19, 28, 11, p); r(x, p.o, 4, 29, 3, 3); r(x, p.o, 25, 29, 3, 3);
        r(x, O, 8, 3, 3, 17); r(x, p.m, 9, 4, 1, 15); r(x, O, 21, 3, 3, 17); r(x, p.m, 22, 4, 1, 15); r(x, O, 7, 2, 18, 4); r(x, p.ml, 8, 3, 16, 2);
        r(x, O, 12, 0, 8, 2); r(x, O, 10, 17, 12, 3); r(x, '#2a2d36', 11, 18, 10, 1);
        return { stamp: [13, 6, 6, 6, 5] };
      }
      if (d.id === 'form2') {
        r(x, p.o, 16, H - 8, 4, 7); r(x, p.o, 46, H - 8, 4, 7);
        box(x, 1, 9, 13, 18, p, p.d); r(x, p.a, 3, 12, 9, 1); r(x, p.ml, 3, 15, 4, 4);
        hcyl(x, 13, 12, 40, 11, p); for (const i of [20, 28, 36, 44]) { r(x, O, i, 11, 4, 13); r(x, '#c8733a', i + 1, 12, 2, 11); }
        taper(x, 20, 2, 10, 7, 3, p); r(x, O, 53, 14, 4, 7); r(x, p.m, 54, 15, 2, 5);
        return { strand: [57, 16, 6, 3] };
      }
      if (d.id === 'form3') {
        box(x, 3, 8, 26, 22, p); taper(x, 16, 1, 7, 7, 3, p); win(x, 7, 12, 18, 10); disc(x, 16, 17, 4, p, p.m);
        r(x, p.a, 6, 25, 8, 1); r(x, '#4c4', 17, 25, 2, 1); r(x, O, 23, 24, 7, 4); r(x, '#ffffff', 25, 25, 2, 1); r(x, '#ffffff', 27, 26, 2, 1);
        return { spins: [[16, 17, 4]], led: [5, 28, 22] };
      }
      if (d.id === 'form4') {
        r(x, O, 2, 34, W - 4, 7); r(x, '#2a2d36', 3, 35, W - 6, 5); for (let i = 6; i < W - 4; i += 12) r(x, O, i, 41, 3, 5);
        for (const X of [8, 32, 56]) { box(x, X, 8, 14, 14, p); r(x, p.a, X + 2, 11, 10, 1); r(x, O, X + 6, 22, 3, 8); r(x, p.m, X + 7, 22, 1, 7); r(x, O, X + 3, 29, 9, 3); r(x, '#f2c230', X + 4, 30, 7, 1); }
        r(x, O, 0, 4, W, 3); r(x, p.m, 0, 5, W, 1);
        return { belt: [3, 32, W - 6] };
      }
      box(x, 2, 12, W - 4, H - 15, p); r(x, O, 0, 9, W, 5); r(x, p.a, 1, 10, W - 2, 2);
      for (const X of [8, 26, 44]) { box(x, X, 1, 12, 9, p, p.m); r(x, O, X + 2, 3, 8, 1); r(x, O, X + 2, 5, 8, 1); }
      win(x, 7, 20, W - 26, 22); r(x, 'rgba(120,200,255,.25)', 7, 20, W - 26, 22); r(x, O, 20, 22, 3, 12); r(x, p.ml, 21, 23, 1, 10); r(x, O, 16, 21, 11, 3);
      box(x, W - 15, 24, 10, H - 28, p, p.d); r(x, '#9ad8ff', W - 13, 27, 6, 8);
      return { belt: [8, 36, W - 28], led: [5, H - 6, W - 10] };
    },
    // ------------------------------------------------------------ Reaktor-Bauformen
    bubble(x, W, H, p) {
      shadow(x, W, H); r(x, O, 3, H - 5, 2, 4); r(x, O, 11, H - 5, 2, 4);
      cyl(x, 3, 4, 10, H - 9, p); r(x, O, 5, 2, 6, 2); r(x, O, 7, 0, 2, 3); win(x, 6, 9, 4, H - 22); r(x, O, 0, H - 12, 4, 3);
      return { wx: 6, wy: 9, ww: 4, wh: H - 22, bubbles: true, hot: [3, 4, 10, H - 9] };
    },
    absorber(x, W, H, p) {
      shadow(x, W, H); legs(x, W, H, p);
      cyl(x, 8, 5, 16, H - 16, p); r(x, O, 11, 3, 10, 2); r(x, O, 14, 0, 4, 4); r(x, p.d, 15, 1, 2, 3);
      for (let yy = 11; yy < H - 16; yy += 5) { r(x, p.d, 8, yy, 16, 1); for (let i = 10; i < 22; i += 3) r(x, p.d, i, yy + 2, 1, 1); }
      r(x, O, 2, 8, 7, 3); r(x, O, 2, 8, 3, H - 20); r(x, p.a, 3, 9, 1, H - 22);
      box(x, 5, H - 13, 22, 8, p, p.d); win(x, 12, H - 11, 8, 4);
      return { wx: 12, wy: H - 11, ww: 8, wh: 4, bubbles: true, hot: [8, 5, 16, H - 16], steam: [16, 0] };
    },
    tube(x, W, H, p) {
      shadow(x, W, H); r(x, O, 9, 23, 5, 8); r(x, O, 34, 23, 5, 8); r(x, p.m, 10, 24, 3, 6); r(x, p.m, 35, 24, 3, 6);
      hcyl(x, 3, 7, 42, 17, p); r(x, O, 9, 6, 2, 19); r(x, O, 37, 6, 2, 19); for (let yy = 9; yy < 23; yy += 3) { r(x, p.d, 5, yy, 2, 1); r(x, p.d, 41, yy, 2, 1); }
      win(x, 15, 11, 18, 9); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) r(x, p.m, 16 + i * 3, 12 + j * 3, 1, 1);
      r(x, O, 14, 2, 4, 6); r(x, O, 30, 2, 4, 6); r(x, p.a, 15, 3, 2, 4); r(x, p.a, 31, 3, 2, 4);
      return { hot: [3, 7, 42, 17], glows: [[15, 11, 18, 9, '#ff8a1e']] };
    },
    fluid(x, W, H, p) {
      shadow(x, W, H); legs(x, W, H, p);
      cyl(x, 5, 6, 22, 18, p); r(x, O, 8, 4, 16, 2); taper(x, 16, 24, 30, 10, 7, p); cyl(x, 9, 30, 14, H - 36, p);
      r(x, O, 14, 0, 4, 5); r(x, O, 14, 0, 14, 3); r(x, O, 25, 0, 3, 12); win(x, 12, 34, 8, 16); r(x, O, 3, H - 12, 7, 3); r(x, p.a, 9, 28, 14, 1);
      return { wx: 12, wy: 34, ww: 8, wh: 16, bubbles: true, hot: [9, 30, 14, H - 36] };
    },
    loop(x, W, H, p) {
      shadow(x, W, H); legs(x, W, H, p);
      cyl(x, 5, 8, 18, H - 16, p); r(x, O, 8, 6, 12, 2); box(x, 10, 0, 8, 6, p, p.a);
      r(x, O, 23, 12, 12, 4); r(x, p.m, 23, 13, 12, 2); r(x, O, 23, H - 14, 12, 4); r(x, p.m, 23, H - 13, 12, 2);
      cyl(x, 31, 10, 12, H - 22, p); for (let yy = 16; yy < H - 16; yy += 5) r(x, p.a, 32, yy, 10, 1);
      disc(x, 27, H - 12, 5, p, p.d); win(x, 9, 20, 10, 18);
      return { wx: 9, wy: 20, ww: 10, wh: 18, bubbles: true, hot: [5, 8, 18, H - 16], spins: [[27, H - 12, 3]], led: [7, H - 11, 14] };
    },
    // ------------------------------------------------------------ Trennen
    coldbox(x, W, H, p) {
      shadow(x, W, H);
      cyl(x, 9, 0, 8, 10, p); cyl(x, 21, 2, 6, 8, p);
      box(x, 4, 8, 28, H - 11, p); r(x, '#9ad8ff', 5, 20, 26, 2); r(x, '#9ad8ff', 5, H - 12, 26, 1);
      for (const [a, b] of [[15, 31], [21, 31], [15, 37], [21, 37]]) r(x, '#3a8fd0', a, b, 1, 1); r(x, '#3a8fd0', 18, 30, 1, 9); r(x, '#3a8fd0', 14, 34, 9, 1);
      box(x, 34, H - 26, 12, 22, p, p.d); r(x, p.a, 36, H - 22, 8, 1); r(x, O, 32, 14, 8, 3); r(x, O, 38, 14, 3, H - 40);
      return { led: [6, H - 6, 24], spins: [[40, H - 12, 3]] };
    },
    drumfilter(x, W, H, p) {
      shadow(x, W, H); box(x, 3, 16, 42, 13, p, p.d); r(x, O, 5, 28, 4, 4); r(x, O, 39, 28, 4, 4);
      disc(x, 24, 14, 12, p); r(x, p.d, 12, 14, 24, 1); r(x, p.d, 24, 2, 1, 24); r(x, O, 36, 10, 9, 3); r(x, '#e8e2d0', 37, 11, 8, 1);
      r(x, O, 0, 20, 4, 3);
      return { spins: [[24, 14, 9]], drip: [44, 13] };
    },
    membrane(x, W, H, p) {
      shadow(x, W, H); r(x, O, 3, 4, 2, 27); r(x, O, 35, 4, 2, 27); r(x, O, 3, 28, 34, 2);
      for (let j = 0; j < 4; j++) { hcyl(x, 5, 5 + j * 6, 30, 5, p); r(x, p.a, 7, 7 + j * 6, 2, 1); }
      box(x, 37, 12, 10, 18, p, p.d); r(x, '#4c4', 39, 15, 2, 1); r(x, p.a, 39, 19, 6, 1); disc(x, 42, 25, 3, p, p.m);
      return { spins: [[42, 25, 2]], led: [39, 22, 6] };
    },
    // ------------------------------------------------------------ Hochofen
    blast(x, W, H, p) {
      shadow(x, W, H);
      const body = '#7a5a4a';
      r(x, O, 8, H - 8, 32, 7); r(x, '#5e2f20', 9, H - 7, 30, 5);
      taper(x, 22, 14, 40, 7, 13, p, body); taper(x, 22, 41, H - 9, 13, 10, p, body);
      r(x, O, 9, 50, 26, 3); r(x, p.a, 10, 51, 24, 1); r(x, O, 16, 8, 12, 7); r(x, p.m, 17, 9, 10, 5);
      for (let i = 0; i < 26; i += 2) r(x, O, 2 + i / 2, H - 12 - i * 2, 2, 2);
      r(x, O, 26, 6, 14, 3); r(x, O, 38, 6, 4, H - 20); r(x, p.m, 39, 7, 2, H - 22); cyl(x, 36, H - 30, 10, 20, p);
      r(x, O, 18, H - 16, 9, 7);
      return { fx: 19, fy: H - 15, fw: 7, fh: 5, smoke: [22, 6] };
    },
    // ------------------------------------------------------------ Photobioreaktor
    photobio(x, W, H, p) {
      shadow(x, W, H); r(x, O, 3, 3, 3, H - 6); r(x, O, 34, 3, 3, H - 6); r(x, p.m, 4, 4, 1, H - 8); r(x, p.m, 35, 4, 1, H - 8);
      const g = [];
      for (let j = 0; j < 6; j++) { const Y = 5 + j * 6; r(x, O, 5, Y, 30, 5); r(x, '#1c3a22', 6, Y + 1, 28, 3); g.push([6, Y + 1, 28, 3, '#5fe07a']); }
      box(x, 37, H - 22, 10, 19, p, p.d); r(x, '#4c4', 39, H - 19, 2, 1); r(x, p.a, 39, H - 15, 6, 1); r(x, O, 3, H - 5, 34, 3);
      return { glows: g };
    },
    // ------------------------------------------------------------ Speicher
    silo(x, W, H, p) {
      shadow(x, W, H); r(x, O, 6, 30, 3, H - 31); r(x, O, 23, 30, 3, H - 31); r(x, O, 6, 38, 20, 2);
      cyl(x, 6, 2, 20, 30, p); r(x, O, 10, 0, 12, 3); taper(x, 16, 32, 40, 9, 2, p); r(x, O, 14, 40, 4, 4);
      for (let yy = 8; yy < 30; yy += 7) r(x, p.d, 6, yy, 20, 1); for (let i = 0; i < 7; i++) r(x, O, 2, 6 + i * 4, 4, 1); r(x, O, 2, 5, 1, 26);
      r(x, O, 19, 6, 4, 22); r(x, '#10131a', 20, 7, 2, 20);
      return { gx: 20, gy: 7, gw: 2, gh: 20 };
    },
    gasometer(x, W, H, p) {
      shadow(x, W, H); cyl(x, 5, 30, 38, 15, p, p.d); r(x, p.m, 6, 34, 36, 1);
      for (const gx of [5, 17, 29, 41]) r(x, O, gx, 2, 2, 30); r(x, O, 5, 2, 38, 2); r(x, O, 5, 15, 38, 1); // Führungsgerüst (Glocke kommt per Overlay)
      return { bell: [8, 32, 32, 20] };
    },
    cryotank(x, W, H, p) {
      shadow(x, W, H); legs(x, W, H, p); cyl(x, 6, 4, 20, H - 10, p); r(x, O, 9, 2, 14, 2); r(x, p.b, 10, 3, 12, 1);
      r(x, '#9ad8ff', 7, H - 16, 18, 3); r(x, '#e9f6ff', 7, H - 16, 18, 1); r(x, p.a, 7, 12, 18, 1);
      for (let yy = 16; yy < H - 20; yy += 4) { r(x, O, 26, yy, 5, 1); r(x, p.m, 27, yy + 1, 3, 1); } r(x, O, 29, 14, 1, H - 34);
      r(x, O, 11, 18, 4, H - 40); r(x, '#10131a', 12, 19, 2, H - 42);
      return { gx: 12, gy: 19, gw: 2, gh: H - 42 };
    },
    // ------------------------------------------------------------ Kostenlose Rohstoffquellen
    well(x, W, H, p) {
      shadow(x, W, H); disc(x, 14, 20, 10, STONE); disc(x, 14, 20, 6, { o: O, b: '#3a8fd0', l: '#6ab8f0', d: '#2a6fb0' });
      r(x, O, 12, 3, 5, 14); r(x, p.m, 13, 4, 3, 12); box(x, 9, 0, 11, 6, p, p.a); r(x, O, 16, 9, 14, 4); r(x, '#3a8fd0', 17, 10, 13, 2); r(x, O, 26, 6, 3, 4); r(x, '#d33', 25, 5, 5, 2);
      return { ripple: [14, 22, 5] };
    },
    airintake(x, W, H, p) {
      shadow(x, W, H); box(x, 2, 10, 28, 20, p); disc(x, 13, 20, 8, p, '#2a2d36'); r(x, p.m, 13, 13, 1, 15); r(x, p.m, 6, 20, 15, 1);
      r(x, O, 22, 0, 8, 12); r(x, p.b, 23, 1, 6, 10); for (let yy = 2; yy < 10; yy += 2) r(x, O, 23, yy, 6, 1); r(x, p.a, 23, 14, 5, 1); r(x, '#4c4', 24, 18, 2, 1);
      return { spins: [[13, 20, 5]] };
    },
    seapump(x, W, H, p) {
      r(x, O, 0, 20, W, 12); r(x, '#2a6fb0', 0, 21, W, 11); for (let i = 2; i < W; i += 7) { r(x, '#6ab8f0', i, 23 + (i % 3), 4, 1); r(x, '#3a8fd0', i + 2, 28 - (i % 2), 3, 1); }
      r(x, O, 4, 14, W - 8, 5); r(x, '#9a6b44', 5, 15, W - 10, 3); for (let i = 8; i < W - 6; i += 10) { r(x, O, i, 19, 3, 10); r(x, '#7a5234', i + 1, 19, 1, 9); }
      box(x, 8, 2, 16, 13, p); disc(x, 16, 8, 4, p, p.d); r(x, O, 26, 6, 4, 20); r(x, p.m, 27, 7, 2, 18); r(x, O, 24, 5, 16, 4); r(x, '#3a8fd0', 25, 6, 15, 2); r(x, O, 38, 2, 4, 10); r(x, '#d33', 37, 1, 6, 2);
      return { spins: [[16, 8, 2]] };
    },
    // ------------------------------------------------------------ Entsorgung & Sicherheit
    wwtp(x, W, H, p) {
      shadow(x, W, H);
      const water = { o: O, b: '#4a8a7a', l: '#6ab0a0', d: '#3a6a60' };
      for (const cx of [15, 46]) { disc(x, cx, 18, 14, STONE); disc(x, cx, 18, 11, water); r(x, O, cx - 1, 17, 3, 3); }
      r(x, O, 28, 16, 6, 5); r(x, '#4a8a7a', 28, 17, 6, 3); box(x, 22, 34, 20, 12, p); r(x, O, 25, 38, 5, 8); r(x, p.a, 33, 37, 6, 1); r(x, '#4c4', 33, 40, 2, 1);
      r(x, O, 0, 36, 22, 3); r(x, O, 42, 38, 22, 3); r(x, '#3a8fd0', 43, 39, 21, 1);
      return { arms: [[15, 18, 10], [46, 18, 10]] };
    },
    incin(x, W, H, p) {
      shadow(x, W, H); box(x, 2, 20, 30, 26, p); r(x, O, 2, 16, 30, 5); r(x, p.a, 3, 17, 28, 2);
      win(x, 8, 30, 14, 10); r(x, O, 0, 34, 4, 6);
      r(x, O, 35, 0, 9, H - 2); for (let yy = 1; yy < H - 3; yy += 6) { r(x, '#e8e8ee', 36, yy, 7, 3); r(x, '#d33', 36, yy + 3, 7, 3); } r(x, 'rgba(0,0,0,.25)', 41, 1, 2, H - 4);
      r(x, O, 30, 24, 6, 4);
      return { fx: 8, fy: 30, fw: 14, fh: 10, smoke: [39, 0] };
    },
    firestation(x, W, H) {
      shadow(x, W, H); r(x, O, 2, 8, 44, 22); r(x, '#c0392b', 3, 9, 42, 20); r(x, '#e05a4a', 3, 9, 42, 1); r(x, '#8a2a20', 3, 27, 42, 2);
      r(x, O, 0, 5, 48, 5); r(x, '#e8e8ee', 1, 6, 46, 2);
      for (const X of [6, 26]) { r(x, O, X, 14, 16, 16); r(x, '#e8e8ee', X + 1, 15, 14, 14); for (let yy = 19; yy < 28; yy += 3) r(x, '#b9c0c8', X + 1, yy, 14, 1); r(x, '#9ad8ff', X + 3, 16, 10, 2); }
      r(x, O, 22, 0, 4, 6); r(x, '#3fc1ff', 23, 1, 2, 3);
      return { glows: [[23, 1, 2, 3, '#ffffff']], always: true };
    },
    // ------------------------------------------------------------ Deko
    cathouse(x, W, H) {
      shadow(x, W, H); r(x, O, 4, 14, 24, 16); r(x, '#c9a86a', 5, 15, 22, 14); for (let yy = 18; yy < 29; yy += 4) r(x, '#a8844a', 5, yy, 22, 1);
      for (let i = 0; i < 12; i++) { r(x, O, 2 + i, 14 - i, 28 - i * 2, 2); r(x, '#c0504a', 3 + i, 15 - i, 26 - i * 2, 1); }
      disc(x, 16, 23, 5, { o: O, b: '#2a2028', l: '#2a2028', d: '#2a2028' }); r(x, '#ff8fb0', 12, 28, 8, 1);
      r(x, O, 1, 29, 30, 2); r(x, '#7fa8c9', 2, 29, 28, 1);
      return {};
    },
    flowers(x) {
      r(x, O, 1, 9, 14, 6); r(x, '#5a3a22', 2, 10, 12, 4);
      const cs = ['#ff5b7f', '#ffe36a', '#ffffff', '#b06aff', '#ff8a1e'];
      for (let i = 0; i < 5; i++) { const X = 2 + i * 3 - (i % 2), Y = 3 + (i * 7) % 4; r(x, '#3f9a4a', X + 1, Y + 2, 1, 9 - Y); r(x, O, X - 1, Y - 1, 4, 4); r(x, cs[i], X, Y, 2, 2); }
      return {};
    },
    lamp(x) {
      r(x, 'rgba(0,0,0,.25)', 4, 14, 8, 1); r(x, O, 7, 4, 2, 11); r(x, '#5b6672', 7, 5, 1, 9); r(x, O, 5, 13, 6, 2); r(x, O, 4, 0, 8, 5); r(x, '#fff7c2', 5, 1, 6, 3); r(x, O, 5, 0, 6, 1);
      return { glows: [[5, 1, 6, 3, '#ffe36a']], always: true };
    }
  });

  /** Zusätzliche animierte Overlays für die neuen Meta-Schlüssel. Wird von K.gfx.overlay aufgerufen. */
  G.overlay2 = function (x, m, d, X, Y, t, meta, on, col, rxn) {
    if (meta.stamp) { const [sx, sy, sw, sh, tr] = meta.stamp, o = on ? Math.round(Math.abs(Math.sin(t * 7 + m.id)) * tr) : 0; r(x, O, X + sx - 1, Y + sy + o - 1, sw + 2, sh + 2); r(x, '#9aa3ad', X + sx, Y + sy + o, sw, sh); r(x, '#c3ccd6', X + sx, Y + sy + o, 1, sh); }
    if (meta.roll && on) { const [rx0, ry, rw, rh] = meta.roll; for (let i = 0; i < 3; i++) r(x, 'rgba(0,0,0,.3)', X + rx0 + ((t * 18 + i * rw / 3) % rw | 0), Y + ry, 2, rh); }
    if (meta.spins && on) for (const [sx, sy, sr] of meta.spins) { const a = t * 12 + sx; r(x, '#fff', X + sx + Math.cos(a) * sr, Y + sy + Math.sin(a) * sr, 2, 2); r(x, '#fff', X + sx - Math.cos(a) * sr, Y + sy - Math.sin(a) * sr, 2, 2); }
    if (meta.arms) for (const [ax, ay, ar] of meta.arms) { const a = on ? t * 1.5 : 0.6; for (let k = -ar; k <= ar; k += 2) r(x, '#d9dde4', X + ax + Math.cos(a) * k, Y + ay + Math.sin(a) * k, 1, 1); }
    if (meta.phase && rxn) { const [px, py, pw, ph] = meta.phase, h2 = ph / 2 | 0; r(x, col, X + px, Y + py, pw, h2); r(x, '#3a8fd0', X + px, Y + py + h2, pw, ph - h2); if (on) r(x, '#ffffff', X + px + ((t * 6) % pw | 0), Y + py + h2, 2, 1); }
    if (meta.glows) for (const [gx, gy, gw, gh, gc] of meta.glows) { x.globalAlpha = (on || meta.always) ? 0.6 + 0.35 * Math.sin(t * 5 + gx) : 0.12; r(x, gc, X + gx, Y + gy, gw, gh); x.globalAlpha = 1; }
    if (meta.spark && on) { const [sx, sy] = meta.spark; for (let i = 0; i < 6; i++) r(x, i % 2 ? '#ffffff' : '#9ad8ff', X + sx + Math.sin(t * 31 + i * 7.3) * 4, Y + sy + Math.cos(t * 27 + i * 3.1) * 3, 1 + (i % 2), 1); }
    if (meta.belt) {
      const [bx, by, bw] = meta.belt;
      for (let i = 0; i < bw; i += 6) r(x, '#4a4f5c', X + bx + ((i + (on ? t * 14 : 0)) % bw | 0), Y + by + 5, 2, 1);
      if (on) for (let i = 0; i < 4; i++) { const px = (t * 14 + i * bw / 4) % (bw - 4) | 0; r(x, O, X + bx + px - 1, Y + by - 1, 5, 5); r(x, col, X + bx + px, Y + by, 3, 3); }
    }
    if (meta.strand && on) r(x, col, X + meta.strand[0], Y + meta.strand[1], meta.strand[2], meta.strand[3]);
    if (meta.bell) {
      const [bx, by, bw, rise] = meta.bell, f = Math.min(1, m.fill || 0), top = Math.round(by - 4 - rise * f);
      cyl(x, X + bx, Y + top, bw, by - top + 6, PAL[0], '#8a5a44'); r(x, PAL[0].m, X + bx, Y + top + 3, bw, 1);
      for (const gx of [5, 17, 29, 41]) r(x, O, X + gx, Y + 2, 2, 30);
      r(x, O, X + 5, Y + 2, 38, 2); r(x, O, X + 5, Y + 15, 38, 1);
      if ((m.fill || 0) > 1 && (t * 6 | 0) % 2) { x.strokeStyle = '#ff3030'; x.lineWidth = 1; x.strokeRect(X + 0.5, Y + 0.5, 47, 47); }
    }
    if (meta.ripple && on) { const [rx1, ry1, rr] = meta.ripple; r(x, '#dff3ff', X + rx1 + Math.cos(t * 3) * rr * 0.6, Y + ry1 + Math.sin(t * 4) * 2, 2, 1); }
  };

  // Zusätzliche Farben für Exponate
  Object.assign(G.ICON_PAL, { N: '#5a3218', e: '#f2e2b0', s: '#e9edf2', q: '#3a8fd0' });
  // Museums-Exponate: eigenes Artwork für besondere Produkte (wird auch als Stoff-Icon benutzt)
  Object.assign(G.ICONS, {
    x_smartphone: ['..dddddd..', '..dbbbbd..', '..dbqbbd..', '..dbbwbd..', '..dbbbbd..', '..dqbybd..', '..dbbbbd..', '..dbbbbd..', '..ddmmdd..', '..dddddd..'],
    x_rocketstage: ['....ww....', '...wwww...', '...wbbw...', '...wbbw...', '...wwww...', '...wrrw...', '..mwwwwm..', '.mmwwwwmm.', '.m..oo..m.', '....yy....'],
    x_chips: ['.m.m.m.m..', 'ddddddddd.', 'dddddddddm', 'ddgdddddd.', 'dddddddddm', 'ddddddddd.', 'ddddddyddm', 'ddddddddd.', '.m.m.m.m..', '..........'],
    x_battery: ['...mmmm...', '..gggggg..', '..gwwggg..', '..gggggg..', '..gggygg..', '..ggyygg..', '..gggygg..', '..gggggg..', '..gggggg..', '..GGGGGG..'],
    x_evbattery: ['.mm....mm.', 'gggggggggg', 'gwwggggggg', 'gggggygggg', 'ggggyygggg', 'gggyyyyggg', 'ggggyygggg', 'ggggyggggg', 'GGGGGGGGGG', '..........'],
    x_solarmodule: ['.BBBBBBBBB', '.BqBqBqBqB', '.BBBBBBBBB', '.BqBqBqBqB', '.BBBBBBBBB', '.BqBqBqBqB', '.BBBBBBBBB', '....mm....', '...mmmm...', '..........'],
    x_tires: ['..dddddd..', '.dddddddd.', 'dddmmmmddd', 'ddmm..mmdd', 'ddm....mdd', 'ddm....mdd', 'ddmm..mmdd', 'dddmmmmddd', '.dddddddd.', '..dddddd..'],
    x_beer: ['.wwwwww...', 'wwwwwwww..', '.yyyyyymm.', '.ywyyyy.m.', '.ywyyyy.m.', '.ywyyyy.m.', '.yyyyyymm.', '.yyyyyy...', '.yyyyyy...', '.mmmmmm...'],
    x_bread: ['..........', '..nnnnnn..', '.nenenenn.', 'nnnnnnnnnn', 'nennnnnnnn', 'nnnnnnnnnn', '.nnnnnnnn.', '..........', '..........', '..........'],
    x_chocolate: ['..........', '.NNNNNNNN.', '.NnNNnNNn.', '.NNNNNNNN.', '.NnNNnNNn.', '.NNNNNNNN.', '.ssssNNNn.', '.sssssNNN.', '.rrssssNN.', '..........'],
    x_cheese: ['..........', '......yyy.', '....yyyyy.', '..yyyyoyy.', 'yyyyyyyyy.', 'yoyyyyyyy.', 'yyyyoyyoy.', 'yyyyyyyyy.', '..........', '..........'],
    x_gummy: ['.rr....rr.', '.rrrrrrrr.', '..rkrrkr..', '..rrrrrr..', '.rrrrrrrr.', 'rrrrrrrrrr', 'r.rrrrrr.r', '..rrrrrr..', '..rr..rr..', '.rrr..rrr.'],
    x_cola: ['....rr....', '....mm....', '...mmmm...', '...NNNN...', '..NNNNNN..', '..rrrrrr..', '..rwwwrr..', '..NNNNNN..', '..NNNNNN..', '..NNNNNN..'],
    x_fw_battery: ['r...y...b.', '.r..y..b..', '..r.y.b...', '...ryb....', 'gggywyppp.', '...byr....', '..b.y.r...', '.b..y..r..', 'b...y...r.', '..........'],
    x_ruby: ['..........', '..rrrrrr..', '.rrpprrrr.', 'rrprrrrrrr', '.rrrrrrrr.', '..rrrrrr..', '...rrrr...', '....rr....', '..........', '..........'],
    x_sapphire: ['..........', '..BBBBBB..', '.BBbbBBBB.', 'BBbBBBBBBB', '.BBBBBBBB.', '..BBBBBB..', '...BBBB...', '....BB....', '..........', '..........'],
    x_diamond: ['..........', '..cccccc..', '.ccwwcccc.', 'ccwcccccbc', '.ccccccbc.', '..ccccbc..', '...ccbc...', '....cc....', '..........', '..........'],
    x_au: ['..........', '..........', '...yyyyyy.', '..yllyyyyy', '.yyyyyyyyo', 'yyyyyyyyoo', 'yyyyyyyyo.', 'oooooooo..', '..........', '..........'],
    x_aspirintab: ['..........', '..sss.....', '.sssss....', '.ssmss....', '.sssss.ss.', '..sss.ssss', '......smms', '......ssss', '.......ss.', '..........'],
    x_vaccinedose: ['...mmmm...', '...mmmm...', '...cccc...', '..cccccc..', '..cbbbbc..', '..cbbbbc..', '..cwwwwc..', '..cwwwwc..', '..cbbbbc..', '..cccccc..'],
    x_parfum: ['....yy....', '...yyyy...', '....mm....', '..pppppp..', '.pppppppp.', '.ppwppppp.', '.ppwppppp.', '.pppppppp.', '.pppppppp.', '..pppppp..'],
    x_magnet: ['.rrrrrrrr.', 'rrrrrrrrrr', 'rrr....rrr', 'rrr....rrr', 'rrr....rrr', 'rrr....rrr', 'rrr....rrr', 'mmm....mmm', 'mmm....mmm', '..........'],
    x_windturbine: ['....s.....', '....s.....', '....s.....', '...mm.....', '.ss.mss...', 's...m..ss.', '....m.....', '....m.....', '....m.....', '...mmm....'],
    x_porcelain: ['..........', '.sssssss..', '.sbsbsbsss', '.sssssss.s', '.sssssss.s', '.ssssssss.', '..sssss...', '..sssss...', '.sssssss..', '..........'],
    x_bronze: ['....nn....', '...nnnn...', '..nnnnnn..', '..nnynnn..', '..nnynnn..', '.nnnnnnnn.', '.nnnnnnnn.', 'nnnnnnnnnn', '....yy....', '..........'],
    x_paperwhite: ['..ssssss..', '..ssssssm.', '..smmmmsm.', '..ssssssm.', '..smmmssm.', '..ssssssm.', '..smmmmsm.', '..ssssssm.', '...mmmmmm.', '..........'],
    x_finesoap: ['..........', '....c..c..', '..c.......', '.pppppppp.', 'pppssspppp', 'pppppppppp', 'pppppppppp', '.pppppppp.', '..........', '..........'],
    x_steel: ['..........', 'mmmmmmmmmm', 'mssssssssm', '...mmmm...', '...mssm...', '...mssm...', '...mmmm...', 'mssssssssm', 'mmmmmmmmmm', '..........'],
    x_cd: ['..mmmmmm..', '.mcbcmmmm.', 'mcbcmmmmmm', 'mbcmddmmmm', 'mcmd..dmmm', 'mmmd..dmpm', 'mmmmddmpvm', 'mmmmmmpvmm', '.mmmmpvmm.', '..mmmmmm..'],
    x_dynamite: ['.......y..', '......o...', '.....d....', 'rrrrrrrrr.', 'rrrrrrrrr.', 'ddddddddd.', 'rrrrrrrrr.', 'rrrrrrrrr.', 'ddddddddd.', 'rrrrrrrrr.'],
    // weitere Oberflächen-Icons
    trophy: ['yyyyyyyyyy', 'y.yyyyyy.y', 'y.yyllyy.y', '.yyylyyyy.', '..yyyyyy..', '...yyyy...', '....yy....', '....yy....', '..yyyyyy..', '..oooooo..'],
    moon: ['...lll....', '..lll.....', '.lll......', '.lll......', '.lll......', '.llll.....', '..lllll.l.', '...lllll..', '..........', '..........'],
    speaker: ['.....w....', '....ww..b.', 'wwwwww.b.b', 'wwwwww...b', 'wwwwww.b.b', 'wwwwww.b.b', 'wwwwww...b', 'wwwwww.b.b', '....ww..b.', '.....w....'],
    speakeroff: ['.....d....', '....dd....', 'dddddd.r.r', 'dddddd..r.', 'dddddd.r.r', 'dddddd....', 'dddddd....', 'dddddd....', '....dd....', '.....d....']
  });

  // Icons der neuen Verfahren
  Object.assign(G.ICONS, {
    grind: ['.......nn.', '......nn..', '.....nn...', 'mm..nn..mm', 'mmmmmmmmmm', '.mmmmmmmm.', '.mmmmmmmm.', '..mmmmmm..', '...mmmm...', '..mmmmmm..'],
    form: ['...mmmm...', '.m.mmmm.m.', '.mmmmmmmm.', 'mmmm..mmmm', 'mmm....mmm', 'mmm....mmm', 'mmmm..mmmm', '.mmmmmmmm.', '.m.mmmm.m.', '...mmmm...'],
    crystal: ['....b.....', '...bcb....', '..bcccb...', '..bcwcb.b.', '..bcccbbcb', '..bcccbccb', '..bcccbccb', '.bbcccbccb', 'bcbbbbbbbb', '..........'],
    extract: ['...mmmm...', '..cccccc..', '.cyyyyyyc.', '.cyyyyyyc.', '..cbbbbc..', '...cbbc...', '....cc....', '...mccm...', '....cc....', '....bb....'],
    dry: ['....y.....', '.y..y..y..', '..y...y...', '...ooo....', 'yy.ooo.yy.', '...ooo....', '..y...y...', '.y..y..y..', '....y.....', '..........'],
    uv: ['..mmmmmm..', '..mmmmmm..', '...vvvv...', '..vvwwvv..', '..vvwwvv..', '...vvvv...', '..........', '.v..v..v..', 'v...v...v.', '..........'],
    arc: ['dd......dd', 'dd.w....dd', 'ddbw.b..dd', 'dd.wbw.bdd', 'dd..b.wwdd', 'dd.....bdd', 'dd......dd', 'dd......dd', 'dd......dd', '..........']
  });
  G.ICONS.sun = G.ICONS.dry;

  // Markt: Zeitung (Marktbericht), Preisschild (Sortiment), Kiste (Lager), Diagramm (Umsatz), Trendpfeile
  Object.assign(G.ICONS, {
    news: ['.wwwwwwww.', '.wddddddw.', '.wwwwwwww.', '.wbbwmmmw.', '.wbbwwwww.', '.wbbwmmmw.', '.wwwwwwww.', '.wmmmmmmw.', '.wwwwwwww.', '..........'],
    tag: ['..........', '...yyyyyyy', '..yyyyyyyy', '.yy.yoooyy', 'yyy.yyyyyy', '.yyyyoooyy', '..yyyyyyyy', '...yyyyyyy', '..........', '..........'],
    tagoff: ['r.........', '.r.mmmmmmm', '..rmmmmmmm', '.mmrmdddmm', 'mmmmrmmmmm', '.mmmmrddmm', '..mmmmrmmm', '...mmmmrmm', '........r.', '.........r'],
    crate: ['..........', 'nnnnnnnnnn', 'nNNNNNNNNn', 'nNnNNNNnNn', 'nNNnNNnNNn', 'nNNNnnNNNn', 'nNNNnnNNNn', 'nNNnNNnNNn', 'nNnNNNNnNn', 'nnnnnnnnnn'],
    chart: ['.......gg.', '.......gg.', '....bb.gg.', '....bb.gg.', '.yy.bb.gg.', '.yy.bb.gg.', '.yy.bb.gg.', '.yy.bb.gg.', 'mmmmmmmmmm', '..........'],
    trendup: ['....gg....', '...gggg...', '..gggggg..', '.gggggggg.', '...gggg...', '...gggg...', '...gggg...', '...gggg...', '..........', '..........'],
    trenddown: ['..........', '..........', '...rrrr...', '...rrrr...', '...rrrr...', '...rrrr...', '.rrrrrrrr.', '..rrrrrr..', '...rrrr...', '....rr....']
  });
})(KAT);
