// KATalyst – Inhaltspaket: Energie (Power-to-X), Elektronik, Hightech-Endprodukte
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const S = K.defSub, R = K.defRx;

  S('ec', 'Ethylencarbonat', 'C₃H₄O₃', 'l', '#eef6f0', 'organik', {});
  S('electrolyte', 'Batterie-Elektrolyt', 'LiPF₆ in Carbonat', 'l', '#dff0e6', 'technik', { tags: 'fuel' });
  S('evbattery', 'E-Auto-Akku', 'NMC / Graphit', 's', '#30b060', 'technik', {});
  S('photoresist', 'Fotolack', 'Novolak-Harz', 'l', '#c04a2a', 'technik', { tags: 'fuel' });
  S('waferlitho', 'Belichteter Wafer', 'Si + Lackmaske', 's', '#5a4a9a', 'technik', {});
  S('waferetch', 'Strukturierter Wafer', 'Si (geätzt)', 's', '#4a6ab0', 'technik', {});
  S('chips', 'Mikrochips', 'Integrierte Schaltkreise', 's', '#2a2a30', 'technik', { d: 'Milliarden Transistoren aus Sand.' });
  S('solarmodule', 'Solarmodule', 'Si-Zellen', 's', '#1a2a6a', 'technik', {});
  S('pcbraw', 'Platinen-Rohling', 'Cu auf Epoxid', 's', '#c8733a', 'technik', {});
  S('pcb', 'Leiterplatte', 'geätzt', 's', '#2a7a3a', 'technik', {});
  S('electronics', 'Elektronik-Baugruppe', 'bestückte Platine', 's', '#2a8a4a', 'technik', {});
  S('toughglass', 'Panzerglas', 'ionengehärtet', 's', '#d0f0f6', 'technik', {});
  S('smartphone', 'Smartphone', 'Chips, Akku, Glas, Magnet', 's', '#18181c', 'technik', { d: 'Das Meisterstück: fast das halbe Periodensystem in einer Hosentasche.' });
  S('fuelcell', 'Brennstoffzelle', 'PEM-Stack', 's', '#6a8ab0', 'technik', {});
  S('windturbine', 'Windrad-Bausatz', 'GFK, Magnete, Stahl', 's', '#f0f6fa', 'technik', {});
  S('autocat', 'Abgaskatalysator', 'Pt auf CeO₂/Al₂O₃', 's', '#b0b0a0', 'technik', {});
  S('fiberoptic', 'Glasfaserkabel', 'SiO₂-Lichtleiter', 's', '#a0f0ff', 'technik', {});
  S('rocketstage', 'Raketenoberstufe', 'LH₂/LOX, CFK, Titan', 's', '#f0f0f6', 'technik', { tags: 'explosive', boom: 3, d: 'Betankt und startklar. Bitte nicht erhitzen.' });

  // Power-to-X & Synthesegas
  R('heat', ['co2', 'h2'], ['ch4', 'h2o'], { cat: 'ni', q: 2, name: 'Sabatier-Prozess (Power-to-Gas)' });
  R('pressure', ['co2', 'h2'], ['methanol', 'h2o'], { cat: 'cu', q: 1, name: 'E-Methanol-Synthese' });
  R('pressure', ['co', 'h2'], ['diesel', 'h2o'], { cat: 'fe', q: 2, name: 'Fischer-Tropsch-Synthese', mk: 3 });
  R('furnace', ['coal', 'h2o'], ['co', 'h2'], { name: 'Kohlevergasung (Wassergas)' });
  R('heat', ['methanol'], ['ethylene', 'propylene', 'h2o'], { cat: 'zeolite', name: 'Methanol-to-Olefins' });
  R('uv', ['h2o'], ['h2', 'o2'], { cat: 'tio2', name: 'Photokatalytische Wasserspaltung' });
  // Batterien
  R('pressure', ['eo', 'co2'], ['ec'], {});
  R('mix', ['lipf6', 'ec'], ['electrolyte*2'], {});
  R('form', ['nmc', 'graphite', 'electrolyte', 'cu'], ['evbattery*2'], { name: 'Zellfertigung', mk: 3 });
  // Halbleiter & Elektronik
  R('mix', ['bakelite', 'acetone'], ['photoresist*2'], {});
  R('uv', ['wafer', 'photoresist'], ['waferlitho'], { name: 'Fotolithografie' });
  R('mix', ['waferlitho', 'hf'], ['waferetch'], { name: 'Nassätzen' });
  R('form', ['waferetch', 'cu', 'au'], ['chips*2'], { name: 'Metallisierung & Vereinzelung', mk: 3 });
  R('form', ['polysi', 'ag', 'glass'], ['solarmodule*2'], { mk: 2 });
  R('form', ['cu', 'epoxy', 'glassfiber'], ['pcbraw*2'], {});
  R('mix', ['pcbraw', 'fecl3'], ['pcb', 'cu_cl'], { name: 'Ätzen' });
  R('form', ['pcb', 'chips', 'solder'], ['electronics*2'], { name: 'Bestückung', mk: 1.5 });
  R('heat', ['borosilicate', 'k_no3'], ['toughglass'], { name: 'Ionenaustausch-Härtung', mk: 2 });
  R('form', ['electronics', 'battery', 'toughglass', 'magnet', 'pc'], ['smartphone'], { name: 'Endmontage', mk: 4, msg: 'Es bootet! Die Katze setzt sich sofort darauf.' });
  // Weitere Hightech-Produkte
  R('form', ['pt', 'graphite', 'ptfe'], ['fuelcell*2'], { mk: 1.5 });
  R('form', ['gfk', 'magnet', 'steel'], ['windturbine'], { mk: 3 });
  R('form', ['ceo2', 'pt', 'al2o3'], ['autocat*2'], { mk: 1.3 });
  R('form', ['quartzglass'], ['fiberoptic'], { name: 'Faserziehturm', mk: 3 });
  R('form', ['lh2', 'lox', 'cfk', 'ti'], ['rocketstage'], { name: 'Integration & Betankung', mk: 5 });
})(KAT);
