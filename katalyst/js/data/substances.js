// KATalyst – Stoffdatenbank
// Jeder Stoff: { id, name, formula, state:'s'|'l'|'g', color, cat, tags:[], buy?, tier?, v?, boom?, d? }
//   buy/tier : im Shop kaufbar (Preis pro Einheit, Freischalt-Stufe)
//   v        : fester Verkaufswert (sonst automatisch aus Reaktionskette berechnet, siehe chem.js computeValues)
//   tags     : acid base metal alkali oxidizer fuel volatile explosive shock toxic culture protein waste drug catalyst
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const SUBS = {};
  function S(id, name, formula, state, color, cat, o) {
    o = o || {};
    const tags = (o.tags || '').split(' ').filter(Boolean);
    SUBS[id] = Object.assign({ id, name, formula, state, color, cat }, o, { tags });
  }

  // ---------------------------------------------------------------- Rohstoffe (kaufbar)
  S('h2o', 'Wasser', 'H₂O', 'l', '#4fa4e8', 'basis', { buy: 1, tier: 1, d: 'Das Lösungsmittel für fast alles. Manche Metalle mögen es gar nicht.' });
  S('air', 'Luft', 'N₂ + O₂', 'g', '#cfe8f5', 'basis', { buy: 0.2, tier: 1, d: 'Ein Gasgemisch. Mit Kälte lässt es sich in seine Bestandteile zerlegen.' });
  S('sugar', 'Zucker', 'C₁₂H₂₂O₁₁', 's', '#f6f1e4', 'bio', { buy: 3, tier: 1, tags: 'fuel', d: 'Futter für Hefe. Wird beim Erhitzen braun.' });
  S('yeast', 'Hefe', 'S. cerevisiae', 's', '#d9c58f', 'bio', { buy: 5, tier: 1, tags: 'culture catalyst', d: 'Lebende Pilzkultur. Arbeitet im Gärballon, stirbt bei Hitze.' });
  S('coal', 'Kohle', 'C', 's', '#2b2b33', 'basis', { buy: 2, tier: 1, d: 'Fast reiner Kohlenstoff. Brennstoff und Reduktionsmittel im Ofen.' });
  S('sulfur', 'Schwefel', 'S', 's', '#f2d43c', 'basis', { buy: 4, tier: 1, d: 'Gelbes Pulver. Verbrennt zu einem stechenden Gas.' });
  S('fe', 'Eisen', 'Fe', 's', '#8b8f9c', 'metall', { buy: 5, tier: 1, tags: 'metal catalyst', d: 'Unedles Metall. Löst sich in Säuren, rostet im Feuer. Auch ein Katalysator.' });
  S('cu', 'Kupfer', 'Cu', 's', '#c8733a', 'metall', { buy: 8, tier: 1, tags: 'metal catalyst', d: 'Edleres Metall – nur starke, oxidierende Säuren greifen es an.' });
  S('seawater', 'Meerwasser', 'H₂O + Salze', 'l', '#3d8fb5', 'basis', { buy: 0.5, tier: 2, d: 'Billig, aber unrein. Muss erst aufbereitet werden.' });
  S('sand', 'Quarzsand', 'SiO₂', 's', '#e2cf9a', 'basis', { buy: 2, tier: 2, d: 'Grundstoff für Glas, Zement und – ganz am Ende – Computerchips.' });
  S('zn', 'Zink', 'Zn', 's', '#a9b4c2', 'metall', { buy: 7, tier: 2, tags: 'metal catalyst' });
  S('mg', 'Magnesium', 'Mg', 's', '#d5d8de', 'metall', { buy: 9, tier: 2, tags: 'metal', d: 'Verbrennt mit grellweißer Flamme.' });
  S('pyrite', 'Pyrit', 'FeS₂', 's', '#c9b458', 'basis', { buy: 3, tier: 2, d: 'Katzengold. Beim Rösten entsteht Schwefeldioxid.' });
  S('starch', 'Stärke', '(C₆H₁₀O₅)ₙ', 's', '#f3efe2', 'bio', { buy: 3, tier: 2, tags: 'fuel', d: 'Lange Zuckerketten aus Mais und Kartoffeln.' });
  S('plantoil', 'Pflanzenöl', 'Triglyceride', 'l', '#e3c341', 'bio', { buy: 6, tier: 2, tags: 'fuel', d: 'Fette lassen sich mit Laugen spalten.' });
  S('wood', 'Holzzellstoff', 'Cellulose', 's', '#b08a55', 'bio', { buy: 2, tier: 2, tags: 'fuel' });
  S('kieselgur', 'Kieselgur', 'SiO₂ (porös)', 's', '#e8e2d0', 'basis', { buy: 3, tier: 2, d: 'Saugfähige Erde. Alfred Nobel hatte damit eine Idee…' });
  S('v2o5', 'Vanadiumpentoxid', 'V₂O₅', 's', '#d98a2b', 'katalysator', { buy: 60, tier: 2, tags: 'catalyst toxic', d: 'Katalysator für Oxidationen.' });
  S('crude', 'Rohöl', 'Kohlenwasserstoffe', 'l', '#1c1a17', 'organik', { buy: 6, tier: 3, tags: 'fuel', d: 'Schwarzes Gold. Ein Gemisch, das man durch Destillation trennt.' });
  S('natgas', 'Roh-Erdgas', 'CH₄ + H₂S', 'g', '#b9c9a0', 'organik', { buy: 4, tier: 3, tags: 'fuel toxic', d: 'Saures Erdgas – muss gereinigt werden.' });
  S('bauxite', 'Bauxit', 'Al-Erz', 's', '#b5563c', 'basis', { buy: 4, tier: 3, d: 'Aluminiumerz. Mit heißer Lauge aufschließbar.' });
  S('phosphate', 'Phosphaterz', 'Ca₃(PO₄)₂', 's', '#c9c3ae', 'basis', { buy: 4, tier: 3 });
  S('ni', 'Nickel-Katalysator', 'Ni', 's', '#7d8a80', 'katalysator', { buy: 80, tier: 3, tags: 'catalyst', d: 'Der Klassiker für Hydrierungen (Reaktionen mit Wasserstoff).' });
  S('pt', 'Platinnetz', 'Pt', 's', '#dfe3ea', 'katalysator', { buy: 400, tier: 3, tags: 'catalyst', d: 'Edelmetall-Katalysator für Oxidationen und Reforming.' });
  S('ag', 'Silber-Katalysator', 'Ag', 's', '#c9ced6', 'katalysator', { buy: 200, tier: 3, tags: 'catalyst', d: 'Für sanfte Oxidationen mit Sauerstoff.' });
  S('zeolite', 'Zeolith', 'Alumosilikat', 's', '#cfd8c4', 'katalysator', { buy: 100, tier: 3, tags: 'catalyst', d: 'Poröser Säurekatalysator der Petrochemie.' });
  S('fluorite', 'Flussspat', 'CaF₂', 's', '#9a7fd1', 'basis', { buy: 6, tier: 4 });
  S('pd', 'Palladium-Katalysator', 'Pd/C', 's', '#555a66', 'katalysator', { buy: 500, tier: 4, tags: 'catalyst' });
  S('penicillium', 'Penicillium-Kultur', 'P. chrysogenum', 's', '#6fae8c', 'bio', { buy: 150, tier: 4, tags: 'culture catalyst', d: 'Schimmelpilz, der in Nährlösung etwas Wertvolles ausscheidet.' });
  S('acetobacter', 'Essigbakterien', 'Acetobacter', 's', '#b89b6a', 'bio', { buy: 80, tier: 2, tags: 'culture catalyst', d: 'Oxidieren Alkohole.' });
  S('lactobac', 'Milchsäurebakterien', 'Lactobacillus', 's', '#efe6cf', 'bio', { buy: 80, tier: 4, tags: 'culture catalyst' });
  S('aspergillus', 'Aspergillus-Kultur', 'A. niger', 's', '#3d3a36', 'bio', { buy: 100, tier: 4, tags: 'culture catalyst', d: 'Schwarzer Schimmel – produziert Säuren und Enzyme.' });
  S('spodumene', 'Spodumen', 'LiAlSi₂O₆', 's', '#c9b7d9', 'basis', { buy: 12, tier: 5, d: 'Lithiumerz.' });
  S('rutile', 'Rutil', 'TiO₂-Erz', 's', '#7a3b2e', 'basis', { buy: 10, tier: 5, d: 'Titanerz.' });
  S('ecoli', 'E. coli (GVO)', 'E. coli K12', 's', '#d9a05b', 'bio', { buy: 800, tier: 5, tags: 'culture catalyst', d: 'Gentechnisch verändert: trägt ein menschliches Gen.' });
  S('algae', 'Mikroalgen', 'Chlorella', 's', '#3f9b4b', 'bio', { buy: 200, tier: 5, tags: 'culture catalyst', d: 'Fressen CO₂ und Licht.' });
  S('cho', 'CHO-Zelllinie', 'Säugerzellen', 's', '#e7b7c2', 'bio', { buy: 3000, tier: 6, tags: 'culture catalyst', d: 'Empfindliche Säugerzellen für Biopharmazeutika.' });
  S('nucleotides', 'Nukleotide', 'NTPs', 's', '#bfe0d6', 'bio', { buy: 80, tier: 6 });
  S('polymerase', 'RNA-Polymerase', 'T7-Enzym + DNA', 'l', '#9ad1c0', 'bio', { buy: 2500, tier: 6, tags: 'protein catalyst', d: 'Schreibt DNA in mRNA um.' });

  // ---------------------------------------------------------------- Gase
  S('h2', 'Wasserstoff', 'H₂', 'g', '#e8f4ff', 'gas', { tags: 'fuel', d: 'Leichtestes Gas. Brennbar – mit Sauerstoff gemischt: Knallgas.' });
  S('o2', 'Sauerstoff', 'O₂', 'g', '#bfe3ff', 'gas', { tags: 'oxidizer' });
  S('n2', 'Stickstoff', 'N₂', 'g', '#d7dce8', 'gas', { d: 'Sehr reaktionsträge. Nur mit Druck und Katalysator zu knacken.' });
  S('co2', 'Kohlendioxid', 'CO₂', 'g', '#c7c7c7', 'gas', { v: 0.3 });
  S('co', 'Kohlenmonoxid', 'CO', 'g', '#b5b5c4', 'gas', { tags: 'toxic fuel' });
  S('cl2', 'Chlor', 'Cl₂', 'g', '#c8e05a', 'gas', { tags: 'toxic oxidizer', d: 'Gelbgrünes Giftgas. Ohne Abzug gefährlich.' });
  S('so2', 'Schwefeldioxid', 'SO₂', 'g', '#e3e0b0', 'gas', { tags: 'toxic' });
  S('so3', 'Schwefeltrioxid', 'SO₃', 'g', '#ece6c8', 'gas', { tags: 'toxic' });
  S('nh3', 'Ammoniak', 'NH₃', 'g', '#bfe8d9', 'gas', { tags: 'toxic base' });
  S('no2', 'Stickstoffdioxid', 'NO₂', 'g', '#a8572a', 'gas', { tags: 'toxic oxidizer', d: 'Braunes Giftgas.' });
  S('n2o', 'Lachgas', 'N₂O', 'g', '#dfe8ff', 'pharma', { tags: 'oxidizer drug', d: 'Narkosegas.' });
  S('h2s', 'Schwefelwasserstoff', 'H₂S', 'g', '#d4cf8a', 'gas', { tags: 'toxic fuel', d: 'Riecht nach faulen Eiern. Sehr giftig.' });
  S('ch4', 'Methan', 'CH₄', 'g', '#cfe0c0', 'gas', { tags: 'fuel' });
  S('ethylene', 'Ethylen', 'C₂H₄', 'g', '#d9e8c9', 'organik', { tags: 'fuel' });
  S('propylene', 'Propylen', 'C₃H₆', 'g', '#d0e2c8', 'organik', { tags: 'fuel' });
  S('butadiene', 'Butadien', 'C₄H₆', 'g', '#c8dcc4', 'organik', { tags: 'fuel' });
  S('hf', 'Flusssäure', 'HF', 'g', '#e6f0d0', 'säure', { tags: 'toxic' , d: 'Extrem giftig und ätzt sogar Glas.' });
  S('chloramine', 'Chloramin', 'NH₂Cl', 'g', '#d8e8a0', 'gas', { tags: 'toxic' });
  S('vcm', 'Vinylchlorid', 'C₂H₃Cl', 'g', '#d2dfc0', 'organik', { tags: 'toxic fuel' });
  S('eo', 'Ethylenoxid', 'C₂H₄O', 'g', '#e0e6d6', 'organik', { tags: 'toxic fuel explosive', boom: 2 });
  S('formaldehyde', 'Formaldehyd', 'CH₂O', 'g', '#dde3ea', 'organik', { tags: 'toxic fuel' });
  S('freon', 'Chlordifluormethan', 'CHClF₂', 'g', '#cfe6ea', 'organik', {});
  S('tfe', 'Tetrafluorethylen', 'C₂F₄', 'g', '#d6ecec', 'organik', { tags: 'explosive', boom: 2 });

  // ---------------------------------------------------------------- Säuren & Basen
  S('hcl', 'Salzsäure', 'HCl', 'l', '#e9efb4', 'säure', { tags: 'acid' });
  S('h2so4', 'Schwefelsäure', 'H₂SO₄', 'l', '#e6d98a', 'säure', { tags: 'acid catalyst', d: 'Die meistproduzierte Chemikalie der Welt.' });
  S('hno3', 'Salpetersäure', 'HNO₃', 'l', '#f0e2a0', 'säure', { tags: 'acid oxidizer' });
  S('h3po4', 'Phosphorsäure', 'H₃PO₄', 'l', '#dfe8c8', 'säure', { tags: 'acid catalyst' });
  S('acetic', 'Essigsäure', 'CH₃COOH', 'l', '#f1ecd5', 'säure', { tags: 'acid' });
  S('nitrating', 'Nitriersäure', 'HNO₃ + H₂SO₄', 'l', '#e8b84a', 'säure', { tags: 'acid oxidizer', d: 'Hängt Nitrogruppen an organische Moleküle. Wird dabei sehr heiß!' });
  S('spentacid', 'Dünnsäure', 'H₂SO₄ (verd.)', 'l', '#b3a565', 'abfall', { v: 0.5, tags: 'acid waste', d: 'Verbrauchte Säure. Lässt sich wieder aufkonzentrieren.' });
  S('naoh', 'Natronlauge', 'NaOH', 'l', '#e8e8f4', 'base', { tags: 'base' });
  S('koh', 'Kalilauge', 'KOH', 'l', '#e4e4f0', 'base', { tags: 'base catalyst' });
  S('lioh', 'Lithiumhydroxid', 'LiOH', 's', '#f2eef7', 'base', { tags: 'base' });
  S('cao', 'Branntkalk', 'CaO', 's', '#f1efe6', 'base', { tags: 'base' });
  S('caoh2', 'Löschkalk', 'Ca(OH)₂', 's', '#f6f4ec', 'base', { tags: 'base' });

  // ---------------------------------------------------------------- Metalle, Oxide, Anorganik
  S('na', 'Natrium', 'Na', 's', '#d9d3c4', 'metall', { tags: 'metal alkali catalyst', d: 'Weiches Alkalimetall. NIEMALS mit Wasser mischen. Oder doch?' });
  S('k', 'Kalium', 'K', 's', '#cfc8d6', 'metall', { tags: 'metal alkali' });
  S('li', 'Lithium', 'Li', 's', '#d6d6dc', 'metall', { tags: 'metal alkali' });
  S('al', 'Aluminium', 'Al', 's', '#cfd6dd', 'metall', { tags: 'metal' });
  S('ti', 'Titan', 'Ti', 's', '#9aa3ad', 'metall', { tags: 'metal' });
  S('mgo', 'Magnesia', 'MgO', 's', '#fafafa', 'basis', { tags: 'base' });
  S('cuo', 'Kupferoxid', 'CuO', 's', '#2d2a2a', 'basis', {});
  S('fe2o3', 'Eisenoxid (Rost)', 'Fe₂O₃', 's', '#a4472b', 'basis', { tags: 'catalyst' });
  S('al2o3', 'Tonerde', 'Al₂O₃', 's', '#f0f0ee', 'basis', { tags: 'catalyst' });
  S('tio2', 'Titanweiß', 'TiO₂', 's', '#ffffff', 'basis', {});
  S('ticl4', 'Titantetrachlorid', 'TiCl₄', 'l', '#eef0d8', 'basis', { tags: 'toxic catalyst' });
  S('fes', 'Eisensulfid', 'FeS', 's', '#4a4636', 'basis', {});
  S('bleach', 'Bleichlauge', 'NaOCl', 'l', '#eaf5c2', 'basis', { d: 'Desinfiziert. Niemals mit Säuren oder Ammoniak mischen!' });
  S('nahco3', 'Natron', 'NaHCO₃', 's', '#f8f8f4', 'salz', {});
  S('h2o2', 'Wasserstoffperoxid', 'H₂O₂', 'l', '#dff1ff', 'basis', { tags: 'oxidizer' });
  S('hydrazine', 'Hydrazin', 'N₂H₄', 'l', '#e9f0f5', 'basis', { tags: 'toxic fuel explosive', boom: 2, d: 'Raketentreibstoff.' });
  S('urea', 'Harnstoff', 'CO(NH₂)₂', 's', '#f7f7f2', 'dünger', {});
  S('npk', 'NPK-Dünger', 'N-P-K', 's', '#9fb86a', 'dünger', {});
  S('glass', 'Glas', 'Na-Ca-Silikat', 's', '#a8e0e0', 'werkstoff', {});
  S('cement', 'Zement', 'Klinker', 's', '#a5a5a0', 'werkstoff', {});
  S('graphite', 'Graphit', 'C', 's', '#3a3a40', 'werkstoff', {});
  S('si_raw', 'Rohsilicium', 'Si (98 %)', 's', '#6a6f7c', 'werkstoff', {});
  S('tcs_raw', 'Roh-Trichlorsilan', 'SiHCl₃ (unrein)', 'l', '#dfe6d2', 'werkstoff', { tags: 'toxic' });
  S('tcs', 'Trichlorsilan', 'SiHCl₃', 'l', '#e9f0de', 'werkstoff', { tags: 'toxic' });
  S('polysi', 'Reinstsilicium', 'Si (99,9999999 %)', 's', '#59607a', 'werkstoff', {});
  S('wafer', 'Silicium-Wafer', 'Si-Einkristall', 's', '#3c4a8a', 'werkstoff', {});
  S('lfp', 'Kathodenmaterial', 'LiFePO₄', 's', '#4d5a52', 'werkstoff', {});
  S('battery', 'Akkuzellen', 'Li-Ionen', 's', '#3fb26b', 'werkstoff', {});
  S('redmud', 'Rotschlamm', 'Fe/Ti-Abfall', 'l', '#9b3a24', 'abfall', { v: -3, tags: 'waste' });
  S('sludge', 'Schlamm', '???', 'l', '#6b5a3a', 'abfall', { v: -2, tags: 'waste' });
  S('tar', 'Teer', '???', 'l', '#1f1a14', 'abfall', { v: -2, tags: 'waste fuel', d: 'Was passiert, wenn man organische Chemie zu heiß macht.' });

  // ---------------------------------------------------------------- Organik
  S('caramel', 'Karamell', 'C₁₂H₁₈O₉', 's', '#b8691f', 'bio', { tags: 'fuel' });
  S('mash', 'Maische', 'Ethanol (verd.)', 'l', '#c9a86a', 'bio', { d: 'Vergorene Brühe. Der Alkohol muss noch abgetrennt werden.' });
  S('ethanol', 'Ethanol', 'C₂H₅OH', 'l', '#eef6f6', 'organik', { tags: 'fuel volatile' });
  S('vinegar', 'Essig', 'CH₃COOH (verd.)', 'l', '#e8d9a8', 'bio', {});
  S('ether', 'Diethylether', '(C₂H₅)₂O', 'l', '#f2f8fa', 'pharma', { tags: 'fuel volatile drug', d: 'Frühes Narkosemittel. Extrem feuergefährlich.' });
  S('methanol', 'Methanol', 'CH₃OH', 'l', '#eaf2f6', 'organik', { tags: 'fuel volatile toxic' });
  S('naphtha', 'Naphtha', 'C₅–C₁₀', 'l', '#d9c98a', 'organik', { tags: 'fuel volatile' });
  S('diesel', 'Diesel', 'C₁₀–C₂₀', 'l', '#c9a94a', 'organik', { tags: 'fuel' });
  S('bitumen', 'Bitumen', 'C₂₀₊', 's', '#18161a', 'werkstoff', { tags: 'fuel' });
  S('benzene', 'Benzol', 'C₆H₆', 'l', '#eef0e0', 'organik', { tags: 'fuel volatile toxic' });
  S('toluene', 'Toluol', 'C₇H₈', 'l', '#eceedd', 'organik', { tags: 'fuel volatile' });
  S('xylene', 'Xylol', 'C₈H₁₀', 'l', '#e8ebd8', 'organik', { tags: 'fuel volatile' });
  S('cumene', 'Cumol', 'C₉H₁₂', 'l', '#e6e8d2', 'organik', { tags: 'fuel' });
  S('phenol', 'Phenol', 'C₆H₅OH', 's', '#f0d9d2', 'organik', { tags: 'fuel toxic' });
  S('acetone', 'Aceton', 'C₃H₆O', 'l', '#eef4f8', 'organik', { tags: 'fuel volatile' });
  S('anhydride', 'Essigsäureanhydrid', '(CH₃CO)₂O', 'l', '#f0eedc', 'organik', { tags: 'fuel' });
  S('salicylic', 'Salicylsäure', 'C₇H₆O₃', 's', '#f8f6ee', 'organik', {});
  S('nitrophenol', 'Nitrophenol', 'C₆H₅NO₃', 's', '#e8d24a', 'organik', { tags: 'toxic' });
  S('aminophenol', 'Aminophenol', 'C₆H₇NO', 's', '#d8cdbd', 'organik', {});
  S('nitrobenzene', 'Nitrobenzol', 'C₆H₅NO₂', 'l', '#e3d68a', 'organik', { tags: 'toxic fuel' });
  S('aniline', 'Anilin', 'C₆H₅NH₂', 'l', '#c9b88a', 'organik', { tags: 'toxic fuel' });
  S('mauve', 'Mauvein-Farbstoff', 'C₂₆H₂₃N₄⁺', 's', '#8b3fa8', 'organik', { d: 'Der erste synthetische Farbstoff der Geschichte.' });
  S('chloroform', 'Chloroform', 'CHCl₃', 'l', '#e6f0ea', 'organik', { tags: 'toxic' });
  S('glycerin', 'Glycerin', 'C₃H₈O₃', 'l', '#f4f2e6', 'organik', { tags: 'fuel' });
  S('soap', 'Seife', 'Na-Stearat', 's', '#f3e9c9', 'konsum', {});
  S('biodiesel', 'Biodiesel', 'FAME', 'l', '#d9b94a', 'organik', { tags: 'fuel' });
  S('margarine', 'Gehärtetes Fett', 'Triglyceride (ges.)', 's', '#f6eaa0', 'konsum', { tags: 'fuel' });
  S('glucose', 'Glucose', 'C₆H₁₂O₆', 's', '#fbf7ea', 'bio', { tags: 'fuel' });
  S('sorbitol', 'Sorbit', 'C₆H₁₄O₆', 's', '#f7f5ee', 'bio', {});
  S('sorbose', 'Sorbose', 'C₆H₁₂O₆', 's', '#f5f0e2', 'bio', {});
  S('styrene', 'Styrol', 'C₈H₈', 'l', '#eef0e6', 'organik', { tags: 'fuel' });
  S('glycol', 'Ethylenglykol', 'C₂H₆O₂', 'l', '#d6f0e6', 'organik', { tags: 'toxic', d: 'Frostschutzmittel.' });
  S('tpa', 'Terephthalsäure', 'C₈H₆O₄', 's', '#f4f4f0', 'organik', {});
  S('cyclohexane', 'Cyclohexan', 'C₆H₁₂', 'l', '#eaf0ea', 'organik', { tags: 'fuel volatile' });
  S('cyclohexanone', 'Cyclohexanon', 'C₆H₁₀O', 'l', '#e8eee0', 'organik', { tags: 'fuel' });
  S('caprolactam', 'Caprolactam', 'C₆H₁₁NO', 's', '#f2f2ea', 'organik', {});
  S('acrylonitrile', 'Acrylnitril', 'C₃H₃N', 'l', '#eef2e2', 'organik', { tags: 'toxic fuel volatile' });
  S('ibb', 'Isobutylbenzol', 'C₁₀H₁₄', 'l', '#e9ecd9', 'organik', { tags: 'fuel' });
  S('ibap', 'Isobutylacetophenon', 'C₁₂H₁₆O', 'l', '#e6e6cf', 'organik', {});
  S('ibpe', 'Ibuprofen-Vorstufe', 'C₁₂H₁₈O', 'l', '#e3e3c8', 'organik', {});
  S('algaeoil', 'Algenöl', 'Triglyceride', 'l', '#7fae3d', 'bio', { tags: 'fuel' });
  S('lactic', 'Milchsäure', 'C₃H₆O₃', 'l', '#f5f0dd', 'bio', {});
  S('citric', 'Zitronensäure', 'C₆H₈O₇', 's', '#fbf6cf', 'konsum', {});

  // ---------------------------------------------------------------- Kunststoffe
  S('pe', 'Polyethylen', 'PE', 's', '#e9edf2', 'kunststoff', { tags: 'fuel' });
  S('pp', 'Polypropylen', 'PP', 's', '#dfe6ee', 'kunststoff', { tags: 'fuel' });
  S('pvc', 'PVC', 'PVC', 's', '#c9d2dc', 'kunststoff', {});
  S('ps', 'Polystyrol', 'PS', 's', '#f4f4f4', 'kunststoff', { tags: 'fuel' });
  S('pet', 'PET', 'PET', 's', '#bfe6f2', 'kunststoff', {});
  S('bakelite', 'Bakelit', 'Phenolharz', 's', '#5a2f1c', 'kunststoff', { d: 'Der erste vollsynthetische Kunststoff.' });
  S('sbr', 'Synthesekautschuk', 'SBR', 's', '#3a3632', 'kunststoff', { tags: 'fuel' });
  S('rubber', 'Gummi', 'vulkanisiert', 's', '#222024', 'kunststoff', {});
  S('nylon', 'Nylon', 'PA 6', 's', '#f2ead9', 'kunststoff', {});
  S('pan', 'Polyacrylnitril', 'PAN', 's', '#efe9d2', 'kunststoff', {});
  S('carbonfiber', 'Carbonfaser', 'C-Faser', 's', '#1b1d24', 'werkstoff', {});
  S('ptfe', 'Teflon', 'PTFE', 's', '#fbfbfb', 'kunststoff', {});
  S('pla', 'Biokunststoff PLA', 'PLA', 's', '#d9f0c9', 'kunststoff', {});

  // ---------------------------------------------------------------- Pharma & Konsum
  S('aspirin', 'Aspirin', 'C₉H₈O₄', 's', '#ffffff', 'pharma', { tags: 'drug' });
  S('paracetamol', 'Paracetamol', 'C₈H₉NO₂', 's', '#fdfdfd', 'pharma', { tags: 'drug' });
  S('acetanilide', 'Acetanilid', 'C₈H₉NO', 's', '#f6f6f0', 'pharma', { tags: 'drug', d: 'Historisches Fiebermittel („Antifebrin“).' });
  S('ibuprofen', 'Ibuprofen', 'C₁₃H₁₈O₂', 's', '#fafafa', 'pharma', { tags: 'drug' });
  S('vitc', 'Vitamin C', 'C₆H₈O₆', 's', '#fff3b0', 'pharma', { tags: 'drug' });
  S('sanitizer', 'Desinfektionsmittel', 'Ethanol 80 %', 'l', '#d9f2f7', 'pharma', { tags: 'fuel volatile' });
  S('detergent', 'Waschmittel', 'Tenside + Enzyme', 's', '#cfe3ff', 'konsum', {});
  S('medium', 'Nährlösung', 'Glucose + N', 'l', '#e8c98a', 'bio', {});
  S('penbroth', 'Penicillin-Brühe', 'Fermentationsbrühe', 'l', '#b8a86a', 'bio', {});
  S('penraw', 'Roh-Penicillin', 'unrein', 's', '#e6dcae', 'bio', {});
  S('penicillin', 'Penicillin G', 'C₁₆H₁₈N₂O₄S', 's', '#fffbe6', 'pharma', { tags: 'drug' });
  S('enzyme', 'Enzymkonzentrat', 'Amylasen/Proteasen', 'l', '#d6e8b0', 'bio', { tags: 'protein catalyst' });
  S('insbroth', 'Insulin-Brühe', 'Fermentationsbrühe', 'l', '#c9a86a', 'bio', {});
  S('insraw', 'Roh-Insulin', 'Einschlusskörper', 's', '#e2d6b8', 'bio', { tags: 'protein' });
  S('insulin', 'Humaninsulin', 'C₂₅₇H₃₈₃N₆₅O₇₇S₆', 'l', '#e9f6ff', 'pharma', { tags: 'drug protein' });
  S('abbroth', 'Zellkultur-Überstand', 'Fermentationsbrühe', 'l', '#e7b79a', 'bio', {});
  S('abraw', 'Roh-Antikörper', 'IgG (unrein)', 'l', '#f0cdb8', 'bio', { tags: 'protein' });
  S('antibody', 'Monoklonale Antikörper', 'IgG', 'l', '#ffe9f0', 'pharma', { tags: 'drug protein' });
  S('mrnaraw', 'Roh-mRNA', 'unrein', 'l', '#bfe6d6', 'bio', { tags: 'protein' });
  S('mrna', 'mRNA', 'rein', 'l', '#a8f0d8', 'bio', { tags: 'protein' });
  S('lipid', 'Lipid-Nanopartikel', 'Phospholipide', 'l', '#f2e6a8', 'bio', {});
  S('vaccine', 'mRNA-Impfstoff', 'mRNA-LNP', 'l', '#c9f7ff', 'pharma', { tags: 'drug protein' });
  S('biomass', 'Biomasse', 'Zellreste', 's', '#6f6a45', 'abfall', { v: 0.5, tags: 'waste' });

  // ---------------------------------------------------------------- Sprengstoffe
  S('blackpowder', 'Schwarzpulver', 'KNO₃ + S + C', 's', '#34343a', 'sprengstoff', { tags: 'explosive', boom: 2 });
  S('nitroglycerin', 'Nitroglycerin', 'C₃H₅N₃O₉', 'l', '#f2eab0', 'sprengstoff', { tags: 'explosive shock', boom: 3, d: 'Explodiert schon bei Erschütterung. Nicht. Schütteln.' });
  S('dynamite', 'Dynamit', 'NG + Kieselgur', 's', '#c0392b', 'sprengstoff', { tags: 'explosive', boom: 3 });
  S('tnt', 'TNT', 'C₇H₅N₃O₆', 's', '#e0c060', 'sprengstoff', { tags: 'explosive', boom: 3 });
  S('nitrocellulose', 'Schießbaumwolle', 'Cellulosenitrat', 's', '#f4f0e0', 'sprengstoff', { tags: 'explosive', boom: 2 });
  S('picric', 'Pikrinsäure', 'C₆H₃N₃O₇', 's', '#f0d020', 'sprengstoff', { tags: 'explosive acid', boom: 3 });
  S('anfo', 'ANFO-Sprengstoff', 'NH₄NO₃ + Diesel', 's', '#d9a0a0', 'sprengstoff', { tags: 'explosive', boom: 3, d: 'Bergbau-Sprengstoff.' });

  // ---------------------------------------------------------------- Salze (automatisch: Kation × Anion)
  const CATIONS = {
    na: ['Natrium', 'Na', 1, 2], k: ['Kalium', 'K', 1, 4], li: ['Lithium', 'Li', 1, 30], nh4: ['Ammonium', 'NH₄', 1, 4],
    ca: ['Calcium', 'Ca', 2, 2], mg: ['Magnesium', 'Mg', 2, 6], fe: ['Eisen(II)-', 'Fe', 2, 4], zn: ['Zink', 'Zn', 2, 6],
    cu: ['Kupfer(II)-', 'Cu', 2, 8], al: ['Aluminium', 'Al', 3, 6],
    // Inhalts-Update: weitere Metalle
    ag: ['Silber', 'Ag', 1, 90], ba: ['Barium', 'Ba', 2, 6], sr: ['Strontium', 'Sr', 2, 10], pb: ['Blei(II)-', 'Pb', 2, 5],
    mn: ['Mangan(II)-', 'Mn', 2, 5], co: ['Cobalt(II)-', 'Co', 2, 25], ni: ['Nickel(II)-', 'Ni', 2, 14]
  };
  const ANIONS = {
    cl: ['chlorid', 'Cl', 1, 2], so4: ['sulfat', 'SO₄', 2, 4], no3: ['nitrat', 'NO₃', 1, 8],
    co3: ['carbonat', 'CO₃', 2, 2], po4: ['phosphat', 'PO₄', 3, 7], ac: ['acetat', 'CH₃COO', 1, 6]
  };
  const NO_SALT = { al_co3: 1 };
  const SUBSCR = ['', '', '₂', '₃', '₄', '₅', '₆'];
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const SALT_COLORS = { cu: '#3f8fd9', fe: '#b7d6a8', ni: '#6fcf97', co: '#e58fb0', mn: '#f2d0da', default: '#f4f4f0' };
  for (const c in CATIONS) for (const a in ANIONS) {
    const id = c + '_' + a;
    if (NO_SALT[id]) continue;
    const C = CATIONS[c], A = ANIONS[a], g = gcd(C[2], A[2]);
    const nC = A[2] / g, nA = C[2] / g;
    const poly = s => s.length > 2;
    const part = (sym, n) => n > 1 ? (poly(sym) ? '(' + sym + ')' : sym) + SUBSCR[n] : sym;
    const name = C[0] + (C[0].endsWith('-') ? A[0] : A[0]);
    const tags = (a === 'no3' ? 'oxidizer' : '') + (c === 'pb' || c === 'ba' && a !== 'so4' ? ' toxic' : '');
    S(id, name, part(C[1], nC) + part(A[1], nA), 's', SALT_COLORS[c] || SALT_COLORS.default, 'salz',
      { v: Math.round((C[3] + A[3]) * 1.2 * 10) / 10, tags });
  }
  // Besondere Salze: Trivialnamen, Shop, Eigenschaften
  const over = (id, o) => { if (o.tags) o.tags = o.tags.split(' '); Object.assign(SUBS[id], o); };
  over('na_cl', { name: 'Kochsalz', buy: 2, tier: 1, v: undefined, d: 'In Wasser gelöst und unter Strom gesetzt wird es interessant.' });
  over('ca_co3', { name: 'Kalkstein', buy: 2, tier: 1, v: undefined, d: 'Im Ofen gebrannt gibt er ein Gas ab. Säuren lassen ihn schäumen.' });
  over('k_cl', { name: 'Kalisalz', buy: 4, tier: 2, v: undefined });
  over('k_no3', { name: 'Salpeter', v: 14, d: 'Sauerstofflieferant in Feuerwerk und Pulver.' });
  over('na_no3', { name: 'Chilesalpeter' });
  over('na_co3', { name: 'Soda', v: 6 });
  over('k_co3', { name: 'Pottasche' });
  over('ca_so4', { name: 'Gips', v: 2 });
  over('cu_so4', { name: 'Kupfervitriol', v: 16 });
  over('fe_so4', { name: 'Eisenvitriol' });
  over('mg_so4', { name: 'Bittersalz' });
  over('nh4_cl', { name: 'Salmiak' });
  over('nh4_no3', { name: 'Ammoniumnitrat', v: 16, tags: 'oxidizer explosive', boom: 3, cat: 'dünger', d: 'Hervorragender Dünger. Bei zu viel Hitze: Katastrophe.' });
  over('nh4_so4', { name: 'Ammonsulfat-Dünger', cat: 'dünger' });
  over('nh4_po4', { name: 'Ammonphosphat-Dünger', cat: 'dünger' });
  over('li_co3', { v: 60 });

  K.SUBS = SUBS;
  K.defSub = S;      // für Inhaltspakete (js/data/pack_*.js)
  K.overSub = over;
  K.CATIONS = CATIONS;
  K.ANIONS = ANIONS;
  K.CATEGORIES = {
    basis: 'Grundstoffe', gas: 'Gase', säure: 'Säuren', base: 'Basen', metall: 'Metalle', salz: 'Salze',
    organik: 'Organische Chemie', kunststoff: 'Kunststoffe', werkstoff: 'Werkstoffe', dünger: 'Dünger',
    konsum: 'Konsumgüter', nahrung: 'Lebensmittel', pharma: 'Pharma', bio: 'Biochemie', pigment: 'Farben & Pigmente',
    technik: 'Hightech', sprengstoff: 'Sprengstoffe & Pyrotechnik',
    katalysator: 'Katalysatoren', abfall: 'Abfälle'
  };
})(KAT);
