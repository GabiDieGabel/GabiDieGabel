// KATalyst – Pixel-Sprites für pack_pharma.js: Pharma-Maschinen (Galenik, GMP) und die neuen Stufen aller Verfahrenslinien.
// Hängt Zeichenfunktionen an K.gfx.FAM an (Auswahl über machine.look). Overlays laufen über die bekannten Meta-Schlüssel
// (glows, spins, stamp, roll, belt, drip, wx/wy/ww/wh, phase, cols, lights, led, hot, steam, smoke, ripple, gx/gy/gw/gh, fx/fy/fw/fh).
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const G = K.gfx, r = G.r, box = G.box, cyl = G.cyl, hcyl = G.hcyl, disc = G.disc, O = G.O, FAM = G.FAM;
  const shadow = G.shadow, legs = G.legs;
  const win = (x, X, Y, w, h) => { r(x, O, X - 1, Y - 1, w + 2, h + 2); r(x, '#10131a', X, Y, w, h); };
  function taper(x, cx, y0, y1, hw0, hw1, p, body) {
    for (let yy = y0; yy <= y1; yy++) {
      const hw = Math.round(hw0 + (hw1 - hw0) * (yy - y0) / Math.max(1, y1 - y0));
      r(x, p.o, cx - hw, yy, hw * 2, 1);
      if (hw > 1) { r(x, body || p.b, cx - hw + 1, yy, hw * 2 - 2, 1); r(x, p.l, cx - hw + 2, yy, Math.max(1, hw / 3 | 0), 1); r(x, p.d, cx + hw - 1 - Math.max(1, hw / 2 | 0), yy, Math.max(1, hw / 2 | 0), 1); }
    }
  }
  const GLASS = { o: O, b: '#cfe8f5', l: '#ffffff', d: '#9fc4dc' };
  const CU = { o: O, b: '#c8733a', l: '#eda06a', d: '#8f4a1e' };
  const STONE = { o: O, b: '#8d8f97', l: '#b0b2ba', d: '#6a6c74' };
  const BRICK = { o: O, b: '#8a4a34', l: '#a8644a', d: '#5e2f20' };
  const ENAMEL = { o: O, b: '#2f6fb4', l: '#5a9ae0', d: '#1f4f8a' };
  const WATER = { o: O, b: '#2a6fb0', l: '#6ab8f0', d: '#1f4f8a' };
  const leds = (x, X, Y) => { r(x, '#4c4', X, Y, 2, 1); r(x, '#f2c230', X + 3, Y, 2, 1); };
  const screen = (x, X, Y, w, h) => { win(x, X, Y, w, h); r(x, '#1a3a5a', X, Y, w, h); };

  Object.assign(FAM, {
    // ============================================================ PHARMA: feste Arzneiformen
    pillmachine(x, W, H, p) { // Apotheker-Pillenbrett auf dem Holztisch, daneben ein Standgefäß
      shadow(x, W, H);
      box(x, 2, 18, 28, 6, p); r(x, O, 4, 24, 3, 7); r(x, O, 25, 24, 3, 7); r(x, p.d, 5, 24, 1, 6); r(x, p.d, 26, 24, 1, 6);
      r(x, O, 9, 11, 21, 8); r(x, '#c8a040', 10, 12, 19, 6); for (let i = 0; i < 6; i++) r(x, '#8a6a20', 11 + i * 3, 12, 1, 6);
      r(x, O, 11, 7, 17, 4); r(x, p.l, 12, 8, 15, 2); r(x, O, 8, 8, 4, 2); r(x, O, 27, 8, 4, 2);
      cyl(x, 2, 5, 7, 11, GLASS); r(x, O, 2, 3, 7, 3); r(x, '#e8e2d0', 3, 4, 5, 1); r(x, '#f4f4ea', 3, 11, 5, 4);
      for (const [a, b] of [[12, 21], [15, 22], [19, 21]]) r(x, '#f8f8f0', a, b, 2, 1);
      return { roll: [10, 12, 19, 6] };
    },
    coatpan(x, W, H, p) { // schräg stehender Kupferkessel auf Sockel mit Motor
      shadow(x, W, H);
      r(x, O, 4, 27, 24, 4); r(x, p.d, 5, 28, 22, 2);
      box(x, 12, 18, 8, 10, p, p.m); box(x, 22, 17, 8, 11, p, p.d); r(x, p.a, 24, 20, 4, 1); r(x, O, 19, 21, 4, 2);
      disc(x, 14, 12, 10, CU); r(x, CU.d, 6, 15, 16, 1);
      disc(x, 11, 9, 5, { o: O, b: '#2a1a14', l: '#3a2a20', d: '#1a100c' });
      r(x, '#f4f0e0', 9, 10, 2, 1); r(x, '#f4f0e0', 12, 11, 2, 1);
      return { spins: [[14, 13, 6]] };
    },
    exzenter(x, W, H, p) { // gusseiserne C-Gestell-Presse mit Schwungrad
      shadow(x, W, H);
      box(x, 3, 24, 26, 6, p); box(x, 5, 3, 8, 22, p); box(x, 5, 1, 20, 8, p);
      disc(x, 24, 13, 6, p, p.d); disc(x, 24, 13, 2, p, p.m);
      r(x, O, 11, 19, 15, 3); r(x, p.l, 12, 20, 13, 1);
      r(x, O, 18, 9, 7, 4); r(x, p.ml, 19, 10, 5, 2);
      r(x, O, 24, 21, 7, 3); r(x, p.m, 25, 22, 5, 1); r(x, '#ffffff', 27, 22, 1, 1); r(x, '#ffffff', 29, 22, 1, 1);
      r(x, p.a, 7, 27, 6, 1); leds(x, 17, 27);
      return { stamp: [15, 10, 3, 6, 3], spins: [[24, 13, 4]] };
    },
    capsfill(x, W, H, p) { // weiße Kapselfüllmaschine mit Drehteller und Pulvertrichter
      shadow(x, W, H);
      box(x, 2, 13, 44, 17, p); r(x, p.d, 3, 24, 42, 1);
      taper(x, 14, 1, 9, 7, 3, p); r(x, O, 13, 9, 3, 3);
      disc(x, 14, 18, 7, p, p.ml);
      for (const [a, b, c] of [[9, 15, '#f0c040'], [17, 13, '#d04040'], [19, 19, '#f0c040'], [10, 21, '#d04040']]) { r(x, O, a - 1, b - 1, 4, 3); r(x, c, a, b, 2, 1); }
      screen(x, 29, 15, 13, 7); r(x, O, 40, 23, 7, 4); r(x, '#f0c040', 42, 24, 2, 1); r(x, '#d04040', 44, 24, 2, 1);
      return { spins: [[14, 18, 5]], glows: [[30, 16, 11, 5, '#3fc1ff']], led: [4, 27, 40] };
    },
    rotary(x, W, H, p) { // Rundläufer: Glashaube über dem Stempelteller, Bedienpult am Schwenkarm
      shadow(x, W, H);
      box(x, 3, 29, 38, 16, p); r(x, p.a, 5, 41, 34, 1); r(x, p.d, 4, 36, 36, 1);
      r(x, O, 5, 7, 34, 23); r(x, '#1a2230', 6, 8, 32, 21);
      hcyl(x, 10, 15, 24, 8, p);
      for (let i = 0; i < 6; i++) { r(x, O, 11 + i * 4, 9, 2, 6); r(x, p.ml, 11 + i * 4, 10, 1, 4); r(x, O, 11 + i * 4, 23, 2, 5); r(x, p.ml, 11 + i * 4, 23, 1, 4); }
      r(x, 'rgba(180,225,255,.18)', 6, 8, 32, 21); r(x, '#ffffff', 7, 9, 1, 8);
      taper(x, 22, 0, 6, 6, 3, p);
      r(x, O, 41, 10, 2, 12); box(x, 39, 2, 9, 9, p, p.d); r(x, '#1a3a5a', 41, 4, 5, 5);
      r(x, O, 40, 38, 8, 4); r(x, '#ffffff', 42, 39, 1, 1); r(x, '#ffffff', 44, 40, 1, 1);
      return { roll: [11, 16, 22, 6], glows: [[41, 4, 5, 5, '#3fc1ff']], led: [5, 43, 34] };
    },
    tabline(x, W, H, p) { // Linie: Presse, Coater, Kamera, Blister
      shadow(x, W, H);
      r(x, O, 2, 36, 76, 6); r(x, '#2a2d36', 3, 37, 74, 4); for (let i = 0; i < 6; i++) r(x, O, 6 + i * 13, 42, 3, 5);
      box(x, 2, 10, 18, 26, p); win(x, 5, 14, 12, 10); disc(x, 11, 19, 4, p, p.m); r(x, p.a, 4, 30, 14, 1);
      box(x, 21, 14, 19, 22, p); disc(x, 30, 24, 7, p, p.ml); for (const [a, b] of [[27, 21], [31, 20], [33, 25], [28, 27]]) r(x, p.d, a, b, 1, 1);
      box(x, 41, 18, 11, 18, p, p.d); r(x, O, 44, 22, 5, 4); r(x, '#10131a', 45, 23, 3, 2);
      box(x, 53, 12, 25, 24, p); disc(x, 66, 9, 5, { o: O, b: '#c3ccd6', l: '#ffffff', d: '#9aa7b5' }); disc(x, 66, 9, 2, p, p.m);
      for (let i = 0; i < 3; i++) { r(x, O, 56, 17 + i * 5, 18, 4); r(x, '#dfe5ec', 57, 18 + i * 5, 16, 2); for (let j = 0; j < 4; j++) r(x, '#ffffff', 58 + j * 4, 18 + i * 5, 2, 2); }
      r(x, O, 0, 4, 80, 2); r(x, p.m, 0, 5, 80, 1);
      return { belt: [3, 33, 74], spins: [[11, 19, 3], [30, 24, 5]], glows: [[45, 23, 3, 2, '#ff3060']], led: [55, 33, 20] };
    },
    // ============================================================ PHARMA: steril
    ampfill(x, W, H, p) { // Füllkopf über einer Reihe Glasampullen, Brenner zum Zuschmelzen
      shadow(x, W, H);
      box(x, 2, 18, 28, 12, p); r(x, p.a, 4, 26, 8, 1); leds(x, 22, 26);
      box(x, 6, 1, 12, 8, p, p.d); r(x, O, 11, 9, 2, 3);
      for (let i = 0; i < 5; i++) { const X = 4 + i * 5; r(x, O, X, 11, 3, 7); r(x, '#cfe8f5', X + 1, 12, 1, 5); r(x, O, X + 1, 9, 1, 2); }
      r(x, O, 24, 4, 3, 10); r(x, p.m, 25, 5, 1, 8); r(x, O, 22, 3, 7, 2);
      return { drip: [11, 12], fx: 22, fy: 11, fw: 3, fh: 3 };
    },
    sterilline(x, W, H, p) { // Laminar-Flow-Haube über einem Transportband mit Fläschchen
      shadow(x, W, H);
      box(x, 1, 18, 62, 12, p); r(x, p.d, 2, 25, 60, 1);
      box(x, 5, 0, 54, 6, p, p.ml); for (let i = 8; i < 56; i += 3) r(x, '#b9c6d6', i, 2, 1, 3);
      r(x, O, 5, 6, 2, 13); r(x, O, 57, 6, 2, 13); r(x, O, 31, 6, 1, 13);
      r(x, '#1a2230', 7, 6, 24, 12); r(x, '#1a2230', 32, 6, 25, 12);
      for (let i = 0; i < 3; i++) { const X = 36 + i * 7; r(x, O, X, 11, 4, 7); r(x, '#e8f4ff', X + 1, 12, 2, 5); r(x, '#3fc1ff', X + 1, 10, 2, 1); }
      r(x, O, 45, 6, 2, 4); r(x, 'rgba(180,225,255,.2)', 7, 6, 50, 12);
      return { belt: [8, 14, 48], glows: [[7, 6, 50, 1, '#bfe9ff']], led: [3, 27, 58] };
    },
    isolator(x, W, H, p) { // geschlossener Kasten mit Fenster und Handschuheingriffen
      shadow(x, W, H); legs(x, W, H, p);
      box(x, 4, 0, 40, 8, p, p.ml); for (let i = 7; i < 41; i += 3) r(x, '#b9c6d6', i, 2, 1, 4);
      box(x, 2, 8, 44, 32, p);
      r(x, O, 6, 11, 36, 20); r(x, '#cfe6f5', 7, 12, 34, 18); r(x, '#e8f4fb', 7, 12, 34, 2);
      for (let i = 0; i < 4; i++) { const X = 12 + i * 7; r(x, O, X, 24, 4, 6); r(x, '#ffffff', X + 1, 25, 2, 4); r(x, '#3fc1ff', X + 1, 24, 2, 1); }
      for (const X of [10, 22, 34]) { disc(x, X + 2, 21, 4, { o: O, b: '#2a3446', l: '#3a4456', d: '#1a2230' }); r(x, '#e8d070', X + 1, 23, 3, 5); r(x, '#c8b050', X + 3, 23, 1, 5); }
      return { glows: [[7, 12, 34, 1, '#ffffff']], led: [5, 36, 38] };
    },
    bfs(x, W, H, p) { // Blow-Fill-Seal: Granulattrichter, Extruder, Formwerkzeug mit Ampullenstreifen
      shadow(x, W, H);
      box(x, 2, 12, 60, 32, p); r(x, p.d, 3, 38, 58, 1);
      taper(x, 12, 0, 9, 8, 3, p); r(x, '#f4f4ea', 7, 2, 10, 2);
      hcyl(x, 5, 14, 18, 7, p); r(x, p.a, 7, 16, 14, 1);
      win(x, 24, 16, 24, 18);
      for (let i = 0; i < 5; i++) { r(x, '#f4f8fb', 26 + i * 4, 21, 3, 9); r(x, '#f4f8fb', 27 + i * 4, 19, 1, 2); r(x, '#cfd8e2', 28 + i * 4, 22, 1, 7); }
      r(x, '#5b6672', 24, 16, 2, 18); r(x, '#5b6672', 46, 16, 2, 18);
      box(x, 50, 16, 10, 14, p, p.d); r(x, '#1a3a5a', 52, 18, 6, 5);
      r(x, O, 50, 36, 12, 5); for (let i = 0; i < 4; i++) r(x, '#f4f8fb', 51 + i * 3, 37, 2, 3);
      return { glows: [[52, 18, 6, 5, '#3fc1ff']], stamp: [33, 16, 6, 3, 2], led: [4, 41, 44] };
    },
    // ============================================================ PHARMA: Reaktoren, Aufbereitung, Trennen
    kilolab(x, W, H, p) { // Doppelmantel-Glasreaktor im Stahlgestell
      shadow(x, W, H);
      r(x, O, 3, 4, 2, 26); r(x, O, 27, 4, 2, 26); r(x, O, 3, 4, 26, 2); r(x, p.b, 4, 5, 24, 1); r(x, O, 3, 28, 26, 2); r(x, p.m, 4, 28, 24, 1);
      box(x, 12, 0, 8, 6, p, p.a); r(x, O, 15, 6, 2, 5);
      cyl(x, 8, 10, 16, 16, GLASS); r(x, '#9fc4dc', 8, 13, 16, 1); r(x, O, 15, 26, 2, 3);
      r(x, O, 5, 14, 3, 2); r(x, O, 24, 21, 3, 2);
      return { wx: 10, wy: 15, ww: 12, wh: 9, bubbles: true, hot: [8, 10, 16, 16] };
    },
    glasslined(x, W, H, p) { // blau emaillierter Rührkessel
      shadow(x, W, H); legs(x, W, H, p);
      cyl(x, 4, 12, 24, 28, ENAMEL); r(x, O, 6, 10, 20, 2); r(x, ENAMEL.b, 7, 11, 18, 1);
      r(x, ENAMEL.d, 4, 19, 24, 1); r(x, ENAMEL.d, 4, 33, 24, 1);
      box(x, 11, 0, 8, 8, p, p.a); r(x, O, 14, 8, 2, 3); r(x, O, 20, 5, 6, 6); r(x, p.m, 21, 6, 4, 4);
      r(x, O, 0, 15, 4, 3); r(x, p.m, 0, 16, 4, 1); r(x, O, 28, 34, 4, 3); r(x, p.m, 28, 35, 4, 1);
      win(x, 12, 22, 8, 8); r(x, '#f4f4f4', 6, 36, 6, 2);
      return { wx: 12, wy: 22, ww: 8, wh: 8, bubbles: true, hot: [4, 12, 24, 28] };
    },
    jetmill(x, W, H, p) { // Zyklon oben, flache Mahlkammer unten
      shadow(x, W, H); legs(x, W, H, p);
      cyl(x, 4, 5, 12, 12, p); taper(x, 10, 17, 26, 6, 2, p); r(x, O, 9, 26, 3, 3);
      r(x, O, 14, 7, 12, 3); r(x, O, 23, 7, 3, 25); r(x, p.m, 24, 9, 1, 22);
      hcyl(x, 3, 31, 22, 10, p); win(x, 9, 34, 10, 4);
      for (const [a, b] of [[1, 34], [25, 34]]) { r(x, O, a, b, 3, 3); r(x, p.a, a + 1, b + 1, 1, 1); }
      box(x, 26, 33, 6, 9, p, p.d); r(x, '#4c4', 28, 35, 2, 1);
      return { wx: 9, wy: 34, ww: 10, wh: 4, bubbles: true, steam: [10, 4] };
    },
    fbd(x, W, H, p) { // Wirbelschicht: Filtergehäuse, Expansionskammer, Produktbehälter auf Wagen
      shadow(x, W, H);
      box(x, 6, 2, 20, 10, p); r(x, p.d, 6, 7, 20, 1); r(x, O, 26, 4, 5, 3);
      taper(x, 16, 12, 30, 10, 6, p); win(x, 12, 16, 8, 8);
      box(x, 9, 30, 14, 8, p, p.ml); r(x, O, 8, 38, 16, 2); r(x, O, 9, 40, 3, 3); r(x, O, 20, 40, 3, 3);
      r(x, O, 0, 32, 9, 3); r(x, p.m, 0, 33, 9, 1);
      return { wx: 12, wy: 16, ww: 8, wh: 8, bubbles: true, steam: [29, 3] };
    },
    hplcprep(x, W, H, p) { // Lösungsmittelflaschen, Modulstapel, große Stahlsäule
      shadow(x, W, H);
      ['#e0508a', '#3fc1ff', '#f2c230'].forEach((c, i) => { cyl(x, 2 + i * 7, 1, 6, 8, GLASS); r(x, c, 3 + i * 7, 5, 4, 3); });
      box(x, 2, 9, 21, 9, p); box(x, 2, 18, 21, 9, p); box(x, 2, 27, 21, 17, p);
      screen(x, 4, 11, 10, 5); leds(x, 16, 13); leds(x, 5, 22); r(x, p.a, 12, 22, 8, 1); r(x, p.d, 4, 33, 17, 1); r(x, p.d, 4, 38, 17, 1);
      r(x, O, 24, 5, 6, 39); r(x, '#8f9aa6', 25, 6, 4, 37); r(x, '#c3ccd6', 25, 6, 1, 37); r(x, O, 23, 5, 8, 2); r(x, O, 23, 42, 8, 2);
      r(x, O, 23, 12, 1, 6); r(x, O, 23, 30, 1, 6);
      return { glows: [[5, 12, 8, 3, '#4fd07a']], cols: [25], cy: 8, ch: 33 };
    },
    scco2(x, W, H, p) { // zwei dickwandige Extraktoren, Abscheider, CO₂-Flasche, Manometer
      shadow(x, W, H);
      r(x, O, 2, 42, 44, 4); r(x, p.m, 3, 43, 42, 2);
      cyl(x, 4, 6, 10, 36, p); r(x, O, 3, 6, 12, 3); r(x, O, 3, 38, 12, 3); for (let i = 0; i < 4; i++) r(x, p.a, 4 + i * 3, 7, 1, 1);
      cyl(x, 17, 10, 10, 32, p); r(x, O, 16, 10, 12, 3); r(x, O, 16, 38, 12, 3);
      cyl(x, 30, 18, 8, 24, p); cyl(x, 40, 14, 6, 28, { o: O, b: '#6a7a88', l: '#9aa8b5', d: '#4a5866' }); r(x, '#3fb26b', 40, 18, 6, 2);
      r(x, O, 9, 2, 25, 2); r(x, O, 9, 2, 2, 5); r(x, O, 22, 2, 2, 9); r(x, O, 33, 2, 2, 17);
      r(x, O, 28, 5, 7, 7); r(x, '#f4f4f4', 29, 6, 5, 5); r(x, '#d33', 31, 7, 1, 3);
      win(x, 7, 18, 4, 12);
      return { phase: [7, 18, 4, 12], led: [31, 40, 6] };
    },
    tff(x, W, H, p) { // Behälter, Pumpe, Membrankassetten im Halter
      shadow(x, W, H);
      r(x, O, 2, 28, 44, 3); r(x, p.m, 3, 29, 42, 1);
      cyl(x, 3, 6, 12, 22, p); r(x, O, 5, 4, 8, 2); win(x, 7, 10, 4, 12);
      disc(x, 20, 23, 4, p, p.d);
      box(x, 26, 5, 20, 22, p, p.d); for (let i = 0; i < 8; i++) r(x, i % 2 ? '#dfe8f2' : '#3fc1ff', 28, 7 + i * 2, 16, 1);
      r(x, O, 18, 4, 6, 6); r(x, '#f4f4f4', 19, 5, 4, 4); r(x, '#d33', 21, 6, 1, 2);
      r(x, O, 15, 11, 11, 2); r(x, O, 15, 22, 2, 3); r(x, O, 23, 22, 3, 2);
      return { wx: 7, wy: 10, ww: 4, wh: 12, bubbles: true, spins: [[20, 23, 2]], led: [28, 25, 16] };
    },
    // ============================================================ LAGER
    tank_ss(x, W, H, p) { // Hygienetank mit Konusboden und CIP-Sprühkopf
      shadow(x, W, H); legs(x, W, H, p);
      cyl(x, 5, 6, 22, 30, p); r(x, O, 8, 4, 16, 2); r(x, p.l, 9, 5, 14, 1);
      taper(x, 16, 36, 41, 10, 3, p); r(x, O, 15, 41, 3, 4);
      r(x, O, 14, 0, 4, 4); r(x, '#3fc1ff', 15, 1, 2, 2);
      r(x, p.d, 5, 16, 22, 1); r(x, p.d, 5, 27, 22, 1); r(x, p.a, 8, 31, 8, 2);
      r(x, O, 20, 9, 4, 24); r(x, '#10131a', 21, 10, 2, 22);
      return { gx: 21, gy: 10, gw: 2, gh: 22 };
    },
    // ============================================================ ÖFEN
    shaftkiln(x, W, H, p) { // gemauerter Schachtofen mit Gichtbühne
      shadow(x, W, H);
      taper(x, 16, 7, H - 3, 9, 13, BRICK);
      for (let yy = 10; yy < H - 4; yy += 4) { const hw = Math.round(9 + 4 * (yy - 7) / (H - 10)); r(x, BRICK.d, 16 - hw + 1, yy, hw * 2 - 2, 1); for (let xx = 16 - hw + 3 + ((yy / 4 | 0) % 2) * 3; xx < 16 + hw - 2; xx += 6) r(x, BRICK.d, xx, yy - 3, 1, 3); }
      for (const yy of [16, 30]) { const hw = Math.round(9 + 4 * (yy - 7) / (H - 10)); r(x, O, 16 - hw, yy, hw * 2, 2); }
      r(x, O, 3, 4, 26, 3); r(x, p.l, 4, 5, 24, 1); r(x, O, 3, 0, 1, 4); r(x, O, 28, 0, 1, 4); r(x, O, 3, 0, 26, 1);
      r(x, O, 11, H - 14, 10, 9);
      return { fx: 12, fy: H - 13, fw: 8, fh: 7, smoke: [16, 3] };
    },
    ebfurnace(x, W, H, p) { // Vakuumkammer mit drei Elektronenkanonen
      shadow(x, W, H);
      r(x, O, 2, 40, 44, 6); r(x, p.m, 3, 41, 42, 4);
      box(x, 4, 14, 40, 26, p); r(x, p.d, 5, 33, 38, 1);
      for (const X of [9, 21, 33]) { cyl(x, X, 2, 6, 13, p); r(x, p.a, X + 1, 4, 4, 1); r(x, O, X + 2, 14, 2, 2); }
      disc(x, 24, 26, 8, p, p.ml); win(x, 21, 23, 6, 6);
      box(x, 4, 32, 7, 8, p, p.d); r(x, '#4c4', 6, 34, 2, 1);
      return { glows: [[21, 23, 6, 6, '#cfe8ff']], led: [13, 37, 28] };
    },
    // ============================================================ TRENNEN
    nutsche(x, W, H, p) { // Holzbottich mit Filtertuch und Eimer
      shadow(x, W, H);
      r(x, O, 6, 19, 2, 11); r(x, O, 24, 19, 2, 11);
      cyl(x, 4, 6, 24, 14, p); r(x, p.m, 4, 9, 24, 1); r(x, p.m, 4, 16, 24, 1);
      r(x, O, 5, 4, 22, 2); r(x, '#e8e2d0', 6, 5, 20, 1);
      taper(x, 16, 20, 23, 4, 1, p);
      box(x, 11, 24, 10, 7, STONE);
      return { drip: [16, 24] };
    },
    percolator(x, W, H, p) { // Kupferkegel am Holzständer, darunter ein Auffangkolben
      shadow(x, W, H);
      r(x, O, 3, 28, 26, 3); r(x, p.b, 4, 29, 24, 1); r(x, O, 5, 3, 3, 26); r(x, p.l, 6, 4, 1, 24); r(x, O, 5, 6, 12, 2);
      r(x, O, 10, 2, 16, 3); r(x, CU.l, 11, 3, 14, 1);
      taper(x, 18, 5, 18, 7, 2, CU); r(x, '#5a7a3a', 14, 7, 9, 3); r(x, '#7a9a4a', 14, 7, 9, 1);
      r(x, O, 17, 19, 3, 3); r(x, '#9a6b44', 16, 20, 1, 1);
      disc(x, 18, 26, 4, GLASS); r(x, O, 17, 21, 3, 2);
      return { drip: [18, 23], wx: 16, wy: 26, ww: 5, wh: 3, bubbles: true };
    },
    coffey(x, W, H, p) { // zwei hohe Säulen aus Holz und Kupfer, Kondensator, Vorlage
      shadow(x, W, H);
      r(x, O, 1, 44, 30, 3); r(x, p.d, 2, 45, 28, 1);
      cyl(x, 2, 6, 11, 38, p); for (let yy = 10; yy < 42; yy += 7) r(x, CU.b, 2, yy, 11, 1);
      cyl(x, 15, 10, 10, 34, CU); for (let yy = 14; yy < 42; yy += 6) r(x, CU.d, 15, yy, 10, 1);
      r(x, O, 7, 0, 2, 7); r(x, O, 7, 0, 14, 2); r(x, O, 19, 0, 2, 11);
      r(x, O, 26, 14, 4, 20); for (let yy = 16; yy < 33; yy += 3) r(x, CU.l, 27, yy, 2, 1); r(x, O, 24, 13, 4, 2);
      box(x, 24, 36, 8, 8, GLASS);
      return { drip: [28, 35], lights: [6, 8, 7, 4] };
    },
    dwc(x, W, H, p) { // schlanke Trennwandkolonne mit Seitenabzug, Kondensator und Verdampfer
      shadow(x, W, H); legs(x, W, H, p);
      cyl(x, 12, 4, 20, H - 10, p); r(x, O, 14, 2, 16, 2); r(x, p.b, 15, 3, 14, 1);
      for (let yy = 12; yy < H - 12; yy += 8) r(x, p.a, 12, yy, 20, 1);
      r(x, p.d, 21, 18, 2, H - 40);
      r(x, O, 4, 34, 8, 3); r(x, p.m, 4, 35, 8, 1); r(x, O, 32, 40, 9, 3); r(x, p.m, 33, 41, 8, 1); r(x, O, 38, 40, 3, 10);
      r(x, O, 21, 0, 3, 4); r(x, O, 21, 0, 20, 2); box(x, 36, 2, 10, 12, p, p.d); r(x, p.a, 38, 6, 6, 1);
      hcyl(x, 30, H - 22, 16, 8, p);
      r(x, O, 7, 10, 1, H - 22); r(x, O, 10, 10, 1, H - 22); for (let yy = 12; yy < H - 12; yy += 4) r(x, O, 7, yy, 4, 1);
      return { lights: [21, 10, 8, 7], led: [14, H - 9, 16] };
    },
    beltfilter(x, W, H, p) { // endloses Filterband über Vakuumkästen
      shadow(x, W, H);
      r(x, O, 2, 22, 76, 3); r(x, p.m, 3, 23, 74, 1); for (let i = 0; i < 6; i++) r(x, O, 5 + i * 13, 25, 3, 6);
      box(x, 12, 16, 52, 7, p, p.d); for (let i = 16; i < 62; i += 8) r(x, p.a, i, 19, 4, 1);
      r(x, O, 6, 10, 68, 6); r(x, '#3a3f4a', 7, 11, 66, 4); disc(x, 7, 13, 4, p, p.m); disc(x, 73, 13, 4, p, p.m);
      box(x, 9, 1, 13, 9, p); r(x, O, 14, 9, 3, 2);
      r(x, O, 28, 3, 32, 2); r(x, p.a, 29, 3, 30, 1); for (let i = 30; i < 60; i += 6) r(x, O, i, 5, 1, 4);
      r(x, '#b9a98a', 74, 17, 5, 6);
      return { roll: [8, 11, 64, 4], drip: [40, 25], led: [14, 21, 48] };
    },
    // ============================================================ AUFBEREITUNG
    edgemill(x, W, H, p) { // Kollergang: zwei Mühlsteine im Steintrog, Holzzahnrad oben
      shadow(x, W, H);
      r(x, O, 2, 22, 28, 8); r(x, STONE.b, 3, 23, 26, 6); r(x, STONE.l, 3, 23, 26, 1); r(x, STONE.d, 3, 28, 26, 1);
      r(x, O, 15, 2, 3, 21); r(x, p.b, 16, 3, 1, 19);
      r(x, O, 7, 2, 19, 4); r(x, p.l, 8, 3, 17, 2); for (let i = 8; i < 25; i += 3) r(x, p.d, i, 5, 1, 1);
      r(x, O, 5, 14, 23, 2);
      disc(x, 9, 15, 6, STONE); disc(x, 23, 15, 6, STONE);
      return { spins: [[9, 15, 4], [23, 15, 4]] };
    },
    rollermill(x, W, H, p) { // Vertikal-Rollenmühle mit Sichter und Getriebe
      shadow(x, W, H);
      box(x, 10, 48, 42, 12, p, p.d); r(x, p.a, 13, 52, 36, 1); box(x, 52, 50, 10, 10, p, p.m);
      cyl(x, 12, 22, 40, 27, p); r(x, p.d, 12, 28, 40, 1);
      taper(x, 32, 7, 22, 8, 18, p); r(x, O, 28, 2, 8, 6); r(x, p.m, 29, 3, 6, 4);
      r(x, O, 36, 2, 24, 4); r(x, p.m, 37, 3, 22, 2); r(x, O, 57, 2, 4, 22);
      r(x, O, 1, 30, 12, 4); r(x, p.m, 1, 31, 11, 2);
      win(x, 22, 32, 20, 10); disc(x, 27, 38, 3, STONE); disc(x, 37, 38, 3, STONE);
      return { spins: [[27, 38, 2], [37, 38, 2]], led: [14, 57, 34] };
    },
    gradier(x, W, H, p) { // Gradierwerk: Holzgerüst mit Reisigwand, Soletrog darunter
      shadow(x, W, H);
      r(x, O, 0, 26, 64, 5); r(x, '#7aa8c0', 1, 27, 62, 3); r(x, '#a8d0e0', 1, 27, 62, 1);
      r(x, O, 4, 6, 56, 20); r(x, '#4a3a22', 5, 7, 54, 18);
      for (let j = 0; j < 9; j++) for (let i = 0; i < 18; i++) { const a = (i * 7 + j * 13) % 5; r(x, a < 2 ? '#6a5a32' : a < 3 ? '#3a5a2a' : '#5a4a2a', 6 + i * 3 + (j % 2), 8 + j * 2, 2, 1); }
      for (const X of [2, 21, 41, 60]) { r(x, O, X, 3, 2, 24); r(x, p.l, X, 4, 1, 22); }
      r(x, O, 0, 1, 64, 3); r(x, p.l, 1, 2, 62, 1);
      return { drip: [30, 25], ripple: [32, 28, 8] };
    },
    mvr(x, W, H, p) { // Verdampfer, Abscheider und großer Brüdenverdichter
      shadow(x, W, H); legs(x, W, H, p);
      cyl(x, 4, 4, 16, 48, p); win(x, 8, 12, 8, 30);
      cyl(x, 24, 8, 14, 26, p); taper(x, 31, 34, 40, 7, 2, p);
      box(x, 24, 44, 22, 14, p, p.d); disc(x, 35, 51, 6, p, p.ml);
      r(x, O, 12, 0, 26, 3); r(x, O, 12, 0, 3, 5); r(x, O, 35, 0, 3, 9); r(x, O, 40, 30, 3, 15); r(x, O, 38, 30, 4, 2);
      return { wx: 8, wy: 12, ww: 8, wh: 30, bubbles: true, spins: [[35, 51, 4]], led: [26, 55, 8] };
    },
    dryloft(x, W, H, p) { // offener Dachboden mit Trockenhürden
      shadow(x, W, H);
      r(x, O, 2, 28, 28, 3); r(x, p.b, 3, 29, 26, 1);
      r(x, O, 3, 11, 2, 18); r(x, O, 27, 11, 2, 18); r(x, O, 15, 11, 2, 18);
      for (let i = 0; i < 10; i++) { const hw = 3 + Math.round(i * 1.4); r(x, O, 16 - hw, 1 + i, hw * 2, 1); if (hw > 1) r(x, '#7a4a2a', 16 - hw + 1, 1 + i, hw * 2 - 2, 1); }
      for (let j = 0; j < 4; j++) { const Y = 15 + j * 4; r(x, O, 5, Y, 22, 1); r(x, '#d8c8a0', 6, Y - 1, 9, 1); r(x, '#d8c8a0', 17, Y - 1, 9, 1); }
      return { steam: [16, 9] };
    },
    // ============================================================ ELEKTROLYSE
    diaphragm(x, W, H, p) { // Zellentrog mit Trennwand, Graphit-Anode und Eisen-Kathode
      shadow(x, W, H);
      box(x, 2, 12, 28, 18, STONE);
      win(x, 5, 16, 10, 10); win(x, 17, 16, 10, 10); r(x, '#cfe0f0', 17, 16, 10, 10); r(x, '#d8d0c0', 15, 15, 2, 12);
      r(x, O, 8, 5, 3, 15); r(x, '#3a3a40', 9, 6, 1, 13); r(x, O, 21, 5, 3, 15); r(x, '#9a9da6', 22, 6, 1, 13);
      r(x, O, 4, 3, 24, 2); r(x, '#f2d43c', 5, 3, 22, 1);
      return { wx: 5, wy: 16, ww: 10, wh: 10, bubbles: true };
    },
    downs(x, W, H, p) { // runde Schmelzflusszelle auf Ziegelsockel
      shadow(x, W, H);
      r(x, O, 2, 24, 44, 7); r(x, BRICK.b, 3, 25, 42, 5); for (let i = 5; i < 44; i += 6) r(x, BRICK.d, i, 25, 1, 5);
      cyl(x, 6, 8, 36, 18, p); r(x, BRICK.b, 7, 21, 34, 3);
      box(x, 16, 2, 16, 8, p, p.d); r(x, O, 22, 0, 4, 3); r(x, '#9ad850', 23, 1, 2, 1);
      r(x, O, 32, 4, 12, 3); r(x, '#c0c4cc', 33, 5, 10, 1); r(x, O, 42, 4, 4, 10);
      win(x, 12, 12, 24, 7);
      r(x, O, 1, 10, 6, 3); r(x, CU.b, 1, 11, 5, 1); r(x, O, 41, 16, 6, 3); r(x, CU.b, 42, 17, 5, 1);
      return { wx: 12, wy: 12, ww: 24, wh: 7, bubbles: true, glows: [[7, 21, 34, 3, '#ff8a1e']] };
    },
    // ============================================================ SICHERHEIT & UMWELT
    pond(x, W, H, p) { // Kühlteich mit Rohrschlangen
      r(x, O, 1, 4, 30, 26); r(x, '#4c8f4a', 2, 5, 28, 24); for (const [a, b] of [[4, 7], [26, 9], [5, 25], [24, 26]]) r(x, '#3b7a3d', a, b, 3, 1);
      disc(x, 16, 17, 10, WATER);
      for (const yy of [13, 17, 21]) r(x, CU.b, 9, yy, 14, 1); r(x, CU.b, 9, 13, 1, 4); r(x, CU.b, 22, 17, 1, 4);
      r(x, O, 0, 12, 7, 3); r(x, p.m, 0, 13, 7, 1); r(x, O, 25, 20, 7, 3); r(x, p.m, 25, 21, 7, 1);
      r(x, '#2f6a2a', 4, 7, 1, 4); r(x, '#2f6a2a', 6, 8, 1, 3); r(x, '#2f6a2a', 27, 23, 1, 4);
      return { ripple: [16, 18, 6], steam: [16, 10] };
    },
    firepump(x, W, H) { // Spritzenhaus: Holzschuppen mit rotem Tor und Glocke
      shadow(x, W, H);
      r(x, O, 2, 11, 28, 19); r(x, '#9a6b44', 3, 12, 26, 17); for (let X = 6; X < 28; X += 4) r(x, '#7a5234', X, 12, 1, 17);
      for (let i = 0; i < 9; i++) { const hw = 3 + i * 2; r(x, O, 16 - hw, 2 + i, hw * 2, 1); if (hw > 1) r(x, '#c0392b', 16 - hw + 1, 2 + i, hw * 2 - 2, 1); }
      r(x, O, 9, 16, 14, 14); r(x, '#c0392b', 10, 17, 12, 13); r(x, '#8a2a20', 16, 17, 1, 13); r(x, '#e05a4a', 10, 17, 12, 1);
      r(x, O, 14, 0, 4, 3); r(x, '#f2c230', 15, 1, 2, 1);
      disc(x, 27, 25, 3, { o: O, b: '#c0392b', l: '#e05a4a', d: '#8a2a20' });
      return {};
    },
    firestation2(x, W, H) { // moderne Feuerwache mit Toren, Fahrzeugen und Turm
      shadow(x, W, H);
      r(x, O, 2, 14, 60, 32); r(x, '#e8e8ee', 3, 15, 58, 30); r(x, '#c0392b', 3, 15, 58, 4);
      r(x, O, 0, 11, 64, 4); r(x, '#9aa7b5', 1, 12, 62, 2);
      for (const X of [5, 22, 39]) {
        r(x, O, X, 23, 16, 23); r(x, '#2a2d36', X + 1, 24, 14, 22);
        r(x, O, X + 1, 31, 14, 12); r(x, '#c0392b', X + 2, 32, 12, 10); r(x, '#9ad8ff', X + 9, 33, 4, 3); r(x, '#e8e8ee', X + 2, 37, 12, 1);
        r(x, O, X + 3, 41, 3, 3); r(x, O, X + 10, 41, 3, 3);
      }
      r(x, O, 53, 0, 8, 15); r(x, '#e8e8ee', 54, 1, 6, 13); r(x, '#c0392b', 54, 8, 6, 1); r(x, '#3fc1ff', 55, 1, 4, 2);
      return { glows: [[55, 1, 4, 2, '#3fc1ff']], always: true };
    },
    groundflare(x, W, H, p) { // ausgemauerter Fackelkasten mit Windschutz und Abscheider
      shadow(x, W, H);
      box(x, 4, 6, 32, 24, p); r(x, O, 6, 4, 28, 3); r(x, '#3a2a20', 7, 5, 26, 1);
      r(x, O, 2, 2, 2, 28); r(x, O, 36, 2, 2, 28); for (let yy = 4; yy < 28; yy += 5) { r(x, p.d, 4, yy, 32, 1); }
      win(x, 14, 18, 12, 4);
      cyl(x, 40, 9, 7, 13, p); r(x, O, 38, 23, 10, 3); r(x, p.m, 38, 24, 10, 1);
      return { glows: [[14, 18, 12, 4, '#ff8a1e'], [7, 5, 26, 1, '#ffd23c']] };
    },
    plasmagas(x, W, H, p) { // Vergaser mit Plasmabrennern und Schlackeabstich
      shadow(x, W, H); legs(x, W, H, p);
      cyl(x, 12, 6, 24, 34, p); r(x, p.a, 12, 14, 24, 1); r(x, p.d, 12, 32, 24, 1);
      r(x, O, 3, 26, 10, 4); r(x, p.m, 4, 27, 8, 2); r(x, O, 35, 26, 10, 4); r(x, p.m, 36, 27, 8, 2);
      r(x, O, 22, 0, 4, 7); r(x, O, 22, 0, 24, 3); r(x, O, 43, 0, 3, 10);
      r(x, O, 20, 40, 8, 4); win(x, 19, 18, 10, 10);
      return { glows: [[19, 18, 10, 10, '#c06aff'], [21, 41, 6, 2, '#ff8a1e'], [4, 27, 2, 2, '#e0b0ff'], [42, 27, 2, 2, '#e0b0ff']], spark: [24, 23] };
    }
  });

  // ------------------------------------------------------------ Icons der neuen Verfahren und der Laboranalytik
  Object.assign(G.ICONS, {
    tablet: ['..........', '.rrrryyyy.', 'rrrrryyyyy', 'rrrrryyyyy', '.rrrryyyy.', '..........', '..wwwwww..', '.wwwmmwww.', '..wwwwww..', '..........'],
    steril: ['...bbbb...', '...BBBB...', '....cc....', '...cccc...', '..cwcccc..', '..cwbbbc..', '..cbbbbc..', '..cbbbbc..', '..cccccc..', '..........'],
    analysis: ['kkkkkkkkkk', 'kBBBBBBBBk', 'kBBBgBBBBk', 'kBBBgBBBBk', 'kBBgBgBgBk', 'kBgBBgBgBk', 'kgBBBBgBgk', 'kkkkkkkkkk', '...kkkk...', '..kkkkkk..'],
    nmr: ['....w.....', '....w.....', '..bbwbbb..', '.bBBwBBBb.', '.bB.w..Bb.', '.bB....Bb.', '.bBBBBBBb.', '..bbbbbb..', '.dddddddd.', '.dmmmmmmd.'],
    beaker: ['.cccccccc.', '..c....c..', '..c....c..', '..c....c..', '..cbbbbc..', '..cbwbbc..', '..cbbbbc..', '..cbbbbc..', '..cccccc..', '..........'],
    shield: ['.mmmmmmmm.', '.mcccccwm.', '.mccccwcm.', '.mcccwccm.', '.mccwcccm.', '.mcwccccm.', '.mwcccccm.', '.mmmmmmmm.', '..m....m..', '.mmm..mmm.'],
    hood: ['...dd.....', '...dd.....', '.mmmmmmmm.', '.mkkkkkkm.', '.mccccccm.', '.mccccccm.', '.mcccgccm.', '.mmmmmmmm.', '.mnnnnnnm.', '.m......m.'],
    gmp: ['....gg....', '...gGGg...', '..gGwwGg..', '.gGwGGwGg.', '.gGGGwwGg.', '.gGwwGGGg.', '.gGwGGwGg.', '..gGwwGg..', '...gGGg...', '....gg....']
  });
})(KAT);
