// KATalyst – Laboransicht: Experimentieren, Entdecken, Explodieren
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const SUBS = K.SUBS, G = K.game, U = K.ui, r = K.gfx.r, O = K.gfx.O;
  const esc = U.esc, ico = U.ico, pic = U.pic;
  const fx = K.fx.makeSystem();
  let W = 320, H = 200, cx = 160, floorY = 156, benchTop = 122;
  let bg = null, bgKey = '', anim = null, msg = null, soot = [], built = false, filter = '';
  const CAT_ORDER = Object.keys(K.CATEGORIES);

  const cats = K.cats.makeSet({
    fx,
    spot: () => Math.random() < 0.22 ? { x: W - 34, y: floorY + 22, perch: true } : { x: 46 + Math.random() * (W - 70), y: floorY + 9 + Math.random() * (H - floorY - 12) },
    exit: () => ({ x: -24, y: floorY + 12 })
  });

  const stage = () => { const u = K.state.upgrades; return u.modern ? 2 : (u.hood || u.shield || u.vessel2) ? 1 : 0; };
  const vesselGeo = () => { const cap = G.vesselCap(), vw = cap <= 4 ? 20 : cap <= 10 ? 26 : 34, vh = vw + 6; return { vw, vh, vx: cx - vw / 2 | 0, vy: benchTop - vh - 5 }; };
  const total = o => { let s = 0; for (const k in o) s += o[k]; return s; };

  // ------------------------------------------------------------ Hintergrund (gecacht)
  function drawBg() {
    const st = K.state, sg = stage();
    const shelf = Object.keys(st.known).filter(id => SUBS[id] && SUBS[id].buy === undefined).slice(-14);
    const key = [W, H, sg, Object.keys(st.tools).join(), Object.keys(st.upgrades).join(), shelf.join()].join('|');
    if (key === bgKey) return;
    bgKey = key;
    const [c, x] = K.gfx.C(W, H);
    bg = c;
    // Wand
    if (sg === 2) { r(x, '#dfe6ee', 0, 0, W, floorY); for (let i = 0; i < W; i += 8) r(x, '#c9d4e0', i, 0, 1, floorY); for (let j = 0; j < floorY; j += 8) r(x, '#c9d4e0', 0, j, W, 1); r(x, '#3fc1ff', 0, floorY - 46, W, 2); }
    else if (sg === 1) { r(x, '#5b6470', 0, 0, W, floorY); r(x, '#4a525d', 0, floorY - 44, W, 44); r(x, '#7a8592', 0, floorY - 46, W, 2); for (let i = 6; i < W; i += 12) r(x, '#424a54', i, floorY - 44, 1, 44); }
    else { r(x, '#4d4049', 0, 0, W, floorY); for (let j = 0; j < floorY; j += 6) { r(x, '#3c3139', 0, j, W, 1); for (let i = (j / 6 % 2) * 6; i < W; i += 12) r(x, '#3c3139', i, j, 1, 6); } for (let i = 0; i < 26; i++) r(x, '#5a4b55', (i * 97) % W, (i * 53) % floorY, 5, 1); }
    // Boden
    if (sg === 2) { for (let j = floorY; j < H; j += 8) for (let i = 0; i < W; i += 8) r(x, ((i + j) / 8) % 2 ? '#9fb0c2' : '#b3c2d2', i, j, 8, 8); }
    else { r(x, '#6b4b36', 0, floorY, W, H - floorY); for (let j = floorY; j < H; j += 7) { r(x, '#553a29', 0, j, W, 1); for (let i = (j % 14) * 3; i < W; i += 38) r(x, '#553a29', i, j, 1, 7); } }
    r(x, sg === 2 ? '#8a99ab' : '#2e2228', 0, floorY - 2, W, 2);
    // Tür mit Katzenklappe
    r(x, O, 4, floorY - 66, 30, 66); r(x, sg === 2 ? '#aebccb' : '#7a5234', 5, floorY - 65, 28, 65); r(x, sg === 2 ? '#93a3b5' : '#63412a', 8, floorY - 60, 22, 24); r(x, sg === 2 ? '#93a3b5' : '#63412a', 8, floorY - 32, 22, 16);
    r(x, '#f2c230', 28, floorY - 34, 2, 3); r(x, O, 12, floorY - 12, 14, 12); r(x, '#2a2530', 13, floorY - 11, 12, 11); r(x, '#4a4450', 13, floorY - 11, 12, 1);
    // Fenster
    const wx = 46, wy = floorY - 108;
    if (cx - 68 > wx + 48) {
      r(x, O, wx - 2, wy - 2, 48, 38); r(x, sg === 2 ? '#f4f7fa' : '#2a2530', wx - 1, wy - 1, 46, 36);
      r(x, '#7fc4ee', wx + 1, wy + 1, 42, 32); r(x, '#a9dcf5', wx + 1, wy + 20, 42, 13); r(x, '#fff7c2', wx + 31, wy + 4, 7, 7);
      r(x, '#fff', wx + 5, wy + 8, 12, 3); r(x, '#fff', wx + 8, wy + 6, 6, 2); r(x, '#fff', wx + 22, wy + 16, 10, 2);
      r(x, '#4c8f4a', wx + 1, wy + 28, 42, 5); r(x, '#3b7a3d', wx + 6, wy + 25, 9, 4); r(x, '#3b7a3d', wx + 28, wy + 26, 11, 3);
      r(x, sg === 2 ? '#f4f7fa' : '#2a2530', wx + 21, wy, 2, 34); r(x, sg === 2 ? '#f4f7fa' : '#2a2530', wx, wy + 16, 44, 2);
      r(x, O, wx - 4, wy + 35, 52, 3); r(x, sg === 2 ? '#f4f7fa' : '#6a5a48', wx - 3, wy + 35, 50, 2);
    }
    // Poster: Periodensystem
    const px = 5, py = floorY - 96;
    r(x, O, px - 1, py - 1, 34, 24); r(x, '#efe6cf', px, py, 32, 22); r(x, '#8a7a5a', px + 2, py + 2, 14, 1);
    const pc = ['#e06a5a', '#e0a93b', '#6ab86a', '#5a9ae0', '#b06ad0'];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) if (!(j < 2 && i > 1 && i < 11) && !(j === 0 && i > 0 && i < 13)) r(x, pc[(i > 11 ? 3 : i > 9 ? 2 : i < 2 ? 0 : 1) + (j === 4 ? 1 : 0)], px + 2 + i * 2, py + 6 + j * 3, 1, 2);
    // Regale mit entdeckten Stoffen
    const sx = cx + 74;
    for (let s = 0; s < 2; s++) {
      const sy = floorY - 92 + s * 24;
      r(x, O, sx - 2, sy, 90, 4); r(x, sg === 2 ? '#f4f7fa' : '#8a5f3c', sx - 1, sy, 88, 3); r(x, O, sx + 4, sy + 4, 2, 5); r(x, O, sx + 80, sy + 4, 2, 5);
      for (let i = 0; i < 7; i++) { const id = shelf[s * 7 + i]; if (id) x.drawImage(K.gfx.subCanvas(id), sx + i * 12 + 1, sy - 12); }
    }
    // Lampe
    const ly = benchTop - 118; r(x, sg === 2 ? '#b9c4d0' : '#2a2228', 0, 0, W, 5); r(x, O, 0, 5, W, 1); r(x, '#6b6e75', 0, 9, W, 3); r(x, '#9a9da6', 0, 9, W, 1); for (let i = 20; i < W; i += 60) r(x, O, i, 6, 3, 7);
    if (!st.upgrades.hood) { r(x, O, cx, 0, 1, ly); r(x, O, cx - 7, ly, 15, 5); r(x, sg === 2 ? '#f4f7fa' : '#3f7a5a', cx - 6, ly + 1, 13, 3); r(x, '#fff7c2', cx - 3, ly + 5, 7, 2); }
    // Abzug
    if (st.upgrades.hood) {
      r(x, O, cx - 66, benchTop - 74, 132, 16); r(x, sg === 2 ? '#eef2f6' : '#8f9aa6', cx - 65, benchTop - 73, 130, 14); for (let i = cx - 58; i < cx + 58; i += 6) r(x, '#3a3f4a', i, benchTop - 69, 4, 6);
      r(x, O, cx - 66, benchTop - 58, 3, 58); r(x, O, cx + 63, benchTop - 58, 3, 58); r(x, O, cx + 30, 0, 14, benchTop - 74); r(x, '#7d8a99', cx + 31, 0, 12, benchTop - 74); r(x, '#9aa7b5', cx + 32, 0, 2, benchTop - 74);
      r(x, 'rgba(180,225,255,.10)', cx - 63, benchTop - 58, 126, 58);
    }
    // Werkbank
    const top = sg === 2 ? '#f4f7fa' : '#9a6b44', body = sg === 2 ? '#aab7c6' : '#5e3f28', edge = sg === 2 ? '#c5d0dc' : '#7a5234';
    r(x, O, cx - 78, benchTop, 156, 6); r(x, top, cx - 77, benchTop + 1, 154, 3); r(x, edge, cx - 77, benchTop + 4, 154, 1);
    r(x, O, cx - 72, benchTop + 6, 144, floorY - benchTop - 4); r(x, body, cx - 71, benchTop + 6, 142, floorY - benchTop - 5);
    for (let i = 0; i < 3; i++) { r(x, O, cx - 66 + i * 46, benchTop + 10, 40, 16); r(x, edge, cx - 65 + i * 46, benchTop + 11, 38, 14); r(x, '#f2c230', cx - 49 + i * 46, benchTop + 17, 6, 2); }
    if (sg === 2) r(x, '#3fc1ff', cx - 71, floorY - 4, 142, 1);
    // Dreifuß
    const g = vesselGeo();
    // Geräte: Magnetrührer mit Heizplatte ersetzt Dreifuß und Bunsenbrenner
    if (st.upgrades.stirrer) { r(x, O, cx - 12, benchTop - 5, 24, 5); r(x, '#dfe5ec', cx - 11, benchTop - 4, 22, 2); r(x, '#9aa7b5', cx - 11, benchTop - 2, 22, 1); r(x, '#d33', cx + 7, benchTop - 2, 2, 1); r(x, '#4fd07a', cx + 4, benchTop - 2, 2, 1); }
    else {
      r(x, O, g.vx - 3, benchTop - 5, g.vw + 6, 1); r(x, O, g.vx - 3, benchTop - 5, 1, 5); r(x, O, g.vx + g.vw + 2, benchTop - 5, 1, 5);
      r(x, O, cx - 6, benchTop - 2, 12, 2); r(x, '#6b6e75', cx - 1, benchTop - 3, 2, 2); // Brenner
    }
    if (st.tools.furnace) { r(x, O, cx - 74, benchTop - 22, 24, 22); r(x, '#8a4a34', cx - 73, benchTop - 21, 22, 20); r(x, '#a8644a', cx - 73, benchTop - 21, 22, 1); r(x, O, cx - 69, benchTop - 14, 14, 10); r(x, '#2a1a14', cx - 68, benchTop - 13, 12, 8); r(x, O, cx - 56, benchTop - 28, 4, 7); }
    if (st.tools.electro) { r(x, O, cx - 46, benchTop - 12, 16, 12); r(x, '#3a3f4a', cx - 45, benchTop - 11, 14, 10); r(x, '#4fd07a', cx - 43, benchTop - 9, 5, 3); r(x, '#d33', cx - 36, benchTop - 9, 2, 2); r(x, '#222', cx - 34, benchTop - 5, 2, 2); r(x, '#f2c230', cx - 43, benchTop - 4, 3, 1); }
    if (st.tools.cool) { r(x, O, cx + 26, benchTop - 10, 16, 10); r(x, '#3a7fd0', cx + 27, benchTop - 8, 14, 7); r(x, '#e9f6ff', cx + 28, benchTop - 10, 4, 3); r(x, '#cfeaff', cx + 33, benchTop - 11, 4, 4); r(x, '#e9f6ff', cx + 37, benchTop - 9, 3, 2); }
    if (st.tools.distill) { const dx = cx + 46; K.gfx.disc(x, dx + 6, benchTop - 8, 6, { o: O, b: '#cfe8f5', l: '#fff', d: '#9fc4dc' }); r(x, O, dx + 4, benchTop - 20, 4, 7); r(x, '#cfe8f5', dx + 5, benchTop - 19, 2, 6); r(x, O, dx + 5, benchTop - 21, 18, 2); r(x, '#cfe8f5', dx + 6, benchTop - 20, 16, 1); r(x, O, dx + 21, benchTop - 20, 2, 12); r(x, O, dx + 17, benchTop - 8, 10, 8); r(x, '#cfe8f5', dx + 18, benchTop - 7, 8, 6); r(x, '#e8d9a8', dx + 18, benchTop - 4, 8, 3); }
    if (st.tools.ferment) { const fx0 = cx - 104, fy = floorY - 2; r(x, O, fx0, fy - 22, 18, 22); r(x, '#9fd0b0', fx0 + 1, fy - 21, 16, 20); r(x, '#c9a86a', fx0 + 1, fy - 12, 16, 11); r(x, '#e8f6ee', fx0 + 3, fy - 20, 2, 8); r(x, O, fx0 + 6, fy - 28, 6, 6); r(x, '#9fd0b0', fx0 + 7, fy - 27, 4, 5); r(x, O, fx0 + 8, fy - 33, 2, 5); r(x, O, fx0 + 8, fy - 34, 5, 2); }
    if (st.tools.pressure) { const ax = cx + 84, ay = floorY - 2; K.gfx.cyl(x, ax, ay - 30, 20, 30, K.gfx.PAL[1]); for (let i = 0; i < 16; i += 3) r(x, O, ax + 2 + i, ay - 29, 2, 2); r(x, O, ax + 6, ay - 38, 8, 8); r(x, '#f4f4f4', ax + 7, ay - 37, 6, 6); r(x, '#d33', ax + 10, ay - 36, 1, 3); r(x, '#e0a93b', ax + 1, ay - 14, 18, 1); }
    if (st.tools.chroma) { const hx = cx + 110, hy = floorY - 2; r(x, O, hx, hy - 4, 18, 4); r(x, '#dfe5ec', hx + 1, hy - 3, 16, 2); for (let i = 0; i < 2; i++) { r(x, O, hx + 2 + i * 8, hy - 46, 6, 42); r(x, '#1a2230', hx + 3 + i * 8, hy - 45, 4, 40); r(x, ['#e0508a', '#3fc1ff'][i], hx + 3 + i * 8, hy - 30 + i * 8, 4, 3); r(x, '#f2c230', hx + 3 + i * 8, hy - 18 + i * 5, 4, 2); } }
    // Sterilwerkbank (Laminar Flow) am Boden links
    if (st.tools.steril) {
      const fx0 = cx - 132, fy = floorY - 2;
      r(x, O, fx0, fy - 16, 24, 16); r(x, '#c3ccd6', fx0 + 1, fy - 15, 22, 15); r(x, '#9aa7b5', fx0 + 12, fy - 15, 1, 15); r(x, O, fx0 + 9, fy - 9, 2, 2); r(x, O, fx0 + 14, fy - 9, 2, 2);
      r(x, O, fx0, fy - 38, 24, 21); r(x, '#d8e6f0', fx0 + 1, fy - 37, 22, 20); r(x, '#ffffff', fx0 + 2, fy - 36, 1, 10); r(x, O, fx0 + 1, fy - 26, 22, 1);
      r(x, O, fx0 + 9, fy - 24, 4, 6); r(x, '#9ad8ff', fx0 + 10, fy - 21, 2, 3);
      r(x, O, fx0 - 1, fy - 19, 26, 3); r(x, '#eef2f6', fx0, fy - 18, 24, 1);
      r(x, O, fx0 - 1, fy - 44, 26, 7); r(x, '#eef2f6', fx0, fy - 43, 24, 5); for (let i = 3; i < 22; i += 3) r(x, '#b9c6d6', fx0 + i, fy - 42, 1, 3); r(x, '#3fc1ff', fx0 + 15, fy - 42, 6, 2);
    }
    // Regal mit Tablettenpresse und Analytik (DC-Kammer, HPLC, Tisch-NMR)
    const u = st.upgrades;
    if (st.tools.tablet || u.tlc || u.hplc || u.nmr) {
      const sx = cx - 80, sy = benchTop - 84;
      r(x, O, sx - 1, sy, 60, 4); r(x, sg === 2 ? '#f4f7fa' : '#8a5f3c', sx, sy, 58, 3); r(x, O, sx + 4, sy + 4, 2, 5); r(x, O, sx + 52, sy + 4, 2, 5);
      if (st.tools.tablet) {
        const px = sx + 2;
        r(x, O, px, sy - 3, 11, 3); r(x, '#5b6672', px + 1, sy - 2, 9, 1); r(x, O, px + 1, sy - 17, 4, 14); r(x, '#8f9aa6', px + 2, sy - 16, 2, 13);
        r(x, O, px + 1, sy - 19, 11, 4); r(x, '#8f9aa6', px + 2, sy - 18, 9, 2); r(x, O, px + 8, sy - 15, 2, 6); r(x, '#c3ccd6', px + 8, sy - 15, 1, 5);
        r(x, O, px + 5, sy - 8, 7, 2); r(x, O, px + 9, sy - 23, 4, 4); r(x, '#dfe5ec', px + 10, sy - 22, 2, 2); r(x, O, px + 3, sy - 24, 1, 5); r(x, '#d33', px + 2, sy - 26, 3, 2); r(x, '#ffffff', px + 6, sy - 5, 2, 1); r(x, '#ffffff', px + 9, sy - 5, 1, 1);
      }
      if (u.tlc) {
        const px = sx + 16;
        r(x, O, px, sy - 10, 10, 10); r(x, '#cfe8f5', px + 1, sy - 9, 8, 9); r(x, '#e8d9a8', px + 1, sy - 3, 8, 2); r(x, '#f8f8f4', px + 3, sy - 9, 4, 7);
        r(x, '#e0508a', px + 4, sy - 7, 2, 1); r(x, '#3fc1ff', px + 4, sy - 5, 2, 1); r(x, O, px - 1, sy - 11, 12, 1);
      }
      if (u.hplc) {
        const px = sx + 29;
        r(x, O, px + 1, sy - 25, 4, 6); r(x, '#cfe8f5', px + 2, sy - 24, 2, 2); r(x, '#e0508a', px + 2, sy - 22, 2, 2); r(x, O, px + 6, sy - 25, 4, 6); r(x, '#cfe8f5', px + 7, sy - 24, 2, 2); r(x, '#3fc1ff', px + 7, sy - 22, 2, 2);
        for (let i = 0; i < 3; i++) { r(x, O, px, sy - 19 + i * 6, 12, 6); r(x, '#dfe5ec', px + 1, sy - 18 + i * 6, 10, 4); r(x, '#4fd07a', px + 2, sy - 17 + i * 6, 2, 1); }
        r(x, '#1a3a5a', px + 5, sy - 18, 5, 3); r(x, '#4fd07a', px + 5, sy - 16, 1, 1); r(x, '#4fd07a', px + 6, sy - 17, 1, 1); r(x, '#4fd07a', px + 7, sy - 16, 2, 1);
      }
      if (u.nmr) {
        const px = sx + 43;
        r(x, O, px, sy - 12, 15, 12); r(x, '#eef2f6', px + 1, sy - 11, 13, 10); r(x, '#b9c6d6', px + 1, sy - 2, 13, 1);
        K.gfx.disc(x, px + 5, sy - 6, 3, { o: O, b: '#3fc1ff', l: '#9ad8ff', d: '#2a6fb0' }); r(x, O, px + 5, sy - 16, 1, 6); r(x, '#ffffff', px + 4, sy - 17, 3, 1);
        r(x, O, px + 9, sy - 10, 5, 5); r(x, '#1a3a5a', px + 10, sy - 9, 3, 3); r(x, '#4fd07a', px + 10, sy - 7, 1, 1); r(x, '#4fd07a', px + 11, sy - 9, 1, 2); r(x, '#4fd07a', px + 12, sy - 7, 1, 1);
      }
    }
    // Katzenkörbchen
    const bx = W - 48, by = floorY + 18;
    r(x, O, bx, by, 28, 8); r(x, sg === 2 ? '#e06a5a' : '#8a5f3c', bx + 1, by + 1, 26, 6); r(x, '#ffb0c4', bx + 3, by, 22, 4); r(x, '#ffd0dc', bx + 4, by, 20, 1);
    if (sg === 2) r(x, '#ff9a3c', bx + 2, by + 6, 24, 1);
  }

  // Fenster: Himmel je nach Tageszeit (wird über den gecachten Hintergrund gezeichnet)
  function drawSky(x) {
    const wx = 46, wy = floorY - 108;
    if (!(cx - 68 > wx + 48)) return;
    const dl = K.daylight(), bar = stage() === 2 ? '#f4f7fa' : '#2a2530';
    const night = dl.dark > 0.6, dusk = dl.dark > 0.02 && !night;
    const top = night ? '#10163a' : dusk ? '#e8845a' : '#7fc4ee', low = night ? '#1c2550' : dusk ? '#f6c88a' : '#a9dcf5';
    r(x, top, wx + 1, wy + 1, 42, 19); r(x, low, wx + 1, wy + 20, 42, 8);
    if (night) {
      r(x, '#f4f0d0', wx + 30, wy + 4, 6, 6); r(x, top, wx + 32, wy + 3, 5, 5);
      for (const [a, b] of [[5, 5], [12, 10], [18, 4], [38, 13], [8, 15], [26, 13]]) if (((K.clock || 0) * 2 + a | 0) % 5) r(x, '#ffffff', wx + a, wy + b, 1, 1);
    } else {
      r(x, dusk ? '#ffb040' : '#fff7c2', wx + 31, wy + (dusk ? 14 : 4), 7, 7);
      r(x, '#fff', wx + 5, wy + 8, 12, 3); r(x, '#fff', wx + 8, wy + 6, 6, 2); r(x, '#fff', wx + 24, wy + 10, 6, 2);
    }
    r(x, night ? '#1f4a2a' : '#4c8f4a', wx + 1, wy + 28, 42, 5); r(x, night ? '#173a20' : '#3b7a3d', wx + 6, wy + 25, 9, 4); r(x, night ? '#173a20' : '#3b7a3d', wx + 28, wy + 26, 11, 3);
    r(x, bar, wx + 21, wy, 2, 34); r(x, bar, wx, wy + 16, 44, 2);
  }

  // ------------------------------------------------------------ Gefäß
  function drawVessel(x, t) {
    const st = K.state, g = vesselGeo(), cap = G.vesselCap();
    let ox = 0;
    if (anim && (anim.proc === 'pressure' || anim.proc === 'mix' || anim.proc === 'grind')) ox = Math.round(Math.sin(t * 40) * (anim.proc === 'mix' ? 0.6 : 1));
    const vx = g.vx + ox, vy = g.vy, vw = g.vw, vh = g.vh;
    const ids = Object.keys(st.vessel), tot = total(st.vessel);
    const iw = vw - 2, ih = vh - 3, ix = vx + 1, iy = vy + 2;
    r(x, 'rgba(200,235,255,.10)', ix, iy, iw, ih);
    if (tot > 0) {
      const fill = Math.min(1, tot / cap) * 0.92;
      const order = ids.filter(i => SUBS[i].state === 's').concat(ids.filter(i => SUBS[i].state === 'l'));
      const gas = ids.filter(i => SUBS[i].state === 'g');
      const cond = order.reduce((s, i) => s + st.vessel[i], 0);
      let y = iy + ih;
      for (const id of order) {
        const h = Math.max(1, Math.round(ih * fill * st.vessel[id] / tot));
        y -= h;
        r(x, SUBS[id].color, ix, y, iw, h); r(x, K.gfx.shade(SUBS[id].color, 0.75), ix + iw - 3, y, 3, h);
        if (SUBS[id].state === 's') for (let i = 0; i < iw; i += 3) r(x, K.gfx.shade(SUBS[id].color, 0.8), ix + i + (y % 2), y, 1, 1);
        else r(x, K.gfx.shade(SUBS[id].color, 1.2), ix, y, iw, 1);
      }
      if (gas.length) { x.globalAlpha = 0.45; let gy = iy; const gh = Math.max(2, (y - iy)), each = gh / gas.length; for (const id of gas) { r(x, SUBS[id].color, ix, gy, iw, Math.ceil(each)); gy += each; } x.globalAlpha = 1; }
      if (anim && cond > 0) for (let i = 0; i < 4; i++) r(x, '#ffffff', ix + ((Math.sin(t * 5 + i * 1.9) * 0.5 + 0.5) * (iw - 1) | 0), iy + ih - 1 - ((t * 30 + i * 7) % Math.max(2, ih * fill) | 0), 1, 1);
    }
    // Glas
    r(x, '#d8f1ff', vx, vy, 1, vh); r(x, '#d8f1ff', vx + vw - 1, vy, 1, vh); r(x, '#d8f1ff', vx, vy + vh - 1, vw, 1); r(x, '#ffffff', vx - 1, vy, 3, 1); r(x, '#ffffff', vx + vw - 2, vy, 3, 1);
    r(x, 'rgba(255,255,255,.35)', vx + 2, vy + 3, 1, vh - 9);
    if (cap >= 30) { r(x, O, cx - 1 + ox, vy - 10, 2, vh + 2); r(x, '#8f9aa6', cx - 4 + ox, vy - 14, 8, 5); r(x, '#c3ccd6', cx - 3 + ox + ((t * 8 | 0) % 2) * 4, vy + vh - 6, 3, 2); }
    return g;
  }

  // Effekte während des Experimentierens
  function animFx(dt, t) {
    const g = vesselGeo(), p = anim.proc, topY = g.vy + 2, botY = benchTop - 2;
    const spawn = n => Math.random() < dt * n;
    if (p === 'heat' || p === 'distill') { if (spawn(14)) fx.smoke(cx, topY, '#e9f2f7', 1, g.vw / 3); }
    if (p === 'burn') { if (spawn(30)) fx.sparks(cx, topY + 4, '#ffd23c', 2); if (spawn(12)) fx.smoke(cx, topY, '#77777f', 1, 5); }
    if (p === 'furnace' && spawn(20)) fx.smoke(cx - 54, benchTop - 28, '#55555c', 1, 1);
    if (p === 'cool' && spawn(25)) fx.add({ x: cx + (Math.random() - 0.5) * (g.vw + 12), y: g.vy + Math.random() * g.vh, vy: 8, life: 0.8, c: '#e9f6ff' });
    if (p === 'electro' && spawn(30)) fx.sparks(cx + (Math.random() < 0.5 ? -4 : 4), topY + 2, '#9ad8ff', 1);
    if (p === 'ferment' && spawn(18)) fx.add({ x: cx + (Math.random() - 0.5) * g.vw * 0.7, y: topY + 6, vy: -12, life: 0.9, c: '#e8f6c8' });
    if (p === 'filter' && spawn(16)) fx.add({ x: cx, y: botY - 4, vy: 20, g: 40, life: 0.3, c: '#9fd0ff' });
    if (p === 'pressure' && spawn(10)) fx.smoke(cx + g.vw / 2, topY, '#ffffff', 1, 1);
    if (p === 'grind' && spawn(18)) fx.add({ x: cx + (Math.random() - 0.5) * g.vw, y: topY + 2, vx: (Math.random() - 0.5) * 20, vy: -14, g: 60, life: 0.5, c: '#c9c2b0' });
    if (p === 'form' && spawn(10)) fx.sparks(cx, topY, '#f2c230', 2);
    if ((p === 'crystal' || p === 'dry') && spawn(16)) fx.smoke(cx, topY, '#f4f8fb', 1, g.vw / 3);
    if (p === 'crystal' && spawn(10)) fx.add({ x: cx + (Math.random() - 0.5) * g.vw * 0.8, y: botY - 8, life: 0.5, c: '#cfe8ff' });
    if (p === 'extract' && spawn(14)) fx.add({ x: cx, y: botY - 4, vy: 22, g: 40, life: 0.3, c: '#f2c230' });
    if (p === 'uv' && spawn(20)) fx.add({ x: cx + (Math.random() - 0.5) * g.vw, y: g.vy - 10 + Math.random() * 6, vy: 18, life: 0.5, c: '#c08aff' });
    if (p === 'arc' && spawn(40)) fx.sparks(cx, topY - 2, Math.random() < 0.5 ? '#ffffff' : '#9ad8ff', 2);
    if (p === 'chroma' && spawn(10)) fx.add({ x: cx + (Math.random() - 0.5) * 8, y: topY, vy: 14, life: 0.8, c: ['#e0508a', '#3fc1ff', '#f2c230'][Math.random() * 3 | 0] });
    if (p === 'tablet' && spawn(14)) fx.add({ x: cx + (Math.random() - 0.5) * g.vw * 0.6, y: topY + 2, vx: (Math.random() - 0.5) * 30, vy: -22, g: 90, life: 0.6, c: '#ffffff' });
    if (p === 'steril' && spawn(22)) fx.add({ x: cx + (Math.random() - 0.5) * (g.vw + 10), y: g.vy - 24, vy: 34, life: 0.7, c: '#e0f4ff' });
  }

  function say(text, kind) { msg = { text, kind, t: 3.2 }; }

  // ------------------------------------------------------------ Experiment auswerten
  function finish(proc) {
    const st = K.state, g = vesselGeo(), topY = g.vy + 2;
    const res = K.chem.react(st.vessel, proc);
    if (res.type === 'empty') return;
    st.vessel = res.contents;
    const P = K.PROCS[proc];
    let entry = { k: 'none', h: '' }, boom = 0;
    if (res.type === 'reaction') {
      const rx = res.rx;
      const isNewRx = G.discoverRx(rx);
      const news = [];
      for (const id in res.produced) if (G.discover(id)) news.push(id);
      boom = res.boom;
      entry = { k: boom ? 'boom' : news.length || isNewRx ? 'new' : 'ok', h: `[[${proc}]] <span class="eq">${esc(K.rxText(rx))}</span>` + (rx.name ? `<br><span class="dim">${esc(rx.name)}</span>` : '') + `<br>${esc(res.msg)}` + (isNewRx && rx.outs.length ? '<br><span class="good">[[arrow]] Als Fabrik-Rezept verfügbar!</span>' : '') };
      say(news.length ? 'Neu entdeckt: ' + news.map(i => SUBS[i].name).join(', ') + '!' : rx.outs.length ? rx.outs.map(o => SUBS[o.id].name).join(' + ') : 'BUMM!', boom ? 'bad' : 'good');
      // Effekte
      for (const id in res.produced) if (SUBS[id].state === 'g') fx.smoke(cx, topY, SUBS[id].color, 10, g.vw / 3);
      if (rx.fx === 'foam') { fx.foam(cx, topY, '#f4f4f4', 70); K.sfx('fizz'); }
      if (rx.fx === 'flash') { fx.flash = 1; fx.flashCol = '#ffffff'; fx.sparks(cx, topY, '#ffffff', 40); }
      if (rx.fx === 'smoke') fx.smoke(cx, topY, '#2b2b33', 40, 6);
      if (rx.fx === 'pop') { fx.sparks(cx, topY, '#bfe3ff', 14); K.sfx('pop'); }
      if (rx.fx === 'thermit') { fx.sparks(cx, topY, '#ffe36a', 160); fx.flash = 0.8; fx.flashCol = '#ffd23c'; fx.shake = 0.4; }
      if (res.fire) { fx.sparks(cx, topY, '#ff8a1e', 50); fx.smoke(cx, topY, '#55555c', 20, 6); if (res.fire >= 2) damage(0.5, 'Die Werkbank hat ein Loch.'); }
      if (!boom) K.sfx('react');
      if (res.toxic.length && !st.upgrades.hood) {
        st.labLock = 12; st.stats.gas++;
        cats.scare(0, 0, Infinity);
        K.toast('Giftgas (' + SUBS[res.toxic[0]].name + ')! Das Labor muss gelüftet werden. Ein Abzug würde helfen …', 'bad', 'skull');
        entry.h += '<br><span class="bad">[[skull]] Giftgas ausgetreten – lüften!</span>';
      }
    } else if (res.type === 'boom') {
      boom = res.boom;
      entry = { k: 'boom', h: `[[${proc}]] <span class="bad">${esc(res.msg)}</span>` };
      say('BUMM!', 'bad');
    } else {
      // Analytik (DC-Kammer, HPLC, NMR): das beste vorhandene Gerät wertet den Fehlschlag aus
      const lv = Math.max(0, ...K.LAB_UPGRADES.filter(u => u.lab && st.upgrades[u.id]).map(u => u.lab));
      const ana = K.chem.analyze(st.vessel, proc, lv, id => !!st.rx[id], id => !!(st.inv[id] >= 1 || G.canBuy(id)));
      entry = { k: 'none', h: `[[${proc}]] ${esc(res.msg)}` + (res.hint ? `<br><span class="hint">[[bulb]] ${esc(res.hint)}</span>` : '') + (ana ? `<br><span class="accent">[[analysis]] ${esc(ana)}</span>` : '') };
      say(ana || res.msg, ana || res.hint ? 'hint' : 'none');
      K.sfx('none');
    }
    if (boom) {
      fx.explosion(cx, topY + 6, boom);
      K.sfx('boom');
      cats.scare(0, 0, Infinity);
      for (let i = 0; i < 3 + boom * 2; i++) soot.push({ x: cx + (Math.random() - 0.5) * 60 * boom, y: benchTop - 20 - Math.random() * 50, s: 4 + Math.random() * 6 * boom | 0, a: 0.5 });
      st.stats.booms++;
      damage(boom * boom, boom >= 3 ? 'Das halbe Labor liegt in Trümmern!' : boom === 2 ? 'Die Explosion hat einiges zerlegt.' : 'Eine kleine Verpuffung.');
    }
    G.log(entry);
    K.refreshPanels();
  }
  function damage(mult, text) {
    const st = K.state;
    const cost = Math.min(st.money, Math.round(25 * mult * Math.pow(st.level, 1.6) * G.damageFactor()));
    st.money -= cost;
    K.toast(text + (cost ? ' Reparatur: ' + K.fmt(cost) + ' $' : '') + ' (Den Katzen geht es gut.)', 'bad', 'boom');
  }

  // ------------------------------------------------------------ Aktionen
  const L = K.lab = {
    fx, cats,
    busy: () => !!anim || K.state.labLock > 0,
    add(id, n) {
      const st = K.state;
      if (L.busy()) return;
      const room = G.vesselCap() - total(st.vessel);
      n = Math.min(n, Math.floor(room));
      if (n <= 0) { K.sfx('error'); say('Das Gefäß ist voll.', 'none'); return; }
      let have = Math.floor(st.inv[id] || 0);
      if (have < n && G.canBuy(id)) { const need = n - have; if (!G.buy(id, need)) { K.sfx('error'); say('Zu wenig Geld.', 'none'); return; } have = n; }
      n = Math.min(n, have);
      if (n <= 0) { K.sfx('error'); return; }
      G.takeInv(id, n);
      st.vessel[id] = (st.vessel[id] || 0) + n;
      K.sfx('add');
      const g = vesselGeo();
      fx.foam(cx, g.vy + 4, SUBS[id].color, 4);
      K.refreshPanels();
    },
    remove(id) {
      const st = K.state;
      if (L.busy() || !st.vessel[id]) return;
      st.inv[id] = (st.inv[id] || 0) + st.vessel[id]; delete st.vessel[id];
      K.sfx('blip'); K.refreshPanels();
    },
    store() {
      const st = K.state;
      if (L.busy()) return;
      for (const id in st.vessel) st.inv[id] = (st.inv[id] || 0) + st.vessel[id];
      st.vessel = {}; K.sfx('blip'); K.refreshPanels();
    },
    dump() { if (L.busy()) return; K.state.vessel = {}; K.sfx('blip'); K.refreshPanels(); },
    run(proc) {
      const st = K.state;
      if (L.busy() || !st.tools[proc]) return;
      if (!total(st.vessel)) { K.sfx('error'); say('Das Gefäß ist leer.', 'none'); return; }
      anim = { proc, t: 0, dur: st.upgrades.stirrer ? 0.6 : 1.15 };
      K.sfx('blip');
      K.refreshPanels();
    },

    // -------------------------------------------------------- View-Schnittstelle
    scale(w, h) { return Math.max(2, Math.min(6, Math.floor(Math.min(h / 215, w / 300)))); },
    resize(w, h) { W = w; H = h; cx = W / 2 | 0; floorY = H - 46; benchTop = floorY - 34; bgKey = ''; for (const c of cats.list) if (c.x > W - 4 || c.y > H - 2 || c.y < floorY) { c.x = c.tx = 46 + Math.random() * (W - 70); c.y = c.ty = floorY + 9 + Math.random() * (H - floorY - 12); } },
    enter() {
      built = false;
      U.$('#left').classList.remove('hidden'); U.$('#right').classList.remove('hidden'); U.$('#buildbar').classList.remove('show');
      U.$('#left').onclick = e => { const row = e.target.closest('[data-add]'); if (row) L.add(row.dataset.add, e.shiftKey ? 5 : 1); };
      U.$('#right').onclick = e => {
        const b = e.target.closest('[data-lab]'); if (!b) return;
        const a = b.dataset.lab, id = b.dataset.id;
        if (a === 'run') L.run(id); else if (a === 'rem') L.remove(id); else if (a === 'store') L.store(); else if (a === 'dump') L.dump();
        else if (a === 'buytool') { K.sfx(G.buyTool(id) ? 'buy' : 'error'); K.refreshPanels(); }
      };
      L.renderPanels();
    },
    leave() { U.$('#left').onclick = null; U.$('#right').onclick = null; },
    update(dt) {
      const st = K.state;
      if (anim) { anim.t += dt; animFx(dt, anim.t); if (anim.t >= anim.dur) { const p = anim.proc; anim = null; finish(p); } }
      if (st.labLock > 0) { st.labLock = Math.max(0, st.labLock - dt); if (st.labLock === 0) K.refreshPanels(); }
      if (msg) { msg.t -= dt; if (msg.t <= 0) msg = null; }
      for (let i = soot.length - 1; i >= 0; i--) { soot[i].a -= dt / 120; if (soot[i].a <= 0) soot.splice(i, 1); }
      fx.update(dt); cats.update(dt);
      const el = U.$('#stage-msg');
      const text = st.labLock > 0 ? 'Labor wird gelüftet … ' + Math.ceil(st.labLock) + ' s' : anim ? '… wird ' + K.PROCS[anim.proc].verb + ' …' : msg ? msg.text : '';
      if (el.textContent !== text) { el.textContent = text; el.style.color = st.labLock > 0 ? '#b8ff6a' : msg && msg.kind === 'bad' ? '#ff7a7a' : msg && msg.kind === 'good' ? '#8dffb0' : msg && msg.kind === 'hint' ? '#f2c230' : '#ffffff'; }
    },
    draw(x, t) {
      const st = K.state;
      drawBg();
      const [sx, sy] = fx.offset();
      x.save(); x.translate(sx, sy);
      x.drawImage(bg, 0, 0);
      drawSky(x);
      for (const s of soot) { x.globalAlpha = s.a; r(x, '#15121a', s.x - s.s / 2, s.y - s.s / 2, s.s, s.s); r(x, '#15121a', s.x - s.s / 2 - 1, s.y - s.s / 4, s.s + 2, s.s / 2); x.globalAlpha = 1; }
      // Lampenlicht
      if (!st.upgrades.hood) { x.globalAlpha = 0.07; x.fillStyle = '#fff7c2'; x.beginPath(); x.moveTo(cx - 4, benchTop - 111); x.lineTo(cx + 4, benchTop - 111); x.lineTo(cx + 60, benchTop); x.lineTo(cx - 60, benchTop); x.fill(); x.globalAlpha = 1; }
      const g = drawVessel(x, t);
      if (anim) {
        const p = anim.proc;
        const plate = st.upgrades.stirrer;
        if (plate) { const sb = (t * 14 | 0) % 2; r(x, '#ffffff', cx - 2 + sb, g.vy + g.vh - 4, sb ? 2 : 4, 1); } // Rührfisch dreht sich
        if (plate && ['heat', 'distill', 'pressure', 'crystal', 'dry'].includes(p)) r(x, (t * 6 | 0) % 2 ? '#ff6a3a' : '#e0401a', cx - 11, benchTop - 4, 22, 1);
        else if (p === 'heat' || p === 'distill' || p === 'pressure') K.gfx.flame(x, cx - 3, benchTop - 6, 6, 5, t, 1);
        if (p === 'burn') K.gfx.flame(x, cx - 5, g.vy - 6, 10, 9, t, 2);
        if (p === 'furnace') { K.gfx.flame(x, cx - 68, benchTop - 13, 12, 8, t, 3); r(x, 'rgba(255,120,30,.25)', g.vx, g.vy, g.vw, g.vh); }
        if (p === 'cool') r(x, 'rgba(120,200,255,.25)', g.vx - 3, g.vy + g.vh / 2, g.vw + 6, g.vh / 2);
        if (p === 'mix') r(x, '#e9e6f2', cx + Math.round(Math.sin(t * 14) * (g.vw / 2 - 4)), g.vy - 7, 1, g.vh + 2);
        if (p === 'electro') { r(x, '#9a9da6', cx - 5, g.vy - 6, 2, g.vh); r(x, '#c8733a', cx + 4, g.vy - 6, 2, g.vh); r(x, '#d33', cx - 5, g.vy - 7, 2, 2); r(x, '#222', cx + 4, g.vy - 7, 2, 2); }
        if (p === 'uv') { r(x, O, cx - 9, g.vy - 16, 18, 5); r(x, '#8f9aa6', cx - 8, g.vy - 15, 16, 3); r(x, '#c08aff', cx - 6, g.vy - 12, 12, 1); r(x, 'rgba(176,106,255,.22)', g.vx - 2, g.vy - 11, g.vw + 4, g.vh + 11); }
        if (p === 'arc') { r(x, '#3a3a40', g.vx - 8, g.vy - 4, 9, 2); r(x, '#3a3a40', g.vx + g.vw - 1, g.vy - 4, 9, 2); for (let i = 0; i < 5; i++) r(x, i % 2 ? '#ffffff' : '#9ad8ff', cx + Math.sin(t * 40 + i * 5) * (g.vw / 2 - 2), g.vy - 4 + Math.cos(t * 33 + i * 2) * 3, 2, 1); }
        if (p === 'grind') r(x, '#9a6b44', cx - 1 + Math.round(Math.sin(t * 18) * 4), g.vy - 9, 3, g.vh);
        if (p === 'form') { const o = Math.round(Math.abs(Math.sin(t * 9)) * 6); r(x, O, cx - 7, g.vy - 12 + o, 14, 5); r(x, '#9aa3ad', cx - 6, g.vy - 11 + o, 12, 3); r(x, O, cx - 1, g.vy - 20, 2, 9 + o); }
        if ((p === 'crystal' || p === 'dry') && !plate) K.gfx.flame(x, cx - 3, benchTop - 6, 6, 4, t, 4);
        if (p === 'tablet') { const o = Math.round(Math.abs(Math.sin(t * 12)) * 5); r(x, O, cx - 4, g.vy - 11 + o, 8, 4); r(x, '#c3ccd6', cx - 3, g.vy - 10 + o, 6, 2); r(x, O, cx - 1, g.vy - 20, 2, 9 + o); }
        if (p === 'steril') { r(x, 'rgba(150,215,255,.16)', g.vx - 6, g.vy - 24, g.vw + 12, g.vh + 24); r(x, '#eef2f6', g.vx - 7, g.vy - 27, g.vw + 14, 3); r(x, O, g.vx - 7, g.vy - 28, g.vw + 14, 1); }
        if (p === 'extract') { r(x, '#cfe8f5', cx - 5, g.vy - 12, 10, 2); r(x, '#f2c230', cx - 4, g.vy - 10, 8, 3); r(x, '#3a8fd0', cx - 3, g.vy - 7, 6, 3); r(x, '#cfe8f5', cx - 1, g.vy - 4, 2, 3); }
        if (p === 'filter') { r(x, '#efe6cf', cx - 6, g.vy - 8, 12, 2); r(x, '#efe6cf', cx - 4, g.vy - 6, 8, 2); r(x, '#efe6cf', cx - 2, g.vy - 4, 4, 2); }
      }
      if (st.upgrades.shield) { r(x, 'rgba(160,220,255,.16)', cx - 26, benchTop - 52, 52, 52); r(x, '#bfe6ff', cx - 26, benchTop - 52, 52, 1); r(x, '#8fb8d4', cx - 26, benchTop - 52, 1, 52); r(x, '#8fb8d4', cx + 25, benchTop - 52, 1, 52); }
      cats.draw(x);
      fx.draw(x);
      const dk = K.daylight().dark;
      if (dk > 0.01) { // Nacht: Raum abdunkeln, Lampe leuchtet warm
        r(x, 'rgba(10,14,50,' + (0.34 * dk).toFixed(3) + ')', 0, 0, W, H);
        x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.11 * dk; x.fillStyle = '#ffd98a';
        x.beginPath(); x.moveTo(cx - 6, benchTop - 112); x.lineTo(cx + 6, benchTop - 112); x.lineTo(cx + 80, benchTop + 6); x.lineTo(cx - 80, benchTop + 6); x.fill();
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      }
      if (st.labLock > 0) { x.globalAlpha = Math.min(0.4, st.labLock / 12 * 0.5); r(x, '#9bd13a', 0, 0, W, H); x.globalAlpha = 1; }
      x.restore();
      fx.drawFlash(x, W, H);
    },
    click(px, py) { const c = cats.hit(px, py); if (c) { cats.pet(c); return true; } return false; },
    hover(px, py) { return cats.hit(px, py) ? 'pointer' : 'default'; },

    // -------------------------------------------------------- Seitenleisten
    renderPanels() {
      const st = K.state, left = U.$('#left'), right = U.$('#right');
      if (!built) {
        left.innerHTML = '<h2>CHEMIKALIEN</h2><div class="pad" style="padding-top:0"><input type="text" id="lab-filter" placeholder="Suchen …"></div><div class="scroll" id="lab-list"></div><div class="pad dim" style="font-size:16px">Klick: ins Gefäß · Umschalt: 5×<br>Fehlendes wird automatisch gekauft.</div>';
        const inp = U.$('#lab-filter'); inp.value = filter;
        inp.addEventListener('input', () => { filter = inp.value.toLowerCase(); L.renderPanels(); });
        built = true;
      }
      const ids = Object.keys(SUBS).filter(id => (st.inv[id] >= 1 || G.canBuy(id)) && (!filter || SUBS[id].name.toLowerCase().includes(filter) || SUBS[id].formula.toLowerCase().includes(filter)));
      ids.sort((a, b) => CAT_ORDER.indexOf(SUBS[a].cat) - CAT_ORDER.indexOf(SUBS[b].cat) || SUBS[a].name.localeCompare(SUBS[b].name));
      let h = '', lastCat = '';
      for (const id of ids) {
        const s = SUBS[id], n = Math.floor(st.inv[id] || 0);
        if (s.cat !== lastCat) { lastCat = s.cat; h += `<h3>${K.CATEGORIES[s.cat]}</h3>`; }
        h += `<div class="row" data-add="${id}" data-tip="${id}">${ico(id)}<span class="nm">${esc(s.name)}</span><span class="qty">${n || '–'}</span><span class="pr">${G.canBuy(id) ? K.fmt(s.buy) + ' $' : ''}</span></div>`;
      }
      U.$('#lab-list').innerHTML = h;

      const cap = G.vesselCap(), tot = total(st.vessel), busy = L.busy();
      let v = `<h2>GEFÄSS <span class="${tot >= cap ? 'bad' : 'dim'}">${Math.round(tot)} / ${cap}</span></h2>`;
      const vid = Object.keys(st.vessel);
      if (!vid.length) v += '<div class="pad dim">Leer. Klicke links auf Chemikalien.</div>';
      for (const id of vid) v += `<div class="row" data-lab="rem" data-id="${id}" data-tip="${id}">${ico(id)}<span class="nm">${esc(SUBS[id].name)}</span><span class="qty">×${Math.round(st.vessel[id] * 10) / 10}</span><span class="pr dim">zurück</span></div>`;
      v += `<div class="btnrow"><button data-lab="store" ${busy || !vid.length ? 'disabled' : ''}>Einlagern</button><button data-lab="dump" ${busy || !vid.length ? 'disabled' : ''}>Wegschütten</button></div><h3>Methode</h3><div class="tools">`;
      for (const t of K.LAB_TOOLS) {
        const P = K.PROCS[t.id];
        if (st.tools[t.id]) v += `<button data-lab="run" data-id="${t.id}" data-tip="${esc(t.d)}" ${busy ? 'disabled' : ''}>${pic(t.id)} ${P.name}</button>`;
        else if (t.tier <= st.level) v += `<button class="locked" data-lab="buytool" data-id="${t.id}" data-tip="${esc(t.d)} – Klick zum Kaufen." ${st.money < t.cost ? 'disabled' : ''}>${pic('lock')} ${P.name} <span class="gold">${K.fmt(t.cost)}$</span></button>`;
        else v += `<button class="locked" disabled>${pic('lock')} ab Stufe ${t.tier}</button>`;
      }
      v += '</div><h3>Laborjournal</h3><div class="scroll log">';
      for (const e of st.log) v += `<div class="e ${e.k}">${U.pics(e.h)}</div>`;
      if (!st.log.length) v += '<div class="pad dim">Hier erscheinen deine Versuchsergebnisse.</div>';
      const sc = right.querySelector('.scroll'), top = sc ? sc.scrollTop : 0;
      right.innerHTML = v + '</div>';
      right.querySelector('.scroll').scrollTop = top;
    }
  };
})(KAT);
