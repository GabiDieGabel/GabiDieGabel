// KATalyst – Erfolge, Großkunden-Geschichte und Museum
// K.ACHIEVEMENTS : { id, name, d, reward ($), check(st) }
// K.STORY        : Kette von Großkunden. need = {stoff: menge}; geliefert wird einfach durch Verkaufen.
//                  bonus = Vielfaches des Warenwerts als Prämie; cat = true schenkt eine Katze.
// K.MUSEUM       : Stoff-IDs mit eigenem Pixel-Exponat (Artwork 'x_<id>' in sprites2.js)
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const SUBS = K.SUBS;
  const A = [];
  const add = (id, name, d, reward, check) => A.push({ id, name, d, reward, check });
  const disc = () => K.game.discoveredCount();
  const catCount = (st, cat) => Object.keys(st.known).filter(id => SUBS[id] && SUBS[id].cat === cat).length;
  const has = id => st => !!st.known[id];

  // --- Labor
  add('first', 'Heureka!', 'Entdecke deine erste Reaktion.', 50, st => Object.keys(st.rx).length >= 1);
  add('rx25', 'Laborratte', 'Entdecke 25 Reaktionen.', 500, st => Object.keys(st.rx).length >= 25);
  add('rx100', 'Reaktionsfreudig', 'Entdecke 100 Reaktionen.', 20000, st => Object.keys(st.rx).length >= 100);
  add('rx300', 'Wandelndes Lehrbuch', 'Entdecke 300 Reaktionen.', 2000000, st => Object.keys(st.rx).length >= 300);
  add('d25', 'Sammler', 'Entdecke 25 Stoffe.', 400, () => disc() >= 25);
  add('d100', 'Stoffkundler', 'Entdecke 100 Stoffe.', 15000, () => disc() >= 100);
  add('d250', 'Chemie-Lexikon', 'Entdecke 250 Stoffe.', 800000, () => disc() >= 250);
  add('d400', 'Periodensystem-Flüsterer', 'Entdecke 400 Stoffe.', 30000000, () => disc() >= 400);
  add('dall', 'Alles. Wirklich alles.', 'Entdecke jeden einzelnen Stoff.', 1000000000, () => disc() >= K.game.totalDiscoverable());
  add('boom1', 'Ups.', 'Verursache deine erste Explosion.', 100, st => st.stats.booms >= 1);
  add('boom10', 'Sprengmeister', '10 Explosionen. Die Versicherung hat aufgegeben.', 2000, st => st.stats.booms >= 10);
  add('boom50', 'Kraterlandschaft', '50 Explosionen.', 100000, st => st.stats.booms >= 50);
  add('gas', 'Bitte lüften!', 'Setze im Labor Giftgas frei.', 150, st => st.stats.gas >= 1);
  add('hint5', 'Abonnent', 'Kaufe 5 Hinweise aus der Fachzeitschrift.', 1000, st => st.stats.hints >= 5);
  add('tools', 'Vollausstattung', 'Besitze alle Laborgeräte.', 100000, st => K.LAB_TOOLS.every(t => st.tools[t.id]));
  add('modern', 'Hightech-Labor', 'Renoviere dein Labor.', 20000, st => !!st.upgrades.modern);
  // --- Katzen
  add('pet1', 'Katzenfreund', 'Streichle eine Katze.', 50, st => st.stats.pets >= 1);
  add('pet50', 'Schnurrmaschine', 'Streichle 50-mal eine Katze.', 2000, st => st.stats.pets >= 50);
  add('pet500', 'Katzenflüsterer', 'Streichle 500-mal eine Katze.', 200000, st => st.stats.pets >= 500);
  add('cats5', 'Katzenrudel', 'Fünf Katzen leben bei dir.', 10000, st => st.cats.length >= 5);
  add('perch', 'Wohlfühlwerk', 'Baue Kratzbaum und Katzenhaus.', 1500, st => st.machines.some(m => m.type === 'cattree') && st.machines.some(m => m.type === 'cathouse'));
  // --- Fabrik & Geld
  add('m1', 'Fabrikant', 'Baue deine erste Maschine.', 100, st => st.machines.length >= 1);
  add('m25', 'Industrieller', 'Betreibe 25 Maschinen.', 20000, st => st.machines.length >= 25);
  add('m100', 'Industriepark', 'Betreibe 100 Maschinen.', 5000000, st => st.machines.length >= 100);
  add('land', 'Großgrundbesitzer', 'Erweitere das Werksgelände auf Maximalgröße.', 100000000, st => st.land >= K.LAND.length - 1);
  add('fire', 'Sicherheit geht vor', 'Baue eine Werkfeuerwehr.', 5000, st => st.machines.some(m => m.type === 'firestation'));
  add('clean', 'Saubermann', 'Setze 100.000 $ um, ohne je eine Umweltstrafe zu zahlen.', 50000, st => st.stats.earned >= 100000 && st.stats.fines === 0);
  add('e1k', 'Erstes Geld', 'Setze insgesamt 1.000 $ um.', 100, st => st.stats.earned >= 1e3);
  add('e1m', 'Millionär', 'Setze insgesamt 1 Million $ um.', 50000, st => st.stats.earned >= 1e6);
  add('e1b', 'Milliardär', 'Setze insgesamt 1 Milliarde $ um.', 20000000, st => st.stats.earned >= 1e9);
  add('c5', 'Zuverlässig', 'Erfülle 5 Aufträge.', 1500, st => st.stats.contracts >= 5);
  add('c50', 'Hoflieferant', 'Erfülle 50 Aufträge.', 500000, st => st.stats.contracts >= 50);
  add('story5', 'Stadtbekannt', 'Beliefere 5 Großkunden.', 20000, st => st.story.i >= 5);
  add('storyall', 'Legende', 'Beliefere alle Großkunden.', 500000000, st => st.story.i >= K.STORY.length);
  for (const L of [2, 3, 4, 5, 6]) add('lvl' + L, 'Stufe ' + L, 'Erreiche Stufe ' + L + '.', [0, 0, 300, 5000, 80000, 1500000, 30000000][L], st => st.level >= L);
  // --- Besondere Produkte
  add('p_ethanol', 'Schnapsbrenner', 'Stelle Ethanol her.', 100, has('ethanol'));
  add('p_bronze', 'Bronzezeit', 'Stelle Bronze her.', 500, has('bronze'));
  add('p_beer', 'Feierabend', 'Braue Bier.', 600, has('beer'));
  add('p_choc', 'Chocolatier', 'Stelle Schokolade her.', 600, has('chocolate'));
  add('p_h2so4', 'Blut der Chemie', 'Stelle Schwefelsäure her.', 800, has('h2so4'));
  add('p_mauve', 'Glücksfund von 1856', 'Stelle den ersten synthetischen Farbstoff her.', 3000, has('mauve'));
  add('p_indigo', 'Blue Jeans', 'Stelle Indigo her.', 5000, has('indigo'));
  add('p_dyn', 'Nobel wäre stolz', 'Stelle Dynamit her.', 5000, has('dynamite'));
  add('p_fw', 'Silvester', 'Baue eine Feuerwerksbatterie.', 8000, has('fw_battery'));
  add('p_nh3', 'Brot aus Luft', 'Stelle Ammoniak her.', 5000, has('nh3'));
  add('p_aspirin', 'Kopfschmerz ade', 'Stelle Aspirin her.', 8000, has('aspirin'));
  add('p_au', 'Alchemist', 'Gewinne Feingold.', 30000, has('au'));
  add('p_ruby', 'Juwelier', 'Züchte einen synthetischen Rubin.', 30000, has('ruby'));
  add('p_pen', 'Schimmel sei Dank', 'Stelle Penicillin her.', 50000, has('penicillin'));
  add('p_chips', 'Aus Sand gebaut', 'Stelle Mikrochips her.', 300000, has('chips'));
  add('p_vac', 'Lebensretter', 'Stelle einen mRNA-Impfstoff her.', 5000000, has('vaccine'));
  add('p_phone', 'Hosentaschen-Wunder', 'Baue ein Smartphone.', 20000000, has('smartphone'));
  add('p_rocket', 'Abheben!', 'Baue eine Raketenoberstufe.', 20000000, has('rocketstage'));
  add('pharma10', 'Apotheker', 'Entdecke 10 Arzneistoffe.', 100000, st => catCount(st, 'pharma') >= 10);
  add('food15', 'Feinschmecker', 'Entdecke 15 Lebensmittel.', 20000, st => catCount(st, 'nahrung') >= 15);
  add('pig8', 'Malkasten', 'Entdecke 8 Farben und Pigmente.', 30000, st => catCount(st, 'pigment') >= 8);
  add('museum', 'Kurator', 'Fülle jede Vitrine im Museum.', 100000000, st => K.MUSEUM.every(id => st.known[id]));
  // --- Qualität, Medizin, neue Branchen
  add('recall', 'Das gibt Ärger', 'Erlebe einen Chargenrückruf.', 1000, st => st.stats.recalls >= 1);
  add('hipure', 'Reinheitsgebot', 'Verkaufe 500 Einheiten Arznei in hochreiner Qualität.', 50000, st => (st.stats.hiSold || 0) >= 500);
  add('tankrx', 'Das gehörte da nicht rein', 'Lass zwei Stoffe in einem Tank miteinander reagieren.', 2000, st => st.stats.tankrx >= 1);
  add('qc', 'Vier-Augen-Prinzip', 'Baue ein Prüflabor.', 3000, st => st.machines.some(m => m.type === 'qc1' || m.type === 'qc2'));
  add('med25', 'Chefapotheker', 'Entdecke 25 Arzneistoffe.', 2000000, st => catCount(st, 'pharma') >= 25);
  add('medprod', 'Sanitätshaus', 'Entdecke 6 Medizinprodukte.', 80000, st => catCount(st, 'medizin') >= 6);
  add('agro5', 'Grüner Daumen', 'Entdecke 5 Pflanzenschutzmittel.', 40000, st => catCount(st, 'agro') >= 5);
  add('pig15', 'Farbenlehre', 'Entdecke 15 Farben und Pigmente.', 300000, st => catCount(st, 'pigment') >= 15);
  add('aroma6', 'Bonbonfabrik', 'Entdecke 6 Aromen und Süßwaren.', 40000, st => catCount(st, 'aroma') >= 6);
  add('h2eco', 'Wasserstoffwirtschaft', 'Stelle Druckwasserstoff, einen beladenen Wasserstoffträger und Eisenschwamm her.', 3000000, st => st.known.h2_700 && st.known.mch && st.known.dri);
  add('fuelrod', 'Kernkompetenz', 'Fertige ein Brennelement.', 20000000, has('fuelrod'));
  // --- Chipfabrik
  add('fab', 'Bitte Haarnetz aufsetzen', 'Baue den Reinraum der Chipfabrik.', 250000, st => st.fab.owned);
  add('p_wafer', 'Spiegelglatt', 'Stelle einen polierten Silicium-Wafer her.', 20000, has('wafer'));
  add('p_cpu', 'Denkender Sand', 'Fertige deinen ersten Prozessor.', 2000000, has('cpu'));
  add('p_led', 'Es werde Licht', 'Stelle LED-Chips her.', 1000000, has('leds'));
  add('p_server', 'Rechenzentrum', 'Baue einen Server.', 20000000, has('server'));
  add('euv', 'Zinn, Laser, Wahnsinn', 'Stelle einen EUV-Scanner in den Reinraum.', 100000000, st => st.machines.some(m => m.type === 'litho3'));
  add('node2nm', 'Am Ende von Moores Gesetz', 'Erreiche den 2-nm-Technologieknoten.', 5000000000, st => st.fab.node >= K.FAB.nodes.length - 1);
  K.ACHIEVEMENTS = A;

  K.STORY = [
    { client: 'Wirtin Rosa', place: 'Gasthaus „Zum Goldenen Kolben“', icon: 'beer', text: 'Mein Schnapslieferant ist ausgefallen! Kannst du mir reinen Alkohol brennen?', need: { ethanol: 10 }, bonus: 4 },
    { client: 'Konditor Emil', place: 'Zuckerbäckerei am Markt', icon: 'bread', text: 'Für meine Torten brauche ich Karamell und feines Mehl. Aber bitte ohne Staubexplosion.', need: { caramel: 8, flour: 10 }, bonus: 5 },
    { client: 'Waschfrau Hilde', place: 'Waschhaus an der Brücke', icon: 'finesoap', text: 'Lauge und Bleiche – damit kriege ich jedes Laken weiß.', need: { naoh: 15, bleach: 15 }, bonus: 5 },
    { client: 'Bauer Hinrich', place: 'Hof Sonnenacker', icon: 'bread', text: 'Mein Acker ist ausgelaugt. Man erzählt sich, du machst Dünger aus Knochen und Salpeter?', need: { superphosphate: 30, k_no3: 15 }, bonus: 4 },
    { client: 'Festkomitee', place: 'Dorffest', icon: 'beer', text: 'Das ganze Dorf feiert! Wir brauchen Bier, Brot und Schokolade. Viel davon.', need: { beer: 40, bread: 30, chocolate: 20 }, bonus: 4, cat: true, gift: 'Die Wirtin schenkt dir zum Dank ein Kätzchen aus ihrem letzten Wurf.' },
    { client: 'Apotheker Dr. Blum', place: 'Löwen-Apotheke', icon: 'aspirintab', text: 'Jodtinktur für Wunden, Salicylsäure gegen Fieber – meine Regale sind leer.', need: { iodtincture: 25, salicylic: 25 }, bonus: 4 },
    { client: 'Weber & Söhne', place: 'Tuchfabrik', icon: 'indigo', text: 'Indigo aus Indien ist unbezahlbar geworden. Wenn du es künstlich herstellen kannst, bist du ein gemachter Mensch.', need: { indigo: 20, soap: 60 }, bonus: 3 },
    { client: 'Bürgermeisterin Okafor', place: 'Rathaus', icon: 'fw_battery', text: 'Zum Stadtjubiläum will ich den Himmel brennen sehen. In allen Farben!', need: { fw_battery: 40 }, bonus: 4 },
    { client: 'Oberschwester Agnes', place: 'Krankenhaus St. Katharina', icon: 'aspirintab', text: 'Schmerztabletten, Lachgas für den OP und Jod – und zwar zuverlässig, jede Woche.', need: { aspirintab: 100, n2o: 100, iodtincture: 100 }, bonus: 3 },
    { client: 'Direktor Bergmann', place: 'Automobilwerk', icon: 'tires', text: 'Wir bauen 500 Wagen im Monat. Reifen, Stahl, Glas – schaffst du das?', need: { tires: 150, steel: 300, glass: 200 }, bonus: 3 },
    { client: 'Prof. Dr. Yilmaz', place: 'Universitätsklinikum', icon: 'vaccinedose', text: 'Antibiotika retten bei uns jeden Tag Leben. Dazu brauchen wir ein gutes Betäubungsmittel.', need: { penicillin: 150, lidocaine: 80 }, bonus: 3, cat: true, gift: 'Die Stationskatze hatte Junge – eines zieht bei dir ein.' },
    { client: 'Nanotek AG', place: 'Halbleiterwerk', icon: 'chips', text: 'Unsere Lieferkette ist gerissen. Wer Chips und Platinen liefern kann, diktiert die Preise.', need: { chips: 100, pcb: 150 }, bonus: 3 },
    { client: 'Nordwind Energie', place: 'Energiekonzern', icon: 'solarmodule', text: 'Die Energiewende braucht Material: Solarmodule und Akkus im großen Stil.', need: { solarmodule: 300, evbattery: 150 }, bonus: 3 },
    { client: 'Gesundheitsministerium', place: 'Hauptstadt', icon: 'vaccinedose', text: 'Eine Impfkampagne für das ganze Land – und Insulin für alle, die es brauchen.', need: { vaccinedose: 400, insulinpen: 400 }, bonus: 3 },
    { client: 'Raumfahrtagentur', place: 'Startzentrum', icon: 'rocketstage', text: 'Wir fliegen zum Mond. Uns fehlen Oberstufen – und Bordcomputer für die Crew.', need: { rocketstage: 10, smartphone: 50 }, bonus: 3, cat: true, catName: 'Luna', gift: 'Die Mission war ein Erfolg! Das Maskottchen der Crew, die Mondkatze Luna, zieht bei dir ein.' }
  ];

  K.MUSEUM = ['bronze', 'bread', 'beer', 'chocolate', 'cheese', 'gummy', 'cola', 'finesoap', 'parfum', 'paperwhite', 'porcelain', 'steel', 'dynamite', 'fw_battery',
    'aspirintab', 'tires', 'cd', 'au', 'ruby', 'sapphire', 'diamond', 'battery', 'solarmodule', 'chips', 'magnet', 'windturbine', 'vaccinedose', 'evbattery', 'smartphone', 'rocketstage'];
})(KAT);
