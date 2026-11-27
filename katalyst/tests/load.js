// Lädt die Spiellogik (ohne Grafik/UI) in Node – für Tests.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const FILES = ['js/data/substances.js', 'js/data/reactions.js', 'js/data/machines.js', 'js/data/pack_metals.js', 'js/data/pack_organic.js', 'js/data/pack_bio.js', 'js/data/pack_tech.js', 'js/data/goals.js', 'js/data/pack_fab.js', 'js/data/pack_life.js', 'js/data/pack_pharma.js', 'js/core/chem.js', 'js/core/state.js', 'js/core/factory.js'];
// Minimaler localStorage-Ersatz
globalThis.localStorage = { _d: {}, getItem(k) { return this._d[k] || null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } };
for (const f of FILES) {
  const p = path.join(root, f);
  if (fs.existsSync(p)) vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: f });
}
module.exports = globalThis.KAT;
