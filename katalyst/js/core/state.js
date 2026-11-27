// KATalyst – Spielstand, Wirtschaft, Fortschritt, Speichern
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const SUBS = K.SUBS;
  const SAVE_KEY = K.SAVE_KEY || 'katalyst-save-v1'; // K.SAVE_KEY setzt nur die Preview-Version (eigener Spielstand)

  // ------------------------------------------------------------ Events
  const handlers = {};
  K.on = (ev, fn) => { (handlers[ev] = handlers[ev] || []).push(fn); };
  K.emit = (ev, data) => { for (const fn of handlers[ev] || []) fn(data); };
  K.toast = (text, kind, icon) => K.emit('toast', { text, kind: kind || 'info', icon });

  function newState() {
    return {
      v: 2, money: 500, level: 1, time: 0,
      inv: {},            // Lagerbestand (Labor) {id: menge}
      known: {},          // entdeckte Stoffe
      rx: {},             // entdeckte Reaktionen {rxId: true}
      hints: {},          // gekaufte Hinweise {rxId: true}
      tools: { mix: 1, heat: 1, burn: 1, filter: 1 },
      upgrades: {},
      vessel: {},         // Gefäßinhalt im Labor
      labLock: 0,         // Sekunden, die das Labor wegen Giftgas gelüftet wird
      cats: [{ name: 'Mieze', coat: 'orange' }],
      land: 0,
      machines: [], links: [], nextId: 1,
      market: {},         // Marktsättigung {id: verkaufte Menge (klingt ab)}
      noSell: {},         // Sortiment: Stoffe, die NICHT angeboten werden {id: 1} (Verkaufsrampen lagern sie ein)
      demand: { day: -1, hot: [], boom: null, slump: null }, // Marktbericht des Tages
      sales: { day: 0, by: {}, sum: 0, hist: [] },          // Umsatz heute je Stoff + Tagesumsätze der letzten Tage
      contracts: [],
      log: [],
      stats: { pets: 0, booms: 0, earned: 0, fines: 0, contracts: 0, gas: 0, hints: 0, recalls: 0, recallCost: 0, tankrx: 0 },
      ach: {},                    // erreichte Erfolge {id: 1}
      story: { i: 0, prog: {} },  // Großkunden-Geschichte: Index + bereits gelieferte Mengen
      music: true,
      fab: { owned: false, land: 0, node: 0 }, // Chipfabrik: gebaut?, Ausbaustufe, Technologieknoten
      recallPool: 0,              // Umsatz mit nicht ausreichend reinen Arzneien/Lebensmitteln (Rückrufrisiko)
      muted: false, speed: 1, tutorial: 0
    };
  }

  const G = K.game = {
    newState,
    start() {
      K.state = G.load() || newState();
      const st = K.state;
      for (const id of ['h2o', 'na_cl', 'sugar']) if (!st.known[id]) st.known[id] = 1;
      while (st.contracts.length < 3) { const c = G.makeContract(); if (!c) break; st.contracts.push(c); }
    },
    save() { if (K.noSave) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(K.state)); } catch (e) { /* voll/gesperrt */ } },
    load() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return null;
        const old = JSON.parse(raw);
        const st = Object.assign(newState(), old);
        if ((old.v || 1) < 2) { st.log = []; st.v = 2; } // v2: Journal-Einträge nutzen Icon-Platzhalter [[name]]
        st.stats = Object.assign(newState().stats, st.stats);
        st.story = Object.assign({ i: 0, prog: {} }, st.story);
        st.fab = Object.assign({ owned: false, land: 0, node: 0 }, st.fab);
        if (!old.sales) st.sales.day = Math.floor(st.time / K.DAY_LENGTH); // ältere Spielstände: Umsatzbuch beginnt heute
        return st;
      } catch (e) { return null; }
    },
    reset() { localStorage.removeItem(SAVE_KEY); K.state = newState(); G.start(); K.emit('reset'); },

    // ---------------------------------------------------------- Stufe & Entdeckungen
    discoveredCount() { let n = 0; for (const id in K.state.known) if (SUBS[id] && SUBS[id].buy === undefined) n++; return n; },
    totalDiscoverable() { return Object.values(SUBS).filter(s => s.buy === undefined).length; },
    nextLevel() { return K.LEVELS[K.state.level] || null; },
    checkLevel() {
      const st = K.state, n = G.discoveredCount();
      while (K.LEVELS[st.level] && n >= K.LEVELS[st.level].need) {
        st.level++;
        const L = K.LEVELS[st.level - 1];
        K.emit('levelup', L);
        G.addCat();
      }
    },
    /** Stoff als bekannt markieren. Gibt true zurück, wenn neu entdeckt. */
    discover(id, silent) {
      const st = K.state, s = SUBS[id];
      if (!s || st.known[id]) return false;
      st.known[id] = 1;
      if (s.buy === undefined) {
        const bonus = Math.round(15 + Math.max(s.value, 0) * 8);
        st.money += bonus;
        if (!silent) K.emit('discover', { sub: s, bonus });
        G.checkLevel();
      }
      return true;
    },
    discoverRx(rx) {
      const st = K.state;
      if (st.rx[rx.id]) return false;
      st.rx[rx.id] = 1;
      delete st.hints[rx.id];
      return true;
    },
    vesselCap() { const u = K.state.upgrades; return u.vessel3 ? 30 : u.vessel2 ? 10 : 4; },
    damageFactor() { const u = K.state.upgrades; return (u.shield ? 0.5 : 1) * (u.modern ? 0.5 : 1); },

    // ---------------------------------------------------------- Markt
    marketDepth() { return 300 * Math.pow(4, K.state.level - 1); },
    /** Aktueller Verkaufspreis pro Einheit (mit Marktsättigung und Tagesnachfrage). */
    price(id) {
      const s = SUBS[id];
      if (s.value <= 0) return s.value;
      const sat = K.state.market[id] || 0;
      return s.value * Math.max(0.3, 1 / (1 + sat / G.marketDepth())) * G.demandMult(id);
    },
    /** Sättigung allein (0..1, 1 = voller Preis) – ohne Tagesnachfrage. */
    saturation(id) { return Math.max(0.3, 1 / (1 + (K.state.market[id] || 0) / G.marketDepth())); },
    /** Faktor aus dem Marktbericht: besonders gefragt ×1,6, Branche im Aufwind ×1,25, Überangebot ×0,75. */
    demandMult(id) {
      const d = K.state.demand, s = SUBS[id];
      if (!d || s.value <= 0) return 1;
      return (d.hot.includes(id) ? K.MARKET.hot : 1) * (s.cat === d.boom ? K.MARKET.boom : s.cat === d.slump ? K.MARKET.slump : 1);
    },
    /** Sortiment: wird dieser Stoff angeboten? Abfälle (Wert ≤ 0) gehen immer in die Entsorgung. */
    offered(id) { return SUBS[id].value <= 0 || !K.state.noSell[id]; },
    setOffered(id, on) {
      const st = K.state;
      if (on) delete st.noSell[id]; else if (SUBS[id].value > 0) st.noSell[id] = 1;
      if (!on && st.contracts.some(c => c.sub === id)) { // Aufträge für Ausgelistetes fallen weg
        st.contracts = st.contracts.filter(c => c.sub !== id);
        while (st.contracts.length < 3) { const c = G.makeContract(); if (!c) break; st.contracts.push(c); }
      }
    },
    /** Was im Marktbericht vorkommen kann: selbst hergestellte, bekannte Produkte im Sortiment. */
    marketPool() {
      const st = K.state;
      return Object.keys(st.known).filter(id => SUBS[id] && SUBS[id].buy === undefined && SUBS[id].value > 1 && !SUBS[id].tags.includes('waste') && G.offered(id));
    },
    /** Neuer Marktbericht (einmal pro Spieltag): drei gefragte Produkte, eine Branche im Aufwind, eine mit Überangebot. */
    rollDemand(day, rnd) {
      rnd = rnd || Math.random;
      const pool = G.marketPool(), pick = a => a.splice(Math.floor(rnd() * a.length), 1)[0];
      const cats = [...new Set(pool.map(id => SUBS[id].cat))].filter(c => c !== 'abfall');
      const hot = [], p = pool.slice();
      while (hot.length < 3 && p.length) hot.push(pick(p));
      const boom = cats.length ? pick(cats) : null, slump = cats.length > 2 ? pick(cats) : null;
      const prev = K.state.demand.day;
      K.state.demand = { day, hot, boom, slump, line: Math.floor(rnd() * 3) };
      if (prev >= 0 && prev !== day && hot.length) K.emit('market', K.state.demand); // Meldung nur bei einem echten Tageswechsel
    },
    /** Schlagzeilen zum aktuellen Marktbericht: { boom, slump, hot } (Texte, ohne HTML). */
    marketNews() {
      const d = K.state.demand, M = K.MARKET, cn = c => K.CATEGORIES[c] || c;
      return {
        boom: d.boom ? (M.boomNews[d.boom] || M.boomAny.replace('{c}', cn(d.boom))) : '',
        slump: d.slump ? M.slumpNews[(d.line || 0) % M.slumpNews.length].replace('{c}', cn(d.slump)) : '',
        hot: M.hotNews[(d.line || 0) % M.hotNews.length]
      };
    },
    /** Tagesumsatz abschließen und Verlauf (7 Tage) fortschreiben. */
    closeDay(day) {
      const s = K.state.sales;
      let top = null; for (const id in s.by) if (!top || s.by[id] > s.by[top]) top = id;
      s.hist.push({ day: s.day, sum: s.sum, top });
      if (s.hist.length > 7) s.hist.shift();
      K.state.sales = { day, by: {}, sum: 0, hist: s.hist };
    },
    /** Auftrag ablehnen: Er wird durch einen anderen ersetzt. */
    declineContract(i) {
      const st = K.state, old = st.contracts[i];
      if (!old) return false;
      const c = G.makeContract([old.sub]);
      if (!c) return false;
      st.contracts[i] = c;
      return true;
    },
    buyPrice(id) { return SUBS[id].buy; },
    canBuy(id) { const s = SUBS[id]; return s.buy !== undefined && s.tier <= K.state.level; },
    buy(id, n) {
      const st = K.state, cost = G.buyPrice(id) * n;
      if (!G.canBuy(id) || st.money < cost) return false;
      st.money -= cost;
      st.inv[id] = (st.inv[id] || 0) + n;
      G.discover(id);
      return true;
    },
    /** Verkauf (aus Lager oder Fabrik). pur = Reinheit 0..1 (nur Fabrik; ohne Angabe neutral). Gibt Erlös zurück. */
    sell(id, n, pur) {
      const st = K.state;
      const q = pur === undefined ? null : K.qualityOf(id, pur);
      const gain = G.price(id) * n * (q ? q.mult : 1);
      if (q && q.risk && gain > 0) st.recallPool = (st.recallPool || 0) + gain * q.risk;
      if (q && q.need === 'hi' && q.grade.id === 'hi') st.stats.hiSold = (st.stats.hiSold || 0) + n;
      st.money += gain;
      if (gain > 0) { st.stats.earned += gain; st.sales.by[id] = (st.sales.by[id] || 0) + gain; st.sales.sum += gain; }
      st.market[id] = (st.market[id] || 0) + n;
      for (const c of st.contracts) {
        if (c.sub === id && c.left > 0) {
          c.left -= n;
          if (c.left <= 0) {
            st.money += c.reward; st.stats.earned += c.reward;
            K.toast('Auftrag erfüllt: ' + SUBS[id].name + ' – Prämie ' + K.fmt(c.reward) + ' $', 'good', 'coin');
            c.done = true; st.stats.contracts++;
          }
        }
      }
      G.storyDeliver(id, n);
      if (st.contracts.some(c => c.done)) {
        st.contracts = st.contracts.filter(c => !c.done);
        while (st.contracts.length < 3) { const c = G.makeContract(); if (!c) break; st.contracts.push(c); }
      }
      return gain;
    },
    sellInv(id, n) {
      const st = K.state;
      n = Math.min(n, Math.floor(st.inv[id] || 0));
      if (n <= 0 || !G.offered(id)) return 0;
      st.inv[id] -= n; if (st.inv[id] < 1e-6) delete st.inv[id];
      return G.sell(id, n);
    },
    takeInv(id, n) {
      const st = K.state;
      if ((st.inv[id] || 0) < n) return false;
      st.inv[id] -= n; if (st.inv[id] < 1e-6) delete st.inv[id];
      return true;
    },
    makeContract(exclude) {
      const st = K.state;
      const pool = Object.keys(st.known).filter(id => SUBS[id] && SUBS[id].buy === undefined && SUBS[id].value > 1 &&
        !SUBS[id].tags.includes('waste') && G.offered(id) && !(exclude && exclude.includes(id)) && !st.contracts.some(c => c.sub === id));
      if (!pool.length) return null;
      const id = pool[Math.floor(Math.random() * pool.length)];
      const qty = Math.max(5, Math.round(15 * Math.pow(3, st.level - 1) * (0.5 + Math.random())));
      return { sub: id, qty, left: qty, reward: Math.round(SUBS[id].value * qty * 1.5 + 50 * st.level) };
    },
    /** Rückrufe: Wer unreine Arzneien oder Lebensmittel verkauft, riskiert, den Umsatz (und mehr) zurückzahlen zu müssen. */
    tickQuality(dt, rnd) {
      const st = K.state;
      if (!(st.recallPool > 1)) { st.recallPool = 0; return; }
      st.recallPool *= Math.pow(0.99, dt);
      if ((rnd || Math.random)() < 0.015 * dt) {
        const fine = Math.min(Math.max(0, st.money), Math.round(st.recallPool * 1.2));
        st.money -= fine; st.stats.recalls++; st.stats.recallCost += fine; st.recallPool = 0;
        K.emit('recall', { fine });
      }
    },
    tickMarket(dt, rnd) {
      const st = K.state, m = st.market, f = Math.pow(0.995, dt);
      for (const id in m) { m[id] *= f; if (m[id] < 0.01) delete m[id]; }
      const day = Math.floor(st.time / K.DAY_LENGTH);
      if (st.sales.day !== day) G.closeDay(day);
      // Neuer Bericht bei Tageswechsel – oder sofort, sobald es zum ersten Mal eigene Produkte gibt
      if (st.demand.day !== day || (!st.demand.hot.length && G.marketPool().length)) G.rollDemand(day, rnd);
    },

    // ---------------------------------------------------------- Shop
    buyTool(id) {
      const st = K.state, t = K.LAB_TOOLS.find(x => x.id === id);
      if (!t || st.tools[id] || t.tier > st.level || st.money < t.cost) return false;
      st.money -= t.cost; st.tools[id] = 1; return true;
    },
    buyUpgrade(id) {
      const st = K.state, u = K.LAB_UPGRADES.find(x => x.id === id);
      if (!u || st.upgrades[id] || u.tier > st.level || st.money < u.cost || (u.req && !st.upgrades[u.req])) return false;
      st.money -= u.cost; st.upgrades[id] = 1; return true;
    },
    hintCost() { return 40 * Math.pow(4, K.state.level - 1); },
    /** Kauft einen Hinweis auf eine noch unentdeckte, aber machbare Reaktion. */
    buyHint() {
      const st = K.state, cost = G.hintCost();
      if (st.money < cost) return null;
      const pool = K.RX.filter(r => r.outs.length && !r.boom && !st.rx[r.id] && !st.hints[r.id] && st.tools[r.proc] &&
        r.need.every(id => st.known[id] || G.canBuy(id)) && r.outs.some(o => !st.known[o.id]));
      if (!pool.length) return false;
      const r = pool[Math.floor(Math.random() * pool.length)];
      st.money -= cost; st.hints[r.id] = 1; st.stats.hints++;
      return r;
    },
    // ---------------------------------------------------------- Chipfabrik
    /** Chips pro Wafer beim aktuellen Technologieknoten. */
    fabYield() { return K.FAB.nodes[K.state.fab.node].mult; },
    buyFab() {
      const st = K.state;
      if (st.fab.owned || st.level < K.FAB.tier || st.money < K.FAB.cost) return false;
      st.money -= K.FAB.cost; st.fab.owned = true; return true;
    },
    buyFabLand() {
      const st = K.state, next = K.FAB.land[st.fab.land + 1];
      if (!st.fab.owned || !next || st.money < next[2]) return false;
      st.money -= next[2]; st.fab.land++; return true;
    },
    /** Nächsten Technologieknoten erforschen. Gibt true oder einen Fehlertext zurück. */
    buyFabNode() {
      const st = K.state, next = K.FAB.nodes[st.fab.node + 1];
      if (!st.fab.owned || !next) return 'Kein weiterer Knoten.';
      if (next.need && !st.machines.some(m => m.type === next.need && m.site === 'fab')) return 'Dafür muss ein ' + K.MACHINES[next.need].name + ' im Reinraum stehen.';
      if (st.money < next.cost) return 'Zu wenig Geld.';
      st.money -= next.cost; st.fab.node++; return true;
    },

    /** Neue Katze zieht ein (optional mit festem Namen). */
    addCat(name) {
      const st = K.state;
      const free = K.CAT_NAMES.filter(n => !st.cats.some(c => c.name === n));
      name = name || free[0];
      if (!name) return null;
      const cat = { name, coat: K.CAT_COATS[st.cats.length % K.CAT_COATS.length] };
      st.cats.push(cat);
      K.emit('newcat', cat);
      return cat;
    },

    // ---------------------------------------------------------- Großkunden (Geschichte)
    storyCurrent() { return K.STORY[K.state.story.i] || null; },
    storyReward(s) {
      let v = 0;
      for (const id in s.need) v += Math.max(1, SUBS[id].value) * s.need[id];
      const raw = v * s.bonus * (1 + K.STORY.indexOf(s) * 0.6) + 200, mag = Math.pow(10, Math.max(1, Math.floor(Math.log10(raw)) - 1));
      return Math.round(raw / mag) * mag;
    },
    storyDeliver(id, n) {
      const st = K.state, s = G.storyCurrent();
      if (!s || !s.need[id]) return;
      st.story.prog[id] = Math.min(s.need[id], (st.story.prog[id] || 0) + n);
      for (const k in s.need) if ((st.story.prog[k] || 0) < s.need[k] - 1e-6) return;
      const reward = G.storyReward(s);
      st.money += reward; st.stats.earned += reward;
      st.story = { i: st.story.i + 1, prog: {} };
      K.emit('story', { done: s, reward, next: G.storyCurrent() });
      if (s.cat) G.addCat(s.catName);
    },

    // ---------------------------------------------------------- Erfolge
    checkAchievements() {
      const st = K.state;
      for (const a of K.ACHIEVEMENTS) {
        if (st.ach[a.id]) continue;
        let ok = false;
        try { ok = a.check(st); } catch (e) { ok = false; }
        if (!ok) continue;
        st.ach[a.id] = 1;
        st.money += a.reward;
        K.emit('achievement', a);
      }
    },

    log(entry) { const l = K.state.log; l.unshift(entry); if (l.length > 60) l.length = 60; }
  };

  // ------------------------------------------------------------ Reinheit & Qualität
  K.QUALITY = {
    start: 0.97, // Reinheit zugekaufter Rohstoffe („technisch“)
    grades: [{ id: 'hi', name: 'hochrein', min: 0.995 }, { id: 'pure', name: 'rein', min: 0.98 }, { id: 'tech', name: 'technisch', min: 0 }],
    // Trennverfahren: Anteil der Verunreinigungen, der im Produkt bleibt
    purify: { chroma: 0.03, distill: 0.25, crystal: 0.35, extract: 0.5, electro: 0.5, filter: 0.6 },
    // Alle anderen Verfahren fügen Nebenprodukte hinzu (Arzneiformen nur wenig: Pressen und Abfüllen ist keine Chemie)
    dirt: { ferment: 0.03, tablet: 0.004, steril: 0.002, _default: 0.01 },
    // Bauart der Maschine (style 0 alt, 1 Stahl, 2 modern): Faktor auf die Verunreinigung (dirt) und auf den Rest nach dem Trennen (sep)
    style: [{ dirt: 2, sep: 1.5, name: 'alt' }, { dirt: 1, sep: 1, name: 'Stahl' }, { dirt: 0.5, sep: 0.6, name: 'modern' }],
    gmp: { dirt: 0.2, sep: 0.5 } // Pharma-Bauweise (GMP): zusätzlich
  };
  K.grade = pur => K.QUALITY.grades.find(g => pur >= g.min);
  /** Qualitätsfaktoren einer Maschinenbauart: { dirt, sep, name } (kleiner = sauberer). */
  K.machineQuality = function (d) {
    const Q = K.QUALITY, s = Q.style[d.style] || Q.style[1], g = d.gmp ? Q.gmp : { dirt: 1, sep: 1 };
    return { dirt: s.dirt * g.dirt, sep: s.sep * g.sep, name: d.gmp ? 'GMP' : s.name };
  };
  /** Preisfaktor (mult) und Rückrufrisiko (risk) eines Stoffs bei gegebener Reinheit. */
  K.qualityOf = function (id, pur) {
    const s = SUBS[id], g = K.grade(pur);
    if (s.value <= 0) return { grade: g, mult: 1, risk: 0 };
    if (s.tags.includes('drug')) return { grade: g, need: 'hi', mult: g.id === 'hi' ? 1.3 : g.id === 'pure' ? 0.9 : 0.6, risk: g.id === 'hi' ? 0 : g.id === 'pure' ? 0.3 : 1 };
    if (s.cat === 'nahrung' || s.cat === 'aroma') return { grade: g, need: 'pure', mult: g.id === 'hi' ? 1.1 : g.id === 'pure' ? 1 : 0.8, risk: g.id === 'tech' ? 0.5 : 0 };
    return { grade: g, mult: g.id === 'hi' ? 1.2 : g.id === 'pure' ? 1.08 : 1, risk: 0 };
  };

  // ------------------------------------------------------------ Marktbericht
  // Jeden Spieltag (6 Uhr) neu: drei Produkte sind besonders gefragt, eine Branche boomt, eine hat Überangebot.
  K.MARKET = {
    hot: 1.6, boom: 1.25, slump: 0.75,
    // Schlagzeilen je Branche (Aufwind); fehlt eine, gilt die allgemeine
    boomNews: {
      basis: 'Bauboom in der Region – Grundstoffe gehen weg wie warme Semmeln.',
      gas: 'Kälteeinbruch: Industrie und Kliniken bestellen Gase nach.',
      säure: 'Die Galvanikbetriebe haben volle Auftragsbücher – Säuren sind gefragt.',
      base: 'Seifensieder und Papierfabriken suchen dringend Laugen.',
      metall: 'An der Rohstoffbörse ziehen die Metallpreise an.',
      salz: 'Strenger Winter angekündigt – die Städte kaufen Salze auf Vorrat.',
      organik: 'Lösemittel sind knapp – die Lackindustrie zahlt gut.',
      kunststoff: 'Verpackungshersteller decken sich mit Kunststoffen ein.',
      werkstoff: 'Großbaustelle am Hafen: Werkstoffe sind gefragt.',
      dünger: 'Frühjahr auf dem Land – die Höfe brauchen Dünger.',
      konsum: 'Kaufrausch vor den Feiertagen – Konsumgüter sind begehrt.',
      nahrung: 'Volksfest-Saison: Lebensmittel verkaufen sich prächtig.',
      pharma: 'Grippewelle in der Stadt – die Apotheken bestellen Arzneien.',
      bio: 'Neue Fördergelder für die Forschung – Biochemie ist gefragt.',
      pigment: 'Die Altstadt bekommt einen frischen Anstrich – Farben sind gefragt.',
      technik: 'Ein neues Smartphone ist vorgestellt – Hightech-Bauteile sind gefragt.',
      sprengstoff: 'Silvester naht, und der Steinbruch sprengt auch wieder.',
      katalysator: 'Die Raffinerien tauschen ihre Katalysatoren aus.',
      aroma: 'Die Süßwarenmesse beginnt – Aromen sind gefragt.',
      agro: 'Schädlinge im Umland – Pflanzenschutz ist gefragt.',
      medizin: 'Die Krankenhäuser füllen ihre Lager auf.',
      kern: 'Brennelementwechsel im Kraftwerk – Kernbrennstoff ist gefragt.'
    },
    boomAny: 'Gute Konjunktur für {c}: Die Preise steigen.',
    slumpNews: ['Ein Großhändler wirft {c} billig auf den Markt.', 'Überangebot bei {c} – die Lager der Händler sind voll.', 'Die Konkurrenz unterbietet sich bei {c}.'],
    hotNews: ['Heute besonders gefragt', 'Die Händler reißen sich um', 'Kunden fragen ständig nach']
  };

  // ------------------------------------------------------------ Tageszeit
  K.DAY_LENGTH = 420; // Sekunden Spielzeit pro Tag
  /** { p: 0..1 Tagesfortschritt (0 = 6 Uhr), dark: 0..1 Dunkelheit, hour, min, day } */
  K.daylight = function () {
    const L = K.DAY_LENGTH, t = K.state ? K.state.time : 0, p = (t % L) / L;
    const dark = p <= 0.55 ? 0 : p <= 0.65 ? (p - 0.55) / 0.1 : p <= 0.92 ? 1 : 1 - (p - 0.92) / 0.08;
    const h = (6 + p * 24) % 24;
    return { p, dark, hour: h | 0, min: (h % 1) * 60 | 0, day: (t / L | 0) + 1 };
  };

  K.fmt = function (n) {
    const a = Math.abs(n);
    if (a >= 1e12) return (n / 1e12).toFixed(2) + ' Bio.';
    if (a >= 1e9) return (n / 1e9).toFixed(2) + ' Mrd.';
    if (a >= 1e6) return (n / 1e6).toFixed(2) + ' Mio.';
    if (a >= 1e4) return Math.round(n).toLocaleString('de-DE');
    if (a >= 100) return String(Math.round(n));
    return (Math.round(n * 10) / 10).toLocaleString('de-DE');
  };
  K.rxText = function (rx) {
    const part = l => l.map(x => (x.n > 1 ? x.n + ' ' : '') + SUBS[x.id].name).join(' + ');
    return part(rx.ins) + (rx.cat ? ' [' + SUBS[rx.cat].name + ']' : '') + ' → ' + (rx.outs.length ? part(rx.outs) : 'Explosion');
  };
})(KAT);
