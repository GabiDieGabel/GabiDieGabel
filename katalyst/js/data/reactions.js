// KATalyst – Reaktionsdatenbank (handgeschriebene Reaktionen)
// R(proc, edukte, produkte, opts)
//   proc  : mix | heat | burn | furnace | cool | distill | filter | electro | ferment | pressure | chroma
//   edukte/produkte : 'id' oder 'id*2' (Stöchiometrie)
//   opts  : cat   – Katalysator/Kultur (wird nicht verbraucht)
//           q     – Wärmeentwicklung 0..4 (Fabrik: braucht Kühlung)
//           boom  – Explosion 1..3 (Labor: Schaden; Fabrik: Maschine nimmt Schaden)
//           fire  – Brand 1..2
//           fx    – Effekt: flash | foam | smoke | pop | thermit
//           name  – Name des Verfahrens
//           msg   – Text im Laborjournal
//           mk    – Wert-Multiplikator (Pharma etc.)
// Zusätzlich gibt es generische Regeln (Säure+Base, Metall+Säure, Carbonat+Säure, ...) in core/chem.js.
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const RX = [];
  function parse(list) {
    return list.map(s => { const [id, n] = s.split('*'); return { id, n: n ? +n : 1 }; });
  }
  function R(proc, ins, outs, o) {
    o = o || {};
    const r = Object.assign({ proc, ins: parse(ins), outs: parse(outs), q: 0 }, o);
    r.need = r.ins.map(x => x.id).concat(r.cat ? [r.cat] : []).sort();
    r.id = proc + ':' + r.need.join('+');
    RX.push(r);
  }

  // ================================================================ Grundlagen
  R('distill', ['air'], ['n2', 'o2', 'ar'], { name: 'Luftzerlegung (Linde-Verfahren)', msg: 'Bei −190 °C wird Luft flüssig und lässt sich trennen.' });
  R('distill', ['seawater'], ['na_cl', 'h2o'], { name: 'Meerwasserentsalzung' });
  R('electro', ['h2o'], ['h2', 'o2'], { name: 'Wasserelektrolyse', msg: 'An den Elektroden steigen zwei Gase auf.' });
  R('electro', ['na_cl', 'h2o'], ['naoh', 'cl2', 'h2'], { name: 'Chloralkali-Elektrolyse', msg: 'Aus Salzwasser werden gleich drei Grundchemikalien!' });
  R('electro', ['k_cl', 'h2o'], ['koh', 'cl2', 'h2'], { name: 'Chloralkali-Elektrolyse (Kalium)' });
  R('electro', ['na_cl'], ['na', 'cl2'], { name: 'Schmelzflusselektrolyse (Downs)', msg: 'Geschmolzenes Salz liefert ein silbriges, weiches Metall.' });
  R('electro', ['k_cl'], ['k', 'cl2'], { name: 'Schmelzflusselektrolyse' });
  R('electro', ['li_cl'], ['li', 'cl2'], { name: 'Lithium-Elektrolyse', mk: 1.5 });
  R('electro', ['mg_cl'], ['mg', 'cl2'], { name: 'Magnesium-Elektrolyse' });
  R('electro', ['al2o3'], ['al', 'o2'], { name: 'Hall-Héroult-Prozess', mk: 1.3 });
  R('electro', ['cu_so4', 'h2o'], ['cu', 'h2so4', 'o2'], { name: 'Kupfer-Elektrolyse' });

  // ================================================================ Verbrennung & Feuer
  R('burn', ['h2'], ['h2o'], { fx: 'pop', q: 2, msg: '„Plopp!“ – die Knallgasprobe.' });
  R('burn', ['h2', 'o2'], ['h2o'], { boom: 1, q: 3, name: 'Knallgasreaktion', msg: 'KNALL! Wasserstoff und Sauerstoff reagieren schlagartig zu Wasser.' });
  R('burn', ['h2', 'cl2'], ['hcl'], { fx: 'flash', q: 2, name: 'Chlorwasserstoff-Synthese', msg: 'Wasserstoff brennt im Chlor mit fahler Flamme.' });
  R('burn', ['coal'], ['co2'], { q: 2 });
  R('burn', ['sulfur'], ['so2'], { q: 1, msg: 'Blaue Flamme, stechender Geruch.' });
  R('burn', ['fe'], ['fe2o3'], { msg: 'Eisenwolle glüht auf und wird zu Rost.' });
  R('burn', ['cu'], ['cuo'], { msg: 'Das Kupfer überzieht sich mit einer schwarzen Schicht.' });
  R('burn', ['mg'], ['mgo'], { fx: 'flash', q: 3, msg: 'Gleißend weißes Licht! Nicht direkt hinsehen.' });
  R('burn', ['mg', 'co2'], ['mgo', 'coal'], { fx: 'flash', msg: 'Magnesium brennt sogar in CO₂ weiter und hinterlässt Ruß.' });
  R('burn', ['ch4'], ['co2', 'h2o'], { q: 3 });
  R('burn', ['co'], ['co2'], { q: 1 });
  R('burn', ['nh3'], ['n2', 'h2o'], {});
  R('burn', ['h2s'], ['so2', 'h2o'], { q: 1 });
  R('burn', ['pyrite'], ['so2', 'fe2o3'], { q: 1, name: 'Rösten von Pyrit' });
  R('burn', ['fes'], ['so2', 'fe2o3'], { q: 1 });
  R('burn', ['fe2o3', 'al'], ['fe', 'al2o3'], { fire: 2, fx: 'thermit', q: 4, name: 'Thermit-Reaktion', msg: 'Funkenregen bei 2400 °C! Flüssiges Eisen tropft heraus.' });
  R('burn', ['ticl4', 'o2'], ['tio2', 'cl2'], { name: 'Chloridverfahren (Oxidation)' });
  R('heat', ['fe', 'sulfur'], ['fes'], { q: 1, msg: 'Das Gemisch glüht von selbst durch.' });
  R('heat', ['sugar'], ['caramel'], { msg: 'Es duftet herrlich.' });
  R('mix', ['sugar', 'h2so4'], ['coal', 'spentacid'], { fx: 'smoke', q: 2, name: 'Kohleschlange', msg: 'Eine schwarze, dampfende Kohlesäule wächst aus dem Glas!' });

  // ================================================================ Kalk, Glas, Zement, Metalle
  R('furnace', ['ca_co3'], ['cao', 'co2'], { name: 'Kalkbrennen' });
  R('mix', ['cao', 'h2o'], ['caoh2'], { q: 2, name: 'Kalklöschen', msg: 'Es zischt und wird kochend heiß.' });
  R('furnace', ['fe2o3', 'coal'], ['fe', 'co2'], { name: 'Hochofenprozess' });
  R('furnace', ['cuo', 'coal'], ['cu', 'co2'], { name: 'Kupferverhüttung' });
  R('furnace', ['coal', 'co2'], ['co*2'], { name: 'Boudouard-Reaktion' });
  R('furnace', ['coal'], ['graphite'], { name: 'Graphitierung (Acheson)' });
  R('furnace', ['sand', 'na_co3', 'ca_co3'], ['glass*2', 'co2'], { name: 'Glasschmelze' });
  R('furnace', ['ca_co3', 'sand'], ['cement', 'co2'], { name: 'Zementklinker-Brennen' });
  R('furnace', ['sand', 'coal'], ['si_raw', 'co'], { name: 'Carbothermische Reduktion' });
  R('mix', ['si_raw', 'hcl'], ['tcs_raw', 'h2'], { q: 1 });
  R('distill', ['tcs_raw'], ['tcs', 'sludge'], { name: 'Trichlorsilan-Rektifikation' });
  R('furnace', ['tcs', 'h2'], ['polysi', 'hcl'], { name: 'Siemens-Verfahren', mk: 2 });
  R('furnace', ['polysi'], ['ingot'], { name: 'Czochralski-Kristallzucht', mk: 3 });
  R('heat', ['bauxite', 'naoh'], ['al2o3', 'redmud'], { name: 'Bayer-Verfahren' });
  R('mix', ['cu_so4', 'fe'], ['cu', 'fe_so4'], { name: 'Zementation', msg: 'Das Eisen überzieht sich mit Kupfer.' });
  R('mix', ['cu_so4', 'zn'], ['cu', 'zn_so4'], { name: 'Zementation' });
  R('heat', ['cu', 'h2so4'], ['cu_so4', 'so2', 'h2o'], { msg: 'Nur heiße, konzentrierte Säure greift Kupfer an.' });
  R('mix', ['cu', 'hno3'], ['cu_no3', 'no2', 'h2o'], { q: 1, msg: 'Braune Dämpfe steigen auf, die Lösung wird blau.' });
  R('mix', ['fes', 'hcl'], ['h2s', 'fe_cl'], { msg: 'Es stinkt bestialisch nach faulen Eiern.' });
  R('heat', ['mg', 'h2o'], ['mgo', 'h2'], {});
  R('mix', ['na', 'h2o'], ['naoh', 'h2'], { boom: 1, q: 3, msg: 'Das Natrium rast zischend über das Wasser – PENG!' });
  R('mix', ['k', 'h2o'], ['koh', 'h2'], { boom: 2, q: 4, msg: 'Violette Flamme, dann eine heftige Explosion!' });
  R('mix', ['li', 'h2o'], ['lioh', 'h2'], { fx: 'foam', q: 1, msg: 'Es sprudelt lebhaft.' });
  R('heat', ['spodumene', 'h2so4'], ['li_so4', 'sludge'], { name: 'Säureaufschluss' });
  R('furnace', ['li_co3', 'fe_po4'], ['lfp', 'co2'], { name: 'Kathoden-Kalzinierung', mk: 2 });
  R('mix', ['lfp', 'graphite', 'al'], ['battery'], { name: 'Zellfertigung', mk: 2.5 });
  R('heat', ['rutile', 'cl2', 'coal'], ['ticl4', 'co2'], { name: 'Chloridverfahren' });
  R('furnace', ['ticl4', 'mg'], ['ti', 'mg_cl'], { name: 'Kroll-Prozess', mk: 2 });

  // ================================================================ Schwefel & Chlor
  R('heat', ['so2', 'o2'], ['so3'], { cat: 'v2o5', q: 2, name: 'Kontaktverfahren' });
  R('mix', ['so3', 'h2o'], ['h2so4'], { q: 3, msg: 'Heftige Reaktion – es entsteht eine ölige, schwere Säure.' });
  R('furnace', ['fe_so4'], ['fe2o3', 'so3'], { name: 'Vitriolbrennen', msg: 'So machten es die Alchemisten.' });
  R('heat', ['h2s', 'so2'], ['sulfur', 'h2o'], { cat: 'al2o3', name: 'Claus-Prozess' });
  R('mix', ['cl2', 'naoh'], ['bleach', 'na_cl'], { q: 1 });
  R('mix', ['bleach', 'hcl'], ['cl2', 'na_cl', 'h2o'], { msg: 'Gelbgrünes Gas! Genau deshalb mischt man keine Putzmittel.' });
  R('mix', ['bleach', 'h2so4'], ['cl2', 'na_so4', 'h2o'], {});
  R('mix', ['bleach', 'acetic'], ['cl2', 'na_ac', 'h2o'], {});
  R('mix', ['bleach', 'nh3'], ['chloramine', 'naoh'], { msg: 'Ein beißendes Gas entsteht.' });
  R('heat', ['chloramine', 'nh3'], ['hydrazine', 'nh4_cl'], { name: 'Raschig-Synthese' });
  R('mix', ['bleach', 'ethanol'], ['chloroform', 'naoh'], { name: 'Haloform-Reaktion' });
  R('mix', ['bleach', 'acetone'], ['chloroform', 'na_ac'], { name: 'Haloform-Reaktion' });
  R('mix', ['bleach', 'aniline'], ['mauve'], { msg: 'Die Lösung färbt sich tiefviolett!' });

  // ================================================================ Stickstoff & Dünger
  R('pressure', ['n2', 'h2'], ['nh3'], { cat: 'fe', q: 2, name: 'Haber-Bosch-Verfahren', mk: 2.5, msg: 'Brot aus Luft: Unter Druck verbinden sich die Gase.' });
  R('heat', ['nh3', 'o2'], ['no2', 'h2o'], { cat: 'pt', q: 3, name: 'Ostwald-Verfahren' });
  R('mix', ['no2', 'h2o'], ['hno3'], { q: 1 });
  R('heat', ['nh4_no3'], ['n2o', 'h2o'], { name: 'Lachgas-Synthese', msg: 'Vorsichtig erwärmt zerfällt das Salz kontrolliert.' });
  R('pressure', ['nh3', 'co2'], ['urea', 'h2o'], { q: 1, name: 'Harnstoffsynthese' });
  R('mix', ['h2so4', 'hno3'], ['nitrating'], { q: 2, name: 'Nitriersäure ansetzen' });
  R('mix', ['nh4_cl', 'caoh2'], ['nh3', 'ca_cl', 'h2o'], {});
  R('mix', ['na_cl', 'nh3', 'co2', 'h2o'], ['nahco3', 'nh4_cl'], { name: 'Solvay-Verfahren' });
  R('heat', ['nahco3'], ['na_co3', 'co2', 'h2o'], { name: 'Kalzinierung' });
  R('mix', ['phosphate', 'h2so4'], ['h3po4', 'ca_so4'], { q: 1, name: 'Nassverfahren' });
  R('mix', ['nh4_no3', 'nh4_po4', 'k_cl'], ['npk*3'], { name: 'NPK-Düngermischung', mk: 1.3 });
  R('mix', ['nh4_no3', 'diesel'], ['anfo*2'], {});
  R('mix', ['k_no3', 'sulfur', 'coal'], ['blackpowder*3'], { name: 'Schwarzpulver', msg: 'Das älteste Sprengmittel der Welt.' });

  // ================================================================ Sprengstoffe
  R('heat', ['toluene', 'nitrating'], ['tnt', 'spentacid'], { q: 3, name: 'Nitrierung von Toluol' });
  R('cool', ['glycerin', 'nitrating'], ['nitroglycerin', 'spentacid'], { q: 4, name: 'Nitrierung von Glycerin', msg: 'Nur im Eisbad bleibt die Reaktion unter Kontrolle.' });
  R('mix', ['glycerin', 'nitrating'], [], { boom: 3, q: 4, msg: 'Die Mischung erhitzt sich unkontrolliert … BUMM! Das hätte man kühlen müssen.' });
  R('heat', ['glycerin', 'nitrating'], [], { boom: 3, q: 4, msg: 'Erhitzen?! Die Explosion ist gewaltig.' });
  R('mix', ['nitroglycerin', 'kieselgur'], ['dynamite*2'], { name: 'Dynamit (Nobel)', msg: 'Aufgesaugt wird das Sprengöl handhabbar.' });
  R('mix', ['wood', 'nitrating'], ['nitrocellulose', 'spentacid'], { q: 2 });
  R('mix', ['phenol', 'nitrating'], ['picric', 'spentacid'], { q: 3 });
  R('distill', ['spentacid'], ['h2so4', 'h2o'], { name: 'Säurerückgewinnung' });

  // ================================================================ Petrochemie
  R('filter', ['natgas'], ['ch4', 'h2s', 'he'], { name: 'Gaswäsche' });
  R('distill', ['crude'], ['naphtha', 'diesel', 'bitumen'], { name: 'Rohöldestillation' });
  R('heat', ['naphtha'], ['ethylene', 'propylene', 'butadiene'], { name: 'Steamcracken' });
  R('heat', ['naphtha'], ['benzene', 'toluene', 'xylene', 'h2'], { cat: 'pt', name: 'Katalytisches Reforming' });
  R('heat', ['diesel'], ['naphtha', 'ethylene'], { cat: 'zeolite', name: 'Katalytisches Cracken (FCC)' });
  R('heat', ['ch4', 'h2o'], ['co', 'h2*3'], { cat: 'ni', name: 'Dampfreformierung' });
  R('heat', ['co', 'h2o'], ['co2', 'h2'], { cat: 'fe2o3', name: 'Wassergas-Shift' });
  R('pressure', ['co', 'h2'], ['methanol'], { cat: 'cu', q: 1, name: 'Methanolsynthese' });
  R('heat', ['methanol', 'o2'], ['formaldehyde', 'h2o'], { cat: 'ag', q: 1, name: 'Formox-Verfahren' });
  R('pressure', ['methanol', 'co'], ['acetic'], { cat: 'pt', name: 'Carbonylierung' });
  R('heat', ['ch4', 'cl2'], ['chloroform', 'hcl'], { name: 'Chlorierung' });
  R('pressure', ['ethylene'], ['pe'], { q: 3, name: 'Hochdruck-Polymerisation', mk: 4 });
  R('pressure', ['propylene'], ['pp'], { cat: 'ticl4', q: 2, name: 'Ziegler-Natta-Polymerisation', mk: 5 });
  R('heat', ['ethylene', 'cl2'], ['vcm', 'hcl'], { q: 1, name: 'Oxychlorierung' });
  R('pressure', ['vcm'], ['pvc'], { q: 2, name: 'PVC-Polymerisation', mk: 2.5 });
  R('heat', ['benzene', 'ethylene'], ['styrene', 'h2'], { cat: 'zeolite', name: 'Styrol-Synthese' });
  R('heat', ['styrene'], ['ps'], { q: 1, name: 'Polymerisation', mk: 2 });
  R('pressure', ['styrene', 'butadiene'], ['sbr'], { name: 'Emulsionspolymerisation' });
  R('heat', ['sbr', 'sulfur'], ['rubber'], { name: 'Vulkanisation', mk: 1.3 });
  R('pressure', ['ethylene', 'h2o'], ['ethanol'], { cat: 'h3po4', name: 'Direkthydratisierung' });
  R('heat', ['ethanol'], ['ethylene', 'h2o'], { cat: 'al2o3', name: 'Dehydratisierung' });
  R('heat', ['ethanol'], ['ether', 'h2o'], { cat: 'h2so4', name: 'Ethersynthese' });
  R('heat', ['ethylene', 'o2'], ['eo'], { cat: 'ag', q: 3, name: 'Direktoxidation' });
  R('mix', ['eo', 'h2o'], ['glycol'], { q: 1 });
  R('heat', ['xylene', 'o2'], ['tpa', 'h2o'], { cat: 'v2o5', q: 2, name: 'Amoco-Prozess' });
  R('heat', ['tpa', 'glycol'], ['pet', 'h2o'], { name: 'Polykondensation', mk: 2 });
  R('heat', ['benzene', 'propylene'], ['cumene'], { cat: 'h3po4', name: 'Cumol-Synthese' });
  R('heat', ['cumene', 'o2'], ['phenol', 'acetone'], { q: 2, name: 'Hock-Verfahren' });
  R('heat', ['phenol', 'formaldehyde'], ['bakelite', 'h2o'], { name: 'Phenolharz-Kondensation' });
  R('heat', ['benzene', 'nitrating'], ['nitrobenzene', 'spentacid'], { q: 3, name: 'Nitrierung von Benzol' });
  R('heat', ['nitrobenzene', 'h2'], ['aniline', 'h2o'], { cat: 'ni', q: 2, name: 'Hydrierung' });
  R('heat', ['benzene', 'h2'], ['cyclohexane'], { cat: 'ni', q: 1, name: 'Hydrierung' });
  R('heat', ['cyclohexane', 'o2'], ['cyclohexanone', 'h2o'], { q: 2, name: 'Luftoxidation' });
  R('heat', ['cyclohexanone', 'nh3', 'h2so4'], ['caprolactam', 'nh4_so4'], { name: 'Beckmann-Umlagerung' });
  R('heat', ['caprolactam'], ['nylon'], { name: 'Ringöffnungs-Polymerisation', mk: 1.3 });
  R('heat', ['propylene', 'nh3', 'o2'], ['acrylonitrile', 'h2o'], { cat: 'v2o5', q: 3, name: 'Sohio-Verfahren' });
  R('pressure', ['acrylonitrile'], ['pan'], { q: 1 });
  R('furnace', ['pan'], ['carbonfiber'], { name: 'Carbonisierung', mk: 2.5 });
  R('mix', ['fluorite', 'h2so4'], ['hf', 'ca_so4'], {});
  R('heat', ['chloroform', 'hf'], ['freon', 'hcl'], {});
  R('furnace', ['freon'], ['tfe', 'hcl'], { name: 'Pyrolyse' });
  R('pressure', ['tfe'], ['ptfe'], { q: 3, name: 'PTFE-Polymerisation', mk: 1.5 });
  R('heat', ['h2', 'o2'], ['h2o2'], { cat: 'pd', q: 1, name: 'Direktsynthese' });
  R('mix', ['h2o2'], ['h2o', 'o2'], { cat: 'yeast', fx: 'foam', name: 'Katalytische Zersetzung', msg: 'Die Hefe-Katalase lässt es gewaltig schäumen!' });
  R('heat', ['h2o2'], ['h2o', 'o2'], {});

  // ================================================================ Fette & Konsum
  R('heat', ['plantoil', 'naoh'], ['soap', 'glycerin'], { name: 'Verseifung' });
  R('heat', ['plantoil', 'methanol'], ['biodiesel', 'glycerin'], { cat: 'koh', name: 'Umesterung' });
  R('heat', ['algaeoil', 'methanol'], ['biodiesel', 'glycerin'], { cat: 'koh', name: 'Umesterung' });
  R('heat', ['plantoil', 'h2'], ['margarine'], { cat: 'ni', name: 'Fetthärtung' });
  R('mix', ['ethanol', 'glycerin', 'h2o2'], ['sanitizer*3'], { name: 'WHO-Rezeptur', mk: 1.2 });
  R('mix', ['soap', 'enzyme', 'na_co3'], ['detergent*3'], { mk: 1.2 });

  // ================================================================ Pharma (klassisch)
  R('pressure', ['phenol', 'naoh', 'co2'], ['salicylic'], { name: 'Kolbe-Schmitt-Reaktion' });
  R('heat', ['acetic'], ['anhydride', 'h2o'], { cat: 'h3po4', name: 'Keten-Verfahren' });
  R('heat', ['salicylic', 'anhydride'], ['aspirin', 'acetic'], { name: 'Acetylierung', mk: 2, msg: 'Weiße Kristalle – das berühmteste Medikament der Welt.' });
  R('mix', ['phenol', 'hno3'], ['nitrophenol', 'h2o'], { q: 2 });
  R('heat', ['nitrophenol', 'h2'], ['aminophenol', 'h2o'], { cat: 'pd', q: 1, name: 'Hydrierung' });
  R('mix', ['aminophenol', 'anhydride'], ['paracetamol', 'acetic'], { name: 'Acetylierung', mk: 2 });
  R('mix', ['aniline', 'anhydride'], ['acetanilide', 'acetic'], { name: 'Acetylierung', mk: 1.5 });
  R('heat', ['toluene', 'propylene'], ['ibb'], { cat: 'na', name: 'Seitenketten-Alkylierung' });
  R('heat', ['ibb', 'anhydride'], ['ibap', 'acetic'], { cat: 'hf', name: 'Friedel-Crafts-Acylierung' });
  R('heat', ['ibap', 'h2'], ['ibpe'], { cat: 'ni', name: 'Hydrierung' });
  R('pressure', ['ibpe', 'co'], ['ibuprofen'], { cat: 'pd', name: 'BHC-Verfahren', mk: 2.5 });

  // ================================================================ Biochemie
  R('ferment', ['sugar', 'h2o'], ['mash', 'co2'], { cat: 'yeast', name: 'Alkoholische Gärung', msg: 'Es blubbert gemütlich. Die Hefe ist glücklich.' });
  R('ferment', ['glucose', 'h2o'], ['mash', 'co2'], { cat: 'yeast', name: 'Alkoholische Gärung' });
  R('distill', ['mash'], ['ethanol', 'h2o'], { name: 'Brennen' });
  R('heat', ['starch', 'h2o'], ['glucose'], { cat: 'hcl', name: 'Saure Stärkehydrolyse' });
  R('ferment', ['starch', 'h2o'], ['glucose'], { cat: 'enzyme', name: 'Enzymatische Verzuckerung' });
  R('heat', ['wood', 'h2so4'], ['glucose', 'spentacid'], { name: 'Holzverzuckerung' });
  R('ferment', ['ethanol', 'h2o'], ['vinegar'], { cat: 'acetobacter', name: 'Essiggärung' });
  R('distill', ['vinegar'], ['acetic', 'h2o'], { name: 'Aufkonzentrierung' });
  R('ferment', ['glucose'], ['lactic'], { cat: 'lactobac', name: 'Milchsäuregärung' });
  R('heat', ['lactic'], ['pla', 'h2o'], { cat: 'zn', name: 'Polykondensation', mk: 1.5 });
  R('ferment', ['glucose'], ['citric'], { cat: 'aspergillus', name: 'Zitronensäure-Fermentation', mk: 1.3 });
  R('mix', ['glucose', 'nh4_so4', 'h2o'], ['medium*3'], { name: 'Nährmedium ansetzen' });
  R('ferment', ['medium'], ['yeast', 'co2'], { cat: 'yeast', name: 'Hefezucht' });
  R('ferment', ['medium'], ['penbroth'], { cat: 'penicillium', name: 'Penicillin-Fermentation' });
  R('filter', ['penbroth'], ['penraw', 'biomass'], { name: 'Zellabtrennung' });
  R('chroma', ['penraw'], ['penicillin'], { name: 'Aufreinigung', mk: 5 });
  R('ferment', ['medium'], ['enzyme', 'biomass'], { cat: 'aspergillus', name: 'Enzymfermentation' });
  R('ferment', ['medium'], ['insbroth'], { cat: 'ecoli', name: 'Rekombinante Fermentation' });
  R('filter', ['insbroth'], ['insraw', 'biomass'], { name: 'Zellaufschluss & Zentrifugation' });
  R('chroma', ['insraw'], ['insulin'], { name: 'Aufreinigung', mk: 14 });
  R('ferment', ['biomass', 'h2o'], ['ch4', 'co2'], { name: 'Biogas-Vergärung' });
  R('ferment', ['co2', 'h2o'], ['algaeoil', 'o2'], { cat: 'algae', name: 'Photobioreaktor' });
  R('mix', ['algaeoil', 'h3po4'], ['lipid'], { mk: 2 });
  R('heat', ['glucose', 'h2'], ['sorbitol'], { cat: 'ni', name: 'Hydrierung' });
  R('ferment', ['sorbitol'], ['sorbose'], { cat: 'acetobacter', name: 'Biooxidation' });
  R('heat', ['sorbose', 'o2'], ['vitc', 'h2o'], { cat: 'pt', name: 'Reichstein-Synthese', mk: 2 });
  R('ferment', ['medium'], ['abbroth'], { cat: 'cho', name: 'Zellkultur (Perfusion)', mk: 3 });
  R('filter', ['abbroth'], ['abraw', 'biomass'], { name: 'Tiefenfiltration' });
  R('chroma', ['abraw'], ['antibody'], { name: 'Protein-A-Chromatographie', mk: 60 });
  R('ferment', ['nucleotides', 'h2o'], ['mrnaraw'], { cat: 'polymerase', name: 'In-vitro-Transkription' });
  R('chroma', ['mrnaraw'], ['mrna'], { name: 'Aufreinigung', mk: 3 });
  R('cool', ['mrna', 'lipid'], ['vaccine*2'], { name: 'LNP-Formulierung', mk: 3, msg: 'Winzige Fettbläschen umhüllen die empfindliche mRNA.' });

  K.RX = RX;
  K.defRx = R;       // für Inhaltspakete (js/data/pack_*.js)
  K.parseRx = parse;
})(KAT);
