// KATalyst – Start, Hauptschleife, Eingaben
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const G = K.game, F = K.factory, U = K.ui;
  const canvas = document.getElementById('scene'), ctx = canvas.getContext('2d');
  const stage = document.getElementById('stage');
  const views = { lab: K.lab, factory: K.factoryView, fab: K.fabView };
  const params = new URLSearchParams(location.search);
  const demo = params.get('demo');
  let scale = 3, last = 0, acc = 0, hudT = 0, panelT = 0, saveT = 0, achT = 0, time = 0, mouseDown = false;

  K._frame = frame; // für tests/selftest.js
  K.view = 'lab';
  K.setView = function (v) {
    if (views[K.view].leave) views[K.view].leave();
    K.view = v;
    views[v].enter();
    K.resize();
    U.hud();
    K.music.setScene(v === 'fab' ? 'factory' : v);
  };
  K.refreshPanels = function () { const v = views[K.view]; if (v.renderPanels) v.renderPanels(); if (U.modalOpen()) U.renderModal(); };
  K.resize = function () {
    const w = stage.clientWidth, h = stage.clientHeight, v = views[K.view];
    scale = v.scale(w, h);
    canvas.width = Math.ceil(w / scale); canvas.height = Math.ceil(h / scale);
    canvas.style.width = canvas.width * scale + 'px'; canvas.style.height = canvas.height * scale + 'px';
    ctx.imageSmoothingEnabled = false;
    v.resize(canvas.width, canvas.height);
    if (K.state) v.draw(ctx, time); // sofort neu zeichnen (Canvas wird beim Skalieren geleert)
  };

  function frame(now) {
    if (!K.manualLoop) requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    last = now; time += dt; K.clock = time;
    const st = K.state;
    acc += dt * st.speed;
    let n = 0;
    while (acc >= 0.25 && n++ < 10) { F.tick(0.25); G.tickMarket(0.25); G.tickQuality(0.25); st.time += 0.25; acc -= 0.25; }
    if (acc > 1) acc = 0;
    const v = views[K.view];
    v.update(dt);
    v.draw(ctx, time);
    hudT += dt; if (hudT > 0.25) { U.hud(hudT); hudT = 0; }
    panelT += dt; if (panelT > 2 && !mouseDown) { panelT = 0; if (K.view === 'lab') K.lab.renderPanels(); if (U.modalOpen() && !document.querySelector('#modal :focus')) U.renderModal(); }
    achT += dt; if (achT > 1) { achT = 0; G.checkAchievements(); }
    saveT += dt; if (saveT > 10 && !demo) { saveT = 0; G.save(); }
  }

  function pos(e) { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) / scale, (e.clientY - b.top) / scale]; }
  function pointer(type, e) {
    const v = views[K.view], [x, y] = pos(e);
    if (v.pointer) v.pointer(type, x, y, e);
    else if (type === 'down' && e.button === 0) v.click(x, y);
    if (v.hover) canvas.style.cursor = v.hover(x, y);
  }

  function setupDemo() {
    const st = K.state = G.newState();
    st.level = 6; st.money = 1e12; st.tutorial = 9;
    for (const t of K.LAB_TOOLS) st.tools[t.id] = 1;
    st.upgrades = demo === 'lab0' ? {} : { vessel2: 1, shield: 1, hood: 1 };
    if (demo === 'lab2') Object.assign(st.upgrades, { modern: 1, vessel3: 1, stirrer: 1, tlc: 1, hplc: 1, nmr: 1 });
    for (const id of ['h2o', 'na_cl', 'sugar', 'ethanol', 'naoh', 'cl2', 'h2so4', 'cu_so4', 'aspirin', 'tnt', 'pe', 'nh3', 'mauve', 'sulfur', 'insulin', 'glass', 'fe2o3', 'hno3']) { st.known[id] = 1; st.inv[id] = 12; }
    st.vessel = { cu_so4: 2, h2o: 3, ethanol: 2, cl2: 1 };
    st.cats = [{ name: 'Mieze', coat: 'orange' }, { name: 'Bunsen', coat: 'black' }, { name: 'Curie', coat: 'grey' }, { name: 'Mol', coat: 'tuxedo' }, { name: 'Pipette', coat: 'calico' }, { name: 'Kolben', coat: 'siam' }, { name: 'Lise', coat: 'white' }];
    for (const id of ['ferment:h2o+sugar+yeast', 'distill:mash', 'electro:h2o+na_cl', 'heat:nitrating+toluene', 'distill:crude', 'furnace:ca_co3', 'chroma:insraw', 'ferment:ecoli+medium', 'filter:insbroth', 'pressure:fe+h2+n2']) st.rx[id] = 1;
    st.land = 2;
    const P = (t, x, y, rx, sub) => { const m = F.place(t, x, y); if (rx) F.setRecipe(m, rx); if (sub) m.sub = sub; return m; };
    const a = P('import1', 1, 1, null, 'sugar'), b = P('import1', 1, 4, null, 'h2o'), c = P('ferment1', 5, 2, 'ferment:h2o+sugar+yeast'), d = P('still1', 9, 2, 'distill:mash'), e = P('export1', 13, 2);
    F.link(a, c); F.link(b, c); F.link(c, d); F.link(d, e);
    const i2 = P('import2', 1, 8, null, 'crude'), s3 = P('still3', 6, 7, 'distill:crude'), t2 = P('tank2', 11, 7), t3 = P('tank3', 11, 10), e2 = P('export2', 16, 8);
    F.link(i2, s3); F.link(s3, t2).sub = 'naphtha'; F.link(s3, t3).sub = 'diesel'; F.link(s3, e2).sub = 'bitumen'; F.link(t2, e2); F.link(t3, e2);
    const r4 = P('reactor4', 21, 1, 'heat:nitrating+toluene'); r4.inb = { nitrating: 400, toluene: 400 }; P('cooler1', 25, 1); const t1 = P('tank1', 25, 4); F.link(r4, t1).sub = 'tnt';
    const el = P('electro2', 21, 6, 'electro:h2o+na_cl'); el.inb = { h2o: 1e4, na_cl: 1e4 }; const sc = P('scrubber1', 26, 6); F.link(el, sc).sub = 'cl2'; const fl = P('flare1', 29, 6); F.link(el, fl).sub = 'h2';
    P('reactor5', 31, 1, 'pressure:fe+h2+n2'); P('furnace1', 16, 12, 'furnace:ca_co3').inb = { ca_co3: 1e4 }; P('furnace2', 19, 12); P('furnace3', 24, 12);
    P('ferment3', 29, 10, 'ferment:ecoli+medium').inb = { medium: 1e5 }; P('chroma2', 34, 10, 'chroma:insraw').inb = { insraw: 1e4 }; P('filter2', 34, 14, 'filter:insbroth').inb = { insbroth: 1e4 }; P('filter1', 37, 14);
    P('tank4', 37, 1); P('reactor1', 1, 13); P('reactor2', 4, 13); P('reactor3', 7, 13); P('cattree', 10, 14); P('cooler2', 37, 6); P('still2', 13, 13); P('export3', 1, 17); P('import3', 6, 17); P('electro1', 10, 17); P('chroma1', 13, 18); P('ferment2', 16, 16); P('scrubber2', 19, 16); P('electro3', 23, 16); P('cooler3', 29, 15);
    P('blast', 1, 21); P('gasometer', 5, 22).out = { h2: 2600 }; P('silo', 9, 22); P('mill2', 12, 23); P('dryer3', 16, 21); P('evap3', 20, 21); P('form4', 24, 22); P('wwtp', 30, 22); P('firestation', 35, 23); P('cathouse', 39, 23);
    P('arc2', 34, 19); P('uv3', 38, 19); P('photobio', 40, 10); P('well', 41, 14); P('tube', 40, 16); P('lamp', 43, 23); P('flowers', 38, 23); P('flowers', 38, 24);
    for (const m of st.machines) if (m.type === 'gasometer') m.sub = 'h2';
    if (demo === 'factory-pharma') { // Demo: Pharma-Halle mit Wirkstoff-, Tabletten- und Sterillinie (?demo=factory-pharma)
      st.land = 3;
      for (const id of ['tablet:metformin+starch', 'steril:atropine+saline', 'crystal:metformin']) st.rx[id] = 1;
      const api = P('import1', 44, 1, null, 'metformin'); api.out = { metformin: 20 };
      const k1 = P('pharmacryst', 47, 0, '@purify'), tp = P('rotary', 50, 1, 'tablet:metformin+starch'), qc = P('qc_hplc', 54, 1), ex = P('export2', 57, 1);
      const st1 = P('import1', 44, 5, null, 'starch'); F.link(api, k1); F.link(k1, tp); F.link(st1, tp); F.link(tp, qc); F.link(qc, ex);
      tp.inb = { metformin: 200, starch: 200 }; k1.inb = { metformin: 100 };
      const iso = P('isolator', 47, 7, 'steril:atropine+saline'); iso.inb = { atropine: 200, saline: 200 };
      const x = 44; let y = 11;
      for (const row of [['pillmachine', 'coatpan', 'exzenter', 'ampfill', 'capsfill', 'kilolab', 'glasslined'], ['sterilline', 'jetmill', 'fbd', 'hplcprep', 'scco2', 'tff'], ['tabline', 'bfs', 'tank_ss']]) {
        let xx = x, hh = 0; for (const t of row) { const d = K.MACHINES[t]; if (xx + d.w > 60) break; P(t, xx, y); xx += d.w + 1; hh = Math.max(hh, d.h); } y += hh + 1;
      }
      for (const t of ['kilolab', 'glasslined', 'coolpond', 'firepump', 'nutsche', 'percolator', 'edgemill', 'dryloft', 'diaphragm', 'gradier', 'shaftkiln', 'coffey', 'downs', 'deeptank', 'groundflare', 'venturi', 'firestation2', 'ebfurnace', 'plasmagas', 'mvr', 'dwc', 'beltfilter', 'rollermill', 'truckin', 'truckout']) {
        const d = K.MACHINES[t]; for (let yy = 26; yy < 34 - d.h + 1; yy++) { let ok = false; for (let xx = 0; xx <= 60 - d.w; xx++) if (F.canPlace(t, xx, yy)) { P(t, xx, yy); ok = true; break; } if (ok) break; }
      }
    }
    // Demo-Reinraum (?demo=fab)
    st.fab = { owned: true, land: 2, node: 3 };
    const Q = (t, x, y, rx) => { const m = F.place(t, x, y, 'fab'); if (rx && m) { m.rx = rx; m.cat = (K.chem.byId(rx) || {}).cat || null; } return m; };
    Q('fab_in', 1, 1).sub = 'wafer'; Q('fab_in', 1, 4).sub = 'photoresist'; Q('foup', 1, 7); Q('gascab', 1, 10); Q('fab_in2', 1, 13);
    Q('ffu', 5, 8); Q('ffu2', 16, 8); Q('upwplant', 4, 15);
    const e1 = Q('etch1', 5, 1, 'etch:sc1+sc2+wafer'); e1.inb = { wafer: 1e4, sc1: 1e4, sc2: 1e4 };
    const o1 = Q('oxid1', 9, 1, 'oxid:o2+w_clean'); o1.inb = { w_clean: 1e4, o2: 1e4 };
    const l1 = Q('litho1', 13, 1, 'litho:photomask+photoresist+tmah+w_ox'); l1.inb = { w_ox: 1e4, photoresist: 1e4, tmah: 1e4 };
    const l2 = Q('litho2', 16, 1, 'litho:photomask+photoresist+tmah+w_ox'); l2.inb = { w_ox: 1e4, photoresist: 1e4, tmah: 1e4 };
    const p2 = Q('etch2', 20, 1, 'etch:sf6+w_litho'); p2.inb = { w_litho: 1e4, sf6: 1e4 };
    const d1 = Q('dope1', 23, 1, 'dope:ph3+w_etch'); d1.inb = { w_etch: 1e4, ph3: 1e4 };
    const d2 = Q('dope2', 27, 1, 'dope:bf3+w_n'); d2.inb = { w_n: 1e4, bf3: 1e4 };
    const c1 = Q('depo1', 9, 4, 'depo:nh3+sih4+w_pn'); c1.inb = { w_pn: 1e4, sih4: 1e4, nh3: 1e4 };
    const c2 = Q('depo2', 23, 4, 'depo:cu+w_plug'); c2.inb = { w_plug: 1e4, cu: 1e4 };
    const m1 = Q('cmp1', 9, 12, 'cmp:slurry+upw+w_metal'); m1.inb = { w_metal: 1e4, slurry: 1e4, upw: 1e4 };
    Q('cmp2', 13, 12); Q('oxid2', 27, 4); Q('litho3', 27, 8);
    const k1 = Q('pack1', 18, 13, 'pack:w_done'); k1.inb = { w_done: 1e4 };
    Q('pack2', 21, 13, 'pack:au+dies+epoxy').inb = { dies: 1e4, au: 1e4, epoxy: 1e4 };
    Q('fab_out', 27, 13); Q('fab_out2', 30, 13); Q('scrubber1', 30, 16); Q('cattree', 14, 17); Q('cathouse', 16, 17); Q('tank2', 8, 8);
    F.link(e1, o1); F.link(o1, l1); F.link(l1, p2); F.link(p2, d1); F.link(d1, d2);
    st.money = 2345678;
  }

  function init() {
    if (demo) setupDemo(); else G.start();
    U.init();
    window.addEventListener('resize', K.resize);
    if (window.ResizeObserver) new ResizeObserver(() => K.resize()).observe(stage);
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    for (const ev of ['mousedown', 'keydown']) window.addEventListener(ev, () => K.music.kick(), { once: true }); // Musik darf erst nach einer Eingabe starten
    canvas.addEventListener('mousedown', e => { mouseDown = true; pointer('down', e); });
    window.addEventListener('mousemove', e => { if (e.target === canvas || mouseDown) pointer('move', e); });
    window.addEventListener('mouseup', e => { if (mouseDown) pointer('up', e); mouseDown = false; });
    canvas.addEventListener('mouseleave', e => { if (!mouseDown) pointer('leave', e); });
    canvas.addEventListener('wheel', e => { e.preventDefault(); pointer('wheel', e); }, { passive: false });
    window.addEventListener('keydown', e => { if (/INPUT|SELECT/.test(e.target.tagName) || U.modalOpen()) return; const v = views[K.view]; if (v.key) v.key(e, true); });
    window.addEventListener('keyup', e => { const v = views[K.view]; if (v.key) v.key(e, false); });
    window.addEventListener('beforeunload', () => { if (!demo) G.save(); });
    K.on('reset', () => K.setView('lab'));
    K.view = demo && demo.startsWith('fab') ? 'fab' : demo && demo.startsWith('fac') ? 'factory' : 'lab';
    if (params.has('night')) K.state.time = K.DAY_LENGTH * 0.75; // Demo/Test: Nachtansicht
    K.music.setScene(K.view === 'fab' ? 'factory' : K.view);
    views[K.view].enter();
    U.hud();
    if (demo && params.get('modal')) { G.checkAchievements(); U.openModal(params.get('modal')); const tb = document.querySelector('#modal [data-act="tab"][data-id="' + params.get('tab') + '"]'); if (tb) tb.click(); }
    if (params.has('selftest')) { const s = document.createElement('script'); s.src = 'tests/selftest.js'; document.body.appendChild(s); }
    const go = () => { K.resize(); requestAnimationFrame(frame); };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go, go);
  }
  init();
})(KAT);
