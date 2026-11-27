// Browser-Selbsttest: index.html?demo=test&selftest  (wird von main.js nachgeladen)
// Klickt sich durch die echte Oberfläche und meldet Fehler per console.log("SELFTEST ...").
(function (K) {
  'use strict';
  const errs = [];
  window.addEventListener('error', e => errs.push('JS-Fehler: ' + e.message + ' @ ' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  // Der Test treibt die Hauptschleife selbst an (Headless-Browser drosseln requestAnimationFrame).
  K.manualLoop = true;
  let fake = performance.now();
  const wait = async ms => { for (let t = 0; t < ms; t += 50) { fake += 50; K._frame(fake); if (t % 500 === 0) await new Promise(r => setTimeout(r, 0)); } };
  const check = (c, m) => { if (!c) errs.push(m); };
  const click = sel => { const el = document.querySelector(sel); if (!el) { errs.push('Element fehlt: ' + sel); return; } el.dispatchEvent(new MouseEvent('click', { bubbles: true })); };

  (async function () {
    try {
      await wait(300);
      // frischer Spielstand, ohne zu speichern
      const st = K.state = K.game.newState();
      K.game.start(); K.setView('lab');
      // --- Labor: Zucker erhitzen -> Karamell
      click('[data-add="sugar"]');
      check(K.state.vessel.sugar === 1, 'Zucker nicht im Gefäß');
      click('[data-lab="run"][data-id="heat"]');
      await wait(1600);
      check(K.state.known.caramel, 'Karamell nicht entdeckt');
      click('[data-lab="store"]');
      check(K.state.inv.caramel === 1, 'Karamell nicht eingelagert');
      // --- Gärballon kaufen, Maische ansetzen
      click('[data-lab="buytool"][data-id="ferment"]');
      check(K.state.tools.ferment, 'Gärballon nicht gekauft');
      for (const id of ['sugar', 'h2o', 'yeast']) click('[data-add="' + id + '"]');
      click('[data-lab="run"][data-id="ferment"]');
      await wait(1600);
      check(K.state.known.mash && K.state.rx['ferment:h2o+sugar+yeast'], 'Gärung fehlgeschlagen');
      check(K.state.vessel.yeast === 1, 'Hefe (Katalysator) wurde verbraucht');
      click('[data-lab="dump"]');
      // --- Explosion im Labor: Natrium + Wasser
      K.state.inv.na = 1; K.lab.renderPanels();
      click('[data-add="na"]'); click('[data-add="h2o"]');
      const booms = K.state.stats.booms;
      click('[data-lab="run"][data-id="mix"]');
      await wait(1600);
      check(K.state.stats.booms === booms + 1, 'Natrium + Wasser hat nicht geknallt');
      // --- Giftgas ohne Abzug sperrt das Labor
      K.state.vessel = { fes: 1, hcl: 1 }; K.state.labLock = 0;
      K.lab.run('mix'); await wait(1600);
      check(K.state.labLock > 0, 'Giftgas sperrt das Labor nicht');
      K.state.labLock = 0;
      // --- Katze streicheln
      const c = K.lab.cats.list[0]; c.state = 'sit'; c.x = 100; c.y = 200; // Katze war evtl. geflüchtet
      check(c && K.lab.click(c.x, c.y - 4), 'Katze lässt sich nicht streicheln');
      // --- Modals
      for (const m of ['shop', 'journal', 'market', 'trophies', 'menu']) { K.ui.openModal(m); await wait(50); document.querySelectorAll('#modal [data-act="tab"]').forEach(b => b.click()); }
      K.state.money = 1e5; K.ui.openModal('shop'); click('[data-act="hint"]'); click('[data-act="buyTool"][data-id="distill"]');
      check(K.state.tools.distill, 'Destille im Shop nicht kaufbar');
      // --- Markt: Sortiment (Auslisten sperrt den Verkauf), Lager verkaufen, Marktbericht
      K.ui.openModal('market'); click('#modal [data-act="tab"][data-key="market"][data-id="range"]');
      click('#modal [data-act="offer"][data-id="caramel"]');
      check(!K.game.offered('caramel'), 'Auslisten im Sortiment fehlgeschlagen');
      click('#modal [data-act="tab"][data-key="market"][data-id="stock"]');
      click('#modal .slot[data-act="pick"][data-id="caramel"]');
      check(document.querySelector('#modal .slot.sel[data-id="caramel"]'), 'Symbol im Lager lässt sich nicht anwählen');
      check(!document.querySelector('#modal [data-act="sellPick"]') && K.game.sellInv('caramel', 1) === 0, 'Ausgelistetes lässt sich trotzdem verkaufen');
      click('#modal .counter [data-act="offer"][data-id="caramel"]');
      check(K.game.offered('caramel'), 'Wieder-Anbieten an der Verkaufstheke fehlgeschlagen');
      click('#modal [data-act="sellPick"][data-n="1e12"]');
      check(!K.state.inv.caramel, 'Verkauf an der Verkaufstheke fehlgeschlagen');
      check(K.state.sales.by.caramel > 0, 'Verkauf steht nicht im Umsatzbuch');
      // Mehrfachauswahl: zwei Stoffe anwählen und zusammen verkaufen
      K.state.inv.na_cl = 5; K.state.inv.sugar = 3; K.ui.renderModal();
      click('#modal .slot[data-id="na_cl"]'); click('#modal .slot[data-id="sugar"]');
      check(document.querySelectorAll('#modal .slot.sel').length === 2, 'Mehrfachauswahl im Lager fehlgeschlagen');
      click('#modal [data-act="sellPick"][data-n="1e12"]');
      check(!K.state.inv.na_cl && !K.state.inv.sugar, 'Auswahl verkaufen fehlgeschlagen');
      click('#modal [data-act="tab"][data-key="market"][data-id="news"]');
      check(document.querySelector('#modal .paper .mast'), 'Marktbericht fehlt');
      K.ui.closeModal();
      // --- Pharma-Laborgeräte: Tablettenpresse, Magnetrührer, DC-Kammer
      K.state.level = 3; K.state.money = 1e5; K.ui.openModal('shop'); await wait(50);
      click('[data-act="buyTool"][data-id="tablet"]'); click('[data-act="buyUpgrade"][data-id="stirrer"]'); click('[data-act="buyUpgrade"][data-id="tlc"]');
      check(K.state.tools.tablet && K.state.upgrades.stirrer && K.state.upgrades.tlc, 'Tablettenpresse/Magnetrührer/DC-Kammer nicht kaufbar');
      K.ui.closeModal(); K.state.labLock = 0; K.state.vessel = {};
      K.state.inv.digitoxin = 2; K.state.inv.lactose = 1; K.lab.renderPanels();
      click('[data-add="digitoxin"]'); click('[data-add="lactose"]');
      click('[data-lab="run"][data-id="tablet"]'); await wait(900); // mit Magnetrührer schneller fertig
      check(K.state.known.digitab, 'Tablettieren im Labor fehlgeschlagen');
      click('[data-lab="dump"]'); click('[data-add="digitoxin"]');
      click('[data-lab="run"][data-id="tablet"]'); await wait(900);
      check(K.state.log[0] && /DC-Platte/.test(K.state.log[0].h), 'DC-Kammer gibt keinen Hinweis');
      click('[data-lab="dump"]');
      // --- Fabrik: bauen über die echte Zeiger-Schnittstelle
      K.setView('factory'); await wait(100);
      K.state.rx['distill:mash'] = 1;
      const V = K.factoryView, T = 16;
      const cv = document.getElementById('scene');
      const at = (tx, ty) => [tx * T - V.cam.x + cv.width / 2, ty * T - V.cam.y + cv.height / 2];
      const place = (type, tx, ty) => {
        click('[data-bb="group"][data-id="' + K.BUILD_GROUPS.findIndex(g => g.ids.includes(type)) + '"]');
        click('[data-bb="place"][data-id="' + type + '"]');
        const d = K.MACHINES[type], [px, py] = at(tx + d.w / 2, ty + d.h / 2);
        V.pointer('move', px, py, {}); V.pointer('down', px, py, { button: 0 }); V.pointer('up', px, py, { button: 0 });
        const m = K.factory.machineAt(tx, ty);
        if (!m || m.type !== type) errs.push('Platzieren fehlgeschlagen: ' + type);
        return m;
      };
      const pipe = (a, b) => {
        click('[data-bb="pipe"]');
        for (const m of [a, b]) { const d = K.MACHINES[m.type], [px, py] = at(m.x + d.w / 2, m.y + d.h / 2); V.pointer('down', px, py, { button: 0 }); V.pointer('up', px, py, { button: 0 }); }
        click('[data-bb="select"]');
      };
      const selectM = async m => { const d = K.MACHINES[m.type], [px, py] = at(m.x + d.w / 2, m.y + d.h / 2); V.pointer('down', px, py, { button: 0 }); V.pointer('up', px, py, { button: 0 }); await wait(120); };
      const setSel = (attr, val) => { const s = document.querySelector('#right select[data-i="' + attr + '"]'); if (!s) { errs.push('Auswahl fehlt: ' + attr); return; } s.value = val; s.dispatchEvent(new Event('change', { bubbles: true })); };
      const i1 = place('import1', 1, 1), i2 = place('import1', 1, 4), fe = place('ferment1', 5, 2), di = place('still1', 9, 2), ex = place('export1', 13, 2);
      await selectM(i1); setSel('sub', 'sugar');
      await selectM(i2); setSel('sub', 'h2o');
      await selectM(fe); setSel('rx', 'ferment:h2o+sugar+yeast');
      await selectM(di); setSel('rx', 'distill:mash');
      await selectM(ex);
      pipe(i1, fe); pipe(i2, fe); pipe(fe, di); pipe(di, ex);
      check(K.state.links.length === 4, 'Leitungen: ' + K.state.links.length + ' statt 4');
      check(fe.cat === 'yeast', 'Hefe nicht im Gärbottich');
      K.state.speed = 4;
      const m0 = K.state.stats.earned;
      await wait(6000);
      check(K.state.stats.earned > m0, 'Fabrik verdient nichts (Status: ' + [i1, i2, fe, di, ex].map(m => m.status).join(' | ') + ')');
      check(K.state.known.ethanol, 'Ethanol nicht in der Fabrik entdeckt');
      // --- Leitung mit Knickpunkten von Hand verlegen
      const tk = place('tank1', 2, 9);
      click('[data-bb="pipe"]');
      { const d = K.MACHINES[i1.type], [px, py] = at(i1.x + d.w / 2, i1.y + d.h / 2); V.pointer('down', px, py, { button: 0 }); }
      for (const [tx, ty] of [[0.5, 7.5], [5.5, 11.5]]) { const [px, py] = at(tx, ty); V.pointer('down', px, py, { button: 0 }); }
      { const [px, py] = at(tk.x + 0.5, tk.y + 0.5); V.pointer('down', px, py, { button: 0 }); }
      click('[data-bb="select"]');
      const manual = K.state.links.find(l => l.to === tk.id);
      check(manual && manual.via && manual.via.length === 2, 'Leitung mit Knickpunkten wurde nicht angelegt');
      // --- Pharma-Gruppe: Pillenmaschine setzen, Inspektor zeigt die Bauart
      const pm = place('pillmachine', 5, 11);
      if (pm) { await selectM(pm); check(/Bauart/.test(document.getElementById('right').textContent), 'Inspektor zeigt keine Bauart'); }
      // --- Nacht, Erfolge, Großkunde
      K.state.time = K.DAY_LENGTH * 0.75; await wait(300);
      check(K.daylight().dark > 0.9, 'Nacht wird nicht dunkel');
      K.game.checkAchievements();
      check(K.state.ach.first && K.state.ach.m1, 'Erfolge werden nicht vergeben');
      K.game.sell('ethanol', 10); // der erste Großkunde will 10 Ethanol (evtl. hat die Fabrik schon geliefert)
      check(K.state.story.i >= 1, 'Großkunde wurde nicht beliefert');
      K.state.time = 0;
      // --- Explosion in der Fabrik
      await selectM(fe);
      K.factory.explode(di, 'Selbsttest');
      await wait(400);
      check(!K.state.machines.includes(di), 'Explosion entfernt Maschine nicht');
      // --- Chipfabrik: Reinraum bauen, Maschine über die Oberfläche setzen, Fab-Rezept ist wählbar
      K.state.level = 4; K.state.money = 1e7; K.setView('fab'); await wait(300);
      click('[data-i="fabbuy"]'); await wait(300);
      check(K.state.fab.owned, 'Reinraum lässt sich nicht bauen');
      click('[data-bb="group"][data-id="2"]'); click('[data-bb="place"][data-id="etch1"]');
      { const FV = K.fabView, d = K.MACHINES.etch1, px = (2 + d.w / 2) * T - FV.cam.x + cv.width / 2, py = (2 + d.h / 2) * T - FV.cam.y + cv.height / 2; FV.pointer('move', px, py, {}); FV.pointer('down', px, py, { button: 0 }); FV.pointer('up', px, py, { button: 0 }); }
      await wait(300);
      check(K.factory.machineAt(2, 2, 'fab'), 'Nassbank im Reinraum nicht platziert');
      check(document.querySelector('#right select[data-i="rx"] option[value="etch:sc1+sc2+wafer"]'), 'Fab-Rezept fehlt in der Auswahl');
      check(!K.factory.machineAt(2, 2, 'main') || K.factory.machineAt(2, 2, 'main').site !== 'fab', 'Standorte vermischt');
      K.setView('lab'); await wait(200); K.setView('factory'); await wait(200);
    } catch (e) { errs.push('Ausnahme: ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
    console.log('SELFTEST ' + (errs.length ? 'FEHLER: ' + errs.join(' ;; ') : 'OK'));
    document.title = 'SELFTEST ' + (errs.length ? 'FEHLER' : 'OK');
  })();
})(KAT);
