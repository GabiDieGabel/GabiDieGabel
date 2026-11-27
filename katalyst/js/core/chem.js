// KATalyst – Chemie-Engine
// - findet Reaktionen (handgeschrieben + generische Regeln)
// - führt Laborexperimente aus (react)
// - berechnet Marktwerte und Freischalt-Tiefe aller Stoffe
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const SUBS = K.SUBS;
  const has = (id, tag) => SUBS[id] && SUBS[id].tags.includes(tag);
  const HOT = { heat: 1, burn: 1, furnace: 1, arc: 1 };

  // ------------------------------------------------------------ generische Regeln
  const ACID = { hcl: 'cl', h2so4: 'so4', hno3: 'no3', h3po4: 'po4', acetic: 'ac' };
  const BASE = { naoh: 'na', koh: 'k', lioh: 'li', caoh2: 'ca', cao: 'ca', mgo: 'mg', mgoh2: 'mg', nh3: 'nh4' };
  const METAL = { fe: 'fe', zn: 'zn', mg: 'mg', al: 'al', li: 'li', na: 'na', k: 'k', pb: 'pb', ni: 'ni', cobalt: 'co' };
  const NOBLE = { ag: 'ag' }; // löst sich nur in Salpetersäure
  const OXIDE = { cuo: 'cu', fe2o3: 'fe', al2o3: 'al', zno: 'zn', pbo: 'pb', coo: 'co' };
  const CO2BASE = { naoh: 'na', koh: 'k', lioh: 'li', caoh2: 'ca' };
  const PRECIP_CAT = { ca: 1, mg: 1, fe: 1, zn: 1, cu: 1, li: 1 };
  const PRECIP_AN = { cl: 1, so4: 1, no3: 1, ac: 1 };
  // Löslichkeitsregeln für Fällungsreaktionen (stark vereinfacht)
  const ALKALI = { na: 1, k: 1, nh4: 1 };
  const INSOL_SO4 = { ba: 1, sr: 1, pb: 1, ca: 1 }, INSOL_CL = { ag: 1, pb: 1 };
  const insoluble = (c, a) => !ALKALI[c] && ((a === 'co3' || a === 'po4') ? !(c === 'li' && a === 'po4') : a === 'so4' ? !!INSOL_SO4[c] : a === 'cl' ? !!INSOL_CL[c] : false);
  const KILLERS = { bleach: 1, ethanol: 1, h2o2: 1, sanitizer: 1, cl2: 1 };
  const saltParts = id => { const i = id.indexOf('_'); return i < 0 ? null : [id.slice(0, i), id.slice(i + 1)]; };
  const isSalt = id => SUBS[id] && SUBS[id].cat !== undefined && id.includes('_') && K.CATIONS[id.split('_')[0]] && K.ANIONS[id.split('_')[1]];

  function mk(proc, ins, outs, o) {
    for (const x of outs) if (!SUBS[x]) return null;
    const r = Object.assign({ proc, ins: ins.map(id => ({ id, n: 1 })), outs: outs.map(id => ({ id, n: 1 })), q: 0, generic: true }, o || {});
    r.need = ins.concat(r.cat ? [r.cat] : []).sort();
    r.id = proc + ':' + r.need.join('+');
    return r;
  }

  function genericPair(a, b, proc) {
    if (proc === 'mix') {
      if (ACID[a] && BASE[b]) {
        const salt = BASE[b] + '_' + ACID[a];
        return mk(proc, [a, b], b === 'nh3' ? [salt] : [salt, 'h2o'], { q: 2, name: 'Neutralisation', msg: 'Säure und Base neutralisieren sich – es wird warm.' });
      }
      if (a === 'hno3' && NOBLE[b]) return mk(proc, [a, b], [NOBLE[b] + '_no3', 'no2', 'h2o'], { q: 1, name: 'Edelmetall in Salpetersäure', msg: 'Braune Dämpfe – das Edelmetall löst sich auf.' });
      if (ACID[a] && METAL[b]) {
        const salt = METAL[b] + '_' + ACID[a];
        const boom = b === 'na' ? 1 : b === 'k' ? 2 : 0;
        if (a === 'hno3') return mk(proc, [a, b], [salt, 'no2', 'h2o'], { q: 2, boom, name: 'Metall in Salpetersäure', msg: 'Braune Dämpfe! Das Metall löst sich auf.' });
        return mk(proc, [a, b], [salt, 'h2'], { q: 1, boom, name: 'Metall in Säure', msg: 'Das Metall löst sich sprudelnd auf, ein Gas entweicht.' });
      }
      if (ACID[a] && (b === 'nahco3' || (isSalt(b) && saltParts(b)[1] === 'co3'))) {
        const c = b === 'nahco3' ? 'na' : saltParts(b)[0];
        return mk(proc, [a, b], [c + '_' + ACID[a], 'co2', 'h2o'], { fx: 'foam', name: 'Carbonat + Säure', msg: 'Es schäumt kräftig auf!' });
      }
      if (ACID[a] && OXIDE[b]) return mk(proc, [a, b], [OXIDE[b] + '_' + ACID[a], 'h2o'], { q: 1, name: 'Oxid in Säure', msg: 'Das Oxid löst sich langsam auf.' });
      if (a === 'co2' && b === 'nh3') return mk(proc, [a, b], ['nh4_co3'], { name: 'Hirschhornsalz', msg: 'Weiße Kristalle schlagen sich nieder.' });
      if (a === 'co2' && CO2BASE[b]) return mk(proc, [a, b], [CO2BASE[b] + '_co3', 'h2o'], { name: 'Carbonatisierung', msg: 'Die Lauge schluckt das Gas.' });
      if (isSalt(a) && isSalt(b)) {
        const [ca, aa] = saltParts(a), [cb, ab] = saltParts(b);
        if (ca !== cb && aa !== ab && !insoluble(ca, aa) && !insoluble(cb, ab) && insoluble(ca, ab))
          return mk(proc, [a, b], [ca + '_' + ab, cb + '_' + aa], { name: 'Fällungsreaktion', msg: 'Ein Niederschlag fällt aus der Lösung.' });
      }
      if (has(a, 'culture') && (KILLERS[b] || has(b, 'acid') || (has(b, 'base') && b !== 'nh3')))
        return mk(proc, [a], ['biomass'], { cat: b, name: 'Kultur abgetötet', msg: 'Die Kultur überlebt das nicht. Arme Mikroben.' });
    }
    if (proc === 'heat') {
      if (a === 'h2so4' && isSalt(b)) {
        const [c, an] = saltParts(b);
        const acid = { cl: 'hcl', no3: 'hno3', ac: 'acetic' }[an];
        if (acid) return mk(proc, [a, b], [acid, c + '_so4'], { name: 'Säure aus Salz', msg: 'Die stärkere Säure treibt die flüchtigere aus ihrem Salz.' });
      }
    }
    return null;
  }

  function genericSingle(a, proc) {
    const s = SUBS[a];
    if (HOT[proc] && (has(a, 'culture') || has(a, 'protein'))) return mk(proc, [a], ['biomass'], { name: 'Denaturierung', msg: 'Hitze zerstört empfindliche Biomoleküle und Zellen.' });
    if (proc === 'furnace' && has(a, 'fuel') && s.state !== 'g' && !has(a, 'explosive')) return mk(proc, [a], ['tar'], { name: 'Pyrolyse', fx: 'smoke', msg: 'Unter Luftabschluss verkohlt alles zu einer schwarzen Masse.' });
    if (proc === 'heat' && has(a, 'drug') && s.state === 's') return mk(proc, [a], ['tar'], { name: 'Zersetzung', fx: 'smoke', msg: 'Der Wirkstoff zersetzt sich. Schade drum.' });
    return null;
  }

  function genericBurn(ids) {
    if (!ids.every(id => has(id, 'fuel') && !has(id, 'explosive'))) return null;
    const vol = ids.some(id => has(id, 'volatile'));
    return mk('burn', ids, ['co2', 'h2o'], { q: 3, fire: 1, boom: vol && ids.length ? 1 : 0, name: 'Verbrennung', msg: vol ? 'WUMM – die Dämpfe verpuffen!' : 'Es brennt ab.' });
  }

  // ------------------------------------------------------------ Index & Suche
  const byIdMap = {};
  const byProc = {};
  for (const r of K.RX) {
    if (byIdMap[r.id]) throw new Error('Doppelte Reaktion: ' + r.id);
    byIdMap[r.id] = r;
    (byProc[r.proc] = byProc[r.proc] || []).push(r);
  }
  const genCache = {};

  function generic(ids, proc) {
    const key = proc + ':' + ids.slice().sort().join('+');
    if (key in genCache) return genCache[key];
    let r = null;
    if (ids.length === 2) r = genericPair(ids[0], ids[1], proc) || genericPair(ids[1], ids[0], proc);
    else if (ids.length === 1) r = genericSingle(ids[0], proc);
    if (!r && proc === 'burn') r = genericBurn(ids.slice().sort());
    if (r && byIdMap[r.id]) r = null; // handgeschriebene Reaktion hat Vorrang
    return (genCache[key] = r);
  }

  /** Reaktion über ihre ID (proc:a+b+c) finden – auch generische. */
  function byId(id) {
    if (byIdMap[id]) return byIdMap[id];
    const i = id.indexOf(':');
    const proc = id.slice(0, i), ids = id.slice(i + 1).split('+');
    let r = generic(ids, proc);
    if (r && r.id === id) return r;
    // generische Reaktion mit Katalysator-Rolle (z. B. Kultur + Säure)
    if (ids.length === 2) { r = generic(ids, proc); if (r) return r; }
    return null;
  }

  /** Beste Reaktion für einen Gefäßinhalt (Obermenge erlaubt). */
  function match(ids, proc) {
    const set = new Set(ids);
    let best = null;
    for (const r of byProc[proc] || []) {
      if (r.need.length <= ids.length && r.need.every(n => set.has(n)) && (!best || r.need.length > best.need.length)) best = r;
    }
    return best;
  }

  function matchGeneric(ids, proc) {
    let r = generic(ids, proc);
    if (r) return r;
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      r = generic([ids[i], ids[j]], proc);
      if (r) return r;
    }
    for (const id of ids) { r = generic([id], proc); if (r) return r; }
    return null;
  }

  const NONE_MSG = {
    mix: ['Du rührst und rührst. Nichts passiert.', 'Es vermischt sich – mehr nicht.', 'Keine Reaktion. Die Katze gähnt.'],
    heat: ['Es wird warm, aber nichts verändert sich.', 'Es dampft ein bisschen. Das war’s.', 'Heiß, aber langweilig.'],
    burn: ['Das will einfach nicht brennen.', 'Die Flamme leckt daran, sonst nichts.'],
    filter: ['Alles läuft durch den Filter. Nichts zu trennen.', 'Im Filter bleibt nichts Interessantes zurück.'],
    distill: ['Es gibt hier nichts zu trennen.', 'Was hineinging, kommt auch wieder heraus.'],
    ferment: ['Nichts gärt. Fehlt eine Kultur oder das richtige Futter?', 'Es steht nur herum und riecht komisch.'],
    electro: ['Der Strom fließt nicht richtig. Nichts passiert.', 'Die Elektroden bleiben blank.'],
    cool: ['Jetzt ist es kalt. Sonst nichts.', 'Eiskalt und ereignislos.'],
    furnace: ['Es glüht – und bleibt, was es war.', 'Der Ofen hat sich mehr verändert als die Probe.'],
    pressure: ['Der Druck steigt, aber nichts reagiert.', 'Zischend entweicht der Druck. Kein Ergebnis.'],
    chroma: ['Auf der Säule trennt sich nichts auf.', 'Ein einziger, langweiliger Peak.'],
    grind: ['Jetzt ist es feiner. Mehr nicht.', 'Du reibst und reibst – es bleibt, was es war.'],
    form: ['Daraus lässt sich nichts Brauchbares formen.', 'Das Ergebnis sieht aus wie vorher, nur zerdrückt.'],
    crystal: ['Es dampft ein – zurück bleibt, was hineinkam.', 'Keine neuen Kristalle.'],
    extract: ['Die Phasen trennen sich wieder. Nichts herausgelöst.', 'Im Lösungsmittel ist nichts Interessantes.'],
    dry: ['Trocken. Sonst unverändert.', 'Da war wohl kein Wasser drin.'],
    uv: ['Hübsch beleuchtet – aber nichts passiert.', 'Das Licht lässt die Probe kalt.'],
    arc: ['Es blitzt und knistert, doch nichts verändert sich.', 'Der Lichtbogen hinterlässt nur einen Brandfleck.'],
    tablet: ['Die Presse knirscht – heraus fällt nur Krümelpulver.', 'Daraus wird keine Tablette. Fehlt ein Wirkstoff oder der Füllstoff?'],
    steril: ['Steril ist es jetzt – aber daraus wird kein Arzneimittel.', 'Nichts abzufüllen: Es fehlt ein Wirkstoff oder das Behältnis.']
  };

  /**
   * Analytik im Labor (DC-Kammer, HPLC, NMR): Hinweis, wenn ein Versuch nichts ergab.
   * level 1 = DC, 2 = HPLC, 3 = NMR. known(rxId) = schon entdeckt?, have(id) = im Lager oder kaufbar?
   * Bevorzugt unentdeckte Reaktionen, deren fehlende Zutat man schon hat. Gibt einen Text oder null zurück.
   */
  function analyze(contents, proc, level, known, have) {
    if (!level) return null;
    known = known || (() => false); have = have || (() => true);
    const ids = Object.keys(contents).filter(k => contents[k] > 0), set = new Set(ids);
    if (!ids.length) return null;
    const P = K.PROCS;
    let near = null, other = null, cat = null;
    const better = (old, s) => !old || s > old.s;
    for (const r of K.RX) {
      if (!r.outs.length || r.boom || r.fab) continue;
      const fresh = known(r.id) ? 0 : 2;
      const missing = r.ins.filter(x => !set.has(x.id));
      const present = r.ins.length - missing.length;
      if (!missing.length) {
        // alle Zutaten da: andere Methode oder fehlender Katalysator
        if (r.proc !== proc && (!r.cat || set.has(r.cat)) && better(other, fresh)) other = { r, s: fresh };
        if (r.proc === proc && r.cat && !set.has(r.cat) && better(cat, fresh + (have(r.cat) ? 1 : 0))) cat = { r, s: fresh + (have(r.cat) ? 1 : 0) };
      } else if (r.proc === proc && missing.length === 1 && present >= 1 && (!r.cat || set.has(r.cat))) {
        const s = fresh + (have(missing[0].id) ? 1 : 0);
        if (better(near, s)) near = { r, s, miss: missing[0].id };
      }
    }
    if (level >= 3) {
      if (cat) return 'Das NMR-Spektrum zeigt: Mit dem Katalysator ' + SUBS[cat.r.cat].name + ' käme die Reaktion in Gang.';
      if (other) return 'Das NMR-Spektrum verrät: Probier es mit „' + P[other.r.proc].name + '“.';
      if (near) return 'Das NMR-Spektrum verrät die fehlende Zutat: ' + SUBS[near.miss].name + '.';
    }
    if (near && level >= 2) return 'Die HPLC zeigt: Es fehlt noch eine Zutat aus der Gruppe „' + (K.CATEGORIES[SUBS[near.miss].cat] || SUBS[near.miss].cat) + '“.';
    if (near) return 'Auf der DC-Platte zeichnet sich etwas ab: Es fehlt wohl nur noch eine einzige Zutat.';
    return level >= 3 && !cat && !other ? 'Das NMR-Spektrum zeigt nur, was hineinkam. Mit diesen Stoffen geht hier nichts.' : null;
  }

  /**
   * Laborexperiment. contents: {id: menge}. Gibt ein Ergebnisobjekt zurück und verändert contents NICHT.
   * { type:'reaction'|'boom'|'none'|'empty', rx, n, contents, produced, boom, fire, fx, toxic[], msg, hint }
   */
  function react(contents, proc, rnd) {
    rnd = rnd || Math.random;
    const ids = Object.keys(contents).filter(k => contents[k] > 0);
    if (!ids.length) return { type: 'empty', msg: 'Das Gefäß ist leer.' };
    let rx = match(ids, proc);
    const usesShock = rx && rx.ins.some(x => has(x.id, 'shock'));
    const shock = ids.find(id => has(id, 'shock'));
    if (shock && !usesShock && proc !== 'cool' && rnd() < 0.4)
      return { type: 'boom', boom: SUBS[shock].boom || 3, contents: {}, msg: SUBS[shock].name + ' verträgt keine Erschütterung – BUMM!' };

    if (!rx) {
      if (HOT[proc]) {
        const ex = ids.filter(id => has(id, 'explosive'));
        if (ex.length) {
          const power = Math.max(...ex.map(id => SUBS[id].boom || 2));
          return { type: 'boom', boom: power, contents: {}, msg: SUBS[ex[0]].name + ' und Hitze – eine gewaltige Explosion!' };
        }
        const ox = ids.find(id => has(id, 'oxidizer') && id !== 'o2');
        const fuel = ids.find(id => has(id, 'fuel') && id !== ox);
        if (ox && fuel) return { type: 'boom', boom: 2, contents: {}, msg: SUBS[ox].name + ' oxidiert ' + SUBS[fuel].name + ' schlagartig – Explosion!' };
      }
      if (proc === 'grind') {
        const ex = ids.find(id => has(id, 'explosive'));
        if (ex) return { type: 'boom', boom: SUBS[ex].boom || 2, contents: {}, msg: SUBS[ex].name + ' im Mörser zerreiben? Keine gute Idee – BUMM!' };
      }
      rx = matchGeneric(ids, proc);
    }
    if (rx) {
      const n = Math.min(...rx.ins.map(x => Math.floor(contents[x.id] / x.n)));
      if (n >= 1) {
        const out = Object.assign({}, contents), produced = {};
        for (const x of rx.ins) { out[x.id] -= x.n * n; if (out[x.id] <= 0) delete out[x.id]; }
        for (const x of rx.outs) { out[x.id] = (out[x.id] || 0) + x.n * n; produced[x.id] = x.n * n; }
        const boom = rx.boom || 0;
        const toxic = rx.outs.map(x => x.id).filter(id => has(id, 'toxic') && SUBS[id].state === 'g');
        return {
          type: 'reaction', rx, n, produced, boom, fire: rx.fire || 0, fx: rx.fx, toxic,
          contents: boom >= 2 ? {} : out,
          msg: rx.msg || ('Reaktion! ' + rx.outs.map(x => SUBS[x.id].name).join(' + ') + ' entsteht.')
        };
      }
    }
    // Hinweise
    let hint = null;
    const set = new Set(ids);
    for (const r of K.RX) {
      const insOk = r.ins.every(x => set.has(x.id));
      if (!insOk) continue;
      if (r.proc === proc && r.cat && !set.has(r.cat)) { hint = 'Irgendetwas fehlt, damit die Reaktion in Gang kommt … ein Katalysator vielleicht?'; break; }
      if (r.proc !== proc && (!r.cat || set.has(r.cat))) hint = 'Die Stoffe könnten miteinander reagieren – aber nicht auf diese Weise.';
    }
    const msgs = NONE_MSG[proc] || NONE_MSG.mix;
    return { type: 'none', contents, msg: msgs[Math.floor(rnd() * msgs.length)], hint };
  }

  // ------------------------------------------------------------ alle Reaktionen aufzählen (für Werte/Tests/Hinweise)
  function enumerate() {
    const all = K.RX.slice();
    const ids = Object.keys(SUBS);
    const seen = new Set(all.map(r => r.id));
    const add = r => { if (r && !seen.has(r.id)) { seen.add(r.id); all.push(r); } };
    for (let i = 0; i < ids.length; i++) {
      for (const p of ['heat', 'furnace', 'burn', 'arc']) add(generic([ids[i]], p));
      for (let j = i + 1; j < ids.length; j++) for (const p of ['mix', 'heat']) add(generic([ids[i], ids[j]], p));
    }
    return all;
  }

  const TOOL_TIER = {};
  for (const t of K.LAB_TOOLS) TOOL_TIER[t.id] = t.tier;

  /** Marktwerte (v) und Freischalt-Tiefe (depth) für alle Stoffe berechnen. */
  function computeValues() {
    const all = K.chem.all = enumerate();
    const val = {}, fixed = {}, depth = {};
    for (const id in SUBS) {
      const s = SUBS[id];
      if (s.buy !== undefined) { val[id] = s.buy; fixed[id] = true; depth[id] = s.tier; }
      else if (s.v !== undefined) { val[id] = s.v; fixed[id] = true; }
    }
    // Phase 1: Freischalt-Tiefe (frühestmögliche Stufe, auf der ein Stoff herstellbar ist)
    const rDepth = new Map();
    for (let pass = 0; pass < 40; pass++) {
      let changed = false;
      for (const r of all) {
        if (!r.outs.length || !r.need.every(id => depth[id] !== undefined)) continue;
        const d = Math.max(TOOL_TIER[r.proc] || (K.PROCS[r.proc] && K.PROCS[r.proc].tier) || 1, ...r.need.map(id => depth[id]));
        rDepth.set(r, d);
        for (const o of r.outs) if (depth[o.id] === undefined || d < depth[o.id]) { depth[o.id] = d; changed = true; }
      }
      if (!changed) break;
    }
    // Phase 2: Wert = günstigste Route unter den FRÜHESTEN Routen (spätere, billigere Verfahren sind Extragewinn).
    // Routen aus Abfällen zählen nicht (Recycling ist reiner Bonus).
    for (let pass = 0; pass < 40; pass++) {
      let changed = false;
      for (const r of all) {
        const d = rDepth.get(r);
        if (d === undefined || r.boom >= 2) continue;
        if (r.ins.some(x => has(x.id, 'waste'))) continue;
        if (!r.ins.every(x => val[x.id] !== undefined)) continue;
        if (r.generic && r.outs.every(o => fixed[o.id])) continue;
        if (!r.outs.some(o => !fixed[o.id] && depth[o.id] === d)) continue;
        const cost = r.ins.reduce((s, x) => s + Math.max(val[x.id], 0.2) * x.n, 0) + 0.5;
        let credit = 0, units = 0;
        for (const o of r.outs) { if (fixed[o.id]) credit += Math.max(val[o.id], 0) * o.n * 0.5; else units += o.n; }
        if (!units) continue;
        const per = Math.max(cost * 1.45 * (r.mk || 1) - credit, cost * 0.4) / units;
        for (const o of r.outs) if (!fixed[o.id] && depth[o.id] === d && (val[o.id] === undefined || per < val[o.id] - 1e-9)) { val[o.id] = per; changed = true; }
      }
      if (!changed) break;
    }
    for (const id in SUBS) {
      const s = SUBS[id];
      s.depth = depth[id] === undefined ? 99 : depth[id];
      let v = val[id] === undefined ? 1 : val[id];
      if (s.buy !== undefined) v = s.buy * 0.5;
      s.value = Math.abs(v) >= 10 ? Math.round(v) : Math.round(v * 10) / 10;
    }
  }

  K.chem = { has, byId, match, matchGeneric, generic, react, analyze, enumerate, computeValues, HOT, all: [] };
  computeValues();
})(KAT);
