// KATalyst – Inhaltspaket: CHIPFABRIK (Reinraum als eigener Standort)
// - Fab-Verfahren (oxid, litho, etch, dope, depo, cmp, pack) gibt es NICHT im Labor: ihre Rezepte (opts.fab) sind
//   automatisch verfügbar, sobald der Reinraum gebaut ist.
// - Fab-Maschinen haben site:'fab' und lassen sich nur im Reinraum bauen (site:'both' = an beiden Standorten).
// - K.FAB: Baukosten, Ausbaustufen des Reinraums, Technologieknoten. Der Knoten vervielfacht die Ausbeute aller
//   Rezepte mit opts.yield (Chips pro Wafer beim Vereinzeln).
// Der Ablauf folgt der echten Halbleiterfertigung (vereinfacht: in Wirklichkeit wird die Schleife
// Beschichten → Belichten → Ätzen → Polieren für 80–120 Lagen wiederholt).
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const S = K.defSub, R = K.defRx, M = K.defMachine;

  Object.assign(K.PROCS, {
    oxid: { name: 'Oxidieren', verb: 'oxidiert', fab: true, tier: 4 },
    litho: { name: 'Belichten', verb: 'belichtet', fab: true, tier: 4 },
    etch: { name: 'Ätzen & Reinigen', verb: 'geätzt', fab: true, tier: 4 },
    dope: { name: 'Dotieren', verb: 'dotiert', fab: true, tier: 4 },
    depo: { name: 'Beschichten', verb: 'beschichtet', fab: true, tier: 4 },
    cmp: { name: 'Polieren', verb: 'poliert', fab: true, tier: 4 },
    pack: { name: 'Testen & Verpacken', verb: 'verpackt', fab: true, tier: 4 }
  });

  K.FAB = {
    cost: 500000, tier: 4,
    land: [[16, 10, 0], [24, 14, 3e6], [34, 20, 4e7], [48, 28, 6e8], [64, 36, 1e10]],
    // mult = Chips pro Wafer (Faktor auf Rezepte mit yield); need = Maschine, die im Reinraum stehen muss
    nodes: [
      { name: '10 µm', mult: 1, cost: 0, d: 'Die Strukturgröße der ersten Mikroprozessoren (1971).' },
      { name: '1 µm', mult: 2, cost: 5e6, d: 'Kleinere Strukturen – doppelt so viele Chips pro Wafer.' },
      { name: '180 nm', mult: 4, cost: 8e7, need: 'litho2', d: 'Tief-UV-Laser (193 nm) machen es möglich.' },
      { name: '28 nm', mult: 8, cost: 1.2e9, need: 'litho2', d: 'Immersion und Mehrfachbelichtung holen alles aus dem DUV-Scanner heraus.' },
      { name: '7 nm', mult: 16, cost: 2e10, need: 'litho3', d: 'Nur noch mit extremem UV-Licht (13,5 nm) zu schaffen.' },
      { name: '2 nm', mult: 32, cost: 3e11, need: 'litho3', d: 'Die Grenze des Machbaren: Strukturen, wenige Atome breit.' }
    ]
  };

  // ---------------------------------------------------------------- Wafer-Herstellung (im normalen Werk)
  S('ingot', 'Silicium-Einkristall', 'Si (Ingot)', 's', '#4a5270', 'werkstoff', { d: 'Ein mannshoher, perfekter Kristall, langsam aus der Schmelze gezogen.' });
  S('rawwafer', 'Gesägte Siliciumscheibe', 'Si (rau)', 's', '#6a7088', 'werkstoff', {});
  S('etchedwafer', 'Geätzte Siliciumscheibe', 'Si (matt)', 's', '#5a6488', 'werkstoff', {});
  R('form', ['ingot'], ['rawwafer*2', 'sludge'], { name: 'Drahtsägen', msg: 'Hauchdünne Scheiben – ein Teil des Kristalls endet leider als Sägeschlamm.' });
  R('mix', ['rawwafer', 'koh'], ['etchedwafer'], { name: 'Läppen & Schadensätze' });
  R('form', ['etchedwafer', 'slurry'], ['wafer'], { name: 'Spiegelpolitur', mk: 2, msg: 'Glatt wie ein Spiegel – auf wenige Atomlagen genau.' });

  // ---------------------------------------------------------------- Prozesschemikalien & Gase
  S('wolframite', 'Wolframit', '(Fe,Mn)WO₄', 's', '#3a3430', 'basis', { buy: 12, tier: 4, d: 'Wolframerz.' });
  S('upw', 'Reinstwasser', 'H₂O (18,2 MΩ·cm)', 'l', '#bfe9ff', 'technik', { d: 'So rein, dass es praktisch keinen Strom mehr leitet. Eine Fab braucht davon Millionen Liter am Tag.' });
  S('sc1', 'Reinigungslösung SC-1', 'NH₄OH + H₂O₂ + H₂O', 'l', '#dff0e8', 'technik', { d: 'Erster Schritt der RCA-Reinigung: entfernt Partikel und organische Reste.' });
  S('sc2', 'Reinigungslösung SC-2', 'HCl + H₂O₂ + H₂O', 'l', '#eef0d8', 'technik', { tags: 'acid', d: 'Zweiter Schritt der RCA-Reinigung: entfernt Metallspuren.' });
  S('tmacl', 'Tetramethylammoniumchlorid', 'N(CH₃)₄Cl', 's', '#f4f4ee', 'organik', {});
  S('tmah', 'Entwickler', 'TMAH 2,38 %', 'l', '#e6eef6', 'technik', { tags: 'toxic base', d: 'Wäscht den belichteten Fotolack heraus.' });
  S('photomask', 'Fotomaske', 'Chrom auf Quarzglas', 's', '#3a3a4a', 'technik', { tags: 'catalyst', d: 'Die Schablone des Schaltplans. Wird in den Belichter eingesetzt und nicht verbraucht.' });
  S('ph3', 'Phosphin', 'PH₃', 'g', '#e6e6b0', 'gas', { tags: 'toxic fuel', d: 'Dotiergas: bringt Phosphor ins Silicium (n-Typ). Hochgiftig und selbstentzündlich.' });
  S('boron', 'Bor', 'B', 's', '#4a3a30', 'basis', {});
  S('bcl3', 'Bortrichlorid', 'BCl₃', 'g', '#dfe8c8', 'gas', { tags: 'toxic' });
  S('b2h6', 'Diboran', 'B₂H₆', 'g', '#e0e8f0', 'gas', { tags: 'toxic fuel', d: 'Dotiergas: bringt Bor ins Silicium (p-Typ).' });
  S('bf3', 'Bortrifluorid', 'BF₃', 'g', '#e6f0e0', 'gas', { tags: 'toxic', d: 'Die gängigste Borquelle für den Ionenimplanter.' });
  S('sih4', 'Monosilan', 'SiH₄', 'g', '#d8e8e8', 'gas', { tags: 'toxic fuel', d: 'Entzündet sich an der Luft von selbst. Grundstoff für hauchdünne Siliciumschichten.' });
  S('sicl4', 'Siliciumtetrachlorid', 'SiCl₄', 'l', '#e8eede', 'basis', { tags: 'toxic' });
  S('slurry', 'Polier-Slurry', 'kolloidales SiO₂', 'l', '#e6e6ee', 'technik', {});
  S('nawo4', 'Natriumwolframat', 'Na₂WO₄', 's', '#f4f4f0', 'salz', {});
  S('wo3', 'Wolframoxid', 'WO₃', 's', '#d6d040', 'basis', {});
  S('tungsten', 'Wolfram', 'W', 's', '#7a7f8a', 'metall', { tags: 'metal', d: 'Das Metall mit dem höchsten Schmelzpunkt.' });
  S('wf6', 'Wolframhexafluorid', 'WF₆', 'g', '#e0e6d6', 'gas', { tags: 'toxic', d: 'Aus diesem Gas wachsen die winzigen Wolfram-Kontakte der Transistoren.' });
  S('gallium', 'Gallium', 'Ga', 's', '#c0c8d6', 'metall', { v: 300, tags: 'metal', d: 'Schmilzt in der Hand. Steckt in Spuren im Bauxit.' });

  R('filter', ['h2o'], ['upw'], { name: 'Umkehrosmose & Ionenaustausch', mk: 3, msg: 'Wasser, aus dem wirklich ALLES entfernt wurde.' });
  R('mix', ['nh3', 'h2o2', 'upw'], ['sc1*3'], { name: 'SC-1 ansetzen' });
  R('mix', ['hcl', 'h2o2', 'upw'], ['sc2*3'], { name: 'SC-2 ansetzen' });
  R('pressure', ['ch3cl', 'nh3'], ['tmacl', 'hcl'], { name: 'Erschöpfende Methylierung' });
  R('electro', ['tmacl', 'h2o'], ['tmah', 'cl2', 'h2'], { name: 'TMAH-Elektrolyse' });
  R('form', ['quartzglass', 'cr'], ['photomask'], { name: 'Elektronenstrahl-Schreiben', mk: 5 });
  R('heat', ['p_white', 'naoh', 'h2o'], ['ph3', 'na_po4'], { name: 'Phosphin-Synthese' });
  R('mix', ['ph3', 'air'], [], { boom: 1, fire: 1, msg: 'Phosphin entzündet sich an der Luft von selbst!' });
  R('furnace', ['h3bo3', 'mg'], ['boron', 'mgo'], { name: 'Bor nach Moissan' });
  R('heat', ['boron', 'cl2'], ['bcl3'], {});
  R('heat', ['bcl3', 'h2'], ['b2h6', 'hcl'], {});
  R('heat', ['h3bo3', 'hf'], ['bf3', 'h2o'], {});
  R('heat', ['tcs'], ['sih4', 'sicl4'], { cat: 'al2o3', name: 'Dismutierung' });
  R('mix', ['sih4', 'air'], [], { boom: 1, fire: 1, msg: 'Silan und Luft: eine Stichflamme aus dem Nichts!' });
  R('burn', ['sih4'], ['sand', 'h2o'], { boom: 1 });
  R('furnace', ['sicl4', 'o2'], ['quartzglass', 'cl2'], { name: 'Flammenhydrolyse' });
  R('mix', ['silicawet', 'koh'], ['slurry'], {});
  R('furnace', ['wolframite', 'na_co3'], ['nawo4', 'fe2o3'], { name: 'Soda-Aufschluss' });
  R('mix', ['nawo4', 'hcl'], ['wo3', 'na_cl'], {});
  R('furnace', ['wo3', 'h2'], ['tungsten', 'h2o'], { name: 'Wasserstoff-Reduktion' });
  R('heat', ['tungsten', 'f2'], ['wf6'], { q: 3, mk: 2 });
  R('electro', ['redmud'], ['gallium', 'sludge'], { name: 'Gallium-Gewinnung', msg: 'Im Abfall der Aluminiumhütte steckt ein seltenes Metall.' });
  R('furnace', ['sic'], ['sicwafer'], { name: 'Sublimationszüchtung', mk: 4 });

  // ---------------------------------------------------------------- Wafer-Zwischenstufen & Produkte
  const W = (id, name, f, c) => S(id, name, f, 's', c, 'technik', {});
  W('w_clean', 'Gereinigter Wafer', 'Si (RCA-rein)', '#7ac0f0');
  W('w_ox', 'Oxidierter Wafer', 'Si / SiO₂', '#3a6ad0');
  W('w_litho', 'Wafer mit Lackmaske', 'Si + entwickelter Lack', '#d0603a');
  W('w_etch', 'Geätzter Wafer', 'Si (strukturiert)', '#8a5ad0');
  W('w_n', 'n-dotierter Wafer', 'Si:P', '#3ab06a');
  W('w_pn', 'Transistor-Wafer', 'Si:P / Si:B', '#d0b03a');
  W('w_gate', 'Wafer mit Gate-Schichten', 'Si₃N₄ / Poly-Si', '#d05a9a');
  W('w_via', 'Wafer mit Kontaktlöchern', 'geöffnet', '#9aa6b8');
  W('w_plug', 'Wafer mit Wolfram-Kontakten', 'W-Plugs', '#8a8f9a');
  W('w_metal', 'Verdrahteter Wafer', 'Cu-Leiterbahnen', '#c8733a');
  W('w_done', 'Fertig prozessierter Wafer', 'planarisiert', '#e6d6a0');
  S('dies', 'Getestete Nacktchips', 'vereinzelte Dies', 's', '#5a5a6a', 'technik', { d: 'Geprüft und aus dem Wafer gesägt – noch ohne Gehäuse.' });
  W('sicwafer', 'SiC-Wafer', '4H-SiC', '#5a7a6a');
  W('sic_n', 'Dotierter SiC-Wafer', 'SiC:N', '#4a9a7a');
  W('sic_metal', 'Metallisierter SiC-Wafer', 'SiC / Al', '#8ab0a0');
  W('ledwafer', 'LED-Wafer', 'GaN auf Saphir', '#6a8af0');
  S('cpu', 'Prozessoren', 'CMOS-Logik', 's', '#3a3a44', 'technik', { d: 'Das Gehirn jedes Computers.' });
  S('memory', 'Speicherchips', 'DRAM', 's', '#2a4a3a', 'technik', {});
  S('powerchip', 'Leistungshalbleiter', 'SiC-MOSFET', 's', '#4a4a3a', 'technik', { d: 'Schalten die Ströme in E-Autos und Solaranlagen.' });
  S('leds', 'LED-Chips', 'GaN', 's', '#8ab0ff', 'technik', {});
  S('ledlamp', 'LED-Lampen', 'GaN + Leuchtstoff', 's', '#fff6c0', 'konsum', {});
  S('server', 'Server', 'Prozessoren + Speicher', 's', '#30343c', 'technik', { d: 'Rechenleistung im Schrank.' });
  R('form', ['pcb', 'cpu', 'memory', 'steel'], ['server'], { name: 'Endmontage', mk: 3 });
  R('form', ['leds', 'pc', 'al'], ['ledlamp*2'], { mk: 1.5 });

  // ================================================================ Reinraum-Prozesse (fab: true)
  // mk 0,72: Zwischenschritte verteuern den Wafer nur moderat – der Gewinn steckt im Endprodukt und im Technologieknoten
  const F = (proc, ins, outs, o) => R(proc, ins, outs, Object.assign({ fab: true, mk: 0.72 }, o));
  // CMOS-Linie: vom blanken Wafer zum Prozessor
  F('etch', ['wafer', 'sc1', 'sc2'], ['w_clean'], { name: 'RCA-Reinigung' });
  F('oxid', ['w_clean', 'o2'], ['w_ox'], { name: 'Thermische Oxidation' });
  F('litho', ['w_ox', 'photoresist', 'tmah'], ['w_litho'], { cat: 'photomask', name: 'Belacken, Belichten, Entwickeln' });
  F('etch', ['w_litho', 'sf6'], ['w_etch'], { name: 'Plasmaätzen & Lackentfernung' });
  F('dope', ['w_etch', 'ph3'], ['w_n'], { name: 'n-Dotierung mit Phosphor & Ausheilen' });
  F('dope', ['w_n', 'bf3'], ['w_pn'], { name: 'p-Dotierung mit Bor & Ausheilen' });
  F('dope', ['w_n', 'b2h6'], ['w_pn'], { name: 'p-Dotierung mit Diboran' });
  F('depo', ['w_pn', 'sih4', 'nh3'], ['w_gate'], { name: 'CVD: Gate und Isolation' });
  F('etch', ['w_gate', 'hf'], ['w_via'], { name: 'Kontaktlöcher ätzen' });
  F('depo', ['w_via', 'wf6', 'h2'], ['w_plug'], { name: 'Wolfram-Kontakte (CVD)' });
  F('depo', ['w_plug', 'cu'], ['w_metal'], { name: 'Kupfer-Leiterbahnen (Damascene)' });
  F('cmp', ['w_metal', 'slurry', 'upw'], ['w_done'], { name: 'Chemisch-mechanisches Polieren' });
  F('pack', ['w_done'], ['dies*4'], { yield: true, name: 'Wafertest & Vereinzeln' });
  F('pack', ['dies', 'au', 'epoxy'], ['cpu'], { name: 'Die-Bonden, Golddraht, Vergießen', mk: 2 });
  F('pack', ['dies', 'cu', 'epoxy'], ['memory'], { name: 'Die-Bonden & Vergießen', mk: 1.2 });
  // SiC-Linie: Leistungshalbleiter
  F('dope', ['sicwafer', 'n2'], ['sic_n'], { name: 'Stickstoff-Implantation' });
  F('depo', ['sic_n', 'al'], ['sic_metal'], { name: 'Metallisierung' });
  F('pack', ['sic_metal', 'epoxy', 'cu'], ['powerchip*4'], { yield: true, name: 'Test & Packaging', mk: 8 });
  // LED-Linie
  F('depo', ['sapphire', 'gallium', 'nh3'], ['ledwafer'], { name: 'MOCVD-Epitaxie' });
  F('pack', ['ledwafer', 'epoxy'], ['leds*4'], { yield: true, name: 'Test & Packaging', mk: 2 });

  // ================================================================ Reinraum-Maschinen
  const fab = o => Object.assign({ style: 2, site: 'fab' }, o);
  M('fab_in', 'Materialschleuse', 'import', 4, 2, 2, 20000, fab({ rate: 5, cap: 50, inv: true, d: 'Schleust Material ein: aus deinem Lager – oder kauft es zu, wenn es im Handel erhältlich ist.' }));
  M('fab_in2', 'Materialbahnhof', 'import', 5, 3, 2, 400000, fab({ rate: 60, cap: 600, inv: true }));
  M('fab_out', 'Warenausgang', 'export', 4, 2, 2, 20000, fab({ rate: 10, cap: 60 }));
  M('fab_out2', 'Versandzentrum', 'export', 5, 3, 2, 400000, fab({ rate: 120, cap: 800 }));
  M('foup', 'FOUP-Regal', 'tank', 4, 2, 2, 15000, fab({ cap: 400, valve: true, only: 's', look: 'foup', d: 'Lagert Wafer in versiegelten Transportboxen (FOUPs).' }));
  M('gascab', 'Gaskabinett', 'tank', 4, 2, 2, 25000, fab({ cap: 600, valve: true, only: 'g', look: 'gascab', d: 'Abgesaugter Sicherheitsschrank für giftige Prozessgase.' }));
  M('ffu', 'Filter-Fan-Unit', 'ffu', 4, 2, 2, 30000, fab({ range: 3, look: 'ffu', d: 'Bläst gefilterte Luft in den Reinraum. Prozessmaschinen außerhalb der Reichweite verlieren 60 % ihrer Leistung – ein Staubkorn ruiniert einen Chip.' }));
  M('ffu2', 'Reinluftzentrale', 'ffu', 5, 3, 3, 600000, fab({ range: 7, look: 'ffu' }));
  M('upwplant', 'Reinstwasseranlage', 'filter', 4, 3, 2, 40000, fab({ rate: 6, cap: 80, procs: ['filter'], look: 'upw' }));
  M('etch1', 'Nassbank', 'etch', 4, 3, 2, 60000, fab({ rate: 1, cap: 15, procs: ['etch'], look: 'wetbench', d: 'Becken mit Säuren und Reinigungslösungen – für RCA-Reinigung und Nassätzen.' }));
  M('etch2', 'Plasmaätzer', 'etch', 5, 2, 3, 2500000, fab({ rate: 12, cap: 150, procs: ['etch'], look: 'plasma', d: 'Reaktives Plasma frisst senkrechte Gräben ins Material.' }));
  M('oxid1', 'Oxidationsofen', 'oxid', 4, 3, 2, 80000, fab({ rate: 1, cap: 15, procs: ['oxid'], look: 'tubefurnace', d: 'Quarzrohr bei 1000 °C: lässt eine hauchdünne Glasschicht wachsen.' }));
  M('oxid2', 'Vertikalofen', 'oxid', 5, 3, 3, 1500000, fab({ rate: 12, cap: 150, procs: ['oxid'], look: 'vfurnace' }));
  M('litho1', 'Kontaktbelichter', 'litho', 4, 2, 2, 150000, fab({ rate: 1, cap: 15, procs: ['litho'], look: 'aligner', d: 'Quecksilberlampe (365 nm) und Maske. Arbeitet im Gelblicht, damit der Lack nicht vorzeitig belichtet.' }));
  M('litho2', 'DUV-Scanner', 'litho', 5, 3, 3, 6000000, fab({ rate: 10, cap: 120, procs: ['litho'], look: 'scanner', d: 'Argonfluorid-Laser mit 193 nm und meterhohe Linsen.' }));
  M('litho3', 'EUV-Scanner', 'litho', 6, 5, 4, 150000000, fab({ rate: 60, cap: 600, procs: ['litho'], look: 'euv', d: 'Die komplizierteste Maschine der Welt: Ein CO₂-Laser trifft 50 000 Zinntröpfchen pro Sekunde, das Plasma strahlt mit 13,5 nm.' }));
  M('dope1', 'Diffusionsofen', 'dope', 4, 3, 2, 80000, fab({ rate: 1, cap: 15, procs: ['dope'], look: 'tubefurnace', d: 'Fremdatome wandern bei Hitze ins Silicium.' }));
  M('dope2', 'Ionenimplanter', 'dope', 5, 4, 2, 3000000, fab({ rate: 12, cap: 150, procs: ['dope'], look: 'implanter', d: 'Beschleunigt Dotieratome und schießt sie gezielt in den Wafer.' }));
  M('depo1', 'CVD-Reaktor', 'depo', 4, 2, 2, 100000, fab({ rate: 1, cap: 15, procs: ['depo'], look: 'cvd', d: 'Aus Gasen wachsen feste Schichten, Atomlage für Atomlage.' }));
  M('depo2', 'Cluster-Tool', 'depo', 5, 3, 3, 4000000, fab({ rate: 12, cap: 150, procs: ['depo'], look: 'cluster', d: 'Ein Vakuumroboter reicht die Wafer von Kammer zu Kammer.' }));
  M('cmp1', 'CMP-Anlage', 'cmp', 4, 3, 2, 90000, fab({ rate: 1.5, cap: 20, procs: ['cmp'], look: 'cmp' }));
  M('cmp2', 'CMP-Linie', 'cmp', 5, 4, 3, 2500000, fab({ rate: 15, cap: 180, procs: ['cmp'], look: 'cmp' }));
  M('pack1', 'Prober & Wafersäge', 'pack', 4, 2, 2, 70000, fab({ rate: 1, cap: 60, procs: ['pack'], look: 'prober', d: 'Nadelkarten prüfen jeden Chip, dann zerteilt die Diamantsäge den Wafer.' }));
  M('pack2', 'Packaging-Linie', 'pack', 5, 5, 3, 3000000, fab({ rate: 12, cap: 800, procs: ['pack'], look: 'packline' }));
  for (const id of ['tank2', 'tank3', 'scrubber1', 'scrubber2', 'cattree', 'cathouse', 'flowers', 'lamp']) K.MACHINES[id].site = 'both';

  K.FAB_GROUPS = [
    { name: 'Logistik', ids: ['fab_in', 'fab_out', 'foup', 'gascab', 'tank2', 'fab_in2', 'fab_out2', 'tank3'] },
    { name: 'Reinraum', ids: ['ffu', 'upwplant', 'scrubber1', 'ffu2', 'scrubber2'] },
    { name: 'Frontend', ids: ['etch1', 'oxid1', 'litho1', 'dope1', 'depo1', 'cmp1', 'etch2', 'oxid2', 'litho2', 'dope2', 'depo2', 'cmp2', 'litho3'] },
    { name: 'Backend', ids: ['pack1', 'pack2'] },
    { name: 'Deko', ids: ['cattree', 'cathouse', 'flowers', 'lamp'] }
  ];
  K.MUSEUM.push('cpu', 'ledlamp', 'server');
})(KAT);
