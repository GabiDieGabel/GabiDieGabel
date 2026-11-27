// Datenprüfung: node tests/data.test.js [-v]
const K = require('./load.js');
const verbose = process.argv.includes('-v');
let errors = 0;
const err = m => { errors++; console.log('FEHLER: ' + m); };

// 1. Alle Reaktionen referenzieren existierende Stoffe
for (const r of K.RX) {
  for (const x of r.ins.concat(r.outs)) if (!K.SUBS[x.id]) err(`${r.id}: unbekannter Stoff ${x.id}`);
  if (r.cat && !K.SUBS[r.cat]) err(`${r.id}: unbekannter Katalysator ${r.cat}`);
  if (!K.PROCS[r.proc]) err(`${r.id}: unbekanntes Verfahren ${r.proc}`);
}
// 2. Erreichbarkeit
const unreachable = Object.values(K.SUBS).filter(s => s.depth === 99);
for (const s of unreachable) err(`nicht herstellbar: ${s.id} (${s.name})`);
// 3. Wirtschaft: jede handgeschriebene Reaktion mit Produkten sollte sich lohnen
let unprofitable = 0;
for (const r of K.RX) {
  if (!r.outs.length || r.boom >= 2) continue;
  const cin = r.ins.reduce((s, x) => s + (K.SUBS[x.id].buy !== undefined ? K.SUBS[x.id].buy : K.SUBS[x.id].value) * x.n, 0);
  const cout = r.outs.reduce((s, x) => s + K.SUBS[x.id].value * x.n, 0);
  if (cout < cin) { unprofitable++; if (verbose) console.log(`  unrentabel: ${r.id}  ${cin.toFixed(1)} -> ${cout.toFixed(1)}`); }
}
// 4. byId-Rundlauf für alle Reaktionen
for (const r of K.chem.all) { const b = K.chem.byId(r.id); if (!b || b.id !== r.id) err('byId-Rundlauf fehlgeschlagen: ' + r.id); }
// 5. Maschinen: jedes Verfahren hat eine Maschine
for (const p in K.PROCS) if (!Object.values(K.MACHINES).some(m => m.procs.includes(p))) err('keine Maschine für Verfahren ' + p);

const subs = Object.values(K.SUBS);
const byDepth = {};
for (const s of subs) byDepth[s.depth] = (byDepth[s.depth] || 0) + 1;
console.log(`Stoffe: ${subs.length} (kaufbar ${subs.filter(s => s.buy !== undefined).length}), Reaktionen: ${K.RX.length} handgeschrieben, ${K.chem.all.length} gesamt`);
console.log('Stoffe je Freischalt-Tiefe:', JSON.stringify(byDepth));
console.log('unrentable Reaktionen:', unprofitable);
if (verbose) {
  for (const s of subs.sort((a, b) => a.depth - b.depth || a.value - b.value))
    console.log(`  T${s.depth} ${s.id.padEnd(14)} ${String(s.value).padStart(8)}  ${s.name}`);
}

// 6. Labor-Stichproben
const t = (c, p, expect) => {
  const r = K.chem.react(c, p, () => 0.99);
  const got = r.type === 'reaction' ? Object.keys(r.produced).sort().join(',') + (r.boom ? '!' + r.boom : '') : r.type + (r.boom ? '!' + r.boom : '');
  if (got !== expect) err(`react(${JSON.stringify(c)}, ${p}) = ${got}, erwartet ${expect}`);
};
t({ sugar: 1, h2o: 1, yeast: 1 }, 'ferment', 'co2,mash');
t({ na: 1, h2o: 1 }, 'mix', 'h2,naoh!1');
t({ hcl: 2, naoh: 1 }, 'mix', 'h2o,na_cl');
t({ fe: 1, hcl: 1 }, 'mix', 'fe_cl,h2');
t({ ca_co3: 1, acetic: 1 }, 'mix', 'ca_ac,co2,h2o');
t({ glycerin: 1, nitrating: 1 }, 'mix', '!3');
t({ glycerin: 1, nitrating: 1 }, 'cool', 'nitroglycerin,spentacid');
t({ tnt: 1 }, 'heat', 'boom!3');
t({ ethanol: 1, hno3: 1 }, 'heat', 'boom!2');
t({ ethanol: 1 }, 'burn', 'co2,h2o!1');
t({ yeast: 1 }, 'heat', 'biomass');
t({ k_no3: 1, h2so4: 1 }, 'heat', 'hno3,k_so4');
t({ li_so4: 1, na_co3: 1 }, 'mix', 'li_co3,na_so4');
t({ h2o: 1, coal: 1 }, 'mix', 'none');
t({ so2: 1, o2: 1 }, 'heat', 'none');
t({ so2: 1, o2: 1, v2o5: 1, h2o: 3 }, 'heat', 'so3');
t({ digitoxin: 1, lactose: 1 }, 'tablet', 'digitab');
t({ atropine: 1, saline: 1 }, 'steril', 'atropdrops');

// 7. Laboranalytik (DC-Kammer → HPLC → NMR)
const an = (c, p, lv) => K.chem.analyze(c, p, lv) || '';
if (K.chem.analyze({ digitoxin: 1 }, 'tablet', 0) !== null) err('ohne Analytikgerät darf es keinen Hinweis geben');
if (!/DC-Platte/.test(an({ digitoxin: 1 }, 'tablet', 1))) err('DC-Kammer meldet die fehlende Zutat nicht: ' + an({ digitoxin: 1 }, 'tablet', 1));
if (!/Lebensmittel/.test(an({ digitoxin: 1 }, 'tablet', 2))) err('HPLC nennt die Stoffgruppe nicht: ' + an({ digitoxin: 1 }, 'tablet', 2));
if (!/Milchzucker/.test(an({ digitoxin: 1 }, 'tablet', 3))) err('NMR nennt die fehlende Zutat nicht: ' + an({ digitoxin: 1 }, 'tablet', 3));
if (!/Probier es mit/.test(an({ digitoxin: 1, lactose: 1 }, 'mix', 3))) err('NMR schlägt keine andere Methode vor: ' + an({ digitoxin: 1, lactose: 1 }, 'mix', 3));
// 8. Maschinen: Pflichtfelder und Bauleiste
for (const id in K.MACHINES) { const d = K.MACHINES[id]; if (!d.name || !(d.w > 0) || !(d.h > 0) || d.cost === undefined) err('Maschine unvollständig: ' + id); }
for (const g of K.BUILD_GROUPS) for (const id of g.ids) if (!K.MACHINES[id]) err('Bauleiste: unbekannte Maschine ' + id);

console.log(errors ? `\n${errors} FEHLER` : '\nAlle Datenprüfungen bestanden.');
process.exit(errors ? 1 : 0);
