// KATalyst – Inhaltspaket: Farbstoffe, Aromen, Pflanzenschutz, Wasserstoffwirtschaft, Kernbrennstoff,
// Halbleiterchemie (Ergänzungen) und vor allem MEDIZIN: Arzneistoffe, Naturstoff-Wirkstoffe, Medizinprodukte.
// Außerdem: Prüflabor (Qualitätskontrolle) und PEM-Elektrolyseur als Maschinen.
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const S = K.defSub, R = K.defRx, M = K.defMachine;
  Object.assign(K.CATEGORIES, { aroma: 'Aromen & Süßes', agro: 'Pflanzenschutz', medizin: 'Medizinprodukte', kern: 'Kerntechnik' });
  const D = (id, name, f, st, c, d) => S(id, name, f, st, c, 'pharma', { tags: 'drug', d });

  // ================================================================ FARBSTOFFE
  S('turmeric', 'Kurkuma', 'Curcumin (3 %)', 's', '#e0a020', 'bio', { buy: 4, tier: 2 });
  S('anthracene', 'Anthracen', 'C₁₄H₁₀', 's', '#f0f0d8', 'organik', { tags: 'fuel' });
  S('anthraquinone', 'Anthrachinon', 'C₁₄H₈O₂', 's', '#e8e090', 'organik', { tags: 'catalyst' });
  S('aqsulf', 'Anthrachinonsulfonsäure', 'C₁₄H₈O₅S', 's', '#e0d8a0', 'organik', { tags: 'acid' });
  S('alizarin', 'Alizarin (Krapprot)', 'C₁₄H₈O₄', 's', '#c02030', 'pigment', { d: '1869 gelang die Synthese – und ruinierte über Nacht die Krapp-Bauern.' });
  S('bds', 'Benzoldisulfonsäure', 'C₆H₆O₆S₂', 's', '#e8e4d0', 'organik', { tags: 'acid' });
  S('resorcinol', 'Resorcin', 'C₆H₆O₂', 's', '#f4ece0', 'organik', {});
  S('fluorescein', 'Fluorescein', 'C₂₀H₁₂O₅', 's', '#c0f020', 'pigment', { d: 'Leuchtet giftgrün – damit färbt man Flüsse, um ihren Lauf zu verfolgen.' });
  S('eosin', 'Eosin', 'C₂₀H₈Br₄O₅', 's', '#f04060', 'pigment', { d: 'Der Farbstoff der roten Tinte.' });
  S('ink', 'Rote Tinte', 'Eosin-Lösung', 'l', '#e02040', 'konsum', {});
  S('pcblue', 'Phthalocyaninblau', 'CuC₃₂H₁₆N₈', 's', '#1030a0', 'pigment', { d: 'Extrem lichtechtes Blau – Zufallsfund in einem Emaillekessel.' });
  S('ferrocyanide', 'Gelbes Blutlaugensalz', 'K₄[Fe(CN)₆]', 's', '#e8d040', 'salz', { d: 'Trotz des Namens ungiftig: Das Cyanid ist fest ans Eisen gebunden.' });
  S('prussianblue', 'Berliner Blau', 'Fe₄[Fe(CN)₆]₃', 's', '#102a70', 'pigment', { d: '1706 in Berlin entdeckt. Auch das Blau der Blaupause.' });
  S('dman', 'Dimethylanilin', 'C₈H₁₁N', 'l', '#d0c090', 'organik', { tags: 'toxic fuel' });
  S('nitrosodma', 'Nitrosodimethylanilin', 'C₈H₁₀N₂O', 's', '#30a040', 'organik', { tags: 'toxic' });
  S('methyleneblue', 'Methylenblau', 'C₁₆H₁₈ClN₃S', 's', '#1040c0', 'pigment', { tags: 'drug', d: 'Farbstoff, Zellfärbemittel und Arznei zugleich.' });
  S('curcumin', 'Curcumin', 'C₂₁H₂₀O₆', 's', '#f0b010', 'pigment', { d: 'Lebensmittelfarbe E 100.' });
  R('distill', ['pitch'], ['anthracene', 'coke'], { name: 'Pechdestillation' });
  R('heat', ['anthracene', 'o2'], ['anthraquinone', 'h2o'], { cat: 'v2o5', q: 2 });
  R('heat', ['anthraquinone', 'oleum'], ['aqsulf'], {});
  R('furnace', ['aqsulf', 'naoh'], ['alizarin', 'na_so4'], { name: 'Alkalischmelze', mk: 2, msg: 'Die Schmelze wird violett – beim Ansäuern fällt leuchtendes Rot aus.' });
  R('heat', ['h2', 'o2'], ['h2o2'], { cat: 'anthraquinone', name: 'Anthrachinon-Verfahren' });
  R('heat', ['benzene', 'oleum'], ['bds'], { q: 1 });
  R('furnace', ['bds', 'naoh'], ['resorcinol', 'na_so4'], { name: 'Alkalischmelze' });
  R('heat', ['psa', 'resorcinol'], ['fluorescein', 'h2o'], { cat: 'zn_cl', mk: 2 });
  R('mix', ['fluorescein', 'br2'], ['eosin'], { mk: 1.5 });
  R('mix', ['eosin', 'h2o', 'glycerin'], ['ink*3'], {});
  R('furnace', ['psa', 'urea', 'cu_cl'], ['pcblue', 'co2'], { mk: 2 });
  R('furnace', ['gelatin', 'k_co3', 'fe'], ['ferrocyanide', 'sludge'], { name: 'Blutlaugensalz-Schmelze' });
  R('mix', ['ferrocyanide', 'fecl3'], ['prussianblue', 'k_cl'], { mk: 2, msg: 'Zwei blasse Lösungen – und plötzlich tiefstes Blau.' });
  R('heat', ['aniline', 'methanol'], ['dman', 'h2o'], { cat: 'h2so4' });
  R('cool', ['dman', 'nano2', 'hcl'], ['nitrosodma', 'na_cl', 'h2o'], { name: 'Nitrosierung' });
  R('mix', ['nitrosodma', 'h2s', 'fecl3'], ['methyleneblue', 'fe_cl'], { name: 'Synthese nach Caro', mk: 3 });
  R('extract', ['turmeric'], ['curcumin', 'biomass'], { cat: 'ethanol', mk: 2 });

  // ================================================================ AROMEN & SÜSSES
  S('fusel', 'Fuselöl', 'Isoamylalkohol', 'l', '#e8e0b0', 'organik', { v: 3, tags: 'fuel', d: 'Nebenprodukt jeder Brennerei.' });
  S('isoamylacetate', 'Bananenaroma', 'Isoamylacetat', 'l', '#f6e060', 'aroma', { tags: 'fuel' });
  S('butyric', 'Buttersäure', 'C₃H₇COOH', 'l', '#e8e4b0', 'organik', { d: 'Riecht nach ranziger Butter. Als Ester dagegen: Ananas!' });
  S('ethylbutyrate', 'Ananasaroma', 'Ethylbutyrat', 'l', '#f6d040', 'aroma', { tags: 'fuel' });
  S('benzalcl', 'Benzalchlorid', 'C₆H₅CHCl₂', 'l', '#e6eada', 'organik', { tags: 'toxic' });
  S('benzaldehyde', 'Bittermandelaroma', 'Benzaldehyd', 'l', '#f6f0e0', 'aroma', { tags: 'fuel' });
  S('cinnamal', 'Zimtaroma', 'Zimtaldehyd', 'l', '#c07030', 'aroma', { tags: 'fuel' });
  S('salicylaldehyde', 'Salicylaldehyd', 'C₇H₆O₂', 'l', '#f0ecd0', 'organik', {});
  S('coumarin', 'Cumarin', 'C₉H₆O₂', 's', '#f6f6e6', 'aroma', { d: 'Duft von frischem Heu und Waldmeister. Der erste synthetische Riechstoff in einem Parfüm (1882).' });
  S('candy', 'Fruchtbonbons', 'Zucker + Aroma', 's', '#f06080', 'aroma', {});
  S('lemonade', 'Limonade', 'Zucker, Säure, Aroma', 'l', '#f6e040', 'aroma', {});
  S('chewinggum', 'Kaugummi', 'PVAc + Zucker + Minze', 's', '#f0a0c0', 'aroma', { d: 'Die Kaumasse ist tatsächlich ein Kunststoff.' });
  S('coughdrops', 'Hustenbonbons', 'Menthol + Zucker', 's', '#60c0a0', 'aroma', {});
  S('paraffin', 'Paraffin', 'C₂₀–C₄₀', 's', '#f8f8f0', 'organik', { tags: 'fuel' });
  S('candles', 'Kerzen', 'Paraffin', 's', '#f6f0d0', 'konsum', { tags: 'fuel' });
  R('distill', ['whisky'], ['ethanol', 'fusel'], { name: 'Rektifikation' });
  R('heat', ['fusel', 'acetic'], ['isoamylacetate', 'h2o'], { cat: 'h2so4', name: 'Veresterung', mk: 2, msg: 'Es riecht durchdringend nach Banane!' });
  R('ferment', ['glucose'], ['butyric', 'co2'], { cat: 'clostridium', name: 'Buttersäuregärung' });
  R('heat', ['butyric', 'ethanol'], ['ethylbutyrate', 'h2o'], { cat: 'h2so4', name: 'Veresterung', mk: 2 });
  R('uv', ['toluene', 'cl2'], ['benzalcl', 'hcl'], { name: 'Seitenkettenchlorierung' });
  R('heat', ['benzalcl', 'h2o'], ['benzaldehyde', 'hcl'], { mk: 1.5 });
  R('mix', ['benzaldehyde', 'acetaldehyde'], ['cinnamal', 'h2o'], { cat: 'naoh', name: 'Aldolkondensation', mk: 1.5 });
  R('heat', ['phenol', 'chloroform', 'naoh'], ['salicylaldehyde', 'na_cl'], { name: 'Reimer-Tiemann-Reaktion' });
  R('heat', ['salicylaldehyde', 'anhydride'], ['coumarin', 'acetic'], { cat: 'na_ac', name: 'Perkin-Reaktion', mk: 2 });
  R('mix', ['coumarin', 'ethanol'], ['parfum*2'], { mk: 1.5 });
  R('form', ['sugar', 'citric', 'isoamylacetate'], ['candy*3'], { mk: 1.3 });
  R('form', ['sugar', 'citric', 'ethylbutyrate'], ['candy*3'], { mk: 1.3 });
  R('mix', ['sugar', 'citric', 'co2', 'h2o', 'ethylbutyrate'], ['lemonade*5'], { mk: 1.3 });
  R('form', ['pvac', 'sugar', 'mintoil'], ['chewinggum*3'], { mk: 1.5 });
  R('form', ['menthol', 'sugar'], ['coughdrops*2'], { mk: 1.3 });
  R('cool', ['diesel'], ['paraffin'], { name: 'Entparaffinierung' });
  R('form', ['paraffin'], ['candles'], {});

  // ================================================================ PFLANZENSCHUTZ
  S('chrysanthemum', 'Chrysanthemenblüten', 'Pyrethrine', 's', '#f6f0a0', 'bio', { buy: 5, tier: 2, d: 'Die „Dalmatinische Insektenblume“.' });
  S('bordeaux', 'Bordeauxbrühe', 'CuSO₄ + Ca(OH)₂', 'l', '#40a0c0', 'agro', { d: 'Fungizid. 1885 im Weinberg entdeckt – ursprünglich sollte die blaue Brühe nur Traubendiebe abschrecken.' });
  S('limesulfur', 'Schwefelkalkbrühe', 'CaSₓ', 'l', '#c08020', 'agro', { d: 'Fungizid für den Obstbau.' });
  S('pyrethrum', 'Pyrethrum-Insektizid', 'Pyrethrine', 'l', '#e0d060', 'agro', { d: 'Natürliches Insektizid, das im Sonnenlicht schnell zerfällt.' });
  S('dcp', 'Dichlorphenol', 'C₆H₄Cl₂O', 's', '#f0e8e0', 'organik', { tags: 'toxic' });
  S('d24', 'Unkrautvernichter 2,4-D', 'C₈H₆Cl₂O₃', 's', '#e8f0d0', 'agro', { d: 'Ein Wuchsstoff: Unkräuter wachsen sich daran buchstäblich zu Tode.' });
  S('chlorobenzene', 'Chlorbenzol', 'C₆H₅Cl', 'l', '#e8ecd8', 'organik', { tags: 'toxic fuel' });
  S('ddt', 'DDT', 'C₁₄H₉Cl₅', 's', '#f4f4ea', 'agro', { tags: 'toxic', d: 'Erst Nobelpreis (1948), dann Verbot (1972): reichert sich in der Nahrungskette an.' });
  S('mea', 'Ethanolamin', 'C₂H₇NO', 'l', '#e6f0ea', 'organik', { tags: 'base' });
  S('eda', 'Ethylendiamin', 'C₂H₈N₂', 'l', '#e0eef0', 'organik', { tags: 'toxic base' });
  S('nabam', 'Nabam', 'C₄H₆N₂Na₂S₄', 's', '#f0eeb0', 'organik', {});
  S('mancozeb', 'Mancozeb', 'Mn/Zn-Dithiocarbamat', 's', '#d0c060', 'agro', { d: 'Breitband-Fungizid für Kartoffeln, Reben und Obst.' });
  S('btprep', 'Bt-Präparat', 'B. thuringiensis', 's', '#c0b080', 'agro', { d: 'Biologisches Insektizid: wirkt nur gegen Raupen.' });
  S('slugpellets', 'Schneckenkorn', 'Eisen(III)-phosphat', 's', '#6080c0', 'agro', {});
  R('mix', ['cu_so4', 'caoh2', 'h2o'], ['bordeaux*3'], { msg: 'Eine himmelblaue Suspension.' });
  R('heat', ['caoh2', 'sulfur', 'h2o'], ['limesulfur*2'], {});
  R('extract', ['chrysanthemum'], ['pyrethrum', 'biomass'], { cat: 'ethanol', mk: 2 });
  R('heat', ['phenol', 'cl2'], ['dcp', 'hcl'], { q: 1 });
  R('mix', ['dcp', 'clacetic', 'naoh'], ['d24', 'na_cl'], { mk: 2 });
  R('heat', ['benzene', 'cl2'], ['chlorobenzene', 'hcl'], { cat: 'fecl3' });
  R('mix', ['chloral', 'chlorobenzene'], ['ddt', 'h2o'], { cat: 'h2so4' });
  R('mix', ['eo', 'nh3'], ['mea'], { q: 1 });
  R('pressure', ['mea', 'nh3'], ['eda', 'h2o'], { cat: 'ni' });
  R('mix', ['eda', 'cs2', 'naoh'], ['nabam', 'h2o'], {});
  R('mix', ['nabam', 'mn_so4'], ['mancozeb', 'na_so4'], { mk: 2 });
  R('ferment', ['molasses', 'h2o'], ['btprep', 'biomass'], { cat: 'bacillus', mk: 2 });
  R('form', ['fe_po4', 'flour'], ['slugpellets*2'], {});

  // ================================================================ WASSERSTOFFWIRTSCHAFT
  S('h2_700', 'Druckwasserstoff', 'H₂ (700 bar)', 'g', '#f0f8ff', 'gas', { tags: 'fuel', d: 'Tankfertig für Brennstoffzellen-Fahrzeuge.' });
  S('mch', 'Beladener Wasserstoffträger', 'Methylcyclohexan (LOHC)', 'l', '#e6ecd8', 'organik', { tags: 'fuel volatile', d: 'Wasserstoff, chemisch in einer Flüssigkeit gespeichert – transportierbar wie Diesel.' });
  S('dri', 'Eisenschwamm', 'Fe (porös)', 's', '#70747c', 'metall', { d: 'Mit Wasserstoff statt Koks reduziert: grüner Stahl.' });
  R('pressure', ['h2'], ['h2_700'], { mk: 2 });
  R('heat', ['nh3'], ['n2', 'h2'], { cat: 'ni', name: 'Ammoniak-Cracken' });
  R('pressure', ['toluene', 'h2'], ['mch'], { cat: 'pt', q: 2, name: 'LOHC-Hydrierung' });
  R('heat', ['mch'], ['toluene', 'h2'], { cat: 'pt', name: 'LOHC-Dehydrierung' });
  R('furnace', ['fe2o3', 'h2'], ['dri', 'h2o'], { name: 'Direktreduktion' });
  R('arc', ['dri'], ['steel'], { name: 'Elektrostahl', mk: 1.3 });

  // ================================================================ KERNBRENNSTOFF (nur ziviler Reaktorbrennstoff)
  S('uranore', 'Uranerz', 'U₃O₈ (0,2 %)', 's', '#5a5a30', 'kern', { buy: 25, tier: 5 });
  S('zircon', 'Zirkonsand', 'ZrSiO₄', 's', '#d6c8b0', 'basis', { buy: 8, tier: 5 });
  S('uleach', 'Uranlauge', 'UO₂SO₄ (verd.)', 'l', '#c8d040', 'kern', {});
  S('tailings', 'Aufbereitungsrückstände', 'Tailings', 's', '#6a6a50', 'abfall', { v: -4, tags: 'waste' });
  S('yellowcake', 'Yellowcake', 'U₃O₈', 's', '#e0c820', 'kern', { d: 'Das gelbe Urankonzentrat.' });
  S('uf4', 'Urantetrafluorid', 'UF₄ („Grünes Salz“)', 's', '#40a060', 'kern', {});
  S('uf6', 'Uranhexafluorid', 'UF₆', 'g', '#e0e8d0', 'kern', { tags: 'toxic' });
  S('leu', 'Angereichertes UF₆', '4 % U-235', 'g', '#e8f0c0', 'kern', { tags: 'toxic', d: 'Schwach angereichert – genau richtig für Leichtwasserreaktoren.' });
  S('duf6', 'Abgereichertes UF₆', '0,3 % U-235', 'g', '#d0d8c0', 'kern', { v: 1, tags: 'toxic' });
  S('uo2', 'Urandioxid', 'UO₂', 's', '#3a3a34', 'kern', {});
  S('zrcl4', 'Zirconiumtetrachlorid', 'ZrCl₄', 's', '#f0f0e6', 'basis', { tags: 'toxic' });
  S('zr', 'Zirconium', 'Zr', 's', '#b0b6c0', 'metall', { tags: 'metal', d: 'Lässt Neutronen fast ungehindert durch – ideal für Brennstab-Hüllrohre.' });
  S('fuelrod', 'Brennelemente', 'UO₂-Pellets in Zircaloy', 's', '#8a909a', 'kern', { d: 'Ein Brennelement liefert Strom für Zehntausende Haushalte.' });
  R('mix', ['uranore', 'h2so4'], ['uleach', 'tailings'], { name: 'Laugung' });
  R('extract', ['uleach'], ['yellowcake', 'spentacid'], { cat: 'diesel', name: 'Solventextraktion' });
  R('heat', ['yellowcake', 'hf'], ['uf4', 'h2o'], { name: 'Hydrofluorierung' });
  R('heat', ['uf4', 'f2'], ['uf6'], { q: 2, name: 'Fluorierung' });
  R('filter', ['uf6'], ['leu', 'duf6'], { name: 'Gaszentrifugen-Kaskade', mk: 3 });
  R('furnace', ['leu', 'h2', 'h2o'], ['uo2', 'hf'], { name: 'Konversion' });
  R('heat', ['zircon', 'coal', 'cl2'], ['zrcl4', 'co2'], {});
  R('furnace', ['zrcl4', 'mg'], ['zr', 'mg_cl'], { name: 'Kroll-Prozess', mk: 2 });
  R('form', ['uo2', 'zr'], ['fuelrod'], { name: 'Pellets pressen & Hüllrohre füllen', mk: 4 });

  // ================================================================ HALBLEITERCHEMIE (Ergänzungen)
  S('cf4', 'Tetrafluormethan', 'CF₄', 'g', '#dfe8e8', 'gas', { d: 'Ätzgas für Plasmaprozesse.' });
  S('teos', 'TEOS', 'Si(OC₂H₅)₄', 'l', '#eef2ea', 'technik', { tags: 'fuel', d: 'Flüssige Siliciumquelle für Oxidschichten.' });
  R('heat', ['coal', 'f2'], ['cf4'], { q: 3 });
  R('heat', ['sicl4', 'ethanol'], ['teos', 'hcl'], {});
  R('etch', ['w_litho', 'cf4'], ['w_etch'], { fab: true, mk: 0.72, name: 'Plasmaätzen mit CF₄' });
  R('depo', ['w_pn', 'teos', 'o3'], ['w_gate'], { fab: true, mk: 0.72, name: 'CVD: TEOS-Oxid' });

  // ================================================================ MEDIZIN: Wirkstoffe aus Pflanzen
  S('foxglove', 'Fingerhut', 'Digitalis-Glykoside', 's', '#b060c0', 'bio', { buy: 6, tier: 2, tags: 'toxic', d: 'Giftpflanze – in winziger Dosis ein Herzmittel.' });
  S('belladonna', 'Tollkirsche', 'Atropin', 's', '#302040', 'bio', { buy: 6, tier: 2, tags: 'toxic' });
  S('artemisia', 'Einjähriger Beifuß', 'Artemisinin (1 %)', 's', '#80a050', 'bio', { buy: 5, tier: 3, d: 'Aus der chinesischen Heilkunde – Grundlage des Nobelpreises 2015.' });
  S('yew', 'Eibennadeln', '10-DAB', 's', '#305030', 'bio', { buy: 10, tier: 4, tags: 'toxic' });
  D('digitoxin', 'Digitoxin', 'C₄₁H₆₄O₁₃', 's', '#f6f4ea', 'Stärkt das Herz. Seit 1785 in Gebrauch.');
  D('atropine', 'Atropin', 'C₁₇H₂₃NO₃', 's', '#f4f4f0', 'Weitet die Pupillen – unverzichtbar beim Augenarzt und als Gegengift.');
  D('artemisinin', 'Artemisinin', 'C₁₅H₂₂O₅', 's', '#f6f6ee', 'Das wirksamste Mittel gegen Malaria.');
  S('dab10', '10-Deacetylbaccatin', 'C₂₉H₃₆O₁₀', 's', '#f0ecd8', 'bio', {});
  D('paclitaxel', 'Paclitaxel', 'C₄₇H₅₁NO₁₄', 's', '#fbfaf0', 'Krebsmedikament. Früher musste man dafür ganze Eiben fällen – heute reichen die Nadeln.');
  R('extract', ['foxglove'], ['digitoxin', 'biomass'], { cat: 'ethanol', mk: 3 });
  R('extract', ['belladonna'], ['atropine', 'biomass'], { cat: 'chloroform', mk: 3 });
  R('extract', ['artemisia'], ['artemisinin', 'biomass'], { cat: 'ether', mk: 3 });
  R('extract', ['yew'], ['dab10', 'biomass'], { cat: 'methanol' });
  R('heat', ['dab10', 'anhydride'], ['paclitaxel', 'acetic'], { name: 'Halbsynthese', mk: 6 });

  // ---------------------------------------------------------------- Synthetische Arzneistoffe
  S('nitrotoluene', 'Nitrotoluol', 'C₇H₇NO₂', 'l', '#e6d870', 'organik', { tags: 'toxic fuel' });
  S('nitrobenzoic', 'Nitrobenzoesäure', 'C₇H₅NO₄', 's', '#f0eac0', 'organik', {});
  S('enb', 'Nitrobenzoesäureester', 'C₉H₉NO₄', 's', '#eee6b8', 'organik', {});
  D('benzocaine', 'Benzocain', 'C₉H₁₁NO₂', 's', '#fbfbf4', 'Betäubt Haut und Schleimhaut – in Halstabletten und Wundsalben.');
  S('cyanamide', 'Cyanamid', 'CH₂N₂', 's', '#f2f2ea', 'organik', { tags: 'toxic' });
  S('dicyandiamide', 'Dicyandiamid', 'C₂H₄N₄', 's', '#f6f6f0', 'organik', {});
  S('dimam', 'Dimethylamin', '(CH₃)₂NH', 'g', '#dce8f0', 'gas', { tags: 'toxic fuel base' });
  S('meam', 'Methylamin', 'CH₃NH₂', 'g', '#d8e6f0', 'gas', { tags: 'toxic fuel base' });
  D('metformin', 'Metformin', 'C₄H₁₁N₅', 's', '#fdfdf8', 'Das meistverordnete Diabetesmittel der Welt.');
  S('tce', 'Trichlorethylen', 'C₂HCl₃', 'l', '#e8f0ea', 'organik', { tags: 'toxic', d: 'Entfettungsmittel der Metallindustrie.' });
  S('hcfc', 'Chlortrifluorethan', 'C₂H₂ClF₃', 'g', '#dcecf0', 'organik', {});
  D('halothane', 'Halothan', 'C₂HBrClF₃', 'l', '#eef6fa', 'Nicht brennbares Narkosegas – löste Ether und Chloroform ab.');
  S('catechol', 'Brenzcatechin', 'C₆H₆O₂', 's', '#f0e6dc', 'organik', {});
  S('cacat', 'Chloracetylbrenzcatechin', 'C₈H₇ClO₃', 's', '#ece4d4', 'organik', {});
  S('adrenalone', 'Adrenalon', 'C₉H₁₁NO₃', 's', '#f0eadc', 'organik', {});
  D('adrenaline', 'Adrenalin', 'C₉H₁₃NO₃', 's', '#fdf8f0', 'Das erste Hormon, das je künstlich hergestellt wurde (1904). Rettet Leben beim allergischen Schock.');
  S('h2ptcl6', 'Hexachloroplatinsäure', 'H₂PtCl₆', 's', '#e08020', 'basis', {});
  S('k2ptcl4', 'Kaliumtetrachloroplatinat', 'K₂PtCl₄', 's', '#c03030', 'salz', {});
  D('cisplatin', 'Cisplatin', 'Pt(NH₃)₂Cl₂', 's', '#f6e860', 'Ein simples Platinsalz – und eines der wichtigsten Krebsmedikamente.');
  S('statinbroth', 'Statin-Brühe', 'Fermentationsbrühe', 'l', '#a09060', 'bio', {});
  D('lovastatin', 'Lovastatin', 'C₂₄H₃₆O₅', 's', '#fbfbf2', 'Cholesterinsenker aus einem Schimmelpilz.');
  S('avermectin', 'Avermectin', 'C₄₈H₇₂O₁₄', 's', '#f0ecd8', 'bio', {});
  D('ivermectin', 'Ivermectin', 'C₄₈H₇₄O₁₄', 's', '#fbfaf2', 'Gegen Flussblindheit und andere Parasiten. Nobelpreis 2015.');
  R('cool', ['toluene', 'nitrating'], ['nitrotoluene', 'spentacid'], { q: 2, name: 'Mononitrierung', msg: 'Gekühlt bleibt es bei EINER Nitrogruppe.' });
  R('heat', ['nitrotoluene', 'kmno4'], ['nitrobenzoic', 'mno2'], {});
  R('heat', ['nitrobenzoic', 'ethanol'], ['enb', 'h2o'], { cat: 'h2so4', name: 'Veresterung' });
  R('heat', ['enb', 'h2'], ['benzocaine', 'h2o'], { cat: 'ni', name: 'Hydrierung', mk: 2 });
  R('mix', ['cacn2', 'h2o', 'co2'], ['cyanamide', 'ca_co3'], {});
  R('heat', ['cyanamide'], ['dicyandiamide'], { name: 'Dimerisierung' });
  R('heat', ['methanol', 'nh3'], ['dimam', 'h2o'], { cat: 'al2o3', name: 'Aminierung' });
  R('heat', ['methanol', 'nh3'], ['meam', 'h2o'], { cat: 'zeolite', name: 'Formselektive Aminierung' });
  R('heat', ['dicyandiamide', 'dimam', 'hcl'], ['metformin'], { mk: 3 });
  R('heat', ['acetylene', 'cl2'], ['tce', 'hcl'], { q: 1 });
  R('heat', ['tce', 'hf'], ['hcfc', 'hcl'], {});
  R('heat', ['hcfc', 'br2'], ['halothane'], { mk: 3 });
  R('heat', ['phenol', 'h2o2'], ['catechol', 'h2o'], { cat: 'zeolite', name: 'Hydroxylierung' });
  R('heat', ['catechol', 'clacetic'], ['cacat', 'h2o'], {});
  R('mix', ['cacat', 'meam'], ['adrenalone', 'hcl'], {});
  R('heat', ['adrenalone', 'h2'], ['adrenaline'], { cat: 'pd', name: 'Synthese nach Stolz', mk: 4 });
  R('mix', ['pt', 'aquaregia'], ['h2ptcl6', 'no2'], { msg: 'Selbst Platin gibt dem Königswasser nach.' });
  R('mix', ['h2ptcl6', 'k_cl', 'hydrazine'], ['k2ptcl4', 'n2'], {});
  R('mix', ['k2ptcl4', 'nh3'], ['cisplatin', 'k_cl'], { mk: 2 });
  R('ferment', ['lactose', 'h2o'], ['statinbroth'], { cat: 'aspergillus' });
  R('extract', ['statinbroth'], ['lovastatin', 'biomass'], { cat: 'etac', mk: 5 });
  R('ferment', ['glucose', 'h2o'], ['avermectin', 'biomass'], { cat: 'streptomyces' });
  R('heat', ['avermectin', 'h2'], ['ivermectin'], { cat: 'pd', name: 'Selektive Hydrierung', mk: 4 });

  // ---------------------------------------------------------------- Infusionen & Fertigarzneien
  D('saline', 'Kochsalz-Infusion', 'NaCl 0,9 %', 'l', '#e0f4ff', 'Das meistgebrauchte Medikament im Krankenhaus.');
  D('ringer', 'Ringer-Lösung', 'NaCl, KCl, CaCl₂', 'l', '#dcf2fc', 'Ersetzt verlorene Körperflüssigkeit.');
  D('glucoseinf', 'Glucose-Infusion', 'Glucose 5 %', 'l', '#eef6e6', 'Energie direkt in die Vene.');
  D('antacid', 'Magentabletten', 'Mg(OH)₂ + CaCO₃', 's', '#f6f6fa', 'Neutralisieren überschüssige Magensäure.');
  D('lithiumtab', 'Lithium-Tabletten', 'Li₂CO₃', 's', '#f8f8fc', 'Ein einfaches Salz, das die Stimmung stabilisiert.');
  D('multivit', 'Multivitamin-Tabletten', 'Vit. C, D, B2', 's', '#f6a030', 'Alles in einer Pille.');
  D('zincoint', 'Zinksalbe', 'ZnO in Paraffin', 's', '#fafaf6', 'Lässt Wunden abheilen.');
  D('carbol', 'Karbolwasser', 'Phenol 5 %', 'l', '#f0dcd6', 'Listers Antiseptikum (1867): Der Beginn der keimfreien Chirurgie.');
  D('contrast', 'Röntgenkontrastmittel', 'BaSO₄-Suspension', 'l', '#f6f6f6', 'Der „Bariumbrei“: macht Magen und Darm im Röntgenbild sichtbar.');
  R('mix', ['na_cl', 'upw'], ['saline*2'], { mk: 2 });
  R('mix', ['na_cl', 'k_cl', 'ca_cl', 'upw'], ['ringer*4'], { mk: 2 });
  R('mix', ['glucose', 'upw'], ['glucoseinf*2'], { mk: 2 });
  R('form', ['mgoh2', 'ca_co3', 'starch'], ['antacid*3'], { name: 'Tablettierung', mk: 1.5 });
  R('form', ['li_co3', 'starch'], ['lithiumtab*2'], { name: 'Tablettierung', mk: 1.3 });
  R('form', ['vitc', 'vitd', 'vitb2', 'starch'], ['multivit*4'], { name: 'Tablettierung', mk: 1.5 });
  R('mix', ['zno', 'paraffin'], ['zincoint*2'], { mk: 1.5 });
  R('mix', ['phenol', 'h2o'], ['carbol*2'], {});
  R('mix', ['ba_so4', 'upw'], ['contrast*2'], { mk: 3 });

  // ---------------------------------------------------------------- Medizinprodukte & Laborbedarf
  const P = (id, name, f, c, d) => S(id, name, f, 's', c, 'medizin', { d });
  P('plaster', 'Heftpflaster', 'Kautschuk + Zinkoxid', '#f0d8c0', 'Das Zinkoxid im Kleber beruhigt die Haut – eine Erfindung von 1882.');
  P('castbandage', 'Gipsbinden', 'Stuckgips auf Gewebe', '#f4f2ea', 'Nass anlegen, in Minuten hart.');
  P('gloves', 'Latexhandschuhe', 'vulkanisierter Latex', '#f0e8c8', 'Seit 1890 im OP.');
  P('syringe', 'Einwegspritzen', 'PP + Edelstahlkanüle', '#e0f0f8', '');
  P('suture', 'Nahtmaterial', 'Nylonfaden + Nadel', '#d0d8f0', '');
  P('indicatorpaper', 'Indikatorpapier', 'Papier + Indikator', '#f0c0d8', 'Zeigt Laugen in leuchtendem Pink an.');
  P('teststrip', 'Blutzucker-Teststreifen', 'Enzym auf Papier', '#c0e0f0', 'Ein Enzym reagiert mit dem Zucker im Blutstropfen.');
  P('labglass', 'Laborglas', 'Borosilikat', '#c8ecec', 'Reagenzgläser, Kolben, Pipetten.');
  R('form', ['latex', 'zno', 'rayon'], ['plaster*3'], { mk: 1.5 });
  R('form', ['stucco', 'rayon'], ['castbandage*2'], { mk: 1.3 });
  R('form', ['latex', 'sulfur'], ['gloves'], { name: 'Tauchverfahren', mk: 1.5 });
  R('form', ['pp', 'stainless'], ['syringe*2'], { mk: 1.5 });
  R('form', ['nylonfiber', 'stainless'], ['suture*2'], { mk: 2 });
  R('form', ['paper', 'phph'], ['indicatorpaper*2'], { mk: 1.3 });
  R('form', ['paper', 'enzyme'], ['teststrip*2'], { mk: 2 });
  R('form', ['borosilicate'], ['labglass'], { mk: 1.5 });

  // ================================================================ MASCHINEN
  M('qc1', 'Prüflabor', 'qc', 2, 2, 2, 3000, { rate: 6, cap: 60, look: 'qc', style: 1, site: 'both', d: 'Qualitätskontrolle: misst die Reinheit und gibt nur frei, was die eingestellte Stufe erreicht. Der Rest ist Ausschuss.' });
  M('qc2', 'Inline-Analytik', 'qc', 5, 2, 2, 250000, { rate: 250, cap: 2500, look: 'qc', style: 2, site: 'both', d: 'Vollautomatische Qualitätskontrolle im Durchfluss.' });
  M('electro_pem', 'PEM-Elektrolyseur', 'electro', 5, 2, 3, 180000, { rate: 45, cap: 500, procs: ['electro'], look: 'pem', style: 2, d: 'Stapel aus Membranzellen: macht aus Ökostrom und Wasser grünen Wasserstoff.' });
  for (const g of K.BUILD_GROUPS) {
    if (g.name === 'Sicherheit') g.ids.push('qc1', 'qc2');
    if (g.name === 'Strom & Licht') g.ids.splice(g.ids.indexOf('electro3'), 0, 'electro_pem');
  }
  K.FAB_GROUPS[1].ids.push('qc2');
  for (const id of ['tank3', 'tank4', 'cryotank', 'foup', 'gascab']) K.MACHINES[id].cip = true; // selbstreinigend (Clean-in-Place)
})(KAT);
