// KATalyst – Inhaltspaket „Pharma-Technik & Maschinenstufen“
// - Zwei neue Verfahren für Arzneiformen (Galenik): Tablettieren und steril Abfüllen – im Labor als Gerät, in der Fabrik als Maschinen.
// - Analytik im Labor: Magnetrührer, DC-Kammer, HPLC, Tisch-NMR (helfen beim Entdecken).
// - Pharma-Maschinen mit GMP-Bauweise (fügen kaum Verunreinigungen hinzu, reinigen besser).
// - Weitere Maschinen, damit jede Verfahrenslinie von alt (Holz/Kupfer) über Stahl bis modern reicht.
// Muss nach goals.js und pack_life.js und vor chem.js geladen werden.
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const S = K.defSub, R = K.defRx, M = K.defMachine, MD = K.MACHINES;

  // ================================================================ VERFAHREN & LABORGERÄTE
  Object.assign(K.PROCS, {
    tablet: { name: 'Tablettieren', verb: 'tablettiert' },
    steril: { name: 'Abfüllen', verb: 'steril abgefüllt' } // steril, unter der Sterilwerkbank
  });
  const toolAt = (before, t) => K.LAB_TOOLS.splice(K.LAB_TOOLS.findIndex(x => x.id === before), 0, t);
  toolAt('furnace', { id: 'tablet', cost: 700, tier: 2, d: 'Exzenter-Handpresse aus der Apotheke: presst Wirkstoff und Füllstoff zu Tabletten und füllt Kapseln.' });
  toolAt('pressure', { id: 'steril', cost: 5000, tier: 3, d: 'Sterilwerkbank mit Laminar Flow: keimfreie Luft strömt von oben – hier werden Spritzen, Ampullen und Infusionen abgefüllt.' });

  // Analytik: lab: 1 = DC, 2 = HPLC, 3 = NMR (siehe K.chem.analyze)
  K.LAB_UPGRADES.unshift({ id: 'stirrer', name: 'Magnetrührer mit Heizplatte', cost: 250, tier: 1, icon: 'mix', d:'Ersetzt den alten Bunsenbrenner: Jeder Versuch ist doppelt so schnell fertig.' });
  K.LAB_UPGRADES.push(
    { id: 'tlc', name: 'DC-Kammer', cost: 1200, tier: 2, lab: 1, icon: 'chroma', d: 'Dünnschichtchromatographie: Wenn nichts passiert, verrät die Platte, ob nur noch eine Zutat fehlt.' },
    { id: 'hplc', name: 'HPLC-Anlage', cost: 20000, tier: 4, lab: 2, req: 'tlc', icon: 'analysis', d: 'Hochleistungs-Flüssigchromatographie: nennt zusätzlich, aus welcher Stoffgruppe die fehlende Zutat stammt.' },
    { id: 'nmr', name: 'Tisch-NMR-Spektrometer', cost: 150000, tier: 5, lab: 3, req: 'hplc', icon: 'nmr', d: 'Kernspinresonanz: verrät die fehlende Zutat, den fehlenden Katalysator – oder dass es eine andere Methode braucht.' }
  );

  const UPG_ICON = { vessel2: 'beaker', shield: 'shield', hood: 'hood', vessel3: 'beaker', modern: 'star' };
  for (const u of K.LAB_UPGRADES) if (!u.icon && UPG_ICON[u.id]) u.icon = UPG_ICON[u.id];

  // ================================================================ ARZNEIFORMEN (Galenik)
  const D = (id, name, f, st, c, d) => S(id, name, f, st, c, 'pharma', { tags: 'drug', d });
  // --- feste Arzneiformen: Tabletten, Dragees, Kapseln
  D('digitab', 'Herztabletten', 'Digitoxin 0,07 mg', 's', '#f0e8f4', 'Winzige Dosis, große Wirkung: Schon ein Milligramm zu viel ist giftig. Genau dosieren ist alles.');
  D('quininetab', 'Chinin-Dragees', 'Chinin + Zuckerhülle', 's', '#f6f0d0', 'Mit Zuckerhülle – Chinin ist unglaublich bitter.');
  D('artetab', 'Malaria-Tabletten', 'Artemisinin', 's', '#eef4e4', 'Ein Kombipräparat rettet jedes Jahr Hunderttausende Leben.');
  D('sulfatab', 'Sulfonamid-Tabletten', 'Sulfanilamid', 's', '#f8f4f0', 'Die ersten Antibiotika-Tabletten (1935) – noch vor dem Penicillin.');
  D('metformintab', 'Metformin-Tabletten', 'Metformin 500 mg', 's', '#ffffff', '');
  D('statintab', 'Cholesterinsenker', 'Lovastatin 20 mg', 's', '#f4e8e0', '');
  D('cortitab', 'Cortison-Tabletten', 'Cortison 5 mg', 's', '#f8f8f0', 'Bremst Entzündungen und Allergien.');
  D('ivertab', 'Wurmkur-Tabletten', 'Ivermectin', 's', '#f0f4ea', '');
  D('amoxcaps', 'Amoxicillin-Kapseln', 'Wirkstoff in Gelatinehülle', 's', '#f0c040', 'Die Hülle aus Gelatine löst sich erst im Magen auf.');
  D('vitdcaps', 'Vitamin-D-Kapseln', 'Weichkapsel mit Öl', 's', '#f6d050', 'Weichkapseln: Gelatine mit Glycerin bleibt elastisch.');
  D('throatloz', 'Halsschmerztabletten', 'Benzocain + Menthol', 's', '#90d0c0', 'Lutschen statt schlucken: betäubt den Rachen.');
  D('aspfizz', 'Aspirin-Brausetabletten', 'ASS + Natron + Zitronensäure', 's', '#f4f4fa', 'Im Wasser sprudeln Natron und Zitronensäure los und zerreißen die Tablette.');
  R('tablet', ['digitoxin', 'lactose'], ['digitab*3'], { name: 'Tablettieren', mk: 2, msg: 'Fein verteilt im Milchzucker – jede Tablette enthält exakt gleich viel.' });
  R('tablet', ['quinine', 'sugar'], ['quininetab*2'], { name: 'Dragieren', mk: 1.6 });
  R('tablet', ['artemisinin', 'starch'], ['artetab*2'], { name: 'Tablettieren', mk: 2 });
  R('tablet', ['sulfanilamide', 'starch'], ['sulfatab*2'], { name: 'Tablettieren', mk: 1.6 });
  R('tablet', ['metformin', 'starch'], ['metformintab*2'], { name: 'Tablettieren', mk: 1.6 });
  R('tablet', ['lovastatin', 'lactose'], ['statintab*2'], { name: 'Tablettieren', mk: 1.6 });
  R('tablet', ['cortisone', 'lactose'], ['cortitab*3'], { name: 'Tablettieren', mk: 1.6 });
  R('tablet', ['ivermectin', 'starch'], ['ivertab*2'], { name: 'Tablettieren', mk: 1.6 });
  R('tablet', ['amoxicillin', 'gelatin'], ['amoxcaps*2'], { name: 'Kapseln füllen', mk: 1.6, msg: 'Pulver rein, Deckel drauf – fertig ist die Kapsel.' });
  R('tablet', ['vitd', 'gelatin', 'glycerin'], ['vitdcaps*3'], { name: 'Weichkapseln', mk: 1.5 });
  R('tablet', ['benzocaine', 'sugar', 'menthol'], ['throatloz*3'], { name: 'Lutschtabletten', mk: 1.5 });
  R('tablet', ['aspirin', 'nahco3', 'citric'], ['aspfizz*3'], { name: 'Brausetabletten', mk: 1.5, msg: 'Trocken gepresst – sonst würde es schon in der Presse sprudeln.' });
  // --- sterile Arzneiformen: Infusionen, Ampullen, Pens, Augentropfen
  D('infbag', 'Infusionsbeutel', 'NaCl 0,9 % im PVC-Beutel', 'l', '#e4f6ff', 'Steril verschweißt – liegt in jedem Rettungswagen.');
  D('atropdrops', 'Atropin-Augentropfen', 'Atropin 1 %', 'l', '#eaf2fa', 'Ein Tropfen, und die Pupille wird riesig – beim Augenarzt Alltag.');
  D('lidoamp', 'Lidocain-Ampullen', 'Lidocain 2 %', 'l', '#eef6fc', 'Die Betäubungsspritze beim Zahnarzt.');
  D('adrenpen', 'Adrenalin-Autoinjektor', 'Adrenalin 0,3 mg', 's', '#f0a030', 'Rettet Allergiker: Kappe ab, gegen den Oberschenkel drücken.');
  D('peninj', 'Penicillin-Injektion', 'Trockenampulle', 's', '#f6f6ee', 'Als Pulver abgefüllt und erst kurz vor der Spritze gelöst – gelöst hält Penicillin nicht lange.');
  D('strepinj', 'Streptomycin-Injektion', 'Streptomycin 1 g', 'l', '#f2f6ee', 'Das erste wirksame Mittel gegen Tuberkulose.');
  D('cisinf', 'Cisplatin-Infusion', 'Cisplatin in NaCl', 'l', '#f6f2c0', '');
  D('paclinf', 'Paclitaxel-Infusion', 'Paclitaxel in Glucose', 'l', '#f4f4e6', '');
  R('steril', ['saline', 'pvc'], ['infbag*2'], { name: 'Sterilabfüllung', mk: 1.6 });
  R('steril', ['atropine', 'saline'], ['atropdrops*3'], { name: 'Sterilabfüllung', mk: 2 });
  R('steril', ['lidocaine', 'upw', 'borosilicate'], ['lidoamp*3'], { name: 'Ampullen füllen', mk: 1.6, msg: 'Füllen, Flamme drauf, zugeschmolzen.' });
  R('steril', ['adrenaline', 'syringe'], ['adrenpen'], { name: 'Pen-Montage', mk: 1.6 });
  R('steril', ['penicillin', 'borosilicate'], ['peninj*2'], { name: 'Trockenabfüllung', mk: 1.8 });
  R('steril', ['streptomycin', 'saline'], ['strepinj*2'], { name: 'Sterilabfüllung', mk: 1.6 });
  R('steril', ['cisplatin', 'saline'], ['cisinf*2'], { name: 'Sterilabfüllung', mk: 1.6 });
  R('steril', ['paclitaxel', 'glucoseinf'], ['paclinf*2'], { name: 'Sterilabfüllung', mk: 1.6 });
  K.DOSAGE_FORMS = ['digitab', 'quininetab', 'artetab', 'sulfatab', 'metformintab', 'statintab', 'cortitab', 'ivertab', 'amoxcaps', 'vitdcaps', 'throatloz', 'aspfizz',
    'infbag', 'atropdrops', 'lidoamp', 'adrenpen', 'peninj', 'strepinj', 'cisinf', 'paclinf'];

  // ================================================================ PHARMA-MASCHINEN
  // gmp: true = Pharma-Bauweise (Edelstahl, glatte Flächen, Reinraumluft): kaum Verunreinigung, bessere Trennleistung
  M('pillmachine', 'Pillenmaschine', 'pharma', 2, 2, 2, 900, { rate: 0.8, cap: 12, procs: ['tablet'], look: 'pillmachine', d: 'Apotheker-Gerät von anno dazumal: Masse ausrollen, in Stränge schneiden, Kügelchen drehen. Langsam und nicht besonders sauber.' });
  M('coatpan', 'Dragierkessel', 'pharma', 2, 2, 2, 2200, { rate: 1.5, cap: 20, procs: ['tablet', 'form'], look: 'coatpan', d: 'Rotierender Kupferkessel: überzieht Tabletten und Bonbons Schicht für Schicht mit Zucker.' });
  M('kilolab', 'Glasreaktor (Kilolabor)', 'reactor', 2, 2, 2, 1600, { rate: 1.5, cap: 20, cool: 6, procs: ['mix', 'heat', 'cool'], look: 'kilolab', style: 1, gmp: true, d: 'Doppelmantel-Glasreaktor wie im Pilotlabor: klein, aber blitzsauber – gut für Wirkstoffe.' });
  M('exzenter', 'Exzenter-Tablettenpresse', 'pharma', 3, 2, 2, 9000, { rate: 5, cap: 60, procs: ['tablet'], look: 'exzenter', style: 1, d: 'Ein Stempel, ein Hub, eine Tablette – tausende pro Stunde.' });
  M('glasslined', 'Emaillierter Rührkessel', 'reactor', 3, 2, 3, 9000, { rate: 4, cap: 50, cool: 10, procs: ['mix', 'heat', 'cool'], look: 'glasslined', style: 1, gmp: true, d: 'Innen mit Glas emailliert: verträgt Säuren und gibt nichts an das Produkt ab. Das Arbeitstier der Pharmachemie.' });
  M('ampfill', 'Ampullen-Abfüllmaschine', 'pharma', 3, 2, 2, 15000, { rate: 3, cap: 40, procs: ['steril'], look: 'ampfill', style: 1, d: 'Füllt Glasampullen und schmilzt sie mit einer Flamme zu.' });
  M('capsfill', 'Kapselfüllmaschine', 'pharma', 4, 3, 2, 35000, { rate: 14, cap: 140, procs: ['tablet'], look: 'capsfill', style: 2, gmp: true, d: 'Öffnet leere Hartkapseln, dosiert das Pulver und steckt sie wieder zusammen.' });
  M('sterilline', 'Sterile Abfülllinie', 'pharma', 4, 4, 2, 60000, { rate: 12, cap: 120, procs: ['steril'], look: 'sterilline', style: 2, gmp: true, d: 'Fläschchen waschen, sterilisieren, befüllen, verschließen – alles unter Laminar Flow.' });
  M('pharmacryst', 'Kühlungskristallisator', 'evap', 4, 2, 4, 45000, { rate: 15, cap: 150, procs: ['crystal'], style: 2, gmp: true, d: 'Lässt Wirkstoffe langsam und kontrolliert auskristallisieren – das bringt die höchste Reinheit.' });
  M('jetmill', 'Strahlmühle', 'mill', 4, 2, 3, 40000, { rate: 15, cap: 150, procs: ['grind'], look: 'jetmill', style: 2, gmp: true, d: 'Mahlt ohne Mahlkörper: Partikel prallen im Luftstrahl aufeinander. Ideal für feinste Wirkstoffpulver.' });
  M('fbd', 'Wirbelschichttrockner', 'dryer', 4, 2, 3, 45000, { rate: 15, cap: 150, procs: ['dry'], look: 'fbd', style: 2, gmp: true, d: 'Warme Luft lässt das Granulat schweben und trocknet es schonend.' });
  M('qc_hplc', 'HPLC-Prüflabor', 'qc', 4, 2, 2, 40000, { rate: 40, cap: 400, look: 'qc', style: 2, site: 'both', d: 'Qualitätskontrolle mit Hochleistungs-Flüssigchromatographie: viel schneller als das einfache Prüflabor.' });
  M('rotary', 'Rundläufer-Tablettenpresse', 'pharma', 5, 3, 3, 220000, { rate: 55, cap: 550, procs: ['tablet'], look: 'rotary', style: 2, gmp: true, d: 'Dutzende Stempel auf einem drehenden Teller: über 100.000 Tabletten pro Stunde.' });
  M('isolator', 'Isolator-Abfüllanlage', 'pharma', 5, 3, 3, 280000, { rate: 45, cap: 450, procs: ['steril'], look: 'isolator', style: 2, gmp: true, d: 'Hermetisch abgeschlossen – gearbeitet wird nur durch Handschuheingriffe. Keime haben keine Chance.' });
  M('hplcprep', 'Präparative HPLC', 'chroma', 5, 2, 3, 300000, { rate: 5, cap: 50, procs: ['chroma'], look: 'hplcprep', style: 2, gmp: true, d: 'Hochdruck-Chromatographie im Kilomaßstab: trennt sogar Spiegelbild-Moleküle.' });
  M('scco2', 'CO₂-Hochdruckextraktion', 'extract', 5, 3, 3, 250000, { rate: 40, cap: 400, procs: ['extract'], look: 'scco2', style: 2, gmp: true, d: 'Überkritisches Kohlendioxid als Lösungsmittel: löst Wirkstoffe heraus und verdunstet danach spurlos.' });
  M('tff', 'Tangentialfluss-Filtration', 'filter', 5, 3, 2, 200000, { rate: 40, cap: 400, procs: ['filter'], look: 'tff', style: 2, gmp: true, d: 'Die Flüssigkeit strömt an der Membran entlang statt hindurch – so verstopft nichts. Standard für Biopharmazeutika.' });
  M('tabline', 'Tablettier- & Blisterlinie', 'pharma', 6, 5, 3, 1100000, { rate: 180, cap: 1800, procs: ['tablet'], look: 'tabline', style: 2, gmp: true, d: 'Pressen, Filmüberzug, Kamera-Kontrolle, Blister – vollautomatisch in einem Durchgang.' });
  M('bfs', 'Blow-Fill-Seal-Anlage', 'pharma', 6, 4, 3, 1300000, { rate: 160, cap: 1600, procs: ['steril'], look: 'bfs', style: 2, gmp: true, d: 'Bläst die Kunststoffampulle, füllt sie und schweißt sie zu – in drei Sekunden.' });
  // Vorhandene Maschinen in Pharma-Bauweise bzw. mit passender Zusatzfähigkeit
  MD.form3.procs.push('tablet'); MD.form3.gmp = true;
  MD.form5.procs.push('tablet', 'steril'); MD.form5.gmp = true;
  for (const id of ['chroma1', 'chroma2', 'dryer4', 'ferment2', 'ferment3']) MD[id].gmp = true;

  // ================================================================ WEITERE STUFEN FÜR ALLE VERFAHRENSLINIEN
  M('truckin', 'Lkw-Anlieferung', 'import', 2, 2, 2, 900, { rate: 8, cap: 80, style: 1, d: 'Ein Tanklaster bringt Rohstoffe – deutlich mehr als die Laderampe.' });
  M('truckout', 'Lkw-Verladung', 'export', 2, 2, 2, 900, { rate: 15, cap: 80, style: 1, d: 'Verkauft per Lastwagen – oder lagert für das Labor ein.' });
  M('tank_ss', 'Edelstahltank (CIP)', 'tank', 3, 2, 3, 6000, { cap: 1500, valve: true, cip: true, look: 'tank_ss', style: 1, d: 'Hygienischer Lagertank mit Clean-in-Place-Düsen: reinigt sich beim Produktwechsel selbst.' });
  M('shaftkiln', 'Schachtofen', 'furnace', 2, 2, 3, 2000, { rate: 2, cap: 25, procs: ['burn', 'furnace'], look: 'shaftkiln', d: 'Gemauerter Turm: oben Kalkstein und Koks hinein, unten Branntkalk heraus.' });
  M('ebfurnace', 'Elektronenstrahlofen', 'furnace', 6, 3, 3, 1200000, { rate: 250, cap: 2500, procs: ['furnace'], look: 'ebfurnace', style: 2, d: 'Schmilzt im Hochvakuum mit gebündelten Elektronen – für die reinsten Metalle.' });
  M('nutsche', 'Filternutsche', 'filter', 1, 2, 2, 250, { rate: 0.5, cap: 10, procs: ['filter'], look: 'nutsche', d: 'Großer Siebtopf mit Filtertuch: einfach, aber es trennt.' });
  M('percolator', 'Perkolator', 'extract', 2, 2, 2, 900, { rate: 1, cap: 15, procs: ['extract'], look: 'percolator', d: 'Das Lösungsmittel sickert langsam durch das Pflanzenpulver – so macht man seit 200 Jahren Tinkturen.' });
  M('coffey', 'Coffey-Brennapparat', 'still', 2, 2, 3, 2000, { rate: 2, cap: 25, procs: ['distill'], look: 'coffey', d: 'Die erste kontinuierliche Destille (1830): zwei hohe Säulen aus Holz und Kupfer.' });
  M('dwc', 'Trennwandkolonne', 'still', 6, 3, 5, 1200000, { rate: 250, cap: 2500, procs: ['distill'], look: 'dwc', style: 2, d: 'Eine Kolonne mit Trennwand ersetzt zwei: trennt drei Fraktionen auf einmal und spart ein Drittel Energie.' });
  M('beltfilter', 'Vakuum-Bandfilter', 'filter', 6, 5, 2, 900000, { rate: 150, cap: 1500, procs: ['filter'], look: 'beltfilter', style: 2, d: 'Ein endloses Filterband über Vakuumkammern – der Riese der Fest-Flüssig-Trennung.' });
  M('edgemill', 'Kollergang', 'mill', 2, 2, 2, 1800, { rate: 2, cap: 25, procs: ['grind'], look: 'edgemill', d: 'Zwei schwere Mühlsteine rollen im Kreis und zerquetschen alles.' });
  M('rollermill', 'Vertikal-Rollenmühle', 'mill', 6, 4, 4, 1000000, { rate: 200, cap: 2000, procs: ['grind'], look: 'rollermill', style: 2, d: 'Tonnenschwere Rollen auf einem drehenden Mahlteller – mahlt und sichtet in einem.' });
  M('gradier', 'Gradierwerk', 'evap', 2, 4, 2, 1600, { rate: 2, cap: 25, procs: ['crystal'], look: 'gradier', d: 'Sole rieselt über Schwarzdornreisig, Wind und Sonne verdunsten das Wasser. So gewann man früher Salz.' });
  M('mvr', 'MVR-Verdampfer', 'evap', 6, 3, 4, 1000000, { rate: 200, cap: 2000, procs: ['crystal'], look: 'mvr', style: 2, d: 'Ein Verdichter nutzt den eigenen Dampf noch einmal als Heizung: verdampft Tonnen mit wenig Energie.' });
  M('dryloft', 'Trockenboden', 'dryer', 2, 2, 2, 700, { rate: 1, cap: 15, procs: ['dry'], look: 'dryloft', d: 'Ein luftiger Dachboden mit Hürden: billig und langsam.' });
  M('diaphragm', 'Diaphragmazelle', 'electro', 2, 2, 2, 2500, { rate: 2, cap: 25, procs: ['electro'], look: 'diaphragm', d: 'Eine poröse Trennwand hält Anoden- und Kathodenraum auseinander – Chloralkali-Elektrolyse wie um 1900.' });
  M('downs', 'Downs-Zelle', 'electro', 3, 3, 2, 14000, { rate: 5, cap: 60, procs: ['electro'], look: 'downs', style: 1, d: 'Elektrolyse in geschmolzenem Salz bei 600 °C – so gewinnt man Natrium.' });
  M('deeptank', 'Tiefentank-Fermenter', 'ferment', 3, 2, 4, 12000, { rate: 5, cap: 60, procs: ['ferment'], style: 1, d: 'Belüfteter, gerührter Stahltank: 1943 die Erfindung, mit der Penicillin endlich in Massen hergestellt werden konnte.' });
  M('coolpond', 'Kühlteich', 'cooler', 1, 2, 2, 300, { coolOut: 4, range: 2, look: 'pond', d: 'Ein Teich voller Rohrschlangen kühlt Reaktoren im Umkreis von 2 Feldern. Besser als nichts.' });
  M('firepump', 'Spritzenhaus', 'firestation', 1, 2, 2, 1200, { range: 3, prot: 0.5, look: 'firepump', d: 'Freiwillige mit Handdruckspritze: mildert Explosionsschäden im Umkreis von 3 Feldern, verhindert aber nicht jede Kettenreaktion.' });
  M('venturi', 'Venturi-Wäscher', 'scrubber', 4, 2, 3, 25000, { rate: 40, cap: 300, style: 1, d: 'Das Abgas wird durch eine Engstelle gepresst und dort mit Waschflüssigkeit zerstäubt.' });
  M('groundflare', 'Bodenfackel', 'flare', 4, 3, 2, 30000, { rate: 80, cap: 300, look: 'groundflare', style: 2, d: 'Verbrennt brennbare Abgase verdeckt in einem ausgemauerten Kasten – rauchfrei und ohne Lichtschein.' });
  M('firestation2', 'Berufsfeuerwehr', 'firestation', 5, 4, 3, 150000, { range: 10, prot: 2, look: 'firestation2', style: 2, d: 'Rund um die Uhr besetzt, mit Löschroboter: Explosionen im Umkreis von 10 Feldern richten kaum noch Schaden an.' });
  M('plasmagas', 'Plasmavergaser', 'sink', 6, 3, 3, 900000, { rate: 300, cap: 3000, accept: 'any', look: 'plasmagas', style: 2, d: 'Zerlegt jeden Abfall bei 5000 °C in Synthesegas und Glasschlacke. Entsorgt alles kostenlos.' });

  // ================================================================ BAULEISTE
  // Neue Maschine nach Stufe (und Preis) in eine Gruppe einsortieren, ohne die bisherige Reihenfolge zu verändern
  const group = name => K.BUILD_GROUPS.find(g => g.name === name);
  function put(name, ...ids) {
    const g = group(name);
    for (const id of ids) {
      const d = MD[id], i = g.ids.findIndex(o => MD[o].tier > d.tier || (MD[o].tier === d.tier && MD[o].cost > d.cost));
      if (i < 0) g.ids.push(id); else g.ids.splice(i, 0, id);
    }
  }
  put('Logistik', 'truckin', 'truckout');
  put('Tanks', 'tank_ss');
  put('Reaktoren', 'kilolab', 'glasslined');
  put('Öfen', 'shaftkiln', 'ebfurnace');
  put('Trennen', 'nutsche', 'percolator', 'coffey', 'tff', 'scco2', 'hplcprep', 'beltfilter', 'dwc');
  put('Aufbereitung', 'edgemill', 'gradier', 'dryloft', 'jetmill', 'pharmacryst', 'fbd', 'mvr', 'rollermill');
  put('Strom & Licht', 'diaphragm', 'downs');
  put('Bio', 'deeptank');
  put('Sicherheit', 'coolpond', 'firepump', 'venturi', 'groundflare', 'qc_hplc', 'firestation2', 'plasmagas');
  K.BUILD_GROUPS.splice(K.BUILD_GROUPS.findIndex(g => g.name === 'Bio') + 1, 0, { name: 'Pharma', ids: [] });
  put('Pharma', 'pillmachine', 'coatpan', 'kilolab', 'exzenter', 'glasslined', 'ampfill', 'form3', 'capsfill', 'sterilline', 'pharmacryst', 'jetmill', 'fbd', 'qc_hplc',
    'rotary', 'isolator', 'hplcprep', 'scco2', 'tff', 'tabline', 'bfs', 'dryer4', 'form5');

  // ================================================================ ERFOLGE
  const A = K.ACHIEVEMENTS, gmpCount = st => st.machines.filter(m => MD[m.type] && MD[m.type].gmp && (m.site || 'main') === 'main').length;
  A.push(
    { id: 'galenik', name: 'Galeniker', d: 'Stelle 5 verschiedene Arzneiformen her (Tablettieren oder steril Abfüllen an der Sterilwerkbank).', reward: 60000, check: st => K.DOSAGE_FORMS.filter(id => st.known[id]).length >= 5 },
    { id: 'galenik20', name: 'Arzneibuch', d: 'Stelle alle 20 Arzneiformen her.', reward: 5000000, check: st => K.DOSAGE_FORMS.every(id => st.known[id]) },
    { id: 'gmp5', name: 'Gute Herstellungspraxis', d: 'Betreibe 5 Maschinen in GMP-Bauweise.', reward: 250000, check: st => gmpCount(st) >= 5 },
    { id: 'nmr', name: 'Strukturaufklärung', d: 'Stelle ein Tisch-NMR ins Labor.', reward: 100000, check: st => !!st.upgrades.nmr },
    { id: 'oldtimer', name: 'Industriemuseum', d: 'Betreibe eine Pillenmaschine, einen Kollergang und ein Gradierwerk gleichzeitig.', reward: 8000, check: st => ['pillmachine', 'edgemill', 'gradier'].every(t => st.machines.some(m => m.type === t)) }
  );
})(KAT);
