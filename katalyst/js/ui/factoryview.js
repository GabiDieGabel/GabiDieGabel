// KATalyst – Fabrikansicht: Bauen, Verrohren, Überwachen
// make(SITE) erzeugt eine Ansicht für einen Standort: 'main' = Werk (K.factoryView), 'fab' = Reinraum der Chipfabrik (K.fabView).
// Beide teilen sich die Simulation (K.factory); Maschinen tragen ihren Standort in m.site.
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const SUBS = K.SUBS, MD = K.MACHINES, G = K.game, F = K.factory, U = K.ui, r = K.gfx.r, O = K.gfx.O, T = 16;
  const esc = U.esc, ico = U.ico, pic = U.pic;
  function make(SITE) {
  const FAB = SITE === 'fab';
  const land = () => F.land(SITE), machineAt = (x, y) => F['machineAt'](x, y, SITE);
  const mine = () => K.state.machines.filter(m => (m.site || 'main') === SITE);
  const GROUPS = () => FAB ? K.FAB_GROUPS : K.BUILD_GROUPS;
  const fx = K.fx.makeSystem();
  let W = 480, H = 270, zoom = 0;
  const cam = { x: 176, y: 112 };
  let tool = { mode: 'select', type: null }, selId = null, pipeFrom = null, pipeVia = [], group = 0;
  let mouse = { x: 0, y: 0, in: false }, drag = null, keys = {}, dynT = 0, insKey = '';
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995; h = (h ^ (h >> 13)) * 1274126177; return ((h ^ (h >> 16)) >>> 0) / 4294967296; };
  const WARN = /fehlt|voll|kein|ÜBER|INSTABIL|nicht|REAGIERT|Gemisch|Ausschuss/;
  const sel = () => selId ? F.byId(selId) : null;

  const cats = K.cats.makeSet({
    fx, suit: FAB, // im Reinraum tragen die Katzen Schutzanzug
    spot() {
      const [LW, LH] = land(), st = K.state;
      const trees = mine().filter(m => MD[m.type].perch);
      if (trees.length && Math.random() < 0.35) { const m = trees[Math.random() * trees.length | 0]; const w = MD[m.type].w; return { x: m.x * T + w * 8, y: m.y * T + (w > 1 ? 9 : 3), perch: true }; }
      for (let i = 0; i < 12; i++) { const x = Math.random() * LW | 0, y = Math.random() * LH | 0; if (!machineAt(x, y)) return { x: x * T + 8, y: y * T + 13 }; }
      return { x: Math.random() * LW * T, y: LH * T + 10 };
    },
    exit(c) { const [LW] = land(); return { x: c.x < LW * T / 2 ? -50 : LW * T + 50, y: c.y }; }
  });

  K.on('boom', b => {
    if ((b.site || 'main') !== SITE) return;
    const px = b.x * T, py = b.y * T, power = Math.min(3, 1 + b.r / 4);
    fx.explosion(px, py, power);
    K.sfx('boom');
    cats.scare(px, py, (b.r + 6) * T);
    K.toast(b.name + ' explodiert! (' + b.reason + ') – Die Katzen sind rechtzeitig geflüchtet.', 'bad', 'boom');
    if (selId && !F.byId(selId)) selId = null;
    insKey = '';
  });
  K.on('reset', () => { zoom = 0; selId = null; pipeFrom = null; insKey = ''; cats.list.length = 0; });

  const toWorld = (px, py) => [px + cam.x - W / 2, py + cam.y - H / 2];
  const center = m => { const d = MD[m.type]; return [(m.x + d.w / 2) * T, (m.y + d.h / 2) * T]; };

  // ------------------------------------------------------------ Zeichnen
  // Reinraum: Doppelboden mit Lochplatten, weiße Wände mit Gelblicht-Fenstern, draußen der Grauraum
  function drawFabFloor(x, x0, y0) {
    const [LW, LH] = land();
    r(x, '#2a2f3c', 0, 0, W, H);
    const tx0 = Math.floor(x0 / T), ty0 = Math.floor(y0 / T), tx1 = Math.ceil((x0 + W) / T), ty1 = Math.ceil((y0 + H) / T);
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const X = tx * T - x0, Y = ty * T - y0;
      if (tx >= 0 && ty >= 0 && tx < LW && ty < LH) {
        r(x, (tx + ty) % 2 ? '#e4eaf1' : '#dce3ec', X, Y, T, T); r(x, '#c3cedb', X, Y, T, 1); r(x, '#c3cedb', X, Y, 1, T);
        if ((tx + ty) % 3 === 0) for (let j = 4; j < 14; j += 4) for (let i = 4; i < 14; i += 4) r(x, '#b3bfce', X + i, Y + j, 1, 1);
      } else if ((((tx + ty * 3) % 7) + 7) % 7 === 0) r(x, '#323848', X + 2, Y + 6, 12, 1);
    }
    const fx0 = -x0, fy0 = -y0, fw = LW * T, fh = LH * T;
    r(x, O, fx0 - 6, fy0 - 14, fw + 12, 14); r(x, '#aebccb', fx0 - 5, fy0 - 13, fw + 10, 12); r(x, '#dfe6ee', fx0 - 5, fy0 - 13, fw + 10, 2); r(x, '#3fc1ff', fx0 - 5, fy0 - 3, fw + 10, 1);
    for (let i = 10; i < fw - 20; i += 44) { r(x, O, fx0 + i, fy0 - 10, 18, 6); r(x, '#f2e23c', fx0 + i + 1, fy0 - 9, 16, 4); }
    r(x, O, fx0 - 6, fy0, 6, fh + 6); r(x, '#aebccb', fx0 - 5, fy0, 4, fh + 5); r(x, O, fx0 + fw, fy0, 6, fh + 6); r(x, '#aebccb', fx0 + fw + 1, fy0, 4, fh + 5);
    r(x, O, fx0 - 6, fy0 + fh, fw + 12, 6); r(x, '#8a99ab', fx0 - 5, fy0 + fh + 1, fw + 10, 4);
    r(x, O, fx0 + fw / 2 - 12, fy0 + fh, 24, 6); r(x, '#3fc1ff', fx0 + fw / 2 - 11, fy0 + fh + 1, 22, 4); // Luftschleuse
    if (!K.state.fab.owned) r(x, 'rgba(20,22,34,.72)', 0, 0, W, H);
  }

  // Seitenleiste des Reinraums, wenn nichts ausgewählt ist: Bau, Technologieknoten, Ausbau
  function fabPanel() {
    const st = K.state, fb = st.fab;
    if (!fb.owned) {
      return '<h2>CHIPFABRIK</h2><div class="scroll"><div class="pad">Ein eigener Standort: der <span class="accent">Reinraum</span>. Hier werden aus Silicium-Wafern in über einem Dutzend Schritten Prozessoren, Speicher, Leistungshalbleiter und LEDs.</div>' +
        '<div class="pad dim">Du brauchst dafür Wafer, Fotolack, Entwickler, Fotomasken, Reinigungslösungen, Dotiergase mit Phosphor und Bor, Silan, Wolframhexafluorid, Kupfer und Gold. Stelle sie im Werk her und lagere sie über eine Verkaufsrampe im Modus „Einlagern“ ein – die Materialschleuse holt sie aus dem Lager.</div><div class="btnrow">' +
        (st.level >= K.FAB.tier ? '<button class="good" data-i="fabbuy" ' + (st.money < K.FAB.cost ? 'disabled' : '') + '>Reinraum bauen · ' + K.fmt(K.FAB.cost) + ' $</button>' : '<button disabled>' + pic('lock') + ' ab Stufe ' + K.FAB.tier + '</button>') + '</div></div>';
    }
    const [LW, LH] = land(), node = K.FAB.nodes[fb.node], next = K.FAB.nodes[fb.node + 1], nl = K.FAB.land[fb.land + 1];
    let h = '<h2>CHIPFABRIK</h2><div class="scroll"><div class="kv"><span>Maschinen</span><span>' + mine().length + '</span></div><div class="kv"><span>Reinraum</span><span>' + LW + ' × ' + LH + '</span></div>';
    h += '<h3>Technologieknoten</h3><div class="kv"><span>Strukturgröße</span><span class="gold">' + node.name + '</span></div><div class="kv"><span>Chips pro Wafer</span><span class="accent">× ' + node.mult + '</span></div><div class="pad dim">' + esc(node.d) + '</div>';
    if (next) h += '<div class="pad" style="padding-top:0">Nächster Knoten: <span class="gold">' + next.name + '</span> (× ' + next.mult + ')' + (next.need ? '<br><span class="dim">benötigt: ' + esc(MD[next.need].name) + '</span>' : '') + '</div><div class="btnrow"><button class="good" data-i="fabnode" ' + (st.money < next.cost ? 'disabled' : '') + '>Erforschen · ' + K.fmt(next.cost) + ' $</button></div>';
    else h += '<div class="pad good">Kleiner geht es nicht.</div>';
    h += '<h3>Ausbau</h3>' + (nl ? '<div class="btnrow"><button data-i="fabland" ' + (st.money < nl[2] ? 'disabled' : '') + '>Auf ' + nl[0] + ' × ' + nl[1] + ' · ' + K.fmt(nl[2]) + ' $</button></div>' : '<div class="pad good">Maximale Größe erreicht.</div>');
    h += '<h3>Ablauf (CMOS)</h3><div class="pad dim">Wafer → RCA-Reinigung → Oxidieren → Belichten (mit Fotomaske) → Plasmaätzen → Phosphor-Dotierung → Bor-Dotierung → CVD → Kontaktlöcher → Wolfram → Kupfer → Polieren → Testen &amp; Sägen → Bonden.<br><br><span class="bad">Achtung:</span> Prozessmaschinen brauchen eine <span class="accent">Filter-Fan-Unit</span> in Reichweite, sonst laufen sie nur mit 40 %.</div><h3>Meldungen</h3><div id="i-dyn"></div></div>';
    return h;
  }

  function drawGround(x, x0, y0) {
    if (FAB) return drawFabFloor(x, x0, y0);
    const [LW, LH] = land();
    const tx0 = Math.floor(x0 / T), ty0 = Math.floor(y0 / T), tx1 = Math.ceil((x0 + W) / T), ty1 = Math.ceil((y0 + H) / T);
    r(x, '#4f9a4c', 0, 0, W, H);
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const X = tx * T - x0, Y = ty * T - y0, h = hash(tx, ty);
      if (tx >= 0 && ty >= 0 && tx < LW && ty < LH) {
        r(x, (tx + ty) % 2 ? '#8b8d97' : '#878993', X, Y, T, T);
        r(x, '#7b7d87', X, Y, T, 1); r(x, '#7b7d87', X, Y, 1, T);
        if (h < 0.08) r(x, '#74767f', X + 3 + h * 90, Y + 5, 4, 2); else if (h > 0.95) r(x, '#9a9ca6', X + 6, Y + 9, 3, 1);
      } else {
        if (h < 0.3) { r(x, '#5fae58', X + (h * 40 | 0) % 13, Y + (h * 170 | 0) % 13, 2, 1); r(x, '#448a44', X + (h * 90 | 0) % 12, Y + (h * 310 | 0) % 12, 1, 2); }
        if (h > 0.93) { const c = ['#ffe36a', '#ff9ab8', '#ffffff'][(h * 1000 | 0) % 3]; r(x, c, X + 6, Y + 6, 2, 2); r(x, '#448a44', X + 7, Y + 8, 1, 2); }
        const far = tx < -1 || ty < -1 || tx > LW || ty > LH;
        if (far && h > 0.62 && h < 0.7) { r(x, 'rgba(0,0,0,.2)', X + 2, Y + 13, 12, 2); r(x, '#5a3f28', X + 7, Y + 8, 2, 6); r(x, O, X + 2, Y - 6, 12, 14); r(x, '#2f7a3a', X + 3, Y - 5, 10, 12); r(x, '#3f9a4a', X + 4, Y - 4, 5, 5); r(x, '#256530', X + 9, Y + 2, 4, 5); }
      }
    }
    // Zaun und Warnstreifen
    const fx0 = -x0, fy0 = -y0, fw = LW * T, fh = LH * T;
    for (let i = 0; i < fw; i += 8) { r(x, (i / 8) % 2 ? '#f2c230' : '#2a2a30', fx0 + i, fy0, 8, 2); r(x, (i / 8) % 2 ? '#f2c230' : '#2a2a30', fx0 + i, fy0 + fh - 2, 8, 2); }
    for (let j = 0; j < fh; j += 8) { r(x, (j / 8) % 2 ? '#f2c230' : '#2a2a30', fx0, fy0 + j, 2, 8); r(x, (j / 8) % 2 ? '#f2c230' : '#2a2a30', fx0 + fw - 2, fy0 + j, 2, 8); }
    for (let i = 0; i <= fw; i += T) { r(x, O, fx0 + i - 1, fy0 - 6, 3, 7); r(x, '#c3ccd6', fx0 + i, fy0 - 5, 1, 5); }
    r(x, '#5b6672', fx0, fy0 - 4, fw, 1); r(x, '#5b6672', fx0, fy0 - 2, fw, 1);
  }

  // Leitungsverlauf: Start → optionale Knickpunkte (Kachelkoordinaten, link.via) → Ziel.
  // Zwischen zwei Punkten läuft die Leitung immer erst waagrecht, dann senkrecht.
  function polyline(pts) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) { const [px, py] = out[out.length - 1], [qx, qy] = pts[i]; if (qx !== px && qy !== py) out.push([qx, py]); out.push([qx, qy]); }
    return out;
  }
  const viaPts = via => (via || []).map(([tx, ty]) => [tx * T + 8, ty * T + 8]);
  function pipePath(a, b, via) { return polyline([center(a), ...viaPts(via), center(b)]); }
  function drawPipes(x, x0, y0, t) {
    const st = K.state, by = {};
    for (const m of mine()) by[m.id] = m;
    const s = sel();
    for (const pass of [0, 1]) for (const l of st.links) {
      const a = by[l.from], b = by[l.to]; if (!a || !b) continue;
      const p = pipePath(a, b, l.via), hot = s && (l.from === s.id || l.to === s.id);
      const col = l.last ? SUBS[l.last].color : l.sub ? SUBS[l.sub].color : '#6b7280';
      for (let i = 0; i < p.length - 1; i++) {
        const [x1, y1] = p[i], [x2, y2] = p[i + 1];
        const X = Math.min(x1, x2) - x0, Y = Math.min(y1, y2) - y0, w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
        if (pass === 0) r(x, hot ? '#ffffff' : O, X - 2, Y - 2, w + 4, h + 4);
        else { r(x, '#4b5563', X - 1, Y - 1, w + 2, h + 2); r(x, col, X, Y, Math.max(1, w), Math.max(1, h)); }
      }
      if (pass === 1 && l.act > 0.15) {
        let d = (t * 28) % 14;
        for (let i = 0; i < p.length - 1; i++) {
          const [x1, y1] = p[i], [x2, y2] = p[i + 1], len = Math.abs(x2 - x1) + Math.abs(y2 - y1);
          for (; d < len; d += 14) r(x, '#ffffff', x1 + Math.sign(x2 - x1) * d - x0 - 1, y1 + Math.sign(y2 - y1) * d - y0 - 1, 2, 2);
          d -= len;
        }
      }
    }
  }

  // Nacht: Abdunkeln und warme Lichtinseln um laufende Maschinen und Laternen
  function glow(x, cx, cy, R) {
    for (let k = 1; k <= 3; k++) { const rr = R * k / 3 | 0; for (let dy = -rr; dy <= rr; dy++) { const hw = Math.sqrt(rr * rr - dy * dy) | 0; x.fillRect(cx - hw, cy + dy, hw * 2, 1); } }
  }
  function drawNight(x, x0, y0) {
    const dark = FAB ? 0 : K.daylight().dark; // der Reinraum ist immer beleuchtet
    if (dark <= 0.01) return;
    r(x, 'rgba(8,12,44,' + (0.6 * dark).toFixed(3) + ')', 0, 0, W, H);
    x.globalCompositeOperation = 'lighter';
    for (const m of mine()) {
      const d = MD[m.type], cx = (m.x + d.w / 2) * T - x0, cy = (m.y + d.h / 2) * T - y0;
      if (cx < -70 || cy < -70 || cx > W + 70 || cy > H + 70) continue;
      if (m.type === 'lamp') { x.globalAlpha = 0.13 * dark; x.fillStyle = '#ffd98a'; glow(x, cx | 0, (cy | 0) + 2, 40); }
      else if (d.fam !== 'deco' && m.on) { x.globalAlpha = (m.act > 0.05 ? 0.09 : 0.04) * dark; x.fillStyle = m.act > 0.05 ? '#ffc070' : '#8090c0'; glow(x, cx | 0, cy | 0, 8 + Math.max(d.w, d.h) * 7); }
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }

  function spawnFx(m, d, dt) {
    const meta = K.gfx.machine(m.type).meta, X = m.x * T, Y = m.y * T;
    const on = m.act > 0.05;
    if (on && meta.smoke && Math.random() < dt * 6) fx.smoke(X + meta.smoke[0], Y + meta.smoke[1], '#6a6a72', 1, 1);
    if (on && meta.steam && Math.random() < dt * (d.fam === 'cooler' ? 8 : 4)) fx.smoke(X + meta.steam[0], Y + meta.steam[1], '#f4f8fb', 1, d.w * 3);
    if (m.ventT > 0 && m.vent && Math.random() < dt * 14) fx.smoke(X + d.w * 8, Y + 2, SUBS[m.vent].color, 1, 4);
    if (m.temp > 0.3 && Math.random() < dt * 20 * m.temp) fx.smoke(X + Math.random() * d.w * T, Y + 4, m.temp > 0.7 ? '#ff7a3c' : '#d8d8de', 1, 2);
    if (m.hp < 0.6 && Math.random() < dt * 4) fx.smoke(X + Math.random() * d.w * T, Y + 6, '#3a3a40', 1, 2);
    if ((m.fill || 0) > 1 && Math.random() < dt * 16) fx.smoke(X + (Math.random() < 0.5 ? 0 : d.w * T), Y + 6, '#ffffff', 1, 1);
  }

  function drawMachines(x, x0, y0, t) {
    const st = K.state, list = mine().sort((a, b) => (a.y + MD[a.type].h) - (b.y + MD[b.type].h));
    const s = sel();
    for (const m of list) {
      const d = MD[m.type], X = m.x * T - x0, Y = m.y * T - y0, w = d.w * T, h = d.h * T;
      if (X > W || Y > H || X + w < 0 || Y + h < -8) continue;
      const shake = (m.temp > 0.6 || (m.fill || 0) > 1.15) ? Math.round(Math.sin(t * 50 + m.id)) : 0;
      x.drawImage(K.gfx.machine(m.type), X + shake, Y);
      K.gfx.overlay(x, m, d, X + shake, Y, t);
      if (m.hp < 0.999) { const n = Math.ceil((1 - m.hp) * 6); for (let i = 0; i < n; i++) { const hx = hash(m.id, i) * (w - 6) | 0, hy = hash(i, m.id) * (h - 8) | 0; r(x, O, X + 2 + hx, Y + 3 + hy, 3, 1); r(x, O, X + 3 + hx, Y + 4 + hy, 1, 2); } }
      if (!m.on) r(x, 'rgba(10,10,20,.45)', X, Y, w, h);
      if (WARN.test(m.status) && m.on) {
        const danger = /ÜBER|INSTABIL|REAGIERT/.test(m.status);
        if (!danger || (t * 5 | 0) % 2) { const ix = X + w / 2 - 3 | 0, iy = Y - 9; r(x, O, ix - 1, iy - 1, 8, 9); r(x, danger ? '#ff3b3b' : '#f2c230', ix, iy, 6, 7); r(x, O, ix + 2, iy + 1, 2, 3); r(x, O, ix + 2, iy + 5, 2, 1); }
      }
      if (s === m || (pipeFrom && pipeFrom === m.id)) {
        const c = pipeFrom === m.id ? '#3fc1ff' : '#ffffff';
        for (const [a, b] of [[0, 0], [w - 4, 0], [0, h - 4], [w - 4, h - 4]]) { r(x, c, X + a - 1, Y + b - 1 + (b ? 4 : 0), 6, 1); r(x, c, X + a - 1 + (a ? 5 : 0), Y + b - 1, 1, 6); }
      }
    }
  }

  function drawRange(x, x0, y0, type, tx, ty) {
    const d = MD[type]; if (!d.range) return;
    const X = (tx - d.range) * T - x0, Y = (ty - d.range) * T - y0, w = (d.w + d.range * 2) * T, h = (d.h + d.range * 2) * T;
    r(x, 'rgba(63,193,255,.12)', X, Y, w, h);
    x.strokeStyle = '#3fc1ff'; x.lineWidth = 1; x.setLineDash([3, 3]); x.strokeRect(X + 0.5, Y + 0.5, w - 1, h - 1); x.setLineDash([]);
  }

  const ghostTile = () => { const d = MD[tool.type], [wx, wy] = toWorld(mouse.x, mouse.y); return [Math.round(wx / T - d.w / 2), Math.round(wy / T - d.h / 2)]; };

  // ------------------------------------------------------------ Bauleiste & Inspektor
  function renderBuildbar() {
    const st = K.state, g = GROUPS()[group] || GROUPS()[0];
    let h = `<div class="bb-row"><button data-bb="select" class="${tool.mode === 'select' ? 'on' : ''}">${pic('select')} Auswählen</button><button data-bb="pipe" class="${tool.mode === 'pipe' ? 'on' : ''}" data-tip="Erst die Quelle, dann das Ziel anklicken (Taste L). Wer mag, klickt dazwischen auf freie Felder und verlegt die Leitung so von Hand.">${pic('pipe')} Leitung</button><button data-bb="bulldoze" class="${tool.mode === 'bulldoze' ? 'on' : ''}" data-tip="Maschine abreißen (50 % Erstattung).">${pic('bulldoze')} Abreißen</button><span class="sep"></span>` +
      GROUPS().map((gr, i) => `<button data-bb="group" data-id="${i}" class="${i === group ? 'on' : ''}">${gr.name}</button>`).join('') + '</div><div class="bb-row bb-items">';
    for (const id of g.ids) {
      const d = MD[id], locked = d.tier > st.level;
      h += `<button class="bb-item ${locked ? 'locked' : ''} ${tool.type === id && tool.mode === 'place' ? 'on' : ''}" data-bb="place" data-id="${id}" ${locked ? 'disabled' : ''} data-tip="${esc(d.name + (d.d ? ' – ' + d.d : '') + (d.rate ? ' · ' + d.rate + '/s' : '') + (d.cap && d.fam === 'tank' ? ' · Volumen ' + d.cap : '') + (d.procs.length && d.site !== 'fab' ? ' · Bauart: ' + K.machineQuality(d).name : ''))}"><img src="${K.gfx.machineIcon(id)}"><span>${esc(d.name)}</span><span class="cost">${locked ? 'Stufe ' + d.tier : K.fmt(d.cost) + ' $'}</span></button>`;
    }
    U.$('#buildbar').innerHTML = h + '</div>';
  }

  function outputsOf(m) {
    const d = MD[m.type];
    if (d.fam === 'import' || d.fam === 'tank') return m.sub ? [m.sub] : [];
    const rx = F.rx(m); return rx ? rx.outs.map(o => o.id) : [];
  }

  // ---- Soll-Anzeige „Eingang / Ausgang“: kommt aus Rezept und Leitungen, nicht aus dem aktuellen Inhalt
  // Nimmt die Maschine diesen Stoff grundsätzlich an? (gleiche Regeln wie room() in factory.js, ohne Füllstand)
  function takes(m, id) {
    const d = MD[m.type], s = SUBS[id], has = K.chem.has;
    switch (d.fam) {
      case 'tank': return !d.only || s.state === d.only;
      case 'scrubber': return s.state === 'g';
      case 'flare': return s.state === 'g' && has(id, 'fuel');
      case 'sink': return d.accept === 'liquid' ? s.state === 'l' && has(id, 'waste') : has(id, 'waste') || has(id, 'fuel');
      case 'export': case 'qc': return true;
      default: { if (m.rx === '@purify') return true; const r = F.rx(m); return !!r && r.ins.some(x => x.id === id); }
    }
  }
  /** Was die Leitungen laut Plan in diese Maschine bringen (Durchlaufstationen wie Tank oder Prüflabor reichen weiter). */
  function plannedIn(m, seen) {
    seen = new Set(seen); if (seen.has(m.id)) return []; seen.add(m.id);
    const list = [];
    for (const l of K.state.links) {
      if (l.to !== m.id) continue;
      const u = F.byId(l.from); if (!u) continue;
      for (const id of l.sub ? [l.sub] : plannedOut(u, seen)) if (!list.includes(id) && takes(m, id)) list.push(id);
    }
    return list;
  }
  function plannedOut(m, seen) {
    const d = MD[m.type], rx = F.rx(m);
    if (d.fam === 'import') return m.sub ? [m.sub] : [];
    if (rx) return rx.outs.map(o => o.id);
    if (d.fam === 'tank' || d.fam === 'qc' || m.rx === '@purify') return plannedIn(m, seen);
    return [];
  }
  const ioRow = (id, txt, cls) => `<div class="buf io" data-tip="${id}">${ico(id)}<span class="nm">${esc(SUBS[id].name)}</span><span class="${cls || ''}">${txt}</span></div>`;
  const perSec = v => K.fmt(v) + '/s';
  /** Fester Block mit den Soll-Strömen. Tanks zeigen zusätzlich ihren aktuellen Inhalt (im dynamischen Teil). */
  function ioBlock(m) {
    const d = MD[m.type], rx = F.rx(m);
    const speed = (d.rate || 0) * m.throttle * (m.site === 'fab' && d.site === 'fab' && !m._clean ? 0.4 : 1);
    const none = t => `<div class="pad dim" style="padding-top:0">${t}</div>`;
    let h = '';
    if (rx) {
      const ym = rx.yield ? G.fabYield() : 1;
      h += '<h3>Eingang <span class="dim">· Soll</span></h3>' + rx.ins.map(x => ioRow(x.id, perSec(x.n * speed))).join('');
      if (rx.cat) h += ioRow(rx.cat, 'Katalysator', 'accent');
      h += '<h3>Ausgang <span class="dim">· Soll</span></h3>' + (rx.outs.length ? rx.outs.map(o => ioRow(o.id, perSec(o.n * ym * speed), 'good')).join('') : none('nichts (Explosion)'));
      return h;
    }
    if (d.fam === 'import') return m.sub ? '<h3>Ausgang <span class="dim">· Soll</span></h3>' + ioRow(m.sub, perSec(speed), 'good') : '';
    const pass = { export: m.mode === 'store' ? 'wird eingelagert' : 'wird verkauft', scrubber: 'wird gewaschen', flare: 'wird verbrannt', sink: 'wird entsorgt', qc: 'wird geprüft', tank: 'wird gelagert' }[d.fam];
    if (m.rx === '@purify' || pass) {
      const ins = plannedIn(m), cap = d.rate ? ' <span class="dim">· bis ' + perSec(m.rx === '@purify' ? speed : d.rate) + '</span>' : '';
      // Verkaufsrampe: Ausgelistetes (Markt › Sortiment) wird eingelagert statt verkauft
      const row = id => d.fam === 'export' && m.mode === 'sell' && !G.offered(id) ? ioRow(id, 'ausgelistet · Lager', 'accent') : ioRow(id, pass || '');
      h += '<h3>Eingang' + cap + '</h3>' + (ins.length ? ins.map(row).join('') : none('Noch nichts angeschlossen.'));
      if (m.rx === '@purify') h += '<h3>Ausgang</h3>' + (ins.length ? ins.map(id => ioRow(id, 'gereinigt', 'good')).join('') : none('–'));
      if (d.fam === 'qc') h += '<h3>Ausgang</h3>' + (ins.length ? ins.map(id => ioRow(id, 'wenn ' + ((m.qc || 'hi') === 'hi' ? 'hochrein' : 'rein'), 'good')).join('') : none('–'));
    }
    return h;
  }

  function renderInspector() {
    const st = K.state, m = sel(), right = U.$('#right');
    if (!m && FAB) { right.innerHTML = fabPanel(); renderDyn(); return; }
    if (!m) {
      const [LW, LH] = land();
      right.innerHTML = `<h2>FABRIK</h2><div class="scroll"><div class="kv"><span>Maschinen</span><span>${mine().length}</span></div><div class="kv"><span>Leitungen</span><span>${st.links.length}</span></div><div class="kv"><span>Grundstück</span><span>${LW} × ${LH}</span></div>` +
        `<h3>So geht’s</h3><div class="pad dim">1. Unten eine Maschine wählen und aufs Gelände setzen.<br>2. <span class="accent">Laderampe</span>: Rohstoff wählen.<br>3. Reaktor & Co.: ein im Labor entdecktes <span class="accent">Rezept</span> wählen.<br>4. Mit <span class="accent">Leitungen</span> verbinden (L), am Ende eine <span class="accent">Verkaufsrampe</span>.<br><br><span class="bad">Achtung:</span> Heftige Reaktionen brauchen Kühlung, Gase brauchen Platz, und giftige Abgase gehören in den Wäscher. Sonst knallt’s – oder das Umweltamt klingelt.</div><h3>Meldungen</h3><div id="i-dyn"></div></div>`;
      return;
    }
    const d = MD[m.type], rx = F.rx(m);
    let h = `<h2>${esc(d.name.toUpperCase())}</h2><div class="scroll">` + (d.d ? `<div class="pad dim">${esc(d.d)}</div>` : '');
    if (d.procs.length && d.site !== 'fab') {
      const q = K.machineQuality(d), lbl = { alt: ['gold', 'alt · verunreinigt stark'], Stahl: ['', 'Stahl · normal'], modern: ['accent', 'modern · sauber'], GMP: ['good', 'GMP · Pharma-Qualität'] }[q.name];
      h += `<div class="kv" data-tip="Bauart bestimmt die Reinheit: Alte Maschinen verunreinigen doppelt so stark und trennen schlechter, moderne nur halb so stark. GMP-Geräte (Pharma-Bauweise) fügen fast nichts hinzu und reinigen am besten."><span>Bauart</span><span class="${lbl[0]}">${q.name === 'GMP' ? pic('gmp') + ' ' : ''}${lbl[1]}</span></div>`;
    }
    if (d.procs.length) {
      const list = F.recipesFor(m);
      h += '<h3>Rezept</h3><div class="pad"><select data-i="rx"><option value="">— kein Rezept —</option>' + (d.procs.some(p => K.QUALITY.purify[p] !== undefined) ? '<option value="@purify" ' + (m.rx === '@purify' ? 'selected' : '') + '>Aufreinigen (Reinheit erhöhen)</option>' : '') + list.map(q => `<option value="${esc(q.id)}" ${m.rx === q.id ? 'selected' : ''}>${esc(q.outs.map(o => SUBS[o.id].name).join(' + ') + '  <-  ' + q.ins.map(o => SUBS[o.id].name).join(' + ') + (q.cat ? ' [' + SUBS[q.cat].name + ']' : '') + (q.boom ? ' (!)' : ''))}</option>`).join('') + '</select>' +
        (list.length ? '' : '<div class="dim" style="margin-top:4px">Noch kein passendes Rezept entdeckt. Diese Maschine kann: ' + d.procs.map(p => K.PROCS[p].name).join(', ') + '.</div>') + '</div>';
      if (m.rx === '@purify') h += '<div class="pad dim" style="padding-top:0">Reinigungsstufe: Der Stoff bleibt derselbe, aber ' + Math.round((1 - F.purifyFactor(d, d.procs.find(p => K.QUALITY.purify[p] !== undefined))) * 100) + ' % der Verunreinigungen werden abgetrennt (4 % Verlust).</div>';
      if (rx) {
        h += `<div class="pad" style="padding-top:0"><span class="accent">${esc(K.rxText(rx))}</span></div>`;
        if (rx.cat) h += `<div class="kv"><span>Katalysator</span><span>${m.cat === rx.cat ? '<span class="good">' + pic('check') + ' ' + esc(SUBS[rx.cat].name) + '</span>' : '<button class="mini good" data-i="cat">' + esc(SUBS[rx.cat].name) + ' einsetzen' + (SUBS[rx.cat].buy !== undefined && !(st.inv[rx.cat] >= 1) ? ' (' + K.fmt(SUBS[rx.cat].buy) + ' $)' : '') + '</button>'}</span></div>`;
        if (rx.boom) h += '<div class="pad bad">' + pic('warn') + ' Diese Reaktion ist explosiv und zerstört die Maschine!</div>';
        if (d.fam === 'reactor' && rx.q > 0) h += `<div class="kv"><span>Wärme / Kühlung</span><span class="${rx.q * d.rate * m.throttle > F.coolFor(m) ? 'bad' : 'good'}">${K.fmt(rx.q * d.rate * m.throttle)} / ${K.fmt(F.coolFor(m))}</span></div>`;
      }
    }
    if (d.fam === 'import' && d.fixed) h += '<h3>Rohstoff</h3><div class="buf" data-tip="' + d.fixed + '">' + ico(d.fixed) + '<span>' + esc(SUBS[d.fixed].name) + '</span><span class="good" style="min-width:80px">kostenlos</span></div>';
    if (d.fam === 'import' && !d.fixed) {
      // Materialschleuse (inv): alles Bekannte – Kaufbares wird gekauft, der Rest kommt aus dem Lager
      const opts = Object.values(SUBS).filter(s => d.inv ? (G.canBuy(s.id) || (st.known[s.id] && s.buy === undefined)) : (G.canBuy(s.id) && !s.tags.includes('catalyst'))).sort((a, b) => a.name.localeCompare(b.name));
      h += '<h3>Rohstoff</h3><div class="pad"><select data-i="sub"><option value="">— wählen —</option>' + opts.map(s => `<option value="${s.id}" ${m.sub === s.id ? 'selected' : ''}>${esc(s.name)} · ${G.canBuy(s.id) ? K.fmt(s.buy) + ' $' : 'Lager: ' + K.fmt(Math.floor(st.inv[s.id] || 0))}</option>`).join('') + '</select></div>';
    }
    if (d.fam === 'export') h += `<h3>Modus</h3><div class="btnrow"><button data-i="mode" data-id="sell" class="${m.mode === 'sell' ? 'on' : ''}">Verkaufen</button><button data-i="mode" data-id="store" class="${m.mode === 'store' ? 'on' : ''}" data-tip="Legt die Stoffe ins Lager – fürs Labor oder als Katalysator.">Einlagern</button></div>`;
    if (d.fam === 'qc') h += '<h3>Freigabe ab Qualität</h3><div class="btnrow">' + [['pure', 'rein (98 %)'], ['hi', 'hochrein (99,5 %)']].map(([g, n]) => '<button data-i="qcset" data-id="' + g + '" class="' + ((m.qc || 'hi') === g ? 'on' : '') + '">' + n + '</button>').join('') + '</div>';
    if (d.fam === 'tank') h += '<div class="pad dim">' + (d.cip ? 'Selbstreinigend: Produktwechsel ohne Verunreinigung.' : 'Nach einem Produktwechsel bleiben Restmengen zurück – vorher reinigen!') + '</div>';
    if (d.only) h += '<div class="kv"><span>Geeignet für</span><span class="accent">nur ' + (d.only === 'g' ? 'Gase' : 'Feststoffe') + '</span></div>';
    if (d.fam === 'sink') h += '<div class="kv"><span>Nimmt an</span><span class="accent">' + (d.accept === 'liquid' ? 'flüssige Abfälle' : 'Abfälle & Brennbares') + '</span></div>';
    if (d.fam === 'firestation') h += '<div class="kv"><span>Schutzbereich</span><span class="accent">' + d.range + ' Felder</span></div><div class="kv"><span>Schutzwirkung</span><span class="' + ((d.prot || 1) >= 2 ? 'good">stark' : (d.prot || 1) >= 1 ? 'accent">normal' : 'gold">schwach') + '</span></div>';
    if (d.fam === 'cooler') h += `<div class="kv"><span>Kühlleistung</span><span class="accent">${K.fmt(d.coolOut)}</span></div><div class="kv"><span>Reichweite</span><span>${d.range} Felder</span></div>`;
    if (d.rate && d.fam !== 'export' && d.fam !== 'scrubber' && d.fam !== 'flare' && d.fam !== 'sink') h += `<h3>Leistung <span id="i-thr">${Math.round(m.throttle * 100)}</span> % · max. ${K.fmt(d.rate)}/s</h3><div class="pad"><input type="range" min="0" max="100" step="5" value="${Math.round(m.throttle * 100)}" data-i="thr"></div>`;
    h += '<div id="i-dyn"></div><div id="i-io">' + ioBlock(m) + '</div>';
    const outs = outputsOf(m);
    const lo = st.links.filter(l => l.from === m.id), li = st.links.filter(l => l.to === m.id);
    if (lo.length || li.length) h += '<h3>Leitungen</h3>';
    lo.forEach(l => { const t = F.byId(l.to); h += `<div class="buf"><span>→ ${esc(MD[t.type].name)}</span><select data-i="lsub" data-id="${st.links.indexOf(l)}" style="flex:1"><option value="">alles</option>${outs.map(o => `<option value="${o}" ${l.sub === o ? 'selected' : ''}>${esc(SUBS[o].name)}</option>`).join('')}</select><button class="mini bad" data-i="unlink" data-id="${st.links.indexOf(l)}">${pic('cross', 'sm')}</button></div>`; });
    li.forEach(l => { const t = F.byId(l.from); h += `<div class="buf"><span style="flex:1">← ${esc(MD[t.type].name)}${l.sub ? ' <span class="accent">(' + esc(SUBS[l.sub].name) + ')</span>' : ''}</span><button class="mini bad" data-i="unlink" data-id="${st.links.indexOf(l)}">${pic('cross', 'sm')}</button></div>`; });
    h += `<h3>Aktionen</h3><div class="btnrow"><button data-i="onoff">${m.on ? pic('pause') + ' Ausschalten' : pic('play') + ' Einschalten'}</button><button data-i="pipe">${pic('pipe')} Leitung</button></div><div class="btnrow">` +
      (d.fam === 'tank' ? '<button data-i="empty">Leeren</button><button data-i="clean" data-tip="Entfernt Restmengen, damit der nächste Stoff nicht verunreinigt wird.">Reinigen · ' + K.fmt(Math.ceil(d.cap * 0.02)) + ' $</button>' : '') + `<button class="bad" data-i="remove">Abreißen (+${K.fmt(d.cost * 0.5 * m.hp)} $)</button></div></div>`;
    const sc = right.querySelector('.scroll'), top = sc ? sc.scrollTop : 0;
    right.innerHTML = h;
    right.querySelector('.scroll').scrollTop = top;
    renderDyn();
  }

  const bufRows = (o, cap) => Object.keys(o).filter(id => o[id] > 0.005).map(id => `<div class="buf" data-tip="${id}">${ico(id)}<span style="width:92px;overflow:hidden;white-space:nowrap">${esc(SUBS[id].name)}</span><div class="meter ${o[id] > cap * 1.001 ? 'hot' : ''}"><i style="width:${Math.min(100, o[id] / cap * 100)}%"></i></div><span>${K.fmt(o[id])}</span></div>`).join('');
  function renderDyn() {
    const el = U.$('#i-dyn'); if (!el) return;
    const m = sel(), st = K.state;
    if (!m) {
      const bad = mine().filter(q => q.on && WARN.test(q.status));
      el.innerHTML = bad.length ? bad.slice(0, 12).map(q => `<div class="row" data-i="focus" data-id="${q.id}"><span class="nm">${esc(MD[q.type].name)}</span><span class="${/ÜBER|INSTABIL|REAGIERT/.test(q.status) ? 'bad' : 'gold'}">${esc(q.status)}</span></div>`).join('') : '<div class="pad dim">Alles läuft rund. ' + pic('paw') + '</div>';
      return;
    }
    const d = MD[m.type];
    let h = `<div class="kv"><span>Status</span><span class="${/ÜBER|INSTABIL|REAGIERT/.test(m.status) ? 'bad' : WARN.test(m.status) ? 'gold' : 'good'}">${esc(m.status || '–')}</span></div>`;
    const pv = (d.fam === 'export' || d.fam === 'qc') ? m.pin : m.pur;
    if (pv !== undefined && d.fam !== 'deco') { const g = K.grade(pv); h += `<div class="kv" data-tip="Reinheit: technisch (unter 98 %), rein (ab 98 %), hochrein (ab 99,5 %). Destillieren, Kristallisieren, Filtern, Extrahieren und Chromatographie reinigen – jede andere Stufe verunreinigt etwas."><span>Reinheit</span><span class="${g.id === 'hi' ? 'good' : g.id === 'pure' ? 'accent' : 'gold'}">${(pv * 100).toFixed(2)} % · ${g.name}</span></div>`; }
    if (d.fam === 'qc') h += `<div class="kv"><span>Ausschuss bisher</span><span class="${m.rej ? 'bad' : 'dim'}">${K.fmt(m.rej || 0)}</span></div>`;
    if (d.fam === 'tank' && m.res) h += `<div class="kv"><span>Restmenge im Tank</span><span class="gold">${esc(SUBS[m.res].name)}</span></div>`;
    if (d.fam === 'export' && m.mode === 'sell') h += `<div class="kv"><span>Erlös</span><span class="gold">${K.fmt(m.earn || 0)} $/s</span></div>`;
    if (d.fam === 'reactor') h += `<div class="kv"><span>Temperatur</span><span></span></div><div class="pad" style="padding-top:0"><div class="meter hot"><i style="width:${Math.min(100, m.temp * 100)}%"></i></div></div>`;
    if (d.fam === 'tank') h += `<div class="kv"><span>Füllstand / Druck</span><span class="${(m.fill || 0) > 1 ? 'bad' : ''}">${Math.round((m.fill || 0) * 100)} %</span></div>`;
    h += `<div class="kv"><span>Zustand</span><span>${m.hp < 0.999 ? `<button class="mini good" data-i="repair">Reparieren ${K.fmt(F.repairCost(m))} $</button>` : '<span class="good">100 %</span>'}</span></div>` + (m.hp < 0.999 ? `<div class="pad" style="padding-top:0"><div class="meter hp"><i style="width:${m.hp * 100}%"></i></div></div>` : '');
    // Eingang/Ausgang stehen fest im Block #i-io (aus dem Rezept); nur der Tank zeigt, was gerade drin ist
    const b = d.fam === 'tank' ? bufRows(m.out, d.cap || 1) : '';
    if (b) h += '<h3>Inhalt</h3>' + b;
    el.innerHTML = h;
  }

  function onInspector(e) {
    const st = K.state, t = e.target.closest('[data-i]'); if (!t) return;
    const a = t.dataset.i, m = sel();
    if (a === 'focus') { const q = F.byId(+t.dataset.id); if (q) { selId = q.id; const [x, y] = center(q); cam.x = x; cam.y = y; insKey = ''; } return; }
    if (e.type === 'click' && a === 'fabbuy') { K.sfx(G.buyFab() ? 'level' : 'error'); insKey = ''; renderBuildbar(); return; }
    if (e.type === 'click' && a === 'fabland') { K.sfx(G.buyFabLand() ? 'buy' : 'error'); insKey = ''; return; }
    if (e.type === 'click' && a === 'fabnode') {
      const res = G.buyFabNode();
      if (res === true) { K.sfx('level'); K.toast('Neuer Technologieknoten: ' + K.FAB.nodes[st.fab.node].name + '!', 'good', 'star'); } else { K.sfx('error'); K.toast(res, 'bad'); }
      insKey = ''; return;
    }
    if (!m) return;
    if (e.type === 'change' || e.type === 'input') {
      if (a === 'thr') { m.throttle = t.value / 100; const s = U.$('#i-thr'), io = U.$('#i-io'); if (s) s.textContent = t.value; if (io) io.innerHTML = ioBlock(m); if (e.type === 'change') insKey = ''; return; }
      if (e.type !== 'change') return;
      if (a === 'rx') { F.setRecipe(m, t.value); K.sfx('blip'); }
      if (a === 'sub') { if (m.sub !== t.value) { m.out = {}; m.sub = t.value || null; } }
      if (a === 'lsub') st.links[+t.dataset.id].sub = t.value || null;
      insKey = ''; return;
    }
    if (e.type !== 'click' || t.tagName === 'SELECT' || t.tagName === 'INPUT') return;
    if (a === 'cat') K.sfx(F.installCat(m) ? 'buy' : 'error');
    else if (a === 'mode') m.mode = t.dataset.id;
    else if (a === 'unlink') F.unlink(st.links[+t.dataset.id]);
    else if (a === 'onoff') { m.on = !m.on; F.invalidate(); }
    else if (a === 'pipe') { tool = { mode: 'pipe' }; pipeFrom = m.id; pipeVia = []; renderBuildbar(); }
    else if (a === 'empty') { if (m.sub) m.res = m.sub; m.out = {}; m.sub = null; m.fill = 0; }
    else if (a === 'clean') { const fee = Math.ceil(d.cap * 0.02); if (st.money >= fee) { st.money -= fee; m.res = null; m.dirty = 0; if (!Object.keys(m.out).length) m.pur = undefined; K.sfx('buy'); } else K.sfx('error'); }
    else if (a === 'qcset') m.qc = t.dataset.id;
    else if (a === 'repair') K.sfx(F.repair(m) ? 'buy' : 'error');
    else if (a === 'remove') { F.remove(m, true); selId = null; K.sfx('place'); }
    insKey = '';
  }

  function setTool(mode, type) { tool = { mode, type: type || null }; pipeFrom = null; pipeVia = []; renderBuildbar(); }

  // ------------------------------------------------------------ View-Schnittstelle
  const V = {
    fx, cats, cam,
    scale(w, h) {
      if (!zoom) { const [LW, LH] = land(); zoom = Math.max(2, Math.min(3, Math.floor(Math.min(w / (LW * T + 48), (h - 130) / (LH * T + 40))))); cam.x = LW * T / 2; cam.y = LH * T / 2 + 20; }
      return zoom;
    },
    resize(w, h) { W = w; H = h; },
    enter() {
      U.$('#left').classList.add('hidden'); U.$('#right').classList.remove('hidden'); U.$('#buildbar').classList.add('show');
      U.$('#stage-msg').textContent = '';
      const bb = U.$('#buildbar');
      bb.onclick = e => {
        const b = e.target.closest('[data-bb]'); if (!b) return;
        const a = b.dataset.bb; K.sfx('blip');
        if (a === 'group') { group = +b.dataset.id; renderBuildbar(); }
        else if (a === 'place') setTool('place', b.dataset.id);
        else setTool(a);
      };
      const right = U.$('#right');
      right.onclick = onInspector; right.onchange = onInspector; right.oninput = onInspector;
      insKey = ''; renderBuildbar(); renderInspector();
    },
    leave() { const right = U.$('#right'); right.onclick = right.onchange = right.oninput = null; U.$('#buildbar').onclick = null; keys = {}; },
    renderPanels() { renderBuildbar(); insKey = ''; },
    update(dt) {
      const sp = 220 / zoom * dt * 3;
      if (keys.a || keys.arrowleft) cam.x -= sp; if (keys.d || keys.arrowright) cam.x += sp;
      if (keys.w || keys.arrowup) cam.y -= sp; if (keys.s || keys.arrowdown) cam.y += sp;
      const [LW, LH] = land();
      cam.x = Math.max(-60, Math.min(LW * T + 60, cam.x)); cam.y = Math.max(-60, Math.min(LH * T + 60, cam.y));
      for (const m of mine()) spawnFx(m, MD[m.type], dt);
      fx.update(dt); cats.update(dt);
      // Inspektor: Struktur nur bei Änderungen neu aufbauen, dynamische Werte 4×/s
      const m = sel(), key = [selId, K.state.machines.length, K.state.links.length, m && m.rx, m && m.cat, m && m.on, m && m.mode, m && m.qc, m && m.res, m && m.sub, K.state.level, m && m.hp < 0.999, K.state.fab.owned, K.state.fab.node, K.state.fab.land, String(Math.floor(K.state.money)).length].join('|');
      const focus = document.activeElement && U.$('#right').contains(document.activeElement) && /SELECT|INPUT/.test(document.activeElement.tagName);
      if (key !== insKey && !focus) { insKey = key; renderInspector(); }
      dynT += dt; if (dynT > 0.25) { dynT = 0; renderDyn(); }
    },
    draw(x, t) {
      const [sx, sy] = fx.offset();
      const x0 = Math.round(cam.x - W / 2) + sx, y0 = Math.round(cam.y - H / 2) + sy;
      drawGround(x, x0, y0);
      drawPipes(x, x0, y0, t);
      const s = sel();
      if (s && MD[s.type].range) drawRange(x, x0, y0, s.type, s.x, s.y);
      if (tool.mode === 'place' && mouse.in) { const [tx, ty] = ghostTile(); drawRange(x, x0, y0, tool.type, tx, ty); }
      drawMachines(x, x0, y0, t);
      x.save(); x.translate(-x0, -y0); cats.draw(x); fx.draw(x); x.restore();
      if (tool.mode === 'place' && mouse.in) {
        const d = MD[tool.type], [tx, ty] = ghostTile(), ok = F.canPlace(tool.type, tx, ty, SITE) && K.state.money >= d.cost;
        x.globalAlpha = 0.65; x.drawImage(K.gfx.machine(tool.type), tx * T - x0, ty * T - y0); x.globalAlpha = 1;
        r(x, ok ? 'rgba(79,208,122,.28)' : 'rgba(255,60,60,.4)', tx * T - x0, ty * T - y0, d.w * T, d.h * T);
      }
      drawNight(x, x0, y0);
      if (tool.mode === 'pipe' && pipeFrom && mouse.in) {
        const a = F.byId(pipeFrom);
        if (a) {
          const [wx, wy] = toWorld(mouse.x, mouse.y), p = polyline([center(a), ...viaPts(pipeVia), [Math.round(wx), Math.round(wy)]]);
          for (let i = 0; i < p.length - 1; i++) { const [x1, y1] = p[i], [x2, y2] = p[i + 1]; r(x, '#3fc1ff', Math.min(x1, x2) - x0 - 1, Math.min(y1, y2) - y0 - 1, Math.abs(x2 - x1) + 2, Math.abs(y2 - y1) + 2); }
          for (const [vx, vy] of viaPts(pipeVia)) { r(x, O, vx - x0 - 3, vy - y0 - 3, 6, 6); r(x, '#ffffff', vx - x0 - 2, vy - y0 - 2, 4, 4); }
        }
      }
      fx.drawFlash(x, W, H);
    },
    pointer(type, px, py, e) {
      mouse.x = px; mouse.y = py; mouse.in = type !== 'leave';
      const [wx, wy] = toWorld(px, py), tx = Math.floor(wx / T), ty = Math.floor(wy / T);
      if (type === 'down') {
        if (e.button === 2 || e.button === 1) { if (tool.mode !== 'select') { setTool('select'); drag = { x: px, y: py, moved: true, pan: false }; } else drag = { x: px, y: py, moved: false, pan: true }; return; }
        if (tool.mode === 'place') {
          const [gx, gy] = ghostTile(), m = F.place(tool.type, gx, gy, SITE);
          if (m) { K.sfx('place'); fx.smoke((gx + MD[m.type].w / 2) * T, (gy + MD[m.type].h) * T, '#c9c9d0', 8, MD[m.type].w * 6); selId = m.id; if (!e.shiftKey && MD[m.type].fam !== 'tank' && MD[m.type].fam !== 'deco') setTool('select'); }
          else { K.sfx('error'); if (K.state.money < MD[tool.type].cost) K.toast('Zu wenig Geld.', 'bad'); }
          return;
        }
        const m = machineAt(tx, ty);
        if (tool.mode === 'pipe') {
          // Klick auf freies Feld = Knickpunkt setzen (optional): so lässt sich die Leitung von Hand verlegen
          if (!m) { if (pipeFrom && pipeVia.length < 12) { pipeVia.push([tx, ty]); K.sfx('blip'); } return; }
          if (!pipeFrom) { pipeFrom = m.id; pipeVia = []; K.sfx('blip'); }
          else {
            const a = F.byId(pipeFrom), l = a && F.link(a, m);
            if (l) { if (pipeVia.length) l.via = pipeVia; K.sfx('place'); pipeFrom = e.shiftKey ? m.id : null; insKey = ''; } else { K.sfx('error'); pipeFrom = null; }
            pipeVia = [];
          }
          return;
        }
        if (tool.mode === 'bulldoze') { if (m) { F.remove(m, true); K.sfx('place'); if (selId === m.id) selId = null; } return; }
        const c = cats.hit(wx, wy);
        if (c) { cats.pet(c); return; }
        drag = { x: px, y: py, moved: false, pan: true, m };
      } else if (type === 'move') {
        if (drag && drag.pan) {
          const dx = px - drag.x, dy = py - drag.y;
          if (drag.moved || Math.abs(dx) + Math.abs(dy) > 3) { drag.moved = true; cam.x -= dx; cam.y -= dy; drag.x = px; drag.y = py; }
        }
      } else if (type === 'up') {
        if (drag && !drag.moved && e.button === 0) { selId = drag.m ? drag.m.id : null; if (drag.m) K.sfx('blip'); }
        drag = null;
      } else if (type === 'wheel') {
        const z = Math.max(1, Math.min(6, zoom + (e.deltaY < 0 ? 1 : -1)));
        if (z !== zoom) { zoom = z; K.resize(); }
      }
    },
    hover(px, py) {
      if (tool.mode !== 'select') return 'crosshair';
      const [wx, wy] = toWorld(px, py);
      return cats.hit(wx, wy) || machineAt(Math.floor(wx / T), Math.floor(wy / T)) ? 'pointer' : drag && drag.moved ? 'grabbing' : 'default';
    },
    key(e, down) {
      const k = e.key.toLowerCase();
      keys[k] = down;
      if (!down) return;
      if (k === 'escape') { setTool('select'); selId = null; }
      if (k === 'l') setTool('pipe');
      if (k === 'delete' && sel()) { F.remove(sel(), true); selId = null; K.sfx('place'); }
    },
    select(m) { selId = m ? m.id : null; }
  };
  return V;
  }
  K.factoryView = make('main');
  K.fabView = make('fab');
})(KAT);
