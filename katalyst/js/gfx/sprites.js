// KATalyst – Pixel-Sprites (alles prozedural gezeichnet, keine Bilddateien)
// K.gfx.machine(type)   -> Canvas mit dem Grund-Sprite (Kachel = 16 px)
// K.gfx.overlay(...)    -> animierte Teile (Füllstand, Flammen, LEDs) zur Laufzeit
// K.gfx.subIcon(id)     -> dataURL eines 12×12-Icons für einen Stoff
// K.gfx.cat(coat,pose)  -> Katzen-Sprite
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const T = 16;
  const O = '#1d1b22';
  const PAL = [
    { o: O, d: '#4a2a18', b: '#7a4a2a', l: '#a86a3a', a: '#c8733a', m: '#6b6e75', ml: '#9a9da6' },   // alt: Holz, Rost, Kupfer
    { o: O, d: '#5b6672', b: '#8f9aa6', l: '#c3ccd6', a: '#e0a93b', m: '#5b6672', ml: '#c3ccd6' },   // Stahl
    { o: O, d: '#9aa7b5', b: '#dfe5ec', l: '#ffffff', a: '#3fc1ff', m: '#7d8a99', ml: '#eef2f6' }    // modern
  ];
  function C(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; }
  const r = (x, c, a, b, w, h) => { x.fillStyle = c; x.fillRect(a | 0, b | 0, w | 0, h | 0); };

  function box(x, X, Y, W, H, p, body) {
    r(x, p.o, X, Y, W, H); r(x, body || p.b, X + 1, Y + 1, W - 2, H - 2);
    r(x, p.l, X + 1, Y + 1, W - 2, 1); r(x, p.d, X + 1, Y + H - 2, W - 2, 1); r(x, p.d, X + W - 2, Y + 1, 1, H - 2);
  }
  function cyl(x, X, Y, W, H, p, body) {
    r(x, p.o, X, Y + 1, W, H - 2); r(x, p.o, X + 1, Y, W - 2, H);
    r(x, body || p.b, X + 1, Y + 1, W - 2, H - 2);
    const lw = Math.max(1, W / 6 | 0), dw = Math.max(1, W / 4 | 0);
    r(x, p.l, X + 2, Y + 1, lw, H - 2); r(x, p.d, X + W - 1 - dw, Y + 1, dw, H - 2);
  }
  function hcyl(x, X, Y, W, H, p) {
    r(x, p.o, X + 1, Y, W - 2, H); r(x, p.o, X, Y + 1, W, H - 2);
    r(x, p.b, X + 1, Y + 1, W - 2, H - 2);
    r(x, p.l, X + 1, Y + 2, W - 2, Math.max(1, H / 6 | 0)); r(x, p.d, X + 1, Y + H - 1 - Math.max(1, H / 4 | 0), W - 2, Math.max(1, H / 4 | 0));
  }
  function disc(x, cx, cy, R, p, body) {
    for (let dy = -R; dy <= R; dy++) {
      const hw = Math.round(Math.sqrt(R * R - dy * dy));
      r(x, p.o, cx - hw, cy + dy, hw * 2, 1);
      if (hw > 1) {
        r(x, body || p.b, cx - hw + 1, cy + dy, hw * 2 - 2, 1);
        const q = Math.max(1, hw / 2 | 0);
        r(x, p.d, cx + hw - 1 - q, cy + dy, q, 1);
        if (dy < R / 3) r(x, p.l, cx - hw + 2, cy + dy, Math.max(1, hw / 3 | 0), 1);
      }
    }
    r(x, p.o, cx - R / 2, cy - R, R, 1); r(x, p.o, cx - R / 2, cy + R, R, 1);
  }
  const shadow = (x, W, H) => r(x, 'rgba(0,0,0,0.28)', 2, H - 2, W - 4, 2);
  const legs = (x, W, H, p) => { r(x, p.o, 4, H - 6, 3, 5); r(x, p.o, W - 7, H - 6, 3, 5); r(x, p.m, 5, H - 6, 1, 4); r(x, p.m, W - 6, H - 6, 1, 4); };

  // Jede Familie liefert zusätzlich Meta-Infos für das Overlay (Fenster, Füllstandsanzeige ...)
  const FAM = {
    tank(x, W, H, p, d) {
      shadow(x, W, H);
      if (d.id === 'tank1') {
        cyl(x, 3, 2, 10, 13, p); r(x, p.m, 3, 5, 10, 1); r(x, p.m, 3, 11, 10, 1); r(x, p.o, 6, 1, 4, 1);
        return { gx: 11, gy: 6, gw: 1, gh: 5 };
      }
      if (d.id === 'tank2') {
        legs(x, W, H, p); cyl(x, 5, 3, 22, 25, p); r(x, p.l, 8, 2, 16, 1); r(x, p.o, 8, 1, 16, 1);
        r(x, p.d, 5, 10, 22, 1); r(x, p.d, 5, 20, 22, 1);
        for (let i = 0; i < 6; i++) r(x, p.o, 2, 7 + i * 4, 3, 1); r(x, p.o, 2, 6, 1, 22); r(x, p.o, 4, 6, 1, 22);
        r(x, p.o, 20, 7, 4, 18); r(x, '#10131a', 21, 8, 2, 16);
        return { gx: 21, gy: 8, gw: 2, gh: 16 };
      }
      if (d.id === 'tank3') {
        r(x, p.o, 10, 36, 3, 11); r(x, p.o, 35, 36, 3, 11); r(x, p.o, 22, 40, 4, 7); r(x, p.m, 11, 36, 1, 10); r(x, p.m, 36, 36, 1, 10);
        disc(x, 24, 22, 20, p); r(x, p.d, 6, 22, 36, 1); r(x, p.a, 8, 23, 32, 1);
        r(x, p.o, 22, 0, 4, 3); r(x, p.a, 23, 1, 2, 1);
        r(x, p.o, 21, 10, 6, 22); r(x, '#10131a', 22, 11, 4, 20);
        return { gx: 22, gy: 11, gw: 4, gh: 20 };
      }
      for (const [a, b] of [[2, 2], [33, 2], [2, 33], [33, 33]]) { cyl(x, a, b, 29, 27, p); r(x, p.d, a, b + 9, 29, 1); r(x, p.d, a, b + 18, 29, 1); r(x, p.a, a + 3, b + 3, 23, 1); }
      r(x, p.o, 0, 29, 64, 4); r(x, p.m, 0, 30, 64, 2); for (let i = 0; i < 16; i++) r(x, p.o, i * 4 + 1, 30, 1, 2);
      r(x, p.o, 28, 6, 8, 52); r(x, '#10131a', 30, 8, 4, 48);
      return { gx: 30, gy: 8, gw: 4, gh: 48 };
    },
    reactor(x, W, H, p, d) {
      shadow(x, W, H); legs(x, W, H, p);
      const vx = 4, vy = 9, vw = W - 8, vh = H - 15;
      cyl(x, vx, vy, vw, vh, p);
      r(x, p.o, vx + 2, vy - 2, vw - 4, 2); r(x, p.b, vx + 3, vy - 1, vw - 6, 1); r(x, p.l, vx + 3, vy - 1, 3, 1);
      r(x, p.o, vx + 2, vy + vh, vw - 4, 1);
      box(x, W / 2 - 4, 0, 8, 7, p, p.a); r(x, p.o, W / 2 - 1, 7, 2, 2);
      r(x, p.o, 0, vy + 6, 5, 4); r(x, p.m, 0, vy + 7, 4, 2); r(x, p.o, W - 5, vy + vh - 9, 5, 4); r(x, p.m, W - 4, vy + vh - 8, 4, 2);
      if (d.style === 0) for (let i = 0; i < vw - 4; i += 4) { r(x, p.d, vx + 2 + i, vy + 2, 1, 1); r(x, p.d, vx + 2 + i, vy + vh - 3, 1, 1); }
      if (d.style >= 1) { r(x, p.d, vx, vy + 4, vw, 1); r(x, p.d, vx, vy + vh - 5, vw, 1); }
      if (d.procs.includes('pressure')) { for (let i = 0; i < vw - 4; i += 3) r(x, p.o, vx + 2 + i, vy + 1, 2, 2); r(x, p.o, W - 9, 2, 6, 6); r(x, '#f4f4f4', W - 8, 3, 4, 4); r(x, '#d33', W - 6, 4, 1, 2); }
      const ww = Math.min(12, vw - 10), wx = W / 2 - ww / 2, wy = vy + (vh - ww) / 2 | 0;
      r(x, p.o, wx - 1, wy - 1, ww + 2, ww + 2); r(x, '#10131a', wx, wy, ww, ww);
      return { wx, wy, ww, wh: ww, led: d.style === 2 ? [vx + 2, vy + vh - 3, vw - 4] : null, hot: [vx, vy, vw, vh] };
    },
    furnace(x, W, H, p, d) {
      shadow(x, W, H);
      if (d.id === 'furnace2') {
        r(x, p.o, 4, H - 8, 4, 7); r(x, p.o, W - 14, H - 8, 4, 7); r(x, p.o, 24, H - 8, 4, 7);
        hcyl(x, 2, 8, W - 12, 15, p); for (let i = 10; i < W - 14; i += 12) { r(x, p.o, i, 7, 3, 17); r(x, p.a, i + 1, 8, 1, 15); }
        box(x, W - 12, 4, 11, 24, p, p.d); r(x, p.o, W - 9, 0, 5, 5); r(x, p.d, W - 8, 1, 3, 4);
        r(x, p.o, W - 10, 12, 7, 8);
        return { fx: W - 9, fy: 13, fw: 5, fh: 6, smoke: [W - 7, 0] };
      }
      if (d.id === 'furnace3') {
        box(x, 3, 14, W - 6, H - 17, p); r(x, p.d, 4, 24, W - 8, 1);
        for (const ex of [12, 22, 32]) { r(x, p.o, ex, 1, 5, 15); r(x, '#3a3a40', ex + 1, 2, 3, 13); r(x, p.a, ex + 1, 2, 3, 1); }
        r(x, p.o, 8, 0, 33, 2); r(x, p.o, 12, 28, 24, 12); r(x, p.a, 5, 17, 4, 1); r(x, p.a, 5, 19, 4, 1);
        return { fx: 13, fy: 29, fw: 22, fh: 10, smoke: [24, 2] };
      }
      const brick = '#8a4a34', bd = '#5e2f20', bl = '#a8644a';
      r(x, p.o, 2, 9, W - 4, H - 11); r(x, brick, 3, 10, W - 6, H - 13);
      for (let yy = 13; yy < H - 4; yy += 4) { r(x, bd, 3, yy, W - 6, 1); for (let xx = ((yy / 4 | 0) % 2) * 4 + 5; xx < W - 4; xx += 8) r(x, bd, xx, yy - 3, 1, 3); }
      r(x, bl, 3, 10, W - 6, 1);
      r(x, p.o, W - 11, 0, 8, 10); r(x, bd, W - 10, 1, 6, 9); r(x, bl, W - 10, 1, 1, 9);
      r(x, p.o, W / 2 - 7, H - 14, 12, 10);
      return { fx: W / 2 - 6, fy: H - 13, fw: 10, fh: 8, smoke: [W - 7, 0] };
    },
    still(x, W, H, p, d) {
      shadow(x, W, H);
      if (d.id === 'still1') {
        const cu = { o: O, b: '#c8733a', l: '#eda06a', d: '#8f4a1e' };
        r(x, O, 4, 26, 16, 5); r(x, '#5e2f20', 5, 27, 14, 3);
        disc(x, 12, 18, 9, cu); cyl(x, 10, 4, 5, 8, cu); r(x, O, 11, 3, 16, 4); r(x, cu.b, 12, 4, 14, 2); r(x, cu.l, 12, 4, 14, 1);
        cyl(x, 22, 6, 8, 20, p, '#6b6e75'); r(x, cu.b, 24, 9, 4, 1); r(x, cu.b, 24, 12, 4, 1); r(x, cu.b, 24, 15, 4, 1); r(x, cu.b, 24, 18, 4, 1);
        r(x, O, 25, 26, 2, 4);
        return { fx: 8, fy: 27, fw: 8, fh: 3, drip: [25, 29] };
      }
      const cw = d.w === 2 ? 14 : 20, cx = d.w === 2 ? 4 : 5;
      legs(x, cx * 2 + cw, H, p);
      cyl(x, cx, 4, cw, H - 9, p); r(x, p.o, cx + 2, 2, cw - 4, 2); r(x, p.b, cx + 3, 3, cw - 6, 1);
      for (let yy = 10; yy < H - 8; yy += 7) { r(x, p.o, cx - 1, yy, cw + 2, 2); r(x, p.a, cx, yy, cw, 1); }
      const px0 = cx + cw + 2;
      r(x, p.o, cx + cw / 2, 0, 2, 3); r(x, p.o, cx + cw / 2, 0, px0 - cx - cw / 2 + 4, 2); r(x, p.o, px0 + 2, 0, 3, H - 4); r(x, p.m, px0 + 3, 1, 1, H - 6);
      box(x, px0, 12, 8, 12, p, p.d); if (H > 70) { box(x, px0, 36, 8, 12, p, p.d); box(x, px0 + 9, 50, 12, 24, p); r(x, p.a, px0 + 11, 54, 8, 1); }
      for (let yy = 8; yy < H - 8; yy += 4) r(x, p.o, cx - 3, yy, 3, 1); r(x, p.o, cx - 3, 6, 1, H - 12);
      return { led: d.style === 2 ? [cx + 2, H - 8, cw - 4] : null, lights: [cx + cw / 2 - 1, 8, 7, (H - 16) / 7 | 0] };
    },
    electro(x, W, H, p, d) {
      shadow(x, W, H);
      const n = d.id === 'electro1' ? 1 : d.id === 'electro2' ? 3 : 4, cw = (W - 4) / n | 0;
      for (let i = 0; i < n; i++) {
        const X = 2 + i * cw;
        box(x, X, 12, cw - 1, H - 15, p);
        r(x, p.o, X + 3, 4, 4, 10); r(x, '#9a9da6', X + 4, 5, 2, 9); r(x, p.o, X + cw - 8, 4, 4, 10); r(x, '#c8733a', X + cw - 7, 5, 2, 9);
        r(x, p.o, X + 3, 16, cw - 7, H - 22); r(x, '#10131a', X + 4, 17, cw - 9, H - 24);
      }
      r(x, p.o, 4, 2, W - 8, 2); r(x, '#f2d43c', 5, 2, W - 10, 1);
      return { cells: n, cw, wy: 17, wh: H - 24 };
    },
    filter(x, W, H, p, d) {
      shadow(x, W, H);
      if (d.id === 'filter2') {
        box(x, 3, 20, 26, 10, p, p.d); disc(x, 16, 14, 11, p); disc(x, 16, 14, 5, p, p.d);
        r(x, p.a, 6, 23, 3, 1); r(x, '#4c4', 11, 23, 2, 1);
        return { spin: [16, 14, 8] };
      }
      r(x, p.o, 2, 24, 28, 3); r(x, p.m, 3, 25, 26, 1); r(x, p.o, 4, 27, 3, 4); r(x, p.o, 25, 27, 3, 4);
      box(x, 2, 8, 5, 17, p, p.m); box(x, 25, 8, 5, 17, p, p.m);
      for (let i = 0; i < 6; i++) { r(x, p.o, 7 + i * 3, 9, 3, 15); r(x, i % 2 ? '#e8e2d0' : '#cfc8b0', 8 + i * 3, 10, 2, 13); }
      r(x, p.o, 0, 14, 3, 3); r(x, p.o, 13, 3, 6, 6); r(x, p.a, 14, 4, 4, 4);
      return { drip: [16, 26] };
    },
    chroma(x, W, H, p, d) {
      shadow(x, W, H);
      const n = W > 40 ? 4 : 3, gap = (W - 6) / n | 0;
      box(x, 2, H - 12, W - 4, 10, p); r(x, p.a, 5, H - 8, 6, 1); r(x, '#4c4', 13, H - 8, 2, 1); r(x, '#f44', 17, H - 8, 2, 1);
      const cols = [];
      for (let i = 0; i < n; i++) {
        const X = 4 + i * gap;
        r(x, p.o, X, 3, 6, H - 14); r(x, '#1a2230', X + 1, 4, 4, H - 16); r(x, p.o, X - 1, 2, 8, 2); r(x, p.m, X, 2, 6, 1);
        cols.push(X + 1);
      }
      return { cols, cy: 4, ch: H - 16 };
    },
    ferment(x, W, H, p, d) {
      shadow(x, W, H);
      if (d.style === 0) {
        cyl(x, 3, 8, 26, 21, p); r(x, p.m, 3, 12, 26, 1); r(x, p.m, 3, 24, 26, 1);
        for (let i = 7; i < 28; i += 5) r(x, p.d, i, 9, 1, 19);
        r(x, p.o, 4, 5, 24, 5); r(x, '#10131a', 5, 6, 22, 3);
        return { wx: 5, wy: 6, ww: 22, wh: 3, bubbles: true };
      }
      legs(x, W, H, p);
      const vh = H - 14;
      cyl(x, 5, 8, W - 10, vh, p); r(x, p.o, 7, 6, W - 14, 2); r(x, p.b, 8, 7, W - 16, 1);
      box(x, W / 2 - 3, 0, 6, 6, p, p.a);
      r(x, p.o, 1, 12, 2, vh - 6); r(x, p.o, 1, 12, 5, 2); r(x, p.o, W - 3, 16, 2, vh - 10); r(x, p.o, W - 6, 16, 5, 2);
      const ww = W - 20, wh = Math.min(vh - 12, 22);
      r(x, p.o, 9, 14, ww + 2, wh + 2); r(x, '#10131a', 10, 15, ww, wh);
      r(x, p.d, 5, 13 + wh + 4, W - 10, 1);
      return { wx: 10, wy: 15, ww, wh, bubbles: true, led: d.style === 2 ? [7, 8 + vh - 3, W - 14] : null };
    },
    dock(x, W, H, p, d, col) {
      shadow(x, W, H);
      box(x, 1, 8, W - 2, H - 10, p);
      r(x, p.o, 0, 5, W, 4); r(x, col, 1, 6, W - 2, 2); r(x, 'rgba(255,255,255,.35)', 1, 6, W - 2, 1);
      r(x, p.o, 4, H - 14, 12, 12); r(x, '#2a2d36', 5, H - 13, 10, 11); for (let i = 0; i < 4; i++) r(x, '#3b3f4a', 5, H - 12 + i * 3, 10, 1);
      if (d.style === 0) { box(x, W - 12, H - 12, 9, 9, PAL[0], '#a8763a'); r(x, '#5e3a18', W - 12, H - 8, 9, 1); }
      else if (d.style === 1) { hcyl(x, 19, H - 15, W - 22, 10, p); r(x, O, 22, H - 5, 3, 3); r(x, O, W - 8, H - 5, 3, 3); r(x, O, 18, H - 2, W - 20, 1); }
      else { for (let i = 0; i < 3; i++) { r(x, p.o, 20 + i * 8, H - 22, 5, 20); r(x, p.m, 21 + i * 8, H - 21, 3, 18); r(x, '#d33', 20 + i * 8, H - 14, 5, 2); } }
      return { arrow: [W - 11, 11], col };
    },
    import(x, W, H, p, d) { return FAM.dock(x, W, H, p, d, '#3fb26b'); },
    export(x, W, H, p, d) { return FAM.dock(x, W, H, p, d, '#f2c230'); },
    cooler(x, W, H, p, d) {
      shadow(x, W, H);
      const cx = W / 2, top = 4, bot = H - 3, hh = bot - top;
      for (let yy = top; yy < bot; yy++) {
        const t = (yy - top) / hh, hw = Math.round((W / 2 - 2) * (0.62 + 0.38 * Math.pow((t - 0.3) / 0.7, 2) * (t > 0.3 ? 1 : 0.4)));
        r(x, p.o, cx - hw, yy, hw * 2, 1); r(x, p.b, cx - hw + 1, yy, hw * 2 - 2, 1);
        r(x, p.l, cx - hw + 2, yy, Math.max(1, hw / 3 | 0), 1); r(x, p.d, cx + hw - 1 - Math.max(1, hw / 2 | 0), yy, Math.max(1, hw / 2 | 0), 1);
      }
      r(x, p.o, cx - W / 2 + 5, top - 1, W - 10, 3); r(x, '#10131a', cx - W / 2 + 6, top, W - 12, 1);
      r(x, p.o, 2, bot, W - 4, 1); for (let i = 4; i < W - 4; i += 3) r(x, '#10131a', i, bot - 3, 2, 2);
      r(x, p.a, cx - 6, top + hh / 2, 12, 1);
      return { steam: [cx, top] };
    },
    scrubber(x, W, H, p, d) {
      shadow(x, W, H); legs(x, W, H, p);
      cyl(x, W / 2 - 8, 6, 16, H - 11, p); r(x, p.o, W / 2 - 3, 0, 6, 7); r(x, p.d, W / 2 - 2, 1, 4, 6);
      r(x, '#3fb26b', W / 2 - 1, 12, 2, 8); r(x, '#3fb26b', W / 2 - 4, 15, 8, 2);
      r(x, p.o, 1, H - 12, W / 2 - 8, 4); r(x, p.m, 1, H - 11, W / 2 - 8, 2);
      if (W > 40) { cyl(x, 3, 20, 10, H - 25, p); cyl(x, W - 13, 20, 10, H - 25, p); }
      return { steam: [W / 2, 0] };
    },
    flare(x, W, H, p, d) {
      shadow(x, W, H);
      box(x, 3, H - 8, 10, 7, p); r(x, p.o, 6, 9, 4, H - 16); r(x, p.b, 7, 9, 2, H - 16); r(x, p.l, 7, 9, 1, H - 16);
      r(x, p.o, 5, 7, 6, 3); r(x, '#d33', 6, 14, 4, 1); r(x, '#d33', 6, 20, 4, 1);
      return { flame: [8, 7] };
    },
    deco(x, W, H) {
      shadow(x, W, H);
      r(x, O, 1, 13, 14, 3); r(x, '#7fa8c9', 2, 13, 12, 2); r(x, O, 6, 4, 4, 9); r(x, '#c9a86a', 7, 4, 2, 9);
      for (let i = 5; i < 13; i += 2) r(x, '#a8844a', 7, i, 2, 1);
      r(x, O, 1, 2, 14, 3); r(x, '#7fa8c9', 2, 2, 12, 2); r(x, '#9cc0dc', 2, 2, 12, 1);
      r(x, O, 13, 5, 1, 4); r(x, '#ff6b8b', 12, 9, 3, 2);
      return {};
    }
  };

  const cache = {};
  function machine(type) {
    if (cache[type]) return cache[type];
    const d = K.MACHINES[type], W = d.w * T, H = d.h * T;
    const [c, x] = C(W, H);
    const meta = (FAM[d.look] || FAM[d.fam])(x, W, H, PAL[d.style], d) || {};
    c.meta = meta;
    return (cache[type] = c);
  }

  const FLAME = ['#fff7c2', '#ffd23c', '#ff8a1e', '#e0401a'];
  function flame(x, X, Y, w, h, t, seed) {
    for (let i = 0; i < w; i++) {
      const hh = Math.max(1, Math.round(h * (0.45 + 0.55 * Math.abs(Math.sin(t * 9 + i * 1.7 + seed)))));
      for (let j = 0; j < hh; j++) r(x, FLAME[Math.min(3, (j / hh * 4) | 0)], X + i, Y + h - 1 - j, 1, 1);
    }
  }

  /** Animierte Teile einer Maschine zeichnen. x = Zielkontext, (X,Y) = linke obere Ecke in Pixeln, t = Zeit in s */
  function overlay(x, m, d, X, Y, t) {
    const meta = machine(m.type).meta, on = m.act > 0.05;
    const rxn = m.rx ? K.chem.byId(m.rx) : null;
    const col = rxn && rxn.outs.length ? K.SUBS[rxn.outs[0].id].color : '#3a8fd0';
    if (d.fam === 'tank' && meta.gh) {
      const id = m.sub, f = Math.min(1, m.fill || 0);
      if (id && f > 0) { const h = Math.max(1, Math.round(meta.gh * f)); r(x, K.SUBS[id].color, X + meta.gx, Y + meta.gy + meta.gh - h, meta.gw, h); }
      if ((m.fill || 0) > 1 && (t * 6 | 0) % 2) { x.strokeStyle = '#ff3030'; x.lineWidth = 1; x.strokeRect(X + 0.5, Y + 0.5, d.w * T - 1, d.h * T - 1); }
    }
    if (meta.ww) {
      if (rxn) {
        r(x, col, X + meta.wx, Y + meta.wy + (meta.bubbles ? 0 : 2), meta.ww, meta.wh - (meta.bubbles ? 0 : 2));
        if (on) for (let i = 0; i < 3; i++) {
          const bx = (Math.sin(t * 3 + i * 2.1 + m.id) * 0.5 + 0.5) * (meta.ww - 1) | 0, by = ((t * 6 + i * 3 + m.id) % meta.wh) | 0;
          r(x, 'rgba(255,255,255,.75)', X + meta.wx + bx, Y + meta.wy + meta.wh - 1 - by, 1, 1);
        }
      }
    }
    if (meta.hot && m.temp > 0.02) {
      const [hx, hy, hw, hh] = meta.hot;
      r(x, 'rgba(255,40,20,' + Math.min(0.75, m.temp * 0.8).toFixed(2) + ')', X + hx, Y + hy, hw, hh);
    }
    if (meta.led) r(x, !m.on ? '#555' : on ? '#3fe07a' : (t * 2 | 0) % 2 ? '#f2c230' : '#7a6218', X + meta.led[0], Y + meta.led[1], meta.led[2], 1);
    if (meta.fw && on && d.fam !== 'still') flame(x, X + meta.fx, Y + meta.fy, meta.fw, meta.fh, t, m.id);
    if (meta.fw && on && d.fam === 'still') flame(x, X + meta.fx, Y + meta.fy, meta.fw, meta.fh, t, m.id);
    if (meta.lights && on) { const [lx, ly, st, n] = meta.lights; const i = (t * 4 | 0) % Math.max(1, n); r(x, col, X + lx, Y + ly + i * st + 3, 2, 2); }
    if (meta.cells && rxn) for (let i = 0; i < meta.cells; i++) {
      const cx = X + 2 + i * meta.cw + 4;
      r(x, col, cx, Y + meta.wy + 2, meta.cw - 9, meta.wh - 2);
      if (on) { r(x, '#fff', cx + ((t * 7 + i * 3) % (meta.cw - 9) | 0), Y + meta.wy + ((t * 11 + i) % meta.wh | 0), 1, 1); if ((t * 10 + i | 0) % 5 === 0) r(x, '#f2f23c', cx - 1, Y + 3, 2, 2); }
    }
    if (meta.spin && on) { const [sx, sy, sr] = meta.spin, a = t * 14; r(x, '#fff', X + sx + Math.cos(a) * sr, Y + sy + Math.sin(a) * sr, 2, 2); r(x, '#fff', X + sx - Math.cos(a) * sr, Y + sy - Math.sin(a) * sr, 2, 2); }
    if (meta.cols) meta.cols.forEach((cx, i) => {
      const cols = rxn ? [col, '#f2c230', '#e0508a'] : ['#2a3446'];
      for (let b = 0; b < cols.length; b++) { const yy = on ? ((t * 5 + i * 9 + b * 11) % meta.ch) | 0 : (i * 9 + b * 11) % meta.ch; r(x, cols[b], X + cx, Y + meta.cy + yy, 4, 3); }
    });
    if (meta.arrow) {
      const [ax, ay] = meta.arrow, up = d.fam === 'export', o = on ? ((t * 4 | 0) % 3) - 1 : 0;
      const yy = Y + ay + (up ? -o : o);
      r(x, O, X + ax + 2, yy - 1, 5, 9); r(x, meta.col, X + ax + 3, yy, 3, 7);
      for (let i = 0; i < 4; i++) r(x, meta.col, X + ax + 4 - i, up ? yy + i : yy + 6 - i, 1 + i * 2, 1);
    }
    if (meta.flame && on) flame(x, X + meta.flame[0] - 3, Y + meta.flame[1] - 8, 6, 9, t, m.id);
    if (meta.drip && on && (t * 3 + m.id | 0) % 2) r(x, col, X + meta.drip[0], Y + meta.drip[1], 1, 2);
    if (K.gfx.overlay2) K.gfx.overlay2(x, m, d, X, Y, t, meta, on, col, rxn); // Inhalts-Update: sprites2.js
  }

  // ------------------------------------------------------------ Stoff-Icons
  const icoCache = {};
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * f)));
    return 'rgb(' + c(n >> 16) + ',' + c((n >> 8) & 255) + ',' + c(n & 255) + ')';
  }
  function subCanvas(id) {
    if (ICONS['x_' + id]) return iconCanvas('x_' + id); // eigenes Artwork (Museums-Exponat)
    const s = K.SUBS[id], [c, x] = C(12, 12), col = s.color, dk = shade(col, 0.7), lt = shade(col, 1.25);
    if (s.state === 'l') {
      r(x, O, 4, 0, 4, 1); r(x, O, 4, 1, 1, 4); r(x, O, 7, 1, 1, 4); r(x, '#cfe8f5', 5, 1, 2, 4);
      for (let i = 0; i < 6; i++) { const hw = 2 + Math.min(3, i); r(x, O, 6 - hw - 1, 5 + i, hw * 2 + 2, 1); r(x, i < 2 ? '#cfe8f5' : col, 6 - hw, 5 + i, hw * 2, 1); if (i >= 2) r(x, dk, 6 + hw - 2, 5 + i, 2, 1); }
      r(x, O, 1, 11, 10, 1); r(x, lt, 3, 8, 1, 2);
    } else if (s.state === 'g') {
      for (const [a, b, w, h] of [[2, 4, 8, 6], [1, 6, 10, 3], [4, 2, 5, 3], [7, 3, 3, 3]]) r(x, O, a - 1, b - 1, w + 2, h + 2);
      for (const [a, b, w, h] of [[2, 4, 8, 6], [1, 6, 10, 3], [4, 2, 5, 3], [7, 3, 3, 3]]) r(x, col, a, b, w, h);
      r(x, lt, 4, 3, 3, 1); r(x, dk, 3, 9, 6, 1);
    } else {
      for (let i = 0; i < 6; i++) { const hw = 1 + i; r(x, O, 6 - hw - 1, 5 + i, hw * 2 + 2, 1); r(x, col, 6 - hw, 5 + i, hw * 2, 1); r(x, dk, 6 + hw - 2 - (i > 2 ? 1 : 0), 5 + i, 2 + (i > 2 ? 1 : 0), 1); }
      r(x, O, 5, 4, 2, 1); r(x, O, 0, 11, 12, 1); r(x, lt, 5, 6, 1, 1); r(x, lt, 3, 8, 1, 1); r(x, lt, 6, 9, 1, 1);
    }
    return c;
  }
  function subIcon(id) { return icoCache[id] || (icoCache[id] = subCanvas(id).toDataURL()); }
  const machIco = {};
  function machineIcon(type) { return machIco[type] || (machIco[type] = machine(type).toDataURL()); }

  // ------------------------------------------------------------ Katzen
  const CAT_MAPS = {
    walk0: ['b........b...b', 'b........bbbbb', '.b.......bebeb', '.bbbbbbbbbbnbb', '..bsbsbsbbbbb.', '..bbbbbbbbb...', '..bbbbbwwww...', '..b.b...b.b...'],
    walk1: ['.........b...b', 'bb.......bbbbb', '..b......bebeb', '..bbbbbbbbbnbb', '..bsbsbsbbbbb.', '..bbbbbbbbb...', '..bbbbbwwww...', '...bb....bb...'],
    sit: ['....b...b', '....bbbbb', '....bebeb', '....bbnbb', '...bswwwb', '..bbswwwb', 'b.bbbbwbb', 'bbbbbb.bb'],
    sleep: ['...bbbbb..b', '.bbsbsbbbbb', 'bbbbbbbb-bb', 'bbbbbbbbbb.'],
    puff: ['bbb......b...b', 'bbb......bbbbb', 'bbb.bbbb.bEbEb', '.bbbbbbbbbbnbb', '.bbsbsbsbbbbb.', '..bbbbbbbbbb..', '..b.b....b.b..', '..b.b....b.b..']
  };
  const COATS = {
    orange: { b: '#e8943a', s: '#b9651c', w: '#fff4e0', e: '#2d6e3a' },
    black: { b: '#34343c', s: '#26262c', w: '#34343c', e: '#f2d43c' },
    grey: { b: '#8c929c', s: '#676d77', w: '#e9edf2', e: '#2d6e3a' },
    white: { b: '#f4f4f4', s: '#e2e2e2', w: '#ffffff', e: '#3a7fd0' },
    tuxedo: { b: '#34343c', s: '#34343c', w: '#ffffff', e: '#58b86a' },
    calico: { b: '#f4f0e6', s: '#e8943a', w: '#ffffff', e: '#2d6e3a' },
    siam: { b: '#e9dcc3', s: '#7a5e48', w: '#f4ead8', e: '#3a7fd0' }
  };
  const catCache = {};
  function cat(coat, pose, suit) {
    const key = coat + pose + (suit ? '|suit' : '');
    if (catCache[key]) return catCache[key];
    const map = CAT_MAPS[pose], p0 = COATS[coat] || COATS.orange, p = suit ? { b: '#bfe0f4', s: '#7ab8e0', w: '#ffffff', e: p0.e } : p0, w = map[0].length, h = map.length;
    const [c, x] = C(w + 2, h + 2);
    const at = (i, j) => (j >= 0 && j < h && i >= 0 && i < w) ? map[j][i] : '.';
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
      const ch = at(i, j);
      if (ch === '.') { if (at(i - 1, j) !== '.' || at(i + 1, j) !== '.' || at(i, j - 1) !== '.' || at(i, j + 1) !== '.') r(x, O, i + 1, j + 1, 1, 1); continue; }
      const col = ch === 'b' ? p.b : ch === 's' ? p.s : ch === 'w' ? p.w : ch === 'e' ? p.e : ch === 'E' ? '#ffffff' : ch === 'n' ? '#ff8fa3' : O;
      r(x, col, i + 1, j + 1, 1, 1);
    }
    return (catCache[key] = c);
  }

  // ------------------------------------------------------------ UI-Icons (10×10 + automatische Kontur = 12×12)
  // Statt Emojis: jedes Symbol der Oberfläche ist echtes Pixel-Artwork. Zeichen = Farbe aus ICON_PAL.
  const ICON_PAL = {
    k: O, w: '#f4f4f8', y: '#f2c230', l: '#fff7c2', o: '#ff8a1e', r: '#e0401a', b: '#3fc1ff', B: '#2a6fb0',
    g: '#4fd07a', G: '#2f8a4c', m: '#aab3bd', d: '#5b6672', n: '#9a6b44', p: '#ff8fb0', c: '#cfe8f5', v: '#b06ad0'
  };
  const ICONS = {
    mix: ['......m...', '.....m....', '.c..m...c.', '.c.m....c.', '.cbbbbbbc.', '.cbbmbbbc.', '.cbbbbbbc.', '.cbbbbbbc.', '.cccccccc.', '..........'],
    heat: ['....r.....', '...rr.....', '...ror....', '..roor.r..', '..royorr..', '.rooyoor..', '.royyyor..', '.roylyor..', '..rylyr...', '...rrr....'],
    burn: ['......y...', '.....yoy..', '.....oro..', '......o...', '.....n....', '....n.....', '...n......', '..n.......', '.n........', '..........'],
    filter: ['mmmmmmmmmm', '.mccccccm.', '.mcbbbbcm.', '..mbbbbm..', '...mbbm...', '....mm....', '....mm....', '....mm....', '..........', '....bb....'],
    distill: ['..cc......', '..cc......', '..ccccccc.', '..cc....c.', '.cccc...c.', 'cbbbbc..c.', 'cbbbbc.ccc', 'cbbbbc.cyc', '.cccc..ccc', '..........'],
    ferment: ['....cc....', '....cc....', '...cccc...', '..cwwwwc..', '.cwwwwwwc.', '.cgwgggwc.', '.cggggwgc.', '.cgwggggc.', '.cggggggc.', '..cccccc..'],
    electro: ['.....yyy..', '....yyy...', '...yyy....', '..yyyyyy..', '....yyy...', '...yyy....', '..yyy.....', '.yy.......', '.y........', '..........'],
    cool: ['....b.....', '.b..b..b..', '..b.b.b...', '...bbb....', 'bbbbwbbbb.', '...bbb....', '..b.b.b...', '.b..b..b..', '....b.....', '..........'],
    furnace: ['..dd......', '..dd......', 'rrrrrrrrrr', 'rnrrrnrrrn', 'rrrrrrrrrr', 'rrkkkkkkrr', 'rrkoyokkrr', 'rrkyoyokrr', 'rrkkkkkkrr', 'rrrrrrrrrr'],
    pressure: ['...mmmm...', '..mwwwwm..', '.mwwwwrwm.', '.mwwwrwwm.', '.mwwkwwwm.', '.mwwwwwwm.', '..mwwwwm..', '...mmmm...', '....mm....', '...mmmm...'],
    chroma: ['...mmmm...', '...cccc...', '...cppc...', '...cppc...', '...cccc...', '...cyyc...', '...cccc...', '...cbbc...', '...cccc...', '..mmmmmm..'],
    select: ['.w........', '.ww.......', '.www......', '.wwww.....', '.wwwww....', '.wwwwww...', '.wwwwwww..', '.wwww.....', '.w..ww....', '.....ww...'],
    pipe: ['.......mm.', '......mm..', '......mm.m', '......mmmm', '.....mmmm.', '....mmm...', '...mmm....', '..mmm.....', '.mmm......', '.mm.......'],
    bulldoze: ['.mmmmmm...', 'mmmmmmmm..', 'mmmmmmmm..', '...mnnm...', '....nn....', '....nn....', '....nn....', '....nn....', '....nn....', '....nn....'],
    lock: ['...mmmm...', '..m....m..', '..m....m..', '.yyyyyyyy.', '.yyyyyyyy.', '.yyykkyyy.', '.yyykkyyy.', '.yyyyyyyy.', '.yyyyyyyy.', '..........'],
    check: ['..........', '........g.', '.......gg.', '......gg..', '.g...gg...', '.gg.gg....', '..ggg.....', '...g......', '..........', '..........'],
    cross: ['..........', '.r.....r..', '.rr...rr..', '..rr.rr...', '...rrr....', '...rrr....', '..rr.rr...', '.rr...rr..', '.r.....r..', '..........'],
    warn: ['....yy....', '....yy....', '...yyyy...', '...ykky...', '..yykkyy..', '..yykkyy..', '.yyyyyyyy.', '.yyykkyyy.', 'yyyyyyyyyy', '..........'],
    hot: ['....mm....', '...mwwm...', '...mwwm...', '...mwrm...', '...mrrm...', '...mrrm...', '..mrrrrm..', '..mrrrrm..', '..mrrrrm..', '...mmmm...'],
    skull: ['..wwwwww..', '.wwwwwwww.', '.wkkwwkkw.', '.wkkwwkkw.', '.wwwkkwww.', '..wwwwww..', '..wkwwkw..', '..wwwwww..', '..........', '..........'],
    bulb: ['...yyyy...', '..yyllyy..', '.yyllyyyy.', '.yylyyyyy.', '.yyyyyyyy.', '..yyyyyy..', '...yyyy...', '...mmmm...', '...mmmm...', '....mm....'],
    arrow: ['..........', '....y.....', '....yy....', 'yyyyyyy...', 'yyyyyyyy..', 'yyyyyyy...', '....yy....', '....y.....', '..........', '..........'],
    paw: ['..pp..pp..', '..pp..pp..', 'pp......pp', 'pp.pppp.pp', '..pppppp..', '.pppppppp.', '.pppppppp.', '.ppp..ppp.', '..........', '..........'],
    boom: ['....o.....', '.o..oo..o.', '..oooooo..', '..oyyyyoo.', 'ooyyllyyoo', '.oyyllyyo.', '..oyyyyo..', '..oooooo..', '.o..oo..o.', '....o.....'],
    star: ['....yy....', '....yy....', '...yyyy...', 'yyyyyyyyyy', '.yyyyyyyy.', '..yyyyyy..', '..yyyyyy..', '.yyy..yyy.', '.yy....yy.', '..........'],
    book: ['.BBBBBBBB.', '.BbbbbbbB.', '.BbyyyybB.', '.BbbbbbbB.', '.BbbbbbbB.', '.BbbbbbbB.', '.BbbbbbbB.', '.BBBBBBBB.', '.wwwwwwwB.', '.BBBBBBBB.'],
    land: ['..m.......', '..mrrrrr..', '..mrrrrrr.', '..mrrrrr..', '..mrrr....', '..m.......', '..m.......', '..m.......', '.GGGGGGGG.', 'GGGGGGGGGG'],
    note: ['...wwwwww.', '...wwwwww.', '...w....w.', '...w....w.', '...w....w.', '...w....w.', '.www..www.', 'wwww.wwww.', '.ww...ww..', '..........'],
    mute: ['...dddddd.', 'r..dddddr.', '.r.d...rd.', '..rd..r.d.', '...r.r..d.', '...drd..d.', '.ddr.rddd.', 'ddr..drdd.', '.r....dr..', 'r.......r.'],
    menu: ['..........', 'wwwwwwwwww', 'wwwwwwwwww', '..........', 'wwwwwwwwww', 'wwwwwwwwww', '..........', 'wwwwwwwwww', 'wwwwwwwwww', '..........'],
    pause: ['..........', '..ww..ww..', '..ww..ww..', '..ww..ww..', '..ww..ww..', '..ww..ww..', '..ww..ww..', '..ww..ww..', '..ww..ww..', '..........'],
    play: ['..........', '..w.......', '..www.....', '..wwwww...', '..wwwwwww.', '..wwwwwww.', '..wwwww...', '..www.....', '..w.......', '..........'],
    coin: ['...yyyy...', '..yyllyy..', '.yylyyyyy.', '.ylyykyyy.', '.yyykkkyy.', '.yyyykyyy.', '.yyykkkyy.', '.yyyykyyy.', '..yyyyyy..', '...yyyy...']
  };
  const iconCache = {};
  function iconCanvas(name) {
    const map = ICONS[name] || ICONS.warn, w = 10, h = 10, [c, x] = C(12, 12);
    const at = (i, j) => (j >= 0 && j < h && i >= 0 && i < w) ? map[j][i] : '.';
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
      const ch = at(i, j);
      if (ch === '.') { if (at(i - 1, j) !== '.' || at(i + 1, j) !== '.' || at(i, j - 1) !== '.' || at(i, j + 1) !== '.') r(x, O, i + 1, j + 1, 1, 1); }
      else r(x, ICON_PAL[ch] || O, i + 1, j + 1, 1, 1);
    }
    return c;
  }
  /** dataURL eines UI-Icons (12×12). Namen siehe ICONS. */
  function icon(name) { return iconCache[name] || (iconCache[name] = iconCanvas(name).toDataURL()); }

  K.gfx = { FAM, hcyl, shadow, legs, T, C, r, box, cyl, disc, flame, machine, overlay, subIcon, subCanvas, machineIcon, cat, shade, PAL, O, icon, iconCanvas, ICONS, ICON_PAL };
})(KAT);
