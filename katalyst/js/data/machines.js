// KATalyst – Geräte, Maschinen, Stufen
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';

  // Verfahren (Labor-Werkzeug = Fähigkeit von Fabrik-Maschinen). Icon = gleichnamiges Pixel-Icon in sprites.js.
  K.PROCS = {
    mix: { name: 'Mischen', verb: 'gemischt' },
    heat: { name: 'Erhitzen', verb: 'erhitzt' },
    burn: { name: 'Anzünden', verb: 'angezündet' },
    filter: { name: 'Filtern', verb: 'gefiltert' },
    grind: { name: 'Mahlen', verb: 'gemahlen' },
    form: { name: 'Formen', verb: 'verarbeitet' },
    ferment: { name: 'Gären', verb: 'vergoren' },
    crystal: { name: 'Eindampfen', verb: 'eingedampft' },
    distill: { name: 'Destillieren', verb: 'destilliert' },
    electro: { name: 'Elektrolyse', verb: 'unter Strom gesetzt' },
    extract: { name: 'Extrahieren', verb: 'extrahiert' },
    dry: { name: 'Trocknen', verb: 'getrocknet' },
    cool: { name: 'Eisbad', verb: 'im Eisbad gerührt' },
    furnace: { name: 'Ofen', verb: 'im Ofen gebrannt' },
    uv: { name: 'UV-Licht', verb: 'bestrahlt' },
    arc: { name: 'Lichtbogen', verb: 'in den Lichtbogen gehalten' },
    pressure: { name: 'Autoklav', verb: 'unter Druck gesetzt' },
    chroma: { name: 'Chroma-Säule', verb: 'chromatographiert' }
  };

  // Labor-Werkzeuge: cost 0 = von Anfang an vorhanden
  K.LAB_TOOLS = [
    { id: 'mix', cost: 0, tier: 1, d: 'Zusammenkippen und umrühren.' },
    { id: 'heat', cost: 0, tier: 1, d: 'Alter Bunsenbrenner. Erhitzt den Inhalt.' },
    { id: 'burn', cost: 0, tier: 1, d: 'An der Luft entzünden.' },
    { id: 'filter', cost: 0, tier: 1, d: 'Trichter und Filterpapier: trennt und reinigt.' },
    { id: 'grind', cost: 60, tier: 1, d: 'Mörser und Pistill: zerkleinert Erze, Körner und Bohnen.' },
    { id: 'ferment', cost: 80, tier: 1, d: 'Gärballon für lebende Kulturen.' },
    { id: 'crystal', cost: 100, tier: 1, d: 'Abdampfschale: Lösungen eindampfen, bis Kristalle wachsen.' },
    { id: 'distill', cost: 120, tier: 1, d: 'Trennt Gemische nach Siedepunkt.' },
    { id: 'form', cost: 150, tier: 1, d: 'Werkbank mit Presse: formt, mischt und montiert fertige Produkte.' },
    { id: 'electro', cost: 250, tier: 1, d: 'Netzteil und Elektroden: Strom zerlegt Stoffe.' },
    { id: 'extract', cost: 300, tier: 2, d: 'Scheidetrichter: zieht Wertstoffe mit Lösungsmitteln heraus.' },
    { id: 'dry', cost: 400, tier: 2, d: 'Trockenschrank: schonend Wasser entziehen.' },
    { id: 'cool', cost: 500, tier: 2, d: 'Eisbad für Reaktionen, die sonst durchgehen.' },
    { id: 'furnace', cost: 900, tier: 2, d: 'Muffelofen für über 1000 °C.' },
    { id: 'uv', cost: 1200, tier: 2, d: 'UV-Lampe: Licht als Reaktionsauslöser.' },
    { id: 'arc', cost: 1500, tier: 2, d: 'Funkeninduktor: ein Lichtbogen mit mehreren tausend Grad.' },
    { id: 'pressure', cost: 6000, tier: 3, d: 'Druckbehälter für Hochdruck-Synthesen.' },
    { id: 'chroma', cost: 40000, tier: 4, d: 'Trennt empfindliche Biomoleküle hochrein auf.' }
  ];

  K.LAB_UPGRADES = [
    { id: 'vessel2', name: 'Becherglas-Set', cost: 400, tier: 2, d: 'Fassungsvermögen 10 statt 4 Einheiten.', cap: 10 },
    { id: 'shield', name: 'Schutzscheibe', cost: 600, tier: 2, d: 'Halbiert Schäden durch Explosionen.' },
    { id: 'hood', name: 'Abzug', cost: 1500, tier: 2, d: 'Saugt giftige Gase ab – kein Lüften mehr nötig.' },
    { id: 'vessel3', name: 'Labor-Glasreaktor', cost: 8000, tier: 4, d: 'Fassungsvermögen 30 Einheiten.', cap: 30, req: 'vessel2' },
    { id: 'modern', name: 'Laborrenovierung', cost: 25000, tier: 4, d: 'Modernes Hightech-Labor mit Edelstahl, LEDs und beheiztem Katzenkörbchen. Schäden nochmals halbiert.' }
  ];

  // Fabrik-Maschinen
  // fam   : Verhalten in der Simulation – import export tank reactor furnace still electro filter chroma ferment
  //         mill evap extract dryer arc uv form (alle „Prozessoren“) · cooler scrubber flare sink firestation deco
  // look  : Sprite-Familie in sprites.js (Standard = fam)
  // style : 0 alt (Holz/Rost/Kupfer), 1 Stahl, 2 modern
  // Besonderes: fixed/free (Import liefert festen Stoff gratis) · only:'g'|'s' (Tank nur für Gase/Feststoffe)
  //             accept:'liquid'|'any' (Entsorgung) · perch (Katzen-Lieblingsplatz) · range (Kühlung/Feuerwehr)
  const M = {};
  function def(id, name, fam, tier, w, h, cost, o) { M[id] = Object.assign({ id, name, fam, tier, w, h, cost, procs: [], rate: 0, cap: 0, cool: 0, style: 0 }, o); }
  // --- Logistik
  def('import1', 'Laderampe', 'import', 1, 2, 2, 80, { rate: 2, cap: 20, d: 'Kauft laufend einen Rohstoff ein.' });
  def('import2', 'Güterbahnhof', 'import', 3, 3, 2, 4000, { rate: 25, cap: 250, style: 1, d: 'Rohstoffe per Kesselwagen.' });
  def('import3', 'Pipeline-Terminal', 'import', 5, 3, 3, 150000, { rate: 300, cap: 3000, style: 2, d: 'Rohstoffe im ganz großen Stil.' });
  def('well', 'Tiefbrunnen', 'import', 2, 2, 2, 1500, { rate: 6, cap: 60, fixed: 'h2o', free: true, look: 'well', d: 'Fördert kostenlos Wasser.' });
  def('airintake', 'Luftverdichter', 'import', 2, 2, 2, 1500, { rate: 6, cap: 60, fixed: 'air', free: true, look: 'airintake', style: 1, d: 'Saugt kostenlos Luft an.' });
  def('seapump', 'Meerwasserpumpe', 'import', 3, 3, 2, 8000, { rate: 30, cap: 300, fixed: 'seawater', free: true, look: 'seapump', style: 1, d: 'Pumpt kostenlos Meerwasser.' });
  def('export1', 'Verkaufsrampe', 'export', 1, 2, 2, 80, { rate: 4, cap: 20, d: 'Verkauft alles, was ankommt – oder lagert es fürs Labor ein.' });
  def('export2', 'Verladestation', 'export', 3, 3, 2, 4000, { rate: 50, cap: 250, style: 1 });
  def('export3', 'Hafenterminal', 'export', 5, 4, 3, 150000, { rate: 600, cap: 3000, style: 2 });
  // --- Tanks
  def('tank1', 'Altes Fass', 'tank', 1, 1, 1, 40, { cap: 60, valve: false, d: 'Puffer für einen Stoff. Kein Sicherheitsventil – bei Gas-Überdruck platzt es!' });
  def('silo', 'Silo', 'tank', 2, 2, 3, 1500, { cap: 3000, valve: true, only: 's', look: 'silo', style: 1, d: 'Großer Speicher – nur für Feststoffe.' });
  def('gasometer', 'Gasometer', 'tank', 2, 3, 3, 2500, { cap: 4000, valve: true, only: 'g', look: 'gasometer', d: 'Teleskop-Gasbehälter aus der Gaswerk-Zeit – nur für Gase.' });
  def('tank2', 'Stahltank', 'tank', 2, 2, 2, 600, { cap: 600, valve: true, style: 1, d: 'Mit Sicherheitsventil: bläst Überdruck ab.' });
  def('tank3', 'Kugeltank', 'tank', 4, 3, 3, 12000, { cap: 8000, valve: true, style: 2, d: 'Druckgas-Kugeltank.' });
  def('tank4', 'Großtanklager', 'tank', 5, 4, 4, 90000, { cap: 80000, valve: true, style: 2 });
  def('cryotank', 'Kryotank', 'tank', 5, 2, 4, 60000, { cap: 40000, valve: true, look: 'cryotank', style: 2, d: 'Vakuumisoliert, für tiefkalte Flüssiggase.' });
  // --- Reaktoren
  def('reactor1', 'Alter Rührkessel', 'reactor', 1, 2, 2, 250, { rate: 0.5, cap: 10, cool: 1.2, procs: ['mix', 'heat'], d: 'Gusseisen, undicht, aber er rührt. Kaum Kühlung!' });
  def('bubble', 'Blasensäule', 'reactor', 2, 1, 3, 1800, { rate: 2, cap: 25, cool: 8, procs: ['mix', 'cool'], look: 'bubble', style: 1, d: 'Gas perlt durch Flüssigkeit. Schlank und gut gekühlt.' });
  def('absorber', 'Absorptionsturm', 'reactor', 2, 2, 3, 3000, { rate: 4, cap: 40, cool: 40, procs: ['mix'], look: 'absorber', style: 1, d: 'Rieselturm: ideal, um Gase in Flüssigkeiten zu lösen – auch wenn es heiß hergeht.' });
  def('reactor2', 'Edelstahlreaktor', 'reactor', 2, 2, 2, 2500, { rate: 3, cap: 40, cool: 7, procs: ['mix', 'heat', 'cool'], style: 1, d: 'Mit Kühlmantel – kann auch Eisbad-Reaktionen.' });
  def('reactor3', 'Hochdruckreaktor', 'reactor', 3, 2, 3, 12000, { rate: 5, cap: 60, cool: 12, procs: ['mix', 'heat', 'cool', 'pressure'], style: 1, d: 'Dickwandiger Autoklav für Drucksynthesen.' });
  def('tube', 'Rohrbündelreaktor', 'reactor', 3, 3, 2, 16000, { rate: 6, cap: 70, cool: 80, procs: ['heat', 'pressure'], look: 'tube', style: 1, d: 'Hunderte gekühlte Rohre: der Spezialist für stark exotherme Katalyse.' });
  def('fluid', 'Wirbelschichtreaktor', 'reactor', 4, 2, 4, 45000, { rate: 15, cap: 160, cool: 150, procs: ['heat'], look: 'fluid', style: 1, d: 'Katalysatorstaub tanzt im Gasstrom.' });
  def('reactor4', 'Durchflussreaktor', 'reactor', 5, 3, 3, 120000, { rate: 50, cap: 500, cool: 120, procs: ['mix', 'heat', 'cool', 'pressure'], style: 2, d: 'Moderner Konti-Reaktor mit Prozessleitsystem.' });
  def('loop', 'Schlaufenreaktor', 'reactor', 5, 3, 4, 200000, { rate: 70, cap: 700, cool: 700, procs: ['mix', 'heat', 'pressure'], look: 'loop', style: 2, d: 'Umlaufpumpe und Riesen-Wärmetauscher – für Polymerisationen.' });
  def('reactor5', 'Mega-Reaktor', 'reactor', 6, 4, 4, 1500000, { rate: 500, cap: 5000, cool: 1200, procs: ['mix', 'heat', 'cool', 'pressure'], style: 2, d: 'World-Scale-Anlage.' });
  // --- Öfen & Lichtbogen
  def('furnace1', 'Kohleofen', 'furnace', 1, 2, 2, 300, { rate: 0.5, cap: 10, procs: ['burn', 'furnace'], d: 'Verbrennt und brennt.' });
  def('furnace2', 'Drehrohrofen', 'furnace', 3, 4, 2, 15000, { rate: 6, cap: 80, procs: ['burn', 'furnace'], style: 1 });
  def('blast', 'Hochofen', 'furnace', 4, 3, 5, 70000, { rate: 25, cap: 300, procs: ['burn', 'furnace'], look: 'blast', style: 1, d: 'Das Wahrzeichen jeder Hütte.' });
  def('furnace3', 'Induktionsofen', 'furnace', 5, 3, 3, 200000, { rate: 60, cap: 600, procs: ['burn', 'furnace'], style: 2 });
  def('arc1', 'Funkenkammer', 'arc', 2, 2, 2, 3000, { rate: 1.5, cap: 20, procs: ['arc'], d: 'Zwei Kohlestäbe, dazwischen ein Blitz.' });
  def('arc2', 'Lichtbogenofen', 'arc', 4, 3, 3, 60000, { rate: 12, cap: 150, procs: ['arc'], style: 1 });
  def('arc3', 'Plasmareaktor', 'arc', 6, 3, 4, 1000000, { rate: 120, cap: 1200, procs: ['arc'], style: 2 });
  // --- Trennen
  def('still1', 'Kupferbrennblase', 'still', 1, 2, 2, 300, { rate: 0.5, cap: 10, procs: ['distill'], d: 'Trennt Gemische.' });
  def('still2', 'Rektifikationskolonne', 'still', 3, 2, 4, 14000, { rate: 6, cap: 80, procs: ['distill'], style: 1 });
  def('vacstill', 'Vakuumkolonne', 'still', 4, 2, 4, 40000, { rate: 18, cap: 200, procs: ['distill'], style: 2 });
  def('coldbox', 'Luftzerleger', 'still', 4, 3, 4, 55000, { rate: 30, cap: 300, procs: ['distill'], look: 'coldbox', style: 2, d: 'Tiefkalte „Coldbox“ – trennt, was erst bei −190 °C flüssig wird.' });
  def('still3', 'Raffineriekolonne', 'still', 5, 3, 5, 220000, { rate: 70, cap: 700, procs: ['distill'], style: 2 });
  def('filter1', 'Filterpresse', 'filter', 2, 2, 2, 500, { rate: 1, cap: 15, procs: ['filter'] });
  def('drumfilter', 'Trommelfilter', 'filter', 3, 3, 2, 9000, { rate: 5, cap: 60, procs: ['filter'], look: 'drumfilter', style: 1 });
  def('membrane', 'Membrananlage', 'filter', 3, 3, 2, 12000, { rate: 8, cap: 90, procs: ['filter'], look: 'membrane', style: 2 });
  def('filter2', 'Zentrifuge', 'filter', 4, 2, 2, 20000, { rate: 12, cap: 120, procs: ['filter'], style: 2 });
  def('extract1', 'Mischer-Abscheider', 'extract', 2, 3, 2, 2500, { rate: 2, cap: 25, procs: ['extract'], style: 1, d: 'Erst rühren, dann absetzen lassen.' });
  def('extract2', 'Extraktionskolonne', 'extract', 4, 2, 4, 30000, { rate: 10, cap: 120, procs: ['extract'], style: 1 });
  def('extract3', 'Zentrifugalextraktor', 'extract', 6, 3, 3, 900000, { rate: 100, cap: 1000, procs: ['extract'], style: 2 });
  def('chroma1', 'Chromatographie-Säule', 'chroma', 4, 2, 3, 50000, { rate: 1, cap: 15, procs: ['chroma'], style: 2 });
  def('chroma2', 'Chromatographie-Skid', 'chroma', 6, 3, 3, 800000, { rate: 12, cap: 120, procs: ['chroma'], style: 2 });
  // --- Aufbereitung
  def('mill1', 'Stampfmühle', 'mill', 1, 2, 2, 250, { rate: 0.5, cap: 10, procs: ['grind'], d: 'Zerkleinert Erze und Körner.' });
  def('mill2', 'Kugelmühle', 'mill', 3, 3, 2, 13000, { rate: 6, cap: 80, procs: ['grind'], style: 1 });
  def('mill3', 'Walzenmühle', 'mill', 5, 3, 3, 180000, { rate: 60, cap: 600, procs: ['grind'], style: 2 });
  def('evap1', 'Siedepfanne', 'evap', 1, 2, 2, 250, { rate: 0.5, cap: 10, procs: ['crystal'], d: 'Dampft Lösungen ein, bis Kristalle wachsen.' });
  def('evap2', 'Vakuumverdampfer', 'evap', 3, 2, 3, 13000, { rate: 6, cap: 80, procs: ['crystal'], style: 1 });
  def('evap3', 'Kristallisator', 'evap', 5, 3, 4, 200000, { rate: 60, cap: 600, procs: ['crystal'], style: 2 });
  def('dryer1', 'Trockenkammer', 'dryer', 2, 2, 2, 2000, { rate: 2, cap: 25, procs: ['dry'] });
  def('dryer2', 'Trommeltrockner', 'dryer', 3, 4, 2, 14000, { rate: 6, cap: 80, procs: ['dry'], style: 1 });
  def('dryer3', 'Sprühtrockner', 'dryer', 5, 3, 4, 200000, { rate: 60, cap: 600, procs: ['dry'], style: 2 });
  def('dryer4', 'Gefriertrockner', 'dryer', 6, 3, 3, 900000, { rate: 120, cap: 1200, procs: ['dry'], style: 2, d: 'Trocknet im Vakuum bei −50 °C – für empfindliche Biopharmazeutika.' });
  def('form1', 'Werkstattpresse', 'form', 1, 2, 2, 250, { rate: 0.5, cap: 10, procs: ['form'], d: 'Formt, presst und montiert fertige Produkte.' });
  def('form2', 'Extruder', 'form', 3, 4, 2, 14000, { rate: 6, cap: 80, procs: ['form'], style: 1 });
  def('form3', 'Tablettenpresse', 'form', 4, 2, 2, 30000, { rate: 12, cap: 120, procs: ['form'], style: 2 });
  def('form4', 'Fertigungsstraße', 'form', 5, 5, 3, 250000, { rate: 60, cap: 600, procs: ['form'], style: 2 });
  def('form5', 'Reinraum-Fertigung', 'form', 6, 4, 4, 1200000, { rate: 200, cap: 2000, procs: ['form'], style: 2, d: 'Staubfrei, steril, vollautomatisch.' });
  // --- Elektro & Licht
  def('electro1', 'Elektrolysezelle', 'electro', 1, 2, 2, 400, { rate: 0.5, cap: 10, procs: ['electro'] });
  def('electro2', 'Membranzellenhalle', 'electro', 4, 4, 3, 60000, { rate: 12, cap: 150, procs: ['electro'], style: 1 });
  def('electro3', 'Elektrolysepark', 'electro', 6, 5, 4, 900000, { rate: 150, cap: 1500, procs: ['electro'], style: 2 });
  def('uv1', 'Lichtreaktor', 'uv', 2, 2, 2, 2500, { rate: 1.5, cap: 20, procs: ['uv'], d: 'Glaskolben unter einer Quecksilberdampflampe.' });
  def('uv2', 'UV-Photoreaktor', 'uv', 4, 2, 3, 40000, { rate: 10, cap: 120, procs: ['uv'], style: 1 });
  def('uv3', 'LED-Photoreaktorpark', 'uv', 6, 4, 3, 900000, { rate: 120, cap: 1200, procs: ['uv'], style: 2 });
  // --- Bio
  def('ferment1', 'Gärbottich', 'ferment', 1, 2, 2, 200, { rate: 0.5, cap: 10, procs: ['ferment'], d: 'Holzbottich für Kulturen.' });
  def('ferment15', 'Edelstahl-Gärtank', 'ferment', 2, 2, 3, 2200, { rate: 2.5, cap: 30, procs: ['ferment'], style: 1 });
  def('ferment2', 'Bioreaktor', 'ferment', 4, 2, 3, 25000, { rate: 6, cap: 70, procs: ['ferment'], style: 2 });
  def('photobio', 'Photobioreaktor', 'ferment', 5, 3, 3, 150000, { rate: 25, cap: 300, procs: ['ferment'], look: 'photobio', style: 2, d: 'Leuchtend grüne Glasröhren voller Kulturen.' });
  def('ferment3', 'Bioreaktor-Großanlage', 'ferment', 6, 4, 4, 1000000, { rate: 80, cap: 800, procs: ['ferment'], style: 2 });
  // --- Sicherheit & Umwelt
  def('cooler1', 'Kühlturm', 'cooler', 2, 2, 2, 1500, { coolOut: 15, range: 3, style: 1, d: 'Kühlt alle Reaktoren im Umkreis von 3 Feldern.' });
  def('cooler2', 'Kälteanlage', 'cooler', 4, 3, 3, 50000, { coolOut: 300, range: 5, style: 2, d: 'Kühlt alle Reaktoren im Umkreis von 5 Feldern.' });
  def('cooler3', 'Kühlwasserwerk', 'cooler', 6, 4, 4, 700000, { coolOut: 4000, range: 8, style: 2 });
  def('scrubber1', 'Abgaswäscher', 'scrubber', 2, 2, 2, 1200, { rate: 5, cap: 30, style: 1, d: 'Macht giftige Abgase unschädlich.' });
  def('scrubber2', 'Rauchgasreinigung', 'scrubber', 5, 3, 3, 80000, { rate: 250, cap: 1500, style: 2 });
  def('flare1', 'Fackel', 'flare', 2, 1, 2, 600, { rate: 8, cap: 30, style: 1, d: 'Fackelt brennbare Abgase ab.' });
  def('wwtp', 'Kläranlage', 'sink', 3, 4, 3, 15000, { rate: 20, cap: 200, accept: 'liquid', look: 'wwtp', style: 1, d: 'Entsorgt flüssige Abfälle kostenlos.' });
  def('incin', 'Verbrennungsanlage', 'sink', 4, 3, 3, 40000, { rate: 30, cap: 300, accept: 'any', look: 'incin', style: 1, d: 'Entsorgt alle Abfälle und alles Brennbare kostenlos.' });
  def('firestation', 'Werkfeuerwehr', 'firestation', 3, 3, 2, 10000, { range: 6, style: 1, d: 'Dämmt Explosionen im Umkreis von 6 Feldern ein: weniger Schaden, kaum Kettenreaktionen.' });
  // --- Deko
  def('cattree', 'Kratzbaum', 'deco', 1, 1, 1, 50, { perch: true, d: 'Die Werkskatzen lieben ihn.' });
  def('cathouse', 'Katzenhaus', 'deco', 1, 2, 2, 400, { perch: true, look: 'cathouse', d: 'Ein gemütliches Häuschen mit Sonnendach.' });
  def('flowers', 'Blumenbeet', 'deco', 1, 1, 1, 20, { look: 'flowers', d: 'Macht das Werk freundlicher.' });
  def('lamp', 'Laterne', 'deco', 1, 1, 1, 60, { look: 'lamp', d: 'Licht fürs Werksgelände.' });
  K.MACHINES = M;
  K.defMachine = def; // für Inhaltspakete

  K.BUILD_GROUPS = [
    { name: 'Logistik', ids: ['import1', 'well', 'airintake', 'export1', 'import2', 'seapump', 'export2', 'import3', 'export3'] },
    { name: 'Tanks', ids: ['tank1', 'tank2', 'silo', 'gasometer', 'tank3', 'tank4', 'cryotank'] },
    { name: 'Reaktoren', ids: ['reactor1', 'reactor2', 'bubble', 'absorber', 'reactor3', 'tube', 'fluid', 'reactor4', 'loop', 'reactor5'] },
    { name: 'Öfen', ids: ['furnace1', 'arc1', 'furnace2', 'blast', 'arc2', 'furnace3', 'arc3'] },
    { name: 'Trennen', ids: ['still1', 'filter1', 'extract1', 'still2', 'drumfilter', 'membrane', 'vacstill', 'coldbox', 'filter2', 'extract2', 'chroma1', 'still3', 'extract3', 'chroma2'] },
    { name: 'Aufbereitung', ids: ['mill1', 'evap1', 'form1', 'dryer1', 'mill2', 'evap2', 'dryer2', 'form2', 'form3', 'mill3', 'evap3', 'dryer3', 'form4', 'dryer4', 'form5'] },
    { name: 'Strom & Licht', ids: ['electro1', 'uv1', 'electro2', 'uv2', 'electro3', 'uv3'] },
    { name: 'Bio', ids: ['ferment1', 'ferment15', 'ferment2', 'photobio', 'ferment3'] },
    { name: 'Sicherheit', ids: ['cooler1', 'scrubber1', 'flare1', 'wwtp', 'firestation', 'cooler2', 'incin', 'scrubber2', 'cooler3'] },
    { name: 'Deko', ids: ['cattree', 'cathouse', 'flowers', 'lamp'] }
  ];

  // Stufen: need = Anzahl entdeckter Stoffe
  K.LEVELS = [
    { n: 1, name: 'Garagenlabor', need: 0 },
    { n: 2, name: 'Hinterhof-Chemie', need: 15 },
    { n: 3, name: 'Chemiebetrieb', need: 50 },
    { n: 4, name: 'Chemiewerk', need: 120 },
    { n: 5, name: 'Chemiekonzern', need: 200 },
    { n: 6, name: 'Weltkonzern', need: 280 }
  ];

  // Grundstück: [Breite, Höhe, Kosten]
  K.LAND = [[22, 14, 0], [32, 20, 5000], [44, 26, 60000], [60, 34, 600000], [84, 46, 6000000], [120, 64, 50000000]];

  K.CAT_NAMES = ['Bunsen', 'Curie', 'Mol', 'Pipette', 'Kolben', 'Schrödinger', 'Avogadro', 'Neutron', 'Lise', 'Proton', 'Erlenmeyer', 'Nobel', 'Isotop', 'Krümel'];
  K.CAT_COATS = ['orange', 'black', 'grey', 'white', 'tuxedo', 'calico', 'siam'];
})(KAT);
