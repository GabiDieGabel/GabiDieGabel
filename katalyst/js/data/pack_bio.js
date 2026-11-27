// KATalyst – Inhaltspaket: Lebensmittel, Naturstoffe, Fermentation, Biopharma
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const S = K.defSub, R = K.defRx;

  // ---------------------------------------------------------------- Rohstoffe
  S('sugarbeet', 'Zuckerrüben', 'Saccharose (17 %)', 's', '#e6d6b0', 'nahrung', { buy: 1, tier: 1, d: 'Der Zucker steckt drin – man muss ihn nur herausholen.' });
  S('grain', 'Getreide', 'Stärke + Eiweiß', 's', '#d9b04a', 'nahrung', { buy: 1.5, tier: 1, tags: 'fuel' });
  S('willow', 'Weidenrinde', 'Salicin', 's', '#8a6a4a', 'bio', { buy: 3, tier: 1, tags: 'fuel', d: 'Schon in der Antike gegen Fieber gekaut.' });
  S('milk', 'Milch', 'Fett, Eiweiß, Laktose', 'l', '#fbfbf4', 'nahrung', { buy: 2, tier: 2 });
  S('rapeseed', 'Rapssaat', 'Ölsaat', 's', '#3a3020', 'nahrung', { buy: 2.5, tier: 2, tags: 'fuel' });
  S('grapes', 'Trauben', 'Zucker + Säuren', 's', '#7a3a8a', 'nahrung', { buy: 3, tier: 2 });
  S('hops', 'Hopfen', 'Bitterstoffe', 's', '#7ab04a', 'nahrung', { buy: 6, tier: 2 });
  S('cocoa', 'Kakaobohnen', 'Fett + Theobromin', 's', '#6a3a1a', 'nahrung', { buy: 6, tier: 2 });
  S('coffee', 'Rohkaffee', 'Coffein (1 %)', 's', '#8a9a5a', 'nahrung', { buy: 6, tier: 2 });
  S('tea', 'Teeblätter', 'Coffein (3 %)', 's', '#3a6a3a', 'nahrung', { buy: 5, tier: 2 });
  S('lavender', 'Lavendel', 'Ätherisches Öl', 's', '#9a7ad0', 'bio', { buy: 4, tier: 2 });
  S('mint', 'Pfefferminze', 'Menthol', 's', '#4ab07a', 'bio', { buy: 3, tier: 2 });
  S('citruspeel', 'Zitrusschalen', 'Limonen', 's', '#f0a030', 'bio', { buy: 2, tier: 2 });
  S('bones', 'Knochen', 'Kollagen + Ca-Phosphat', 's', '#eee6d0', 'bio', { buy: 1, tier: 2 });
  S('cinchona', 'Chinarinde', 'Chinin', 's', '#9a5a3a', 'bio', { buy: 12, tier: 3, d: 'Rinde eines Andenbaums. Jahrhundertelang das einzige Mittel gegen Malaria.' });
  S('clostridium', 'Clostridien-Kultur', 'C. acetobutylicum', 's', '#b0a070', 'bio', { buy: 120, tier: 3, tags: 'culture catalyst', d: 'Vergärt Stärke zu Lösungsmitteln.' });
  S('yam', 'Yamswurzel', 'Diosgenin', 's', '#a07a4a', 'bio', { buy: 8, tier: 4, d: 'Mexikanische Wurzel – Ausgangsstoff für Hormone.' });
  S('coryne', 'Corynebakterien', 'C. glutamicum', 's', '#e0d0a0', 'bio', { buy: 150, tier: 4, tags: 'culture catalyst', d: 'Produzieren Aminosäuren im Überschuss.' });
  S('streptomyces', 'Streptomyces-Kultur', 'S. griseus', 's', '#a0a8a0', 'bio', { buy: 600, tier: 5, tags: 'culture catalyst', d: 'Bodenbakterien – Quelle vieler Antibiotika.' });
  S('bacillus', 'Bacillus-Kultur', 'B. subtilis', 's', '#d0c0a0', 'bio', { buy: 300, tier: 5, tags: 'culture catalyst' });
  S('pichia', 'Pichia-Hefe (GVO)', 'P. pastoris', 's', '#e6d0a0', 'bio', { buy: 2500, tier: 6, tags: 'culture catalyst', d: 'Gentechnisch veränderte Hefe für Impfstoff-Antigene.' });

  // ---------------------------------------------------------------- Zucker, Getreide, Getränke
  S('rawjuice', 'Rohsaft', 'Zuckerlösung (trüb)', 'l', '#8a7a4a', 'nahrung', {});
  S('thinjuice', 'Dünnsaft', 'Zuckerlösung (klar)', 'l', '#e6d690', 'nahrung', {});
  S('molasses', 'Melasse', 'Restzucker', 'l', '#3a2010', 'nahrung', {});
  S('beetpulp', 'Rübenschnitzel', 'Faserstoffe', 's', '#b0a080', 'nahrung', { v: 0.5 });
  S('feed', 'Tierfutter', 'Pellets', 's', '#a08a50', 'konsum', { v: 2 });
  S('biofert', 'Biodünger', 'getrocknete Biomasse', 's', '#5a5030', 'dünger', { v: 2 });
  S('flour', 'Mehl', 'Stärke + Gluten', 's', '#fbf6e6', 'nahrung', { tags: 'fuel' });
  S('bran', 'Kleie', 'Ballaststoffe', 's', '#c0a070', 'nahrung', { v: 0.6 });
  S('gluten', 'Gluten', 'Weizeneiweiß', 's', '#e6d6a0', 'nahrung', {});
  S('malt', 'Malz', 'gekeimtes Getreide', 's', '#c08a3a', 'nahrung', {});
  S('beer', 'Bier', 'Ethanol 5 %', 'l', '#e6a830', 'nahrung', {});
  S('whisky', 'Kornbrand', 'Ethanol 40 %', 'l', '#c07a20', 'nahrung', { tags: 'fuel' });
  S('dough', 'Teig', 'Mehl + Wasser + Hefe', 's', '#f0e0b0', 'nahrung', {});
  S('bread', 'Brot', 'gebacken', 's', '#b07a3a', 'nahrung', {});
  S('must', 'Traubenmost', 'Zucker + Säure', 'l', '#9a4a7a', 'nahrung', {});
  S('pomace', 'Trester', 'Schalen + Kerne', 's', '#5a3a4a', 'nahrung', { v: 0.4 });
  S('wine', 'Wein', 'Ethanol 12 %', 'l', '#7a1a3a', 'nahrung', {});
  S('brandy', 'Weinbrand', 'Ethanol 40 %', 'l', '#a05a20', 'nahrung', { tags: 'fuel' });
  S('winevinegar', 'Weinessig', 'Essigsäure 6 %', 'l', '#b04a4a', 'nahrung', {});
  S('bakingpowder', 'Backpulver', 'Natron + Säure', 's', '#fafafa', 'nahrung', {});
  S('hfcs', 'Fruktosesirup', 'Glucose-Fructose', 'l', '#f6e6a0', 'nahrung', {});
  S('cola', 'Cola', 'Zucker, Coffein, H₃PO₄', 'l', '#2a1408', 'nahrung', {});
  S('tonic', 'Tonic Water', 'Chinin + Zucker', 'l', '#e6f6f0', 'nahrung', {});
  S('e10', 'Benzin E10', 'Naphtha + Ethanol', 'l', '#e6c860', 'organik', { tags: 'fuel volatile' });

  // ---------------------------------------------------------------- Milch, Kakao, Öl, Kaffee
  S('casein', 'Kasein', 'Milcheiweiß', 's', '#f6f2e0', 'nahrung', {});
  S('whey', 'Molke', 'Laktose-Lösung', 'l', '#e6eeb0', 'nahrung', {});
  S('yogurt', 'Joghurt', 'gesäuerte Milch', 'l', '#fdfdf6', 'nahrung', {});
  S('cheese', 'Käse', 'Kasein + Fett', 's', '#f2c84a', 'nahrung', {});
  S('lactose', 'Milchzucker', 'C₁₂H₂₂O₁₁', 's', '#fafaf6', 'nahrung', {});
  S('milkpowder', 'Milchpulver', 'getrocknet', 's', '#fbf6e0', 'nahrung', {});
  S('galalith', 'Galalith', 'Kasein-Formaldehyd', 's', '#f0e6d0', 'kunststoff', { d: '„Milchstein“ – Kunsthorn für Knöpfe und Füllfederhalter.' });
  S('caseinglue', 'Kaseinleim', 'Kasein + Kalk', 'l', '#eee6c0', 'konsum', {});
  S('cocoamass', 'Kakaomasse', 'Kakao', 's', '#4a2410', 'nahrung', {});
  S('cocoabutter', 'Kakaobutter', 'Fett', 's', '#f6ecc0', 'nahrung', { tags: 'fuel' });
  S('chocolate', 'Zartbitterschokolade', 'Kakao + Zucker', 's', '#3a1c0c', 'nahrung', {});
  S('milkchoc', 'Milchschokolade', 'Kakao + Milch + Zucker', 's', '#7a4a2a', 'nahrung', {});
  S('presscake', 'Presskuchen', 'Restöl + Eiweiß', 's', '#5a4a2a', 'nahrung', {});
  S('coffeeext', 'Kaffee-Extrakt', 'gelöste Aromen', 'l', '#2a1608', 'nahrung', {});
  S('instantcoffee', 'Instantkaffee', 'getrocknet', 's', '#4a2a10', 'nahrung', {});
  S('decaf', 'Entkoffeinierter Kaffee', 'ohne Coffein', 's', '#7a8a4a', 'nahrung', {});
  S('caffeine', 'Coffein', 'C₈H₁₀N₄O₂', 's', '#ffffff', 'nahrung', {});

  // ---------------------------------------------------------------- Naturstoffe
  S('salicin', 'Salicin', 'C₁₃H₁₈O₇', 's', '#f6f0e0', 'bio', {});
  S('quinine', 'Chinin', 'C₂₀H₂₄N₂O₂', 's', '#fafaf0', 'pharma', { tags: 'drug', d: 'Bitter, fluoresziert blau, hilft gegen Malaria.' });
  S('lavoil', 'Lavendelöl', 'Linalool', 'l', '#d0b0f0', 'bio', { tags: 'fuel' });
  S('parfum', 'Parfüm', 'Duftöl in Ethanol', 'l', '#f0c0e0', 'konsum', { tags: 'fuel volatile' });
  S('limonene', 'Orangenöl', 'Limonen', 'l', '#f6c040', 'bio', { tags: 'fuel' });
  S('cleaner', 'Allzweckreiniger', 'Tenside + Orangenöl', 'l', '#f6e060', 'konsum', {});
  S('mintoil', 'Pfefferminzöl', 'Menthol-Gemisch', 'l', '#b0f0d0', 'bio', { tags: 'fuel' });
  S('menthol', 'Menthol', 'C₁₀H₂₀O', 's', '#f0fff6', 'pharma', { tags: 'drug' });
  S('finesoap', 'Feinseife', 'Seife + Duft', 's', '#e0c0f0', 'konsum', {});
  S('gelatin', 'Gelatine', 'Kollagen-Hydrolysat', 's', '#f6e6b0', 'nahrung', {});
  S('bonemeal', 'Knochenmehl', 'Ca-Phosphat', 's', '#e6e0d0', 'dünger', {});
  S('superphosphate', 'Superphosphat', 'Ca(H₂PO₄)₂', 's', '#c9c0a8', 'dünger', { d: 'Der erste Kunstdünger der Welt (1842).' });
  S('gummy', 'Gummibärchen', 'Gelatine + Zucker', 's', '#e04040', 'nahrung', {});
  S('film', 'Fotofilm', 'AgBr in Gelatine', 's', '#3a3a3a', 'technik', {});
  S('ergosterol', 'Ergosterin', 'C₂₈H₄₄O', 's', '#f6f6e6', 'bio', {});
  S('vitd', 'Vitamin D', 'C₂₈H₄₄O', 's', '#fff0a0', 'pharma', { tags: 'drug' });

  // ---------------------------------------------------------------- Fermentation & Biopharma
  S('glutamic', 'Glutaminsäure', 'C₅H₉NO₄', 's', '#f6f6ee', 'bio', {});
  S('msg', 'Glutamat-Würze', 'Mononatriumglutamat', 's', '#fafafa', 'nahrung', { d: 'Umami in Reinform.' });
  S('lysine', 'Lysin', 'C₆H₁₄N₂O₂', 's', '#f4f0e0', 'bio', { d: 'Aminosäure für Tierfutter.' });
  S('strepbroth', 'Streptomycin-Brühe', 'Fermentationsbrühe', 'l', '#a09070', 'bio', {});
  S('streptomycin', 'Streptomycin', 'C₂₁H₃₉N₇O₁₂', 's', '#fafaf0', 'pharma', { tags: 'drug', d: 'Das erste Mittel gegen Tuberkulose.' });
  S('b2broth', 'Riboflavin-Brühe', 'Fermentationsbrühe', 'l', '#e0b020', 'bio', {});
  S('vitb2', 'Vitamin B2', 'Riboflavin', 's', '#f6b010', 'pharma', { tags: 'drug' });
  S('phbmass', 'PHB-Biomasse', 'Zellen voller Polyester', 's', '#b0a070', 'bio', {});
  S('phb', 'Biokunststoff PHB', 'Polyhydroxybutyrat', 's', '#e6e6c0', 'kunststoff', { d: 'Von Bakterien hergestellt und vollständig abbaubar.' });
  S('apa6', '6-APA', 'Penicillin-Kern', 's', '#f6f4e6', 'bio', {});
  S('amoxicillin', 'Amoxicillin', 'C₁₆H₁₉N₃O₅S', 's', '#fffaf0', 'pharma', { tags: 'drug' });
  S('hbbroth', 'Antigen-Brühe', 'Fermentationsbrühe', 'l', '#d0b080', 'bio', {});
  S('hbsag', 'HBs-Antigen', 'Virusprotein', 'l', '#e6f0ff', 'bio', { tags: 'protein' });
  S('hepbvac', 'Hepatitis-B-Impfstoff', 'HBsAg + Adjuvans', 'l', '#d0e6ff', 'pharma', { tags: 'drug protein' });
  S('diosgenin', 'Diosgenin', 'C₂₇H₄₂O₃', 's', '#f0ead6', 'bio', {});
  S('progesterone', 'Progesteron', 'C₂₁H₃₀O₂', 's', '#faf6ea', 'pharma', { tags: 'drug' });
  S('hydroxyprog', 'Hydroxyprogesteron', 'C₂₁H₃₀O₃', 's', '#f6f2e6', 'bio', {});
  S('cortisone', 'Cortison', 'C₂₁H₂₈O₅', 's', '#fffdf6', 'pharma', { tags: 'drug', d: 'Entzündungshemmer. Erst Mikroben machten ihn bezahlbar.' });
  S('norethisterone', 'Norethisteron', 'C₂₀H₂₆O₂', 's', '#faf8f0', 'pharma', { tags: 'drug' });
  S('pill', 'Antibabypille', 'Gestagen', 's', '#f6c0d0', 'pharma', { tags: 'drug' });
  S('vaccinedry', 'Impfstoff (gefriergetrocknet)', 'mRNA-LNP lyophilisiert', 's', '#e0f6ff', 'pharma', { tags: 'drug protein', d: 'Hält ohne Tiefkühlkette.' });
  S('insulinpen', 'Insulin-Pens', 'Fertigpen', 's', '#b0d6f6', 'pharma', { tags: 'drug protein' });
  S('vaccinedose', 'Impfdosen', 'abgefüllt', 's', '#a0e6f6', 'pharma', { tags: 'drug protein' });
  S('abinfusion', 'Antikörper-Infusion', 'abgefüllt', 'l', '#f6d0e0', 'pharma', { tags: 'drug protein' });

  // ================================================================ REAKTIONEN
  // Zucker
  R('extract', ['sugarbeet', 'h2o'], ['rawjuice', 'beetpulp'], { name: 'Diffusion' });
  R('filter', ['rawjuice', 'caoh2', 'co2'], ['thinjuice', 'ca_co3'], { name: 'Kalk-Kohlensäure-Reinigung' });
  R('crystal', ['thinjuice'], ['sugar', 'molasses'], { name: 'Verdampfungskristallisation', msg: 'Weiße Kristalle – selbst gemachter Zucker!' });
  R('ferment', ['molasses', 'h2o'], ['mash', 'co2'], { cat: 'yeast', name: 'Alkoholische Gärung' });
  R('dry', ['beetpulp'], ['feed'], {});
  R('dry', ['biomass'], ['biofert'], {});
  // Getreide, Bier, Brot
  R('grind', ['grain'], ['flour', 'bran'], { name: 'Vermahlung' });
  R('burn', ['flour'], ['co2', 'h2o'], { boom: 1, msg: 'MEHLSTAUBEXPLOSION! Fein verteilter Staub brennt schlagartig.' });
  R('filter', ['flour', 'h2o'], ['starch', 'gluten'], { name: 'Stärkegewinnung' });
  R('ferment', ['grain', 'h2o'], ['malt'], { name: 'Mälzen' });
  R('ferment', ['malt', 'h2o', 'hops'], ['beer*2', 'co2'], { cat: 'yeast', name: 'Brauen', mk: 1.3, msg: 'Prost! (Die Katzen bekommen nichts.)' });
  R('distill', ['beer'], ['whisky', 'h2o'], { mk: 1.5 });
  R('form', ['flour', 'h2o', 'yeast'], ['dough*2'], {});
  R('furnace', ['dough'], ['bread'], { name: 'Backen', mk: 1.3, msg: 'Es duftet nach frischem Brot.' });
  // Wein
  R('grind', ['grapes'], ['must', 'pomace'], { name: 'Keltern' });
  R('ferment', ['must'], ['wine', 'co2'], { cat: 'yeast', mk: 1.3 });
  R('distill', ['wine'], ['brandy', 'h2o'], { mk: 1.5 });
  R('ferment', ['wine'], ['winevinegar'], { cat: 'acetobacter' });
  R('mix', ['nahco3', 'citric', 'starch'], ['bakingpowder*3'], {});
  R('ferment', ['glucose'], ['hfcs'], { cat: 'enzyme', name: 'Isomerisierung' });
  R('mix', ['ethanol', 'naphtha'], ['e10*2'], {});
  // Milch
  R('mix', ['milk', 'acetic'], ['casein', 'whey'], { msg: 'Die Milch gerinnt.' });
  R('ferment', ['milk'], ['yogurt'], { cat: 'lactobac', mk: 1.3 });
  R('ferment', ['milk'], ['cheese', 'whey'], { cat: 'enzyme', name: 'Dicklegen & Reifen', mk: 1.5 });
  R('crystal', ['whey'], ['lactose', 'h2o'], {});
  R('dry', ['milk'], ['milkpowder'], { name: 'Sprühtrocknung' });
  R('heat', ['casein', 'formaldehyde'], ['galalith', 'h2o'], { mk: 1.5 });
  R('mix', ['casein', 'caoh2'], ['caseinglue'], {});
  // Kakao, Öl, Kaffee, Tee
  R('grind', ['cocoa'], ['cocoamass', 'cocoabutter'], {});
  R('form', ['cocoamass', 'cocoabutter', 'sugar'], ['chocolate*3'], { name: 'Conchieren', mk: 1.3 });
  R('form', ['cocoamass', 'cocoabutter', 'sugar', 'milkpowder'], ['milkchoc*4'], { name: 'Conchieren', mk: 1.4 });
  R('grind', ['rapeseed'], ['plantoil', 'presscake'], { name: 'Ölpressen' });
  R('extract', ['presscake'], ['plantoil', 'feed'], { cat: 'naphtha', name: 'Hexan-Extraktion' });
  R('extract', ['coffee', 'h2o'], ['coffeeext', 'biomass'], {});
  R('dry', ['coffeeext'], ['instantcoffee'], { name: 'Gefriertrocknung', mk: 1.5 });
  R('extract', ['tea'], ['caffeine', 'biomass'], { cat: 'chloroform' });
  R('pressure', ['coffee', 'co2'], ['decaf', 'caffeine'], { name: 'Überkritische CO₂-Extraktion' });
  R('mix', ['caffeine', 'sugar', 'h3po4', 'co2', 'h2o'], ['cola*5'], { mk: 1.5, msg: 'Die geheime Formel! (Fast.)' });
  // Naturstoffe
  R('extract', ['willow', 'h2o'], ['salicin', 'biomass'], {});
  R('heat', ['salicin', 'hcl'], ['salicylic', 'glucose'], { name: 'Spaltung & Oxidation' });
  R('extract', ['cinchona'], ['quinine', 'biomass'], { cat: 'ethanol', mk: 2 });
  R('mix', ['quinine', 'sugar', 'co2', 'h2o'], ['tonic*4'], {});
  R('distill', ['lavender', 'h2o'], ['lavoil', 'biomass'], { name: 'Wasserdampfdestillation' });
  R('mix', ['lavoil', 'ethanol'], ['parfum*2'], { mk: 1.5 });
  R('distill', ['citruspeel', 'h2o'], ['limonene', 'biomass'], { name: 'Wasserdampfdestillation' });
  R('mix', ['limonene', 'tenside', 'h2o'], ['cleaner*3'], {});
  R('distill', ['mint', 'h2o'], ['mintoil', 'biomass'], { name: 'Wasserdampfdestillation' });
  R('cool', ['mintoil'], ['menthol'], { name: 'Ausfrieren' });
  R('form', ['soap', 'lavoil'], ['finesoap*2'], {});
  R('heat', ['bones', 'h2o'], ['gelatin', 'bonemeal'], { name: 'Leimsieden' });
  R('mix', ['bones', 'h2so4'], ['superphosphate*2'], { q: 1 });
  R('form', ['gelatin', 'sugar', 'citric'], ['gummy*3'], { mk: 1.4 });
  R('form', ['agbr', 'gelatin', 'cellacetate'], ['film*3'], { mk: 2 });
  R('extract', ['yeast'], ['ergosterol', 'biomass'], { cat: 'ethanol' });
  R('uv', ['ergosterol'], ['vitd'], { name: 'UV-Bestrahlung', mk: 3 });
  // Fermentation
  R('ferment', ['starch', 'h2o'], ['acetone', 'butanol', 'co2'], { cat: 'clostridium', name: 'ABE-Gärung (Weizmann)' });
  R('extract', ['penbroth'], ['penicillin', 'biomass'], { cat: 'buac', name: 'Lösungsmittel-Extraktion', mk: 4 });
  R('ferment', ['penicillin', 'h2o'], ['apa6'], { cat: 'enzyme', name: 'Enzymatische Spaltung' });
  R('mix', ['apa6', 'hpg'], ['amoxicillin', 'h2o'], { mk: 3 });
  R('ferment', ['glucose', 'nh3'], ['glutamic'], { cat: 'coryne' });
  R('mix', ['glutamic', 'naoh'], ['msg', 'h2o'], { mk: 1.3 });
  R('ferment', ['glucose', 'nh4_so4'], ['lysine'], { cat: 'coryne', mk: 1.5 });
  R('ferment', ['medium'], ['strepbroth'], { cat: 'streptomyces' });
  R('extract', ['strepbroth'], ['streptomycin', 'biomass'], { name: 'Ionenaustausch', mk: 8 });
  R('ferment', ['medium'], ['b2broth'], { cat: 'bacillus' });
  R('crystal', ['b2broth'], ['vitb2', 'biomass'], { mk: 6 });
  R('ferment', ['glucose'], ['phbmass'], { cat: 'bacillus' });
  R('extract', ['phbmass'], ['phb', 'biomass'], { cat: 'chloroform', mk: 2 });
  R('ferment', ['medium'], ['hbbroth'], { cat: 'pichia' });
  R('chroma', ['hbbroth'], ['hbsag'], { mk: 30 });
  R('cool', ['hbsag', 'alum'], ['hepbvac*2'], { name: 'Adjuvantierung', mk: 3 });
  // Steroide
  R('extract', ['yam'], ['diosgenin', 'biomass'], { cat: 'ethanol' });
  R('heat', ['diosgenin', 'anhydride'], ['progesterone', 'acetic'], { name: 'Marker-Abbau', mk: 2 });
  R('ferment', ['progesterone'], ['hydroxyprog'], { cat: 'aspergillus', name: 'Mikrobielle Hydroxylierung' });
  R('heat', ['hydroxyprog', 'o2'], ['cortisone', 'h2o'], { cat: 'pt', mk: 3 });
  R('mix', ['progesterone', 'acetylene'], ['norethisterone'], { cat: 'koh', name: 'Ethinylierung', mk: 2 });
  R('form', ['norethisterone', 'lactose'], ['pill*2'], { name: 'Tablettierung', mk: 2 });
  // Abfüllung & Haltbarmachung
  R('dry', ['vaccine'], ['vaccinedry'], { name: 'Gefriertrocknung', mk: 1.5 });
  R('form', ['insulin', 'borosilicate'], ['insulinpen*2'], { name: 'Abfüllung (Fill & Finish)', mk: 1.5 });
  R('form', ['vaccine', 'borosilicate'], ['vaccinedose*2'], { name: 'Abfüllung (Fill & Finish)', mk: 1.5 });
  R('form', ['antibody', 'borosilicate'], ['abinfusion*2'], { name: 'Abfüllung (Fill & Finish)', mk: 1.3 });
})(KAT);
