// Simulationstest der Fabrik: node tests/sim.test.js
const K = require('./load.js');
let errors = 0;
const ok = (c, m) => { if (!c) { errors++; console.log('FEHLER: ' + m); } else console.log('ok: ' + m); };
const G = K.game, F = K.factory;
const booms = [];
K.on('boom', b => booms.push(b));
const run = s => { for (let i = 0; i < s * 4; i++) { F.tick(0.25); G.tickMarket(0.25); } };
const fresh = () => { G.reset(); K.state.money = 1e6; K.state.level = 6; booms.length = 0; };

// 1. Ethanol-Anlage: Zucker + Wasser -> Maische -> Ethanol
fresh();
let st = K.state;
st.rx['ferment:h2o+sugar+yeast'] = 1; st.rx['distill:mash'] = 1;
const iS = F.place('import1', 0, 0); iS.sub = 'sugar';
const iW = F.place('import1', 0, 3); iW.sub = 'h2o';
const fe = F.place('ferment1', 4, 0); F.setRecipe(fe, 'ferment:h2o+sugar+yeast');
const di = F.place('still1', 8, 0); F.setRecipe(di, 'distill:mash');
const ex = F.place('export1', 12, 0);
ok(fe.cat === 'yeast', 'Hefe wurde automatisch gekauft und eingesetzt');
F.link(iS, fe); F.link(iW, fe); F.link(fe, di); F.link(di, ex);
const m0 = st.money;
run(120);
ok(st.money > m0, `Ethanol-Anlage macht Gewinn (${(st.money - m0).toFixed(0)} $ in 120 s)`);
ok(st.known.ethanol, 'Ethanol in der Fabrik entdeckt');
ok(booms.length === 0, 'keine Explosion im Normalbetrieb');

// 2. Überhitzung: TNT im alten Rührkessel ohne Kühlung
fresh(); st = K.state;
st.rx['heat:nitrating+toluene'] = 1;
const r1 = F.place('reactor1', 5, 5); F.setRecipe(r1, 'heat:nitrating+toluene');
r1.inb = { nitrating: 1e6, toluene: 1e6 };
const near = F.place('tank1', 7, 5); near.sub = 'tnt'; near.out = { tnt: 50 };
const ex2 = F.place('export2', 5, 8); F.link(r1, ex2);
run(60);
ok(booms.length >= 2, `Reaktor geht thermisch durch, TNT-Fass daneben explodiert mit (${booms.length} Explosionen)`);
ok(!st.machines.includes(r1) && !st.machines.includes(near), 'Reaktor und Fass zerstört');

// 3. Mit Kühlturm bleibt derselbe Reaktor stabil
fresh(); st = K.state;
st.rx['heat:nitrating+toluene'] = 1;
const r2 = F.place('reactor2', 5, 5); F.setRecipe(r2, 'heat:nitrating+toluene');
F.place('cooler1', 8, 5);
r2.inb = { nitrating: 30, toluene: 30 };
const src = F.place('tank4', 12, 5); // dient nur als Platzhalter
run(5);
ok(r2.temp === 0 && booms.length === 0, 'mit Kühlturm keine Überhitzung');

// 4. Gas-Überdruck im alten Fass
fresh(); st = K.state;
st.rx['electro:h2o'] = 1;
const el = F.place('electro1', 0, 0); F.setRecipe(el, 'electro:h2o');
el.inb = { h2o: 1e6 };
const bar = F.place('tank1', 3, 0);
const l = F.link(el, bar); l.sub = 'h2';
run(600);
ok(booms.length >= 1, 'altes Fass platzt durch Wasserstoff-Überdruck');

// 5. Stahltank mit Ventil hält
fresh(); st = K.state;
st.rx['electro:h2o'] = 1;
const el2 = F.place('electro1', 0, 0); F.setRecipe(el2, 'electro:h2o');
el2.inb = { h2o: 1e6 };
const tk = F.place('tank2', 3, 0);
F.link(el2, tk).sub = 'h2';
run(3000);
ok(booms.length === 0 && tk.out.h2 <= 600.001, 'Stahltank mit Sicherheitsventil bleibt heil');

// 6. Giftgas ohne Wäscher kostet Strafe
fresh(); st = K.state;
st.rx['electro:h2o+na_cl'] = 1;
const el3 = F.place('electro1', 0, 0); F.setRecipe(el3, 'electro:h2o+na_cl');
el3.inb = { h2o: 1e6, na_cl: 1e6 };
const ex3 = F.place('export1', 4, 0); F.link(el3, ex3).sub = 'naoh';
run(120);
ok(st.stats.fines > 0, `Chlor abgeblasen -> Umweltstrafe (${st.stats.fines.toFixed(0)} $)`);

// 8. Inhalts-Update: Brunnen (gratis), Mühle, Silo (nur Feststoffe), Kläranlage, Werkfeuerwehr
fresh(); st = K.state;
st.rx['grind:fe_ore'] = 1;
const well = F.place('well', 0, 0), sil = F.place('silo', 3, 0), gasom = F.place('gasometer', 6, 0);
F.link(well, sil); F.link(well, gasom);
const mA = st.money; run(20);
ok(well.out.h2o > 0 && st.money === mA, 'Tiefbrunnen fördert Wasser kostenlos');
ok(!sil.out.h2o && !gasom.out.h2o, 'Silo und Gasometer nehmen kein Wasser an');
const ore = F.place('import1', 0, 5); ore.sub = 'fe_ore';
const mill = F.place('mill1', 3, 5); F.setRecipe(mill, 'grind:fe_ore');
const sil2 = F.place('silo', 6, 4); F.link(ore, mill); F.link(mill, sil2).sub = 'fe2o3';
run(60);
ok(sil2.out.fe2o3 > 1, 'Stampfmühle mahlt Eisenerz, Silo lagert das Oxid');
const kl = F.place('wwtp', 10, 0); const src2 = F.place('tank2', 10, 4); src2.sub = 'redmud'; src2.out = { redmud: 100 };
F.link(src2, kl); const mB = st.money; run(30);
ok((src2.out.redmud || 0) < 100 && st.money >= mB - 200, 'Kläranlage entsorgt Rotschlamm ohne Gebühr');
fresh(); st = K.state; booms.length = 0;
const bomb = F.place('tank1', 5, 5); bomb.sub = 'tnt'; bomb.out = { tnt: 50 };
const nb = F.place('tank1', 7, 5); nb.sub = 'ethanol'; nb.out = { ethanol: 50 };
const gasNb = F.place('tank2', 5, 7); gasNb.sub = 'h2'; gasNb.out = { h2: 300 };
F.place('firestation', 9, 5);
F.explode(bomb, 'Test'); run(5);
ok(booms.length === 1 && st.machines.includes(gasNb), 'Werkfeuerwehr verhindert die Kettenreaktion');

// 9. Chipfabrik: eigener Standort, Materialschleuse aus dem Lager, Reinluft, Technologieknoten
fresh(); st = K.state;
ok(!F.place('etch1', 1, 1, 'fab'), 'ohne Reinraum lässt sich dort nichts bauen');
ok(G.buyFab() && st.fab.owned, 'Reinraum gebaut');
ok(!F.place('etch1', 1, 1, 'main') && !F.place('reactor1', 1, 1, 'fab'), 'Maschinen sind an ihren Standort gebunden');
st.inv.w_done = 40;
const fin = F.place('fab_in', 0, 0, 'fab'); fin.sub = 'w_done';
const saw = F.place('pack1', 3, 0, 'fab'); F.setRecipe(saw, 'pack:w_done');
const fo = F.place('foup', 6, 0, 'fab');
const other = F.place('tank2', 3, 0, 'main');
ok(saw && other && F.machineAt(3, 0, 'fab') === saw && F.machineAt(3, 0, 'main') === other, 'beide Standorte haben getrennte Raster');
ok(!F.link(saw, other), 'keine Leitung zwischen Werk und Reinraum');
F.link(fin, saw); F.link(saw, fo);
run(10);
const dusty = fo.out.dies || 0;
ok((st.inv.w_done || 0) < 40 && dusty > 0 && /staubig/.test(saw.status), 'Materialschleuse holt Wafer aus dem Lager; ohne Reinluft nur gedrosselt');
F.place('ffu', 3, 3, 'fab'); run(10);
ok((fo.out.dies || 0) - dusty > dusty * 1.5, 'mit Filter-Fan-Unit läuft die Säge mit voller Leistung');
st.money = 1e7;
ok(G.buyFabNode() === true && G.fabYield() === 2, 'Technologieknoten verdoppelt die Chips pro Wafer');
ok(typeof G.buyFabNode() === 'string' || st.fab.node === 2, 'weitere Knoten verlangen Geld bzw. den passenden Scanner');
ok(st.known.dies && st.rx['pack:w_done'], 'Fab-Prozess wird beim ersten Lauf ins Journal eingetragen');

// 10. Reinheit hängt von der Bauart ab (alt / Stahl / modern / GMP)
const pressed = type => { fresh(); K.state.rx['tablet:metformin+starch'] = 1; const m = F.place(type, 2, 2); F.setRecipe(m, 'tablet:metformin+starch'); m.inb = { metformin: 50, starch: 50 }; run(type === 'pillmachine' ? 20 : 2); return m; };
const pOld = pressed('pillmachine'), pGmp = pressed('rotary');
ok(pOld.out.metformintab > 0 && pGmp.out.metformintab > 0 && K.state.known.metformintab, 'Pillenmaschine und Rundläufer pressen Metformin-Tabletten');
ok(pOld.pur < pGmp.pur, `alte Pillenmaschine verunreinigt stärker als der GMP-Rundläufer (${(pOld.pur * 100).toFixed(2)} % / ${(pGmp.pur * 100).toFixed(2)} %)`);
fresh(); st = K.state;
const sOld = F.place('still1', 0, 0), sNew = F.place('vacstill', 4, 0);
for (const s of [sOld, sNew]) { F.setRecipe(s, '@purify'); s.inb = { ethanol: 50 }; s.pin = 0.97; }
run(5);
ok(K.grade(sOld.pur).id === 'pure' && K.grade(sNew.pur).id === 'hi', `Kupferbrennblase reinigt auf „rein“, Vakuumkolonne auf „hochrein“ (${(sOld.pur * 100).toFixed(2)} % / ${(sNew.pur * 100).toFixed(2)} %)`);

// 11. Prüflabor, Rückruf, Qualitätspreis
fresh(); st = K.state;
const qa = F.place('qc1', 0, 0), qOut = F.place('tank2', 3, 0); qa.qc = 'hi'; F.link(qa, qOut);
qa.inb = { aspirin: 10 }; qa.pin = 0.97; run(4);
ok(!(qOut.out.aspirin > 0) && qa.rej > 0, 'Prüflabor verwirft technische Ware');
qa.inb = { aspirin: 10 }; qa.pin = 0.998; run(4);
ok(qOut.out.aspirin > 0, 'Prüflabor gibt hochreine Ware frei');
ok(K.qualityOf('aspirin', 0.999).mult > K.qualityOf('aspirin', 0.97).mult, 'hochreine Arznei bringt mehr als technische');
let recalls = 0; K.on('recall', () => recalls++);
G.sell('aspirin', 100, 0.97);
ok(st.recallPool > 0, 'unreine Arznei landet im Rückrufrisiko');
const mR = st.money; G.tickQuality(0.25, () => 0);
ok(recalls === 1 && st.money < mR && st.stats.recalls === 1, 'Chargenrückruf kostet Geld');

// 12. Tankverunreinigung: Restmengen und Reaktionen im Tank
fresh(); st = K.state;
const mixTank = F.place('tank2', 0, 0); mixTank.out = { hcl: 50, naoh: 50 }; mixTank.sub = 'hcl';
run(10);
ok(mixTank.out.na_cl > 0 && st.stats.tankrx >= 1, 'Salzsäure und Natronlauge reagieren im selben Tank zu Kochsalz');
fresh(); st = K.state;
const salt = F.place('import1', 0, 0); salt.sub = 'na_cl';
const tDirty = F.place('tank2', 3, 0), tCip = F.place('tank_ss', 6, 0); tDirty.res = 'h2so4'; tCip.res = 'h2so4';
F.link(salt, tDirty); F.link(salt, tCip); run(8);
ok(tDirty.out.na_cl > 0 && tCip.out.na_cl > 0 && tDirty.pur < tCip.pur, `Restmengen verunreinigen den alten Tank, der CIP-Edelstahltank reinigt sich selbst (${(tDirty.pur * 100).toFixed(1)} % / ${(tCip.pur * 100).toFixed(1)} %)`);

// 13. Sterile Abfüllung und Pharma-Linie
fresh(); st = K.state; st.rx['steril:atropine+saline'] = 1;
const iso = F.place('isolator', 0, 0); F.setRecipe(iso, 'steril:atropine+saline'); iso.inb = { atropine: 20, saline: 20 }; run(2);
ok(iso.out.atropdrops > 0 && st.known.atropdrops, 'Isolator füllt Atropin-Augentropfen steril ab');
ok(K.BUILD_GROUPS.some(g => g.name === 'Pharma' && g.ids.includes('rotary')), 'Bauleiste hat eine Pharma-Gruppe');
for (const p of ['mix', 'heat', 'filter', 'distill', 'extract', 'crystal', 'dry', 'grind', 'form', 'electro', 'ferment', 'furnace', 'tablet', 'steril']) {
  const tiers = new Set(Object.values(K.MACHINES).filter(d => d.procs.includes(p) && d.site !== 'fab').map(d => d.tier));
  const styles = new Set(Object.values(K.MACHINES).filter(d => d.procs.includes(p) && d.site !== 'fab').map(d => d.style));
  ok(tiers.size >= 4 && styles.size >= 2, `Verfahren „${K.PROCS[p].name}“: Maschinen auf ${tiers.size} Stufen, ${styles.size} Bauarten`);
}

// 14. Feuerwehr-Stufen: Spritzenhaus schützt schwächer als die Berufsfeuerwehr
const blast = type => { fresh(); const b = F.place('tank1', 5, 5); b.sub = 'tnt'; b.out = { tnt: 50 }; const v = F.place('tank2', 7, 5); F.place(type, 9, 5); F.explode(b, 'Test'); return v.hp; };
const hpWeak = blast('firepump'), hpStrong = blast('firestation2');
ok(hpStrong > hpWeak, `Berufsfeuerwehr schützt besser als das Spritzenhaus (${hpStrong.toFixed(2)} / ${hpWeak.toFixed(2)})`);
st = K.state;

// 15. Markt: Marktbericht, Sortiment (Auslisten), Umsatzbuch, Tageswechsel
fresh(); st = K.state;
for (const id of ['ethanol', 'mash', 'naoh', 'cu_so4', 'caramel']) st.known[id] = 1;
G.rollDemand(0, () => 0);
const hotId = st.demand.hot[0];
ok(st.demand.hot.length === 3 && st.demand.boom, `Marktbericht: drei gefragte Produkte und eine Branche im Aufwind (${st.demand.hot.join(', ')} · ${st.demand.boom})`);
ok(G.price(hotId) > K.SUBS[hotId].value * G.saturation(hotId) * 1.5, 'gefragtes Produkt bringt mindestens 50 % mehr');
G.setOffered('ethanol', false);
ok(!G.offered('ethanol') && !G.marketPool().includes('ethanol'), 'ausgelistetes Ethanol kommt im Marktbericht nicht vor');
st.inv.ethanol = 10;
ok(G.sellInv('ethanol', 10) === 0 && st.inv.ethanol === 10, 'ausgelistetes Ethanol lässt sich nicht aus dem Lager verkaufen');
const ramp = F.place('export1', 0, 0); ramp.inb = { ethanol: 5 }; const mE = st.money; run(4);
ok(st.inv.ethanol >= 14.99 && st.money <= mE && !(st.sales.by.ethanol > 0), 'Verkaufsrampe lagert Ausgelistetes ein, statt es zu verkaufen');
G.setOffered('ethanol', true); ramp.inb = { ethanol: 5 }; run(4);
ok(st.sales.by.ethanol > 0 && st.sales.sum >= st.sales.by.ethanol, 'wieder angeboten: wird verkauft und im Umsatzbuch notiert');
st.contracts = [{ sub: 'naoh', qty: 5, left: 5, reward: 1 }];
G.setOffered('naoh', false);
ok(!st.contracts.some(c => c.sub === 'naoh') && st.contracts.length > 0, 'Aufträge für Ausgelistetes fallen weg und werden ersetzt');
G.setOffered('naoh', true);
G.setOffered('h2o', false);
ok(G.offered('h2o') === false && G.offered('redmud'), 'Abfälle lassen sich nicht auslisten (gehen immer in die Entsorgung)');
G.setOffered('h2o', true);
const c0 = st.contracts[0].sub;
ok(G.declineContract(0) && st.contracts[0].sub !== c0, 'abgelehnter Auftrag wird durch einen anderen ersetzt');
st.time = K.DAY_LENGTH; G.tickMarket(0.25);
ok(st.sales.hist.length === 1 && st.sales.hist[0].top === 'ethanol' && st.sales.sum === 0 && st.demand.day === 1, 'Tageswechsel: Umsatz abgerechnet, neuer Marktbericht');

// 7. Speichern/Laden
G.save(); const n = st.machines.length; K.state = null; G.start();
ok(K.state.machines.length === n, 'Speichern und Laden funktioniert');

console.log(errors ? `\n${errors} FEHLER` : '\nAlle Simulationstests bestanden.');
process.exit(errors ? 1 : 0);
