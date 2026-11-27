// KATalyst – Pixel-Sprites der Chipfabrik (Reinraum-Maschinen, Wafer-Artwork, Icons der Fab-Verfahren)
// Hängt Zeichenfunktionen an K.gfx.FAM an (Auswahl über machine.look). Overlays laufen über die Meta-Schlüssel
// aus sprites.js / sprites2.js (glows, spins, spark, led, drip, Füllstandsanzeige gx/gy/gw/gh).
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const G = K.gfx, r = G.r, box = G.box, cyl = G.cyl, hcyl = G.hcyl, disc = G.disc, O = G.O, FAM = G.FAM;
  const shadow = G.shadow, legs = G.legs;
  const win = (x, X, Y, w, h) => { r(x, O, X - 1, Y - 1, w + 2, h + 2); r(x, '#10131a', X, Y, w, h); };
  const led = (x, X, Y) => { r(x, '#4c4', X, Y, 2, 1); r(x, '#f2c230', X + 3, Y, 2, 1); };
  const WAFER = { o: O, b: '#6ab0e8', l: '#bfe6ff', d: '#3a7ab8' };
  const HOT = '#ff8a1e', YEL = '#f2e23c', VIO = '#c06aff', PINK = '#ff6ad0';

  Object.assign(FAM, {
    foup(x, W, H, p) {
      shadow(x, W, H); box(x, 2, 3, 24, 27, p, p.d); r(x, p.o, 3, 16, 22, 1);
      for (const [a, b] of [[5, 6], [15, 6], [5, 19], [15, 19]]) { r(x, O, a, b, 8, 9); r(x, '#e8a04a', a + 1, b + 1, 6, 7); r(x, '#f6c880', a + 1, b + 1, 6, 2); r(x, '#b06a20', a + 3, b + 5, 2, 2); }
      r(x, O, 26, 5, 5, 22); r(x, '#10131a', 28, 7, 2, 18);
      return { gx: 28, gy: 7, gw: 2, gh: 18 };
    },
    gascab(x, W, H, p) {
      shadow(x, W, H); r(x, O, 13, 0, 6, 4); r(x, p.m, 14, 1, 4, 3);
      box(x, 3, 3, 26, 27, p); win(x, 6, 7, 12, 17);
      for (const [a, c] of [[7, '#3fb26b'], [12, '#d33']]) { r(x, c, a, 11, 4, 13); r(x, 'rgba(255,255,255,.4)', a, 11, 1, 13); r(x, '#aab3bd', a + 1, 8, 2, 3); }
      r(x, O, 20, 6, 7, 7); r(x, '#f2c230', 21, 7, 5, 5); r(x, O, 23, 8, 1, 2); r(x, O, 23, 11, 1, 1);
      r(x, O, 21, 15, 4, 12); r(x, '#10131a', 22, 16, 2, 10);
      return { gx: 22, gy: 16, gw: 2, gh: 10 };
    },
    ffu(x, W, H, p) {
      r(x, 'rgba(0,0,0,.2)', 2, H - 2, W - 4, 2);
      box(x, 1, 1, W - 2, H - 3, p); r(x, p.o, 3, 3, W - 6, H - 7); r(x, '#dfe8f2', 4, 4, W - 8, H - 9);
      for (let yy = 5; yy < H - 6; yy += 3) r(x, '#b9c6d6', 4, yy, W - 8, 1);
      const R = Math.min(W, H) / 2 - 7 | 0; disc(x, W / 2, H / 2 - 1, R, p, '#2a3446');
      r(x, '#3fc1ff', 3, 3, 2, 2); r(x, '#3fc1ff', W - 5, 3, 2, 2);
      return { spins: [[W / 2 | 0, H / 2 - 1 | 0, R - 2]], glows: [[3, 3, 2, 2, '#3fc1ff'], [W - 5, 3, 2, 2, '#3fc1ff']], always: true };
    },
    upw(x, W, H, p) {
      shadow(x, W, H);
      const blue = { o: O, b: '#6ab8f0', l: '#bfe9ff', d: '#3a8fd0' };
      cyl(x, 2, 5, 12, 24, blue); cyl(x, 15, 5, 12, 24, blue); r(x, O, 5, 3, 6, 2); r(x, O, 18, 3, 6, 2); r(x, O, 12, 10, 4, 2);
      for (let j = 0; j < 3; j++) { hcyl(x, 29, 5 + j * 7, 17, 6, p); r(x, p.a, 31, 7 + j * 7, 2, 1); }
      r(x, O, 27, 26, 20, 4); r(x, p.d, 28, 27, 18, 2); disc(x, 40, 27, 3, p, p.m); led(x, 30, 27);
      return { spins: [[40, 27, 2]] };
    },
    tubefurnace(x, W, H, p) {
      shadow(x, W, H); legs(x, W, H, p);
      box(x, 6, 9, 38, 17, p); r(x, p.d, 7, 21, 36, 1);
      win(x, 10, 13, 24, 7); r(x, '#3a2a20', 10, 13, 24, 7);
      r(x, O, 35, 12, 9, 9); r(x, '#cfe8f5', 36, 13, 8, 7); r(x, '#ffffff', 36, 13, 8, 1);
      box(x, 0, 14, 7, 9, p, p.m); for (let i = 0; i < 4; i++) r(x, WAFER.b, 1 + i, 13, 1, 3);
      box(x, 30, 1, 14, 8, p, p.d); led(x, 32, 3); r(x, p.a, 32, 6, 8, 1);
      return { glows: [[10, 13, 24, 7, HOT]] };
    },
    vfurnace(x, W, H, p) {
      shadow(x, W, H); box(x, 2, H - 11, W - 4, 9, p, p.d); led(x, 5, H - 7); r(x, p.a, 12, H - 7, 10, 1);
      const g = [];
      for (const X of [4, 18, 32]) { cyl(x, X, 4, 12, H - 14, p); r(x, O, X + 2, 2, 8, 2); win(x, X + 3, 12, 6, 16); r(x, '#3a2a20', X + 3, 12, 6, 16); g.push([X + 3, 12, 6, 16, HOT]); }
      return { glows: g };
    },
    aligner(x, W, H, p) {
      shadow(x, W, H); box(x, 3, 20, 26, 10, p); led(x, 6, 26);
      r(x, O, 6, 4, 6, 17); r(x, p.b, 7, 5, 4, 15); r(x, p.l, 7, 5, 1, 15);
      box(x, 6, 2, 20, 7, p); r(x, O, 17, 9, 7, 7); r(x, '#5b6672', 18, 9, 5, 6); r(x, YEL, 19, 15, 3, 1);
      disc(x, 20, 21, 5, WAFER);
      return { glows: [[16, 16, 9, 2, YEL]] };
    },
    scanner(x, W, H, p) {
      shadow(x, W, H); box(x, 2, 7, 44, 38, p); r(x, p.d, 3, 30, 42, 1);
      box(x, 9, 1, 18, 7, p, p.m); r(x, p.a, 11, 4, 14, 1);
      win(x, 6, 12, 22, 14); r(x, '#3a3a1a', 6, 12, 22, 14); r(x, O, 15, 13, 4, 8); r(x, '#8f9aa6', 16, 13, 2, 7); disc(x, 17, 23, 3, WAFER);
      box(x, 31, 10, 13, 12, p, p.d); r(x, O, 28, 15, 4, 2); led(x, 33, 12);
      r(x, O, 7, 33, 18, 8); r(x, '#2a3446', 8, 34, 16, 6); disc(x, 16, 37, 3, WAFER);
      r(x, p.a, 30, 34, 12, 1); r(x, p.a, 30, 37, 12, 1);
      return { glows: [[6, 12, 22, 14, YEL], [33, 17, 9, 2, VIO]], led: [4, 42, 40] };
    },
    euv(x, W, H, p) {
      shadow(x, W, H);
      box(x, 24, 8, 54, 48, p); r(x, p.d, 25, 44, 52, 1); r(x, p.a, 25, 12, 52, 2);
      box(x, 36, 1, 30, 8, p, p.m); r(x, p.a, 38, 4, 26, 1);
      disc(x, 14, 36, 13, p); disc(x, 14, 36, 6, p, '#1a1830'); r(x, O, 24, 32, 6, 8); r(x, p.m, 24, 33, 6, 6);
      r(x, O, 2, 14, 10, 12); r(x, p.d, 3, 15, 8, 10); r(x, O, 6, 26, 3, 4); led(x, 4, 17);
      win(x, 32, 20, 22, 14); r(x, '#3a3a1a', 32, 20, 22, 14);
      for (const [a, b] of [[35, 22], [44, 22], [39, 28]]) { r(x, '#9aa7b5', a, b, 6, 3); r(x, '#ffffff', a, b, 6, 1); }
      box(x, 58, 20, 16, 22, p, p.d); r(x, '#2a3446', 60, 23, 12, 10); disc(x, 66, 28, 4, WAFER); led(x, 60, 36);
      r(x, O, 28, 48, 46, 5); for (let i = 30; i < 72; i += 6) r(x, p.m, i, 49, 4, 3);
      return { glows: [[9, 31, 10, 10, VIO], [32, 20, 22, 14, YEL]], spark: [14, 36], led: [26, 57, 50] };
    },
    wetbench(x, W, H, p) {
      shadow(x, W, H); legs(x, W, H, p);
      box(x, 2, 2, 44, 8, p, p.d); for (let i = 6; i < 42; i += 5) r(x, O, i, 5, 3, 2);
      r(x, O, 2, 10, 2, 6); r(x, O, 44, 10, 2, 6);
      box(x, 2, 15, 44, 12, p);
      for (const [X, c] of [[5, '#7ac0f0'], [19, '#e6d98a'], [33, '#bfe9ff']]) { win(x, X, 17, 10, 7); r(x, c, X, 18, 10, 6); r(x, 'rgba(255,255,255,.5)', X, 18, 10, 1); }
      return { drip: [24, 28] };
    },
    plasma(x, W, H, p) {
      shadow(x, W, H); legs(x, W, H, p);
      box(x, 7, 1, 18, 11, p, p.d); led(x, 10, 4); r(x, p.a, 10, 8, 12, 1); r(x, O, 15, 12, 2, 3);
      cyl(x, 5, 14, 22, 24, p); r(x, O, 8, 12, 16, 2); win(x, 10, 20, 12, 10); r(x, '#2a1030', 10, 20, 12, 10);
      r(x, O, 1, 18, 5, 2); r(x, O, 1, 18, 2, 18); r(x, O, 27, 30, 4, 2);
      return { glows: [[10, 20, 12, 10, PINK]], led: [7, 35, 18] };
    },
    implanter(x, W, H, p) {
      shadow(x, W, H);
      box(x, 1, 7, 15, 20, p, p.d); led(x, 4, 10); r(x, '#f2c230', 4, 14, 5, 5); r(x, O, 6, 15, 1, 2); r(x, O, 6, 18, 1, 1);
      hcyl(x, 15, 12, 18, 9, p); disc(x, 38, 17, 9, p, p.a); disc(x, 38, 17, 4, p, p.d);
      box(x, 46, 5, 17, 24, p); win(x, 49, 10, 10, 10); disc(x, 54, 15, 4, WAFER); r(x, p.a, 49, 24, 10, 1);
      r(x, O, 4, 27, 3, 4); r(x, O, 56, 28, 3, 3);
      return { glows: [[16, 16, 16, 1, '#6ab8ff'], [45, 16, 4, 1, '#6ab8ff']], led: [48, 26, 12] };
    },
    cvd(x, W, H, p) {
      shadow(x, W, H); box(x, 3, 22, 26, 8, p, p.d); led(x, 6, 25); r(x, p.a, 14, 25, 10, 1);
      cyl(x, 7, 9, 18, 14, p); for (let i = 0; i < 5; i++) { r(x, O, 8 + i, 8 - i, 16 - i * 2, 1); r(x, p.b, 9 + i, 9 - i, 14 - i * 2, 1); }
      r(x, O, 15, 1, 2, 4); win(x, 11, 12, 10, 8); r(x, '#3a2a20', 11, 12, 10, 8); r(x, O, 1, 14, 6, 2); r(x, O, 25, 17, 6, 2);
      return { glows: [[11, 12, 10, 8, HOT]] };
    },
    cluster(x, W, H, p) {
      shadow(x, W, H);
      const g = [];
      for (const [a, b, w, h] of [[17, 1, 14, 13], [34, 17, 13, 14], [17, 34, 14, 13], [1, 17, 13, 14]]) { box(x, a, b, w, h, p); win(x, a + 4, b + 4, w - 8, h - 8); r(x, '#2a1030', a + 4, b + 4, w - 8, h - 8); g.push([a + 4, b + 4, w - 8, h - 8, a === 17 ? PINK : HOT]); }
      disc(x, 24, 24, 10, p, p.m); disc(x, 24, 24, 3, WAFER);
      return { glows: g, spins: [[24, 24, 6]] };
    },
    cmp(x, W, H, p) {
      shadow(x, W, H); box(x, 2, 9, W - 4, H - 12, p, p.d); led(x, 5, H - 7);
      const sp = [];
      for (let cx = 14; cx < W - 10; cx += 22) {
        disc(x, cx, 18, 9, { o: O, b: '#5a6a7a', l: '#7a8a9a', d: '#3a4a5a' }); disc(x, cx + 2, 17, 4, WAFER);
        box(x, cx - 3, 1, 7, 12, p); r(x, O, cx + 6, 6, 5, 2); r(x, '#e6e6ee', cx + 9, 8, 1, 3);
        sp.push([cx, 18, 6]);
      }
      return { spins: sp };
    },
    prober(x, W, H, p) {
      shadow(x, W, H); box(x, 3, 16, 26, 14, p); led(x, 6, 26);
      disc(x, 14, 18, 6, WAFER); r(x, '#3a7ab8', 11, 16, 1, 5); r(x, '#3a7ab8', 15, 15, 1, 7); r(x, '#3a7ab8', 10, 18, 9, 1);
      box(x, 4, 7, 22, 6, p, p.m); for (let i = 8; i < 22; i += 3) r(x, O, i, 13, 1, 2);
      r(x, O, 12, 0, 6, 8); r(x, '#5b6672', 13, 1, 4, 6);
      r(x, O, 22, 18, 7, 7); r(x, '#10131a', 23, 19, 5, 5); r(x, '#4fd07a', 24, 21, 3, 1); r(x, '#4fd07a', 24, 23, 2, 1);
      return { glows: [[24, 21, 3, 1, '#8dffb0']] };
    },
    packline(x, W, H, p, d) { return FAM.form(x, W, H, p, Object.assign({}, d, { id: 'form4' })); }
  });

  // ------------------------------------------------------------ Artwork: Wafer in allen Prozessstufen, Chips
  const WMAP = ['..mmmmmm..', '.mAAAAAAm.', 'mABABABAAm', 'mAAAAAAAAm', 'mABABABAAm', 'mAAAAAAAAm', 'mABABABAAm', 'mAAAAAAAAm', '.mAAAAAAm.', '..mmmmmm..'];
  const wafer = (a, b) => WMAP.map(row => row.replace(/A/g, a).replace(/B/g, b));
  const WCOL = {
    wafer: 'cw', rawwafer: 'dd', etchedwafer: 'md', w_clean: 'cb', w_ox: 'qb', w_litho: 'or', w_etch: 'vp', w_n: 'gG', w_pn: 'yg',
    w_gate: 'pv', w_via: 'sd', w_plug: 'md', w_metal: 'ny', w_done: 'ln', sicwafer: 'GG', sic_n: 'Gg', sic_metal: 'Gm', ledwafer: 'Bb',
    waferlitho: 'oy', waferetch: 'vb'
  };
  for (const id in WCOL) G.ICONS['x_' + id] = wafer(WCOL[id][0], WCOL[id][1]);
  Object.assign(G.ICONS, {
    x_ingot: ['....mm....', '...mddm...', '..mddddm..', '..mdsddm..', '..mdsddm..', '..mdsddm..', '..mdsddm..', '..mdsddm..', '..mddddm..', '...mmmm...'],
    x_dies: ['..........', '.dd.dd.dd.', '.dy.dy.dy.', '..........', '.dd.dd.dd.', '.dy.dy.dy.', '..........', '.dd.dd.dd.', '.dy.dy.dy.', '..........'],
    x_cpu: ['.m.mm.mm.m', 'mddddddddm', '.dddddddd.', 'mddyyyyddm', 'mddyllyddm', '.ddyllydd.', 'mddyyyyddm', '.dddddddd.', 'mddddddddm', '.m.mm.mm.m'],
    x_memory: ['..........', '..........', 'gggggggggg', 'gddgddgddg', 'gddgddgddg', 'gggggggggg', 'yy.yyyyyyy', '..........', '..........', '..........'],
    x_powerchip: ['..mmmmmm..', '..m.mm.m..', '.dddddddd.', '.dddddddd.', '.ddd..ddd.', '.dddddddd.', '.dddddddd.', '..m.m.m...', '..m.m.m...', '..m.m.m...'],
    x_leds: ['..........', '..b..b..b.', '.bwb.bwb..', '..b..b..b.', '..........', '.b..b..b..', 'bwb.bwb.bw', '.b..b..b..', '..........', '..........'],
    x_server: ['.dddddddd.', '.dggddddd.', '.dddddddd.', '.dbbddddd.', '.dddddddd.', '.dggddddd.', '.dddddddd.', '.dbbddddd.', '.dddddddd.', '.dddddddd.'],
    x_ledlamp: ['...llll...', '..llwwll..', '.llwwllll.', '.llwlllll.', '.llllllll.', '..llllll..', '...llll...', '...mmmm...', '...mmmm...', '....mm....'],
    x_photomask: ['dddddddddd', 'dccccccccd', 'dcddcdddcd', 'dcdccdcdcd', 'dcdcddcdcd', 'dcdddcddcd', 'dccdcdcdcd', 'dcddcdddcd', 'dccccccccd', 'dddddddddd'],
    // Icons der Fab-Verfahren
    oxid: ['....o.....', '...oyo....', '...oyo....', '..oyyyo...', '...ooo....', '..........', '.bbbbbbbb.', '.cccccccc.', '.cccccccc.', '..........'],
    litho: ['...yyyy...', '...yyyy...', '....yy....', '...yyyy...', '..y.yy.y..', '.y..yy..y.', '..........', '.rrrrrrrr.', '.cccccccc.', '..........'],
    etch: ['..g....g..', '..g....g..', '.ggg..ggg.', '.ggg..ggg.', '..........', 'cc.cccc.cc', 'cc.cccc.cc', 'cccccccccc', 'cccccccccc', '..........'],
    dope: ['.p..p..p..', '.p..p..p..', 'ppp.ppp.pp', '.p..p..p..', '..........', 'cccccccccc', 'cpccpccpcc', 'cccccccccc', 'cccccccccc', '..........'],
    depo: ['..........', '.yyyyyyyy.', '..........', '.pppppppp.', '..........', '.bbbbbbbb.', '.cccccccc.', '.cccccccc.', '..........', '..........'],
    cmp: ['...mmmm...', '..mmmmmm..', '...mmmm...', '....mm....', '.dddddddd.', 'dddwdddddd', 'dddddddddd', '.dddddddd.', '..........', '..........']
  });
  G.ICONS.pack = G.ICONS.x_cpu;
  G.ICONS.x_chips = G.ICONS.x_chips || G.ICONS.x_cpu;
})(KAT);

// Prüflabor und PEM-Elektrolyseur
(function (K) {
  'use strict';
  const G = K.gfx, r = G.r, box = G.box, O = G.O, FAM = G.FAM;
  Object.assign(FAM, {
    qc(x, W, H, p) {
      G.shadow(x, W, H); box(x, 2, 17, 28, 13, p); r(x, p.d, 3, 23, 26, 1); r(x, p.a, 5, 26, 8, 1);
      r(x, O, 5, 14, 9, 3); r(x, '#5b6672', 6, 15, 7, 1); r(x, O, 8, 5, 3, 10); r(x, '#8f9aa6', 9, 6, 1, 8); r(x, O, 6, 3, 8, 4); r(x, '#c3ccd6', 7, 4, 6, 2); r(x, O, 11, 9, 4, 2);
      box(x, 17, 4, 12, 11, p, p.d); r(x, '#10131a', 19, 6, 8, 6); for (const [a, b] of [[19, 10], [21, 8], [23, 9], [25, 7]]) r(x, '#4fd07a', a, b, 2, 1);
      r(x, O, 21, 15, 4, 2); r(x, O, 15, 11, 2, 6); r(x, '#6ab8f0', 15, 13, 2, 3);
      return { glows: [[19, 6, 8, 6, '#4fd07a']] };
    },
    pem(x, W, H, p) {
      G.shadow(x, W, H); G.legs(x, W, H, p);
      box(x, 5, 5, 22, 5, p, p.m); box(x, 5, 36, 22, 5, p, p.m);
      for (let yy = 10; yy < 36; yy += 2) { r(x, O, 7, yy, 18, 2); r(x, (yy / 2) % 2 ? '#6ab8f0' : '#dfe5ec', 8, yy, 16, 1); }
      r(x, O, 6, 5, 2, 36); r(x, O, 24, 5, 2, 36);
      r(x, O, 0, 30, 6, 3); r(x, '#3a8fd0', 0, 31, 5, 1); r(x, O, 26, 12, 6, 3); r(x, '#e8f4ff', 27, 13, 5, 1); r(x, O, 13, 0, 5, 6); r(x, p.a, 14, 1, 3, 4);
      return { glows: [[8, 10, 16, 26, '#6ab8f0']], led: [7, 42, 18] };
    }
  });
})(KAT);
