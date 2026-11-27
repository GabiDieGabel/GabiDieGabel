// KATalyst – Inhaltspaket: Teerchemie, Farbstoffe, Lösungsmittel, Kunststoffe & Produkte, Papier, klassische Pharma
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const S = K.defSub, R = K.defRx;

  // ---------------------------------------------------------------- Rohstoffe
  S('latex', 'Naturlatex', 'Polyisopren', 'l', '#f4f0e0', 'organik', { buy: 5, tier: 2, d: 'Milchsaft des Kautschukbaums. Klebrig – bis man ihn mit Schwefel erhitzt.' });
  S('resin', 'Kiefernharz', 'Terpene', 's', '#d9a03a', 'organik', { buy: 3, tier: 2, tags: 'fuel' });

  // ---------------------------------------------------------------- Kohle & Teer
  S('coaltar', 'Steinkohlenteer', 'Aromaten-Gemisch', 'l', '#1a1612', 'organik', { tags: 'fuel toxic', d: 'Stinkender Abfall der Gaswerke – und die Schatzkiste der frühen Chemie.' });
  S('towngas', 'Stadtgas', 'H₂ + CH₄ + CO', 'g', '#d6dcc0', 'gas', { tags: 'fuel toxic' });
  S('naphthalene', 'Naphthalin', 'C₁₀H₈', 's', '#f6f6f0', 'organik', { tags: 'fuel' });
  S('pitch', 'Pech', 'Teerrückstand', 's', '#0f0d0c', 'werkstoff', { tags: 'fuel' });
  S('mothballs', 'Mottenkugeln', 'C₁₀H₈', 's', '#fafafa', 'konsum', { tags: 'fuel' });
  S('electrode', 'Graphitelektroden', 'C', 's', '#2a2a30', 'werkstoff', {});
  S('psa', 'Phthalsäureanhydrid', 'C₈H₄O₃', 's', '#f4f4ec', 'organik', {});
  S('alkyd', 'Alkydharz', 'Polyester', 'l', '#d9b060', 'kunststoff', { tags: 'fuel' });
  S('phph', 'Phenolphthalein', 'C₂₀H₁₄O₄', 's', '#f6e0f0', 'organik', { d: 'Farblos – aber in Laugen knallpink.' });
  S('plasticizer', 'Weichmacher', 'Phthalat', 'l', '#eeeedd', 'organik', {});
  S('softpvc', 'Weich-PVC', 'PVC + Weichmacher', 's', '#b06a4a', 'kunststoff', {});

  // ---------------------------------------------------------------- Acetylen-, Essig- und Esterchemie
  S('acetaldehyde', 'Acetaldehyd', 'CH₃CHO', 'l', '#eef4f0', 'organik', { tags: 'fuel volatile toxic' });
  S('vam', 'Vinylacetat', 'C₄H₆O₂', 'l', '#eef2e6', 'organik', { tags: 'fuel volatile' });
  S('pvac', 'Holzleim', 'PVAc', 'l', '#fbfbf2', 'konsum', {});
  S('etac', 'Ethylacetat', 'C₄H₈O₂', 'l', '#eef6f2', 'organik', { tags: 'fuel volatile', d: 'Riecht nach Klebstoff und Birnenbonbon.' });
  S('butanol', 'Butanol', 'C₄H₉OH', 'l', '#eaf2ee', 'organik', { tags: 'fuel' });
  S('buac', 'Butylacetat', 'C₆H₁₂O₂', 'l', '#eef4ea', 'organik', { tags: 'fuel volatile catalyst', d: 'Lösungsmittel – auch für die Extraktion von Antibiotika.' });
  S('wintergreen', 'Wintergrünöl', 'Methylsalicylat', 'l', '#d0f0d8', 'pharma', { tags: 'drug fuel' });
  S('clacetic', 'Chloressigsäure', 'ClCH₂COOH', 's', '#f0f4e6', 'organik', { tags: 'toxic' });
  S('dea', 'Diethylamin', '(C₂H₅)₂NH', 'l', '#e6eef2', 'organik', { tags: 'fuel volatile toxic' });
  S('formic', 'Ameisensäure', 'HCOOH', 'l', '#f4f0e0', 'säure', {});
  S('naformate', 'Natriumformiat', 'HCOONa', 's', '#f6f6f2', 'salz', {});
  S('benzoic', 'Benzoesäure', 'C₇H₆O₂', 's', '#f8f8f4', 'organik', {});
  S('nabenzoate', 'Natriumbenzoat', 'C₇H₅NaO₂', 's', '#fafaf6', 'nahrung', { d: 'Konservierungsstoff E 211.' });
  S('adipic', 'Adipinsäure', 'C₆H₁₀O₄', 's', '#f6f6f0', 'organik', {});
  S('glyoxylic', 'Glyoxylsäure', 'C₂H₂O₃', 'l', '#f0f0e0', 'organik', {});
  S('hpg', 'Hydroxyphenylglycin', 'C₈H₉NO₃', 's', '#f2f0e8', 'organik', {});
  S('cs2', 'Schwefelkohlenstoff', 'CS₂', 'l', '#eef0d6', 'organik', { tags: 'fuel volatile toxic' });

  // ---------------------------------------------------------------- Farbstoffe & Lacke
  S('phenylglycine', 'Phenylglycin', 'C₈H₉NO₂', 's', '#f0ece0', 'organik', {});
  S('indoxyl', 'Indoxyl', 'C₈H₇NO', 's', '#d9d090', 'organik', {});
  S('indigo', 'Indigo', 'C₁₆H₁₀N₂O₂', 's', '#1a2a8a', 'pigment', { d: 'Das Blau der Jeans.' });
  S('diazo', 'Diazoniumsalz', 'C₆H₅N₂⁺Cl⁻', 's', '#f0e6b0', 'organik', { tags: 'explosive', boom: 1, d: 'Nur eiskalt haltbar. Trocken und warm: Peng.' });
  S('azodye', 'Azofarbstoff', 'C₁₂H₁₀N₂O', 's', '#f08a1a', 'pigment', {});
  S('lacquer', 'Kunstharzlack', 'Alkyd + Lösemittel', 'l', '#c03a3a', 'pigment', { tags: 'fuel volatile' });
  S('wallpaint', 'Wandfarbe', 'TiO₂-Dispersion', 'l', '#ffffff', 'pigment', {});
  S('oilpaint', 'Ölfarbe', 'Pigment in Öl', 'l', '#2a3ac0', 'pigment', { tags: 'fuel' });

  // ---------------------------------------------------------------- Harz, Holz, Papier, Fasern
  S('turpentine', 'Terpentinöl', 'C₁₀H₁₆', 'l', '#eef2d6', 'organik', { tags: 'fuel volatile' });
  S('rosin', 'Kolophonium', 'Harzsäuren', 's', '#c98a2a', 'konsum', { tags: 'fuel', d: 'Geigenharz und Lötflussmittel.' });
  S('camphor', 'Campher', 'C₁₀H₁₆O', 's', '#f8f8f8', 'organik', { tags: 'fuel' });
  S('celluloid', 'Zelluloid', 'Nitrocellulose + Campher', 's', '#f0e6c0', 'kunststoff', { tags: 'fuel', d: 'Der erste Thermoplast: Filme, Kämme, Tischtennisbälle. Brennt wie Zunder.' });
  S('gelignite', 'Sprenggelatine', 'NG + Nitrocellulose', 's', '#d9a040', 'sprengstoff', { tags: 'explosive', boom: 3 });
  S('pulp', 'Zellstoff', 'Cellulose', 's', '#e6dcc0', 'werkstoff', { tags: 'fuel' });
  S('blackliquor', 'Schwarzlauge', 'Lignin + NaOH', 'l', '#2a1e12', 'organik', { tags: 'fuel' });
  S('vanillin', 'Vanillin', 'C₈H₈O₃', 's', '#fbf6e0', 'nahrung', { d: 'Vanillearoma – aus Holzabfällen!' });
  S('paper', 'Packpapier', 'Cellulose', 's', '#c9a878', 'konsum', { tags: 'fuel' });
  S('pulpwhite', 'Gebleichter Zellstoff', 'Cellulose', 's', '#fafaf4', 'werkstoff', { tags: 'fuel' });
  S('paperwhite', 'Schreibpapier', 'Cellulose + Kreide', 's', '#ffffff', 'konsum', { tags: 'fuel' });
  S('viscose', 'Viskose-Spinnlösung', 'Cellulosexanthogenat', 'l', '#e0a040', 'organik', {});
  S('rayon', 'Kunstseide', 'Regeneratcellulose', 's', '#f6f0e6', 'konsum', {});
  S('cellacetate', 'Celluloseacetat', 'CA', 's', '#f4f4ee', 'kunststoff', {});
  S('cmc', 'Tapetenkleister', 'Carboxymethylcellulose', 's', '#f6f4ea', 'konsum', {});

  // ---------------------------------------------------------------- Kunststoffe & Produkte
  S('tires', 'Autoreifen', 'Gummi + Ruß + Stahl', 's', '#18181c', 'konsum', {});
  S('pefilm', 'Plastikfolie', 'PE', 's', '#e6f0f6', 'konsum', { tags: 'fuel' });
  S('petbottle', 'PET-Flaschen', 'PET', 's', '#bfe6f6', 'konsum', {});
  S('nylonfiber', 'Nylonfaser', 'PA 6', 's', '#f0e6d6', 'konsum', {});
  S('pvcpipe', 'PVC-Rohre', 'PVC', 's', '#b0b8c0', 'konsum', {});
  S('styrofoam', 'Styropor', 'EPS', 's', '#ffffff', 'konsum', { tags: 'fuel' });
  S('ppparts', 'Spritzgussteile', 'PP', 's', '#d9e0ea', 'konsum', {});
  S('cable', 'Stromkabel', 'Cu + PVC', 's', '#c8733a', 'konsum', {});
  S('fryingpan', 'Antihaft-Pfanne', 'Al + PTFE', 's', '#2a2a30', 'konsum', {});
  S('bpa', 'Bisphenol A', 'C₁₅H₁₆O₂', 's', '#f6f6f0', 'organik', {});
  S('epichlor', 'Epichlorhydrin', 'C₃H₅ClO', 'l', '#eef2e6', 'organik', { tags: 'toxic fuel' });
  S('epoxy', 'Epoxidharz', 'EP', 'l', '#e6d9a0', 'kunststoff', {});
  S('dmc', 'Dimethylcarbonat', 'C₃H₆O₃', 'l', '#eef4f4', 'organik', { tags: 'fuel volatile' });
  S('pc', 'Polycarbonat', 'PC', 's', '#dff0f6', 'kunststoff', {});
  S('cd', 'CD-Rohlinge', 'PC + Al', 's', '#d0d6f0', 'konsum', {});
  S('cfk', 'CFK-Bauteile', 'Carbon + Epoxid', 's', '#1a1c22', 'technik', {});
  S('glassfiber', 'Glasfaser', 'E-Glas', 's', '#e0f0ea', 'werkstoff', {});
  S('gfk', 'GFK-Laminat', 'Glasfaser + Epoxid', 's', '#c9d6c0', 'werkstoff', {});
  S('acrylic', 'Acrylsäure', 'C₃H₄O₂', 'l', '#eef4ee', 'organik', { tags: 'fuel toxic' });
  S('sap', 'Superabsorber', 'Na-Polyacrylat', 's', '#fafafa', 'kunststoff', { d: 'Saugt das Hundertfache seines Gewichts an Wasser auf.' });
  S('diapers', 'Windeln', 'Zellstoff + Superabsorber', 's', '#f6f6ff', 'konsum', {});
  S('ch3cl', 'Chlormethan', 'CH₃Cl', 'g', '#dfeae0', 'organik', { tags: 'toxic fuel' });
  S('chlorsilane', 'Methylchlorsilan', '(CH₃)₂SiCl₂', 'l', '#e6eee6', 'organik', { tags: 'toxic fuel' });
  S('silicone', 'Silikon', 'PDMS', 'l', '#eef6f6', 'kunststoff', {});
  S('lab', 'Alkylbenzol', 'C₁₈H₃₀', 'l', '#eaecd6', 'organik', { tags: 'fuel' });
  S('las', 'Alkylbenzolsulfonsäure', 'LAS', 'l', '#c9b070', 'organik', { tags: 'acid' });
  S('tenside', 'Tensid', 'Na-LAS', 'l', '#d6e8ff', 'konsum', {});
  S('shampoo', 'Shampoo', 'Tenside + Duft', 'l', '#f0b0d0', 'konsum', {});
  S('sunscreen', 'Sonnencreme', 'TiO₂/ZnO-Emulsion', 'l', '#fff6d6', 'konsum', {});
  S('toothpaste', 'Zahnpasta', 'Kreide + Fluorid', 'l', '#d6f6f0', 'konsum', {});

  // ---------------------------------------------------------------- Pharma (klassisch)
  S('sulfonyl', 'Sulfonylchlorid', 'C₈H₈ClNO₃S', 's', '#f0eedc', 'organik', { tags: 'toxic' });
  S('sulfanilamide', 'Sulfonamid', 'C₆H₈N₂O₂S', 's', '#fafaf4', 'pharma', { tags: 'drug', d: 'Das erste breit wirksame Antibiotikum – vor dem Penicillin.' });
  S('tosyl', 'Toluolsulfonsäure', 'C₇H₈O₃S', 's', '#f2f0e6', 'organik', { tags: 'acid' });
  S('saccharin', 'Saccharin', 'C₇H₅NO₃S', 's', '#ffffff', 'nahrung', { d: '300-mal süßer als Zucker. Zufällig entdeckt – beim Abendessen.' });
  S('chloral', 'Chloralhydrat', 'C₂H₃Cl₃O₂', 's', '#f4f6f0', 'pharma', { tags: 'drug toxic', d: 'Das erste synthetische Schlafmittel (1869).' });
  S('nitrospray', 'Nitro-Spray', 'Glyceroltrinitrat 1 %', 'l', '#f6e6e6', 'pharma', { tags: 'drug', d: 'Stark verdünnt wird aus dem Sprengöl ein Herzmedikament.' });
  S('nitroxylene', 'Nitroxylol', 'C₈H₉NO₂', 'l', '#e6d680', 'organik', { tags: 'toxic fuel' });
  S('xylidine', 'Xylidin', 'C₈H₁₁N', 'l', '#c9b88a', 'organik', { tags: 'toxic fuel' });
  S('lidopre', 'Chloracetxylidid', 'C₁₀H₁₂ClNO', 's', '#f0eee0', 'organik', {});
  S('lidocaine', 'Lidocain', 'C₁₄H₂₂N₂O', 's', '#fbfbf6', 'pharma', { tags: 'drug', d: 'Örtliche Betäubung beim Zahnarzt.' });
  S('aspirintab', 'Aspirin-Tabletten', 'ASS 500', 's', '#ffffff', 'pharma', { tags: 'drug' });
  S('paratab', 'Paracetamol-Tabletten', '500 mg', 's', '#fdfdfd', 'pharma', { tags: 'drug' });
  S('ibutab', 'Ibuprofen-Tabletten', '400 mg', 's', '#f6d0d0', 'pharma', { tags: 'drug' });
  S('pentab', 'Penicillin-Tabletten', 'Penicillin V', 's', '#fffbe0', 'pharma', { tags: 'drug' });
  S('fizzvitc', 'Vitamin-Brausetabletten', 'Vit. C + Natron', 's', '#ffb040', 'pharma', { tags: 'drug' });

  // ================================================================ REAKTIONEN
  // Teer
  R('distill', ['coaltar'], ['benzene', 'phenol', 'naphthalene', 'pitch'], { name: 'Teerdestillation', mk: 4, msg: 'Aus dem schwarzen Teer tropfen farblose, duftende Flüssigkeiten.' });
  R('filter', ['towngas'], ['h2', 'ch4', 'co'], { name: 'Gaszerlegung' });
  R('heat', ['nitrobenzene', 'fe', 'hcl'], ['aniline', 'fe_cl'], { name: 'Béchamp-Reduktion' });
  R('form', ['naphthalene'], ['mothballs'], {});
  R('furnace', ['coke', 'pitch'], ['electrode*2'], {});
  R('heat', ['naphthalene', 'o2'], ['psa', 'co2'], { cat: 'v2o5', q: 2 });
  R('heat', ['psa', 'glycerin'], ['alkyd', 'h2o'], { name: 'Polykondensation' });
  R('heat', ['psa', 'phenol'], ['phph', 'h2o'], { cat: 'h2so4', mk: 1.5 });
  R('heat', ['psa', 'butanol'], ['plasticizer', 'h2o'], { cat: 'h2so4', name: 'Veresterung' });
  R('form', ['pvc', 'plasticizer'], ['softpvc*2'], {});
  // Acetylen & Essig
  R('heat', ['acetylene', 'h2o'], ['acetaldehyde'], { cat: 'h2so4', name: 'Hydratisierung' });
  R('heat', ['ethylene', 'o2'], ['acetaldehyde'], { cat: 'pd', q: 2, name: 'Wacker-Verfahren' });
  R('heat', ['acetaldehyde', 'o2'], ['acetic'], { cat: 'mno2', q: 2 });
  R('heat', ['acetylene', 'hcl'], ['vcm'], { cat: 'cu_cl', name: 'Hydrochlorierung' });
  R('heat', ['acetylene', 'acetic'], ['vam'], { cat: 'zn_ac' });
  R('heat', ['vam'], ['pvac'], { q: 1, name: 'Emulsionspolymerisation', mk: 1.5 });
  R('heat', ['ethanol', 'acetic'], ['etac', 'h2o'], { cat: 'h2so4', name: 'Veresterung', msg: 'Es riecht plötzlich nach Fruchtbonbon.' });
  R('heat', ['butanol', 'acetic'], ['buac', 'h2o'], { cat: 'h2so4', name: 'Veresterung' });
  R('heat', ['salicylic', 'methanol'], ['wintergreen', 'h2o'], { cat: 'h2so4', name: 'Veresterung', mk: 1.5 });
  R('uv', ['acetic', 'cl2'], ['clacetic', 'hcl'], { name: 'Photochlorierung' });
  R('heat', ['ethanol', 'nh3'], ['dea', 'h2o'], { cat: 'al2o3', name: 'Aminierung' });
  R('pressure', ['co', 'naoh'], ['naformate'], {});
  R('mix', ['naformate', 'h2so4'], ['formic', 'na_so4'], {});
  R('heat', ['toluene', 'o2'], ['benzoic', 'h2o'], { cat: 'mno2', q: 2 });
  R('mix', ['benzoic', 'naoh'], ['nabenzoate', 'h2o'], {});
  R('heat', ['cyclohexanone', 'hno3'], ['adipic', 'n2o'], { q: 2 });
  R('heat', ['glycol', 'hno3'], ['glyoxylic', 'no2'], { q: 2 });
  R('heat', ['phenol', 'glyoxylic', 'nh3'], ['hpg', 'h2o'], {});
  R('furnace', ['coal', 'sulfur'], ['cs2'], {});
  // Farbstoffe
  R('heat', ['aniline', 'clacetic'], ['phenylglycine', 'hcl'], {});
  R('furnace', ['phenylglycine', 'naoh'], ['indoxyl', 'h2o'], { name: 'Alkalischmelze' });
  R('mix', ['indoxyl', 'o2'], ['indigo', 'h2o'], { name: 'Heumann-Synthese', mk: 2, msg: 'An der Luft wird die gelbe Lösung tiefblau.' });
  R('cool', ['aniline', 'nano2', 'hcl'], ['diazo', 'na_cl', 'h2o'], { name: 'Diazotierung' });
  R('mix', ['diazo', 'phenol'], ['azodye', 'hcl'], { name: 'Azokupplung', mk: 2, msg: 'Sofort leuchtend orange!' });
  R('mix', ['alkyd', 'turpentine'], ['lacquer*2'], {});
  R('mix', ['tio2', 'pvac', 'h2o'], ['wallpaint*3'], {});
  R('mix', ['plantoil', 'ultramarine'], ['oilpaint*2'], {});
  // Harz, Papier, Fasern
  R('distill', ['resin'], ['turpentine', 'rosin'], {});
  R('heat', ['turpentine', 'acetic'], ['camphor'], { cat: 'h2so4' });
  R('mix', ['nitrocellulose', 'camphor'], ['celluloid*2'], { mk: 1.3 });
  R('mix', ['nitroglycerin', 'nitrocellulose'], ['gelignite*2'], { name: 'Sprenggelatine (Nobel)' });
  R('pressure', ['wood', 'naoh'], ['pulp', 'blackliquor'], { name: 'Sulfat-Aufschluss (Kraft)' });
  R('heat', ['blackliquor', 'o2'], ['vanillin', 'na_co3'], { mk: 3 });
  R('burn', ['blackliquor'], ['na_co3', 'co2'], { q: 2, name: 'Laugenverbrennung' });
  R('form', ['pulp'], ['paper'], { name: 'Papiermaschine' });
  R('mix', ['pulp', 'bleach'], ['pulpwhite', 'na_cl'], { name: 'Zellstoffbleiche' });
  R('form', ['pulpwhite', 'ca_co3'], ['paperwhite*2'], {});
  R('mix', ['pulp', 'naoh', 'cs2'], ['viscose'], { name: 'Xanthogenierung' });
  R('form', ['viscose', 'h2so4'], ['rayon', 'na_so4'], { name: 'Nassspinnen', mk: 1.5 });
  R('heat', ['pulp', 'anhydride'], ['cellacetate', 'acetic'], {});
  R('mix', ['pulp', 'clacetic', 'naoh'], ['cmc', 'na_cl'], {});
  // Gummi & Kunststoffprodukte
  R('heat', ['latex', 'sulfur'], ['rubber'], { name: 'Vulkanisation (Goodyear)', msg: 'Der klebrige Saft wird elastisch und fest.' });
  R('form', ['rubber', 'carbonblack', 'steel'], ['tires*3'], { mk: 1.3 });
  R('form', ['pe'], ['pefilm'], { name: 'Blasfolienextrusion' });
  R('form', ['pet'], ['petbottle'], { name: 'Streckblasen' });
  R('form', ['nylon'], ['nylonfiber'], { name: 'Schmelzspinnen' });
  R('form', ['pvc'], ['pvcpipe'], { name: 'Rohrextrusion' });
  R('form', ['ps', 'naphtha'], ['styrofoam*2'], { name: 'Schäumen' });
  R('form', ['pp'], ['ppparts'], { name: 'Spritzguss' });
  R('form', ['cu', 'pvc'], ['cable*2'], {});
  R('form', ['ptfe', 'al'], ['fryingpan*2'], {});
  R('heat', ['phenol', 'acetone'], ['bpa', 'h2o'], { cat: 'hcl' });
  R('heat', ['glycerin', 'hcl'], ['epichlor', 'h2o'], {});
  R('mix', ['bpa', 'epichlor', 'naoh'], ['epoxy*2', 'na_cl'], {});
  R('pressure', ['methanol', 'co', 'o2'], ['dmc', 'h2o'], { cat: 'cu_cl' });
  R('heat', ['bpa', 'dmc'], ['pc', 'methanol'], { name: 'Schmelzumesterung', mk: 1.5 });
  R('form', ['pc', 'al'], ['cd*2'], {});
  R('form', ['carbonfiber', 'epoxy'], ['cfk*2'], { mk: 1.5 });
  R('form', ['glass'], ['glassfiber'], { name: 'Düsenziehverfahren' });
  R('form', ['glassfiber', 'epoxy'], ['gfk*2'], {});
  R('heat', ['propylene', 'o2'], ['acrylic', 'h2o'], { cat: 'v2o5', q: 2 });
  R('heat', ['acrylic', 'naoh'], ['sap', 'h2o'], { q: 1, mk: 1.5 });
  R('form', ['sap', 'pulp', 'pe'], ['diapers*3'], {});
  R('uv', ['ch4', 'cl2'], ['ch3cl', 'hcl'], { name: 'Photochlorierung' });
  R('uv', ['h2', 'cl2'], ['hcl'], { boom: 1, name: 'Chlorknallgas', msg: 'Ein Lichtblitz genügt – KNALL!' });
  R('heat', ['si_raw', 'ch3cl'], ['chlorsilane'], { cat: 'cu', name: 'Müller-Rochow-Synthese' });
  R('mix', ['chlorsilane', 'h2o'], ['silicone', 'hcl'], { mk: 1.5 });
  R('heat', ['benzene', 'diesel'], ['lab'], { cat: 'hf', name: 'Alkylierung' });
  R('mix', ['lab', 'oleum'], ['las'], { q: 2, name: 'Sulfonierung' });
  R('mix', ['las', 'naoh'], ['tenside', 'h2o'], {});
  R('mix', ['tenside', 'glycerin', 'parfum'], ['shampoo*3'], {});
  R('mix', ['tio2', 'zno', 'glycerin'], ['sunscreen*3'], {});
  R('mix', ['ca_co3', 'glycerin', 'naf'], ['toothpaste*3'], {});
  // Pharma
  R('heat', ['acetanilide', 'oleum'], ['sulfonyl', 'h2o'], {});
  R('mix', ['sulfonyl', 'nh3'], ['sulfanilamide', 'acetic'], { mk: 2.5 });
  R('mix', ['toluene', 'oleum'], ['tosyl'], { q: 1 });
  R('heat', ['tosyl', 'nh3', 'kmno4'], ['saccharin', 'mno2'], { mk: 2 });
  R('mix', ['ethanol', 'cl2'], ['chloral', 'hcl'], {});
  R('mix', ['nitroglycerin', 'ethanol'], ['nitrospray*2'], { mk: 1.5 });
  R('heat', ['xylene', 'nitrating'], ['nitroxylene', 'spentacid'], { q: 3 });
  R('heat', ['nitroxylene', 'h2'], ['xylidine', 'h2o'], { cat: 'ni', q: 1, name: 'Hydrierung' });
  R('mix', ['xylidine', 'clacetic'], ['lidopre', 'h2o'], {});
  R('heat', ['lidopre', 'dea'], ['lidocaine', 'hcl'], { mk: 2.5 });
  R('form', ['aspirin', 'starch'], ['aspirintab*2'], { name: 'Tablettierung', mk: 1.4 });
  R('form', ['paracetamol', 'starch'], ['paratab*2'], { name: 'Tablettierung', mk: 1.4 });
  R('form', ['ibuprofen', 'starch'], ['ibutab*2'], { name: 'Tablettierung', mk: 1.4 });
  R('form', ['penicillin', 'starch'], ['pentab*2'], { name: 'Tablettierung', mk: 1.4 });
  R('form', ['vitc', 'nahco3', 'citric'], ['fizzvitc*3'], { mk: 1.3 });
})(KAT);
