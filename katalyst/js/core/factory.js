// KATalyst – Fabrik-Simulation (keine Grafik!)
// Maschine: { id, type, x, y, rx, cat, sub, mode, inb:{}, out:{}, temp, hp, throttle, on, status, act }
// Leitung : { from, to, sub|null }
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const SUBS = K.SUBS, MD = K.MACHINES, G = K.game;
  const has = K.chem.has;
  const isGas = id => SUBS[id].state === 'g';
  const sum = o => { let s = 0; for (const k in o) s += o[k]; return s; };
  let coolDirty = true;
  const pending = []; // verzögerte Kettenexplosionen
  let fineTimer = 0, fineAcc = 0;

  const F = K.factory = {
    def: m => MD[m.type],
    byId(id) { return K.state.machines.find(m => m.id === id); },
    /** Grundstücksgröße [Breite, Höhe, Kosten] des Standorts ('main' = Werk, 'fab' = Reinraum). */
    land(site) { return site === 'fab' ? K.FAB.land[K.state.fab.land] : K.LAND[K.state.land]; },
    machineAt(x, y, site) {
      site = site || 'main';
      for (const m of K.state.machines) { const d = MD[m.type]; if ((m.site || 'main') === site && x >= m.x && y >= m.y && x < m.x + d.w && y < m.y + d.h) return m; }
      return null;
    },
    canPlace(type, x, y, site) {
      site = site || 'main';
      const d = MD[type], [W, H] = F.land(site);
      if (site === 'fab' ? !(K.state.fab.owned && (d.site === 'fab' || d.site === 'both')) : !(!d.site || d.site === 'both')) return false;
      if (x < 0 || y < 0 || x + d.w > W || y + d.h > H) return false;
      for (const m of K.state.machines) {
        const e = MD[m.type];
        if ((m.site || 'main') !== site) continue;
        if (x < m.x + e.w && x + d.w > m.x && y < m.y + e.h && y + d.h > m.y) return false;
      }
      return true;
    },
    place(type, x, y, site) {
      site = site || 'main';
      const st = K.state, d = MD[type];
      if (d.tier > st.level || st.money < d.cost || !F.canPlace(type, x, y, site)) return null;
      st.money -= d.cost;
      const m = { id: st.nextId++, type, x, y, site, rx: null, cat: null, sub: null, mode: 'sell', inb: {}, out: {}, temp: 0, hp: 1, throttle: 1, on: true, status: '', act: 0 };
      if (d.fixed) m.sub = d.fixed;
      st.machines.push(m);
      coolDirty = true;
      return m;
    },
    remove(m, refund) {
      const st = K.state;
      if (refund) st.money += MD[m.type].cost * 0.5 * m.hp;
      if (m.cat) st.inv[m.cat] = (st.inv[m.cat] || 0) + 1;
      st.machines = st.machines.filter(x => x !== m);
      st.links = st.links.filter(l => l.from !== m.id && l.to !== m.id);
      coolDirty = true;
    },
    link(a, b) {
      const st = K.state;
      if (a === b || (a.site || 'main') !== (b.site || 'main') || st.links.some(l => l.from === a.id && l.to === b.id)) return null;
      const fa = MD[a.type].fam, fb = MD[b.type].fam;
      if (['export', 'cooler', 'deco', 'scrubber', 'flare', 'sink', 'firestation', 'ffu'].includes(fa)) return null;
      if (['import', 'cooler', 'deco', 'firestation', 'ffu'].includes(fb)) return null;
      const l = { from: a.id, to: b.id, sub: null };
      st.links.push(l);
      return l;
    },
    unlink(l) { K.state.links = K.state.links.filter(x => x !== l); },
    rx: m => m.rx && m.rx[0] !== '@' ? K.chem.byId(m.rx) : null, // '@purify' = Reinigungsstufe ohne Reaktion
    /** Rezepte, die diese Maschine fahren kann (nur entdeckte). */
    recipesFor(m) {
      const d = MD[m.type], list = [];
      for (const id in K.state.rx) { const r = K.chem.byId(id); if (r && r.outs.length && d.procs.includes(r.proc)) list.push(r); }
      // Reinraum-Prozesse sind lizenziert: verfügbar, sobald die Chipfabrik steht
      if (K.state.fab.owned) for (const r of K.RX) if (r.fab && d.procs.includes(r.proc) && !K.state.rx[r.id]) list.push(r);
      return list.sort((a, b) => SUBS[a.outs[0].id].name.localeCompare(SUBS[b.outs[0].id].name));
    },
    setRecipe(m, rxId) {
      const st = K.state;
      if (m.cat) { st.inv[m.cat] = (st.inv[m.cat] || 0) + 1; m.cat = null; }
      m.rx = rxId || null; m.inb = {}; m.temp = 0;
      const r = F.rx(m);
      if (r && r.cat) F.installCat(m);
    },
    /** Katalysator aus dem Lager einsetzen (kauft ihn notfalls). */
    installCat(m) {
      const r = F.rx(m);
      if (!r || !r.cat || m.cat === r.cat) return true;
      if (!G.takeInv(r.cat, 1)) { if (!G.buy(r.cat, 1) || !G.takeInv(r.cat, 1)) return false; }
      m.cat = r.cat;
      return true;
    },
    repairCost: m => Math.ceil((1 - m.hp) * MD[m.type].cost * 0.5),
    repair(m) { const c = F.repairCost(m); if (K.state.money < c) return false; K.state.money -= c; m.hp = 1; return true; },
    buyLand() {
      const st = K.state, next = K.LAND[st.land + 1];
      if (!next || st.money < next[2]) return false;
      st.money -= next[2]; st.land++; return true;
    },
    coolFor(m) { if (coolDirty) recomputeCooling(); return m._cool || 0; },

    // ---------------------------------------------------------- Simulation
    tick(dt) {
      const st = K.state;
      if (coolDirty) recomputeCooling();
      const byId = {};
      for (const m of st.machines) byId[m.id] = m;
      const outLinks = {};
      for (const l of st.links) { (outLinks[l.from] = outLinks[l.from] || []).push(l); l.act = (l.act || 0) * 0.6; }

      for (const m of st.machines) {
        const d = MD[m.type];
        m.act = 0;
        if (!m.on) { m.status = 'aus'; m.temp = Math.max(0, m.temp - dt * 0.1); continue; }
        switch (d.fam) {
          case 'import': tickImport(m, d, dt); break;
          case 'export': tickExport(m, d, dt); break;
          case 'tank': tickTank(m, d, dt); break;
          case 'qc': tickQC(m, d, dt); break;
          case 'scrubber': case 'flare': case 'sink': {
            let left = d.rate * dt; m.status = 'bereit';
            for (const id in m.inb) { const a = Math.min(left, m.inb[id]); m.inb[id] -= a; left -= a; if (a > 0) { m.act = 1; m.status = 'läuft'; } if (m.inb[id] < 1e-9) delete m.inb[id]; }
            break;
          }
          case 'cooler': m.status = 'kühlt'; m.act = 1; break;
          case 'firestation': m.status = 'einsatzbereit'; break;
          case 'ffu': m.status = 'filtert'; m.act = 1; break;
          case 'deco': m.status = ''; break;
          default: tickProcessor(m, d, dt, outLinks[m.id], byId);
        }
      }
      // Transport
      for (const m of st.machines) {
        const ls = outLinks[m.id];
        if (!ls) continue;
        const d = MD[m.type];
        m._rr = ((m._rr || 0) + 1) % ls.length;
        for (const id in m.out) {
          if (m.out[id] <= 1e-9) continue;
          for (let i = 0; i < ls.length; i++) {
            const l = ls[(i + m._rr) % ls.length];
            if (l.sub && l.sub !== id) continue;
            const t = byId[l.to];
            if (!t) continue;
            const flow = Math.max(flowOf(d), flowOf(MD[t.type])) * dt;
            const amt = Math.min(m.out[id], room(t, id, l.sub === id), flow);
            if (amt <= 1e-9) continue;
            m.out[id] -= amt;
            receive(t, id, amt, m.pur);
            l.act = 1; l.last = id;
          }
          if (m.out[id] < 1e-9) { delete m.out[id]; if (d.fam === 'tank') m.res = id; } // Restmenge bleibt im Tank
        }
      }
      // Strafen sammeln und gebündelt melden
      fineTimer += dt;
      if (fineTimer > 5) { if (fineAcc > 0) K.toast('Umweltamt: ' + K.fmt(fineAcc) + ' $ Strafe für Giftgas-Emissionen!', 'bad', 'warn'); fineTimer = 0; fineAcc = 0; }
      // Kettenexplosionen
      for (let i = pending.length - 1; i >= 0; i--) {
        pending[i].t -= dt;
        if (pending[i].t <= 0) { const m = byId[pending[i].id]; pending.splice(i, 1); if (m && st.machines.includes(m)) F.explode(m, m._boomWhy || 'Kettenreaktion'); }
      }
    },

    explode(m, reason) {
      const st = K.state, d = MD[m.type];
      let energy = 0;
      for (const buf of [m.inb, m.out]) for (const id in buf) {
        if (has(id, 'explosive')) energy += buf[id] * (SUBS[id].boom || 2);
        else if (has(id, 'fuel')) energy += buf[id] * 0.2;
      }
      const cx = m.x + d.w / 2, cy = m.y + d.h / 2;
      const r = 1.5 + Math.max(d.w, d.h) / 2 + Math.min(8, Math.log10(1 + energy) * 1.5);
      m.cat = null;
      F.remove(m, false);
      st.stats.booms++;
      const site = m.site || 'main';
      K.emit('boom', { x: cx, y: cy, r, name: d.name, reason, site });
      const stations = st.machines.filter(q => q.on && MD[q.type].fam === 'firestation' && (q.site || 'main') === site);
      for (const o of st.machines.slice()) {
        const e = MD[o.type];
        if ((o.site || 'main') !== site) continue;
        const dist = Math.hypot(o.x + e.w / 2 - cx, o.y + e.h / 2 - cy);
        if (dist > r) continue;
        // Feuerwehr in Reichweite: weniger Schaden, keine Kettenreaktion durch bloßen Inhalt.
        // Schutzstufe prot: 0,5 Spritzenhaus (hilft nur jedes zweite Mal), 1 Werkfeuerwehr, 2 Berufsfeuerwehr
        let prot = 0;
        for (const q of stations) { const sd = MD[q.type]; if (Math.max(Math.abs(q.x + sd.w / 2 - (o.x + e.w / 2)), Math.abs(q.y + sd.h / 2 - (o.y + e.h / 2))) <= sd.range + 1) prot = Math.max(prot, sd.prot || 1); }
        o.hp -= (prot >= 2 ? 0.1 : prot >= 1 ? 0.25 : prot > 0 ? 0.5 : 0.75) * (1 - dist / (r + 1));
        if (prot >= 1 || (prot > 0 && Math.random() < 0.5)) { if (o.hp <= 0 && !pending.some(p => p.id === o.id)) pending.push({ id: o.id, t: 0.3 + Math.random() * 0.5 }); continue; }
        let volatile = false;
        for (const buf of [o.inb, o.out]) for (const id in buf) if (buf[id] > 1 && (has(id, 'explosive') || (has(id, 'fuel') && isGas(id)))) volatile = true;
        if ((o.hp <= 0 || volatile) && !pending.some(p => p.id === o.id)) pending.push({ id: o.id, t: 0.3 + Math.random() * 0.5 });
      }
    }
  };

  const flowOf = d => d.rate ? d.rate * 4 : Math.max(2, d.cap / 10);

  function recomputeCooling() {
    coolDirty = false;
    const ms = K.state.machines;
    for (const m of ms) { m._cool = MD[m.type].cool || 0; m._clean = false; }
    // Reinluft: Filter-Fan-Units versorgen Prozessmaschinen im Reinraum
    for (const c of ms) {
      const cd = MD[c.type];
      if (cd.fam !== 'ffu' || !c.on) continue;
      for (const m of ms) {
        const d = MD[m.type];
        if (m.site !== 'fab' || !d.procs.length) continue;
        const dx = Math.max(0, c.x - (m.x + d.w), m.x - (c.x + cd.w)), dy = Math.max(0, c.y - (m.y + d.h), m.y - (c.y + cd.h));
        if (Math.max(dx, dy) <= cd.range) m._clean = true;
      }
    }
    for (const c of ms) {
      const cd = MD[c.type];
      if (cd.fam !== 'cooler' || !c.on) continue;
      for (const m of ms) {
        const d = MD[m.type];
        if (d.fam !== 'reactor' || (m.site || 'main') !== (c.site || 'main')) continue;
        // Abstand Rechteck-zu-Rechteck
        const dx = Math.max(0, c.x - (m.x + d.w), m.x - (c.x + cd.w));
        const dy = Math.max(0, c.y - (m.y + d.h), m.y - (c.y + cd.h));
        if (Math.max(dx, dy) <= cd.range) m._cool += cd.coolOut;
      }
    }
  }
  F.invalidate = () => { coolDirty = true; };
  K.on('reset', () => { coolDirty = true; pending.length = 0; });

  // ------------------------------------------------------------ Reinheit
  // Jede Maschine führt zwei Werte: m.pin = Reinheit dessen, was hineinkam, m.pur = Reinheit dessen, was im Ausgang liegt.
  const Q = K.QUALITY;
  const pin = m => m.pin === undefined ? Q.start : m.pin;
  /** Anteil der Verunreinigungen, der nach einer Reinigungsstufe übrig bleibt (Verfahren × Bauart der Maschine). */
  F.purifyFactor = (d, proc) => Math.min(0.95, Q.purify[proc] * K.machineQuality(d).sep);
  /** Verunreinigung, die ein (nicht reinigendes) Verfahren auf dieser Maschine hinzufügt. */
  F.dirtOf = (d, proc) => (Q.dirt[proc] !== undefined ? Q.dirt[proc] : Q.dirt._default) * K.machineQuality(d).dirt;
  const blend = (old, stock, p, amt) => (old === undefined || stock <= 1e-9) ? p : (old * stock + p * amt) / (stock + amt);
  // Reaktion zweier oder mehrerer Stoffe beim bloßen Zusammentreffen (Tank): gecacht
  const mixCache = {};
  function mixRx(ids) {
    const key = ids.slice().sort().join('+');
    if (!(key in mixCache)) { const r = K.chem.match(ids, 'mix') || K.chem.matchGeneric(ids, 'mix'); mixCache[key] = r && (r.outs.length || r.boom) ? r : null; }
    return mixCache[key];
  }

  function room(t, id, explicit) {
    const d = MD[t.type];
    switch (d.fam) {
      case 'tank': {
        if (d.only && SUBS[id].state !== d.only) return 0;
        // Ein fremder Stoff gelangt nur hinein, wenn die Leitung ausdrücklich auf ihn eingestellt ist (oder er schon drin ist).
        if (t.sub && t.sub !== id && !explicit && !(t.out[id] > 0)) return 0;
        const max = d.cap * (isGas(id) && !d.valve ? 1.5 : 1);
        return max - sum(t.out);
      }
      case 'qc': return d.cap - sum(t.inb);
      case 'export': return d.cap * 2 - sum(t.inb);
      case 'scrubber': return isGas(id) ? d.cap - sum(t.inb) : 0;
      case 'flare': return isGas(id) && has(id, 'fuel') ? d.cap - sum(t.inb) : 0;
      case 'sink': return (d.accept === 'liquid' ? SUBS[id].state === 'l' && has(id, 'waste') : has(id, 'waste') || has(id, 'fuel')) ? d.cap - sum(t.inb) : 0;
      case 'firestation': case 'ffu': return 0;
      case 'import': case 'cooler': case 'deco': return 0;
      default: {
        if (t.rx === '@purify') { // Reinigungsstufe: ein beliebiger Stoff, aber immer nur einer zur Zeit
          const cur = Object.keys(t.inb)[0] || Object.keys(t.out)[0];
          return (!cur || cur === id) ? d.cap - (t.inb[id] || 0) : 0;
        }
        const r = F.rx(t);
        if (!r) return 0;
        const x = r.ins.find(i => i.id === id);
        return x ? d.cap * x.n - (t.inb[id] || 0) : 0;
      }
    }
  }
  function receive(t, id, amt, pur) {
    const d = MD[t.type];
    if (pur === undefined) pur = Q.start;
    if (d.fam === 'tank') {
      let p = pur;
      // Restmengen des Vorgängerstoffs: verunreinigen die neue Füllung oder reagieren mit ihr
      if (t.res && t.res !== id && !d.cip) {
        const rx = mixRx([t.res, id]);
        if (rx && rx.boom) {
          t.hp -= 0.3 * rx.boom;
          K.toast('Restmengen von ' + SUBS[t.res].name + ' reagieren im ' + d.name + ' heftig mit ' + SUBS[id].name + '!', 'bad', 'warn');
          if (t.hp <= 0 && !pending.some(q => q.id === t.id)) { t._boomWhy = 'Restmengen im Tank'; pending.push({ id: t.id, t: 0.1 }); }
        }
        p = Math.max(0.5, p - 0.04);
        t.dirty = 1;
      }
      t.res = null;
      t.pur = t.pin = blend(t.pur, sum(t.out), p, amt);
      t.out[id] = (t.out[id] || 0) + amt;
      if (!t.sub || !(t.out[t.sub] > 0)) t.sub = id;
    } else {
      t.pin = blend(t.pin, sum(t.inb), pur, amt);
      t.inb[id] = (t.inb[id] || 0) + amt;
    }
  }

  function vent(m, id, amt) {
    m.vent = id; m.ventT = 1;
    if (has(id, 'toxic')) {
      const fine = amt * (3 + Math.max(0, SUBS[id].value));
      K.state.money -= fine; K.state.stats.fines += fine; fineAcc += fine;
    }
  }

  function tickImport(m, d, dt) {
    const st = K.state;
    if (d.fixed) m.sub = d.fixed;
    if (!m.sub) { m.status = 'kein Stoff gewählt'; return; }
    if (!d.fixed && !d.inv && !G.canBuy(m.sub)) { m.status = 'nicht lieferbar'; return; }
    const amt = Math.min(d.rate * m.throttle * dt, d.cap - (m.out[m.sub] || 0));
    if (amt <= 1e-9) { m.status = 'voll'; return; }
    if (d.inv && !G.canBuy(m.sub)) { // Materialschleuse: aus dem eigenen Lager
      const a = Math.min(amt, st.inv[m.sub] || 0);
      if (a <= 1e-9) { m.status = 'fehlt im Lager'; return; }
      st.inv[m.sub] -= a; if (st.inv[m.sub] < 1e-6) delete st.inv[m.sub];
      m.out[m.sub] = (m.out[m.sub] || 0) + a; m.pur = 0.99; m.act = 1; m.status = 'schleust ein'; // Lagerware gilt als geprüft „rein“
      return;
    }
    const cost = d.free ? 0 : amt * SUBS[m.sub].buy;
    if (st.money < cost) { m.status = 'kein Geld'; return; }
    st.money -= cost;
    m.out[m.sub] = (m.out[m.sub] || 0) + amt; m.pur = Q.start;
    m.act = 1; m.status = d.free ? 'fördert' : 'liefert';
  }

  function tickExport(m, d, dt) {
    let left = d.rate * dt;
    m.status = 'wartet';
    for (const id in m.inb) {
      const a = Math.min(left, m.inb[id]);
      if (a <= 0) continue;
      m.inb[id] -= a; left -= a;
      if (m.inb[id] < 1e-9) delete m.inb[id];
      if (m.mode === 'store' || !G.offered(id)) { // Einlagern – auch alles, was im Markt nicht im Sortiment ist
        K.state.inv[id] = (K.state.inv[id] || 0) + a; G.discover(id);
        m.status = m.mode === 'store' ? 'lagert ein' : 'lagert ein (ausgelistet)';
      }
      else {
        const q = K.qualityOf(id, pin(m));
        if (q.risk && !K.state.qhint) { K.state.qhint = 1; K.toast(SUBS[id].name + ' wird nur in Qualität „' + q.grade.name + '“ verkauft – das drückt den Preis und kann einen Rückruf auslösen. Abhilfe: eine Reinigungsstufe und ein Prüflabor davor.', 'bad', 'warn'); }
        m.earn = (m.earn || 0) * 0.9 + G.sell(id, a, pin(m)) / dt * 0.1; m.status = 'verkauft';
      }
      m.act = 1;
    }
    if (!m.act) m.earn = (m.earn || 0) * 0.9;
  }

  function tickTank(m, d, dt) {
    const ids = Object.keys(m.out).filter(k => m.out[k] > 1e-9);
    if (!ids.length) { m.status = 'leer'; m.fill = 0; m.sub = null; return; }
    let tot = 0, top = ids[0];
    for (const k of ids) { tot += m.out[k]; if (m.out[k] > m.out[top]) top = k; }
    m.sub = top; m.fill = tot / d.cap;
    m.status = SUBS[top].name;
    if (ids.length > 1) {
      // Verunreinigung: Was zusammen im Tank liegt, reagiert miteinander – wie im Labor beim Mischen
      m.pur = Math.min(m.pur === undefined ? Q.start : m.pur, m.out[top] / tot);
      const rx = mixRx(ids);
      if (rx) {
        if (rx.boom && tot > 2) { K.state.stats.tankrx++; return F.explode(m, SUBS[rx.ins[0].id].name + ' und ' + SUBS[rx.ins[rx.ins.length - 1].id].name + ' im selben Tank'); }
        const runs = Math.min(Math.min(...rx.ins.map(x => (m.out[x.id] || 0) / x.n)), Math.max(0.2, d.cap * 0.03) * dt);
        if (runs > 1e-9) {
          if (!m.rxing) { m.rxing = 1; K.state.stats.tankrx++; }
          for (const x of rx.ins) { m.out[x.id] -= x.n * runs; if (m.out[x.id] < 1e-9) delete m.out[x.id]; }
          for (const o of rx.outs) { G.discover(o.id); m.out[o.id] = (m.out[o.id] || 0) + o.n * runs; }
          if (rx.q) m.hp -= rx.q * 0.012 * dt; // die Reaktionswärme setzt dem Tank zu
          m.act = 1; m.status = 'REAGIERT im Tank!';
          if (m.hp <= 0) return F.explode(m, 'Reaktion im Tank');
        }
      } else { m.rxing = 0; m.status = 'Gemisch – verunreinigt'; }
      tot = sum(m.out); m.fill = tot / d.cap;
    } else m.rxing = 0;
    if (m.fill > 1.001) {
      if (d.valve) { // Sicherheitsventil bläst entstandenes Gas ab
        const gas = Object.keys(m.out).find(k => isGas(k) && m.out[k] > 1e-9);
        if (gas) { const ex = Math.min(m.out[gas], tot - d.cap); m.out[gas] -= ex; vent(m, gas, ex); m.fill = (tot - ex) / d.cap; return; }
      }
      m.status = 'ÜBERDRUCK!';
      m.hp -= (m.fill - 1) * dt * 0.25;
      if (m.hp <= 0) F.explode(m, 'Überdruck');
    }
  }

  // Prüflabor: gibt nur frei, was die eingestellte Reinheitsstufe erreicht – der Rest ist Ausschuss
  function tickQC(m, d, dt) {
    const need = Q.grades.find(g => g.id === (m.qc || 'hi')).min, p = pin(m);
    let left = d.rate * dt; m.status = 'bereit';
    for (const id in m.inb) {
      const pass = p >= need, a = Math.min(left, m.inb[id], pass ? d.cap - (m.out[id] || 0) : Infinity);
      if (a <= 1e-9) { if (pass) m.status = 'Ausgang voll: ' + SUBS[id].name; continue; }
      m.inb[id] -= a; left -= a; if (m.inb[id] < 1e-9) delete m.inb[id];
      if (pass) { m.pur = blend(m.pur, sum(m.out), p, a); m.out[id] = (m.out[id] || 0) + a; m.status = 'freigegeben'; }
      else { m.rej = (m.rej || 0) + a; m.status = 'Ausschuss – nicht rein genug'; }
      m.act = 1;
    }
  }

  // Reinigungsstufe (Destille, Kristallisator, Chromatographie ...) ohne Stoffumwandlung
  function tickPurify(m, d, dt) {
    const proc = d.procs.find(p => Q.purify[p] !== undefined);
    const id = Object.keys(m.inb).find(k => m.inb[k] > 1e-9);
    if (!proc) { m.status = 'kein Rezept'; return; }
    if (!id) { m.status = 'wartet auf Material'; return; }
    const a = Math.min(d.rate * m.throttle * dt, m.inb[id], d.cap - (m.out[id] || 0));
    if (a <= 1e-9) { m.status = 'Ausgang voll: ' + SUBS[id].name; return; }
    m.inb[id] -= a; if (m.inb[id] < 1e-9) delete m.inb[id];
    const got = a * 0.96; // ein wenig Produkt geht mit den Verunreinigungen verloren
    m.pur = blend(m.pur, sum(m.out), 1 - Math.max(0.0002, (1 - pin(m)) * F.purifyFactor(d, proc)), got);
    m.out[id] = (m.out[id] || 0) + got;
    m.act = a / (d.rate * dt); m.status = 'reinigt auf';
  }

  function tickProcessor(m, d, dt, links, byId) {
    if (m.rx === '@purify') return tickPurify(m, d, dt);
    const r = F.rx(m);
    if (!r) { m.status = 'kein Rezept'; m.temp = Math.max(0, m.temp - dt * 0.1); return; }
    if (r.cat && m.cat !== r.cat) { m.status = SUBS[r.cat].name + ' fehlt'; return; }
    let runs = d.rate * m.throttle * dt, why = '';
    const dusty = m.site === 'fab' && d.site === 'fab' && !m._clean; // ohne Reinluft nur 40 % Leistung
    if (dusty) runs *= 0.4;
    const ym = r.yield ? G.fabYield() : 1; // Technologieknoten: Chips pro Wafer
    for (const x of r.ins) { const a = (m.inb[x.id] || 0) / x.n; if (a < runs) { runs = a; why = 'wartet auf ' + SUBS[x.id].name; } }
    for (const o of r.outs) {
      if (isGas(o.id)) continue;
      const a = (d.cap * o.n * ym - (m.out[o.id] || 0)) / (o.n * ym);
      if (a < runs) { runs = a; why = 'Ausgang voll: ' + SUBS[o.id].name; }
    }
    const full = d.rate * dt;
    if (runs > 1e-9) {
      // Reinheit des Produkts: Trennverfahren reinigen, alle anderen fügen Nebenprodukte hinzu
      let imp = 1 - pin(m);
      imp = Q.purify[r.proc] !== undefined ? imp * F.purifyFactor(d, r.proc) : imp + (d.site === 'fab' ? (dusty ? 0.05 : 0) : F.dirtOf(d, r.proc));
      if (m.hp < 0.6) imp += 0.02;
      if (m.temp > 0.5) imp += 0.03;
      const pOut = 1 - Math.min(0.5, Math.max(0.0002, imp)), stock0 = sum(m.out);
      let made = 0;
      for (const x of r.ins) { m.inb[x.id] -= x.n * runs; if (m.inb[x.id] < 1e-9) delete m.inb[x.id]; }
      for (const o of r.outs) {
        G.discover(o.id);
        m.out[o.id] = (m.out[o.id] || 0) + o.n * ym * runs; made += o.n * ym * runs;
        if (isGas(o.id) && m.out[o.id] > d.cap * o.n) {
          // Gas muss irgendwohin: in angeschlossene Tanks drücken, sonst abblasen
          let excess = m.out[o.id] - d.cap * o.n;
          m.out[o.id] = d.cap * o.n;
          for (const l of links || []) {
            if (excess <= 0) break;
            if (l.sub && l.sub !== o.id) continue;
            const t = byId[l.to];
            if (!t || MD[t.type].fam !== 'tank') continue;
            const a = Math.min(excess, room(t, o.id, l.sub === o.id));
            if (a > 0) { receive(t, o.id, a, pOut); excess -= a; }
          }
          if (excess > 1e-9) vent(m, o.id, excess);
        }
      }
      m.pur = blend(m.pur, stock0, pOut, made);
      m.act = runs / full;
      m.status = m.act > 0.95 ? 'läuft' : 'läuft (' + Math.round(m.act * 100) + ' %)';
      if (dusty) m.status = 'zu staubig – Reinluft fehlt';
      if (r.fab && !K.state.rx[r.id]) K.state.rx[r.id] = 1;
      if (r.boom) { m.hp -= r.boom * 0.04 * dt * m.act; m.status = 'INSTABIL!'; if (m.hp <= 0) return F.explode(m, 'instabile Reaktion'); }
    } else m.status = why || 'wartet';
    // Wärmehaushalt
    if (d.fam === 'reactor' && r.q > 0) {
      const load = r.q * d.rate * m.act, cool = m._cool || 0;
      if (load > cool) { m.temp += (load - cool) / load * dt * 0.15; m.status = 'ÜBERHITZT!'; }
      else m.temp = Math.max(0, m.temp - dt * 0.08);
      if (m.temp >= 1) return F.explode(m, 'thermisches Durchgehen');
    } else m.temp = Math.max(0, m.temp - dt * 0.08);
    if (m.ventT) m.ventT = Math.max(0, m.ventT - dt);
  }
})(KAT);
