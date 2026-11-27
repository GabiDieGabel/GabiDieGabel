// KATalyst – HUD, Toasts, Tooltips, Modals (Shop, Journal, Markt, Menü), Ziele
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const SUBS = K.SUBS, G = K.game;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ico = id => `<img class="ico" src="${K.gfx.subIcon(id)}" alt="">`;
  /** Pixel-Icon der Oberfläche (Namen: K.gfx.ICONS). KEINE Emojis verwenden – immer pic(). */
  const pic = (name, cls) => `<img class="pi${cls ? ' ' + cls : ''}" src="${K.gfx.icon(name)}" alt="">`;
  /** Ersetzt Platzhalter [[name]] in gespeichertem HTML (Laborjournal) durch Icons. */
  const pics = html => html.replace(/\[\[(\w+)\]\]/g, (_, n) => pic(n));
  let modal = null, modalTab = {}, incomeEma = 0, lastEarned = null;
  let picked = []; // Markt › Lager: angewählte Stoffe (Reihenfolge der Auswahl, wird nicht gespeichert)

  const GOALS = [
    { t: 'Willkommen im Garagenlabor! Klicke links auf zwei Stoffe (z. B. <b>Zucker</b>), dann rechts auf <b>Erhitzen</b>.', done: st => Object.keys(st.rx).length > 0 || st.stats.booms > 0 },
    { t: 'Kaufe rechts den <b>Gärballon</b> und vergäre <b>Zucker + Wasser + Hefe</b>.', done: st => st.known.mash },
    { t: 'Kaufe die <b>Destille</b> und destilliere die <b>Maische</b>. Verkaufe Produkte im <b>Markt</b>.', done: st => st.known.ethanol },
    { t: 'Ab in die <b>Fabrik</b>: Baue Laderampen (Zucker, Wasser) → Gärbottich → Brennblase → Verkaufsrampe und verbinde sie mit <b>Leitungen</b>.', done: st => st.machines.some(m => m.type.startsWith('export')) && st.links.length >= 3 },
    { t: 'Kaufe das <b>Elektrolyse-Set</b> und setze <b>Kochsalz + Wasser</b> unter Strom.', done: st => st.known.naoh },
    { t: 'Experimentiere frei! Säuren + Basen, Metalle + Säuren, Dinge anzünden … Tipp: Im <b>Shop</b> gibt es Forschungshinweise.', done: st => st.level >= 2 },
    { t: 'Neue Rohstoffe und Geräte sind freigeschaltet. Stelle <b>Schwefelsäure</b> her (Schwefel verbrennen → mit Sauerstoff und Katalysator → in Wasser).', done: st => st.known.h2so4 },
    { t: 'Erreiche Stufe 3, um <b>Rohöl, Erdgas und den Autoklaven</b> freizuschalten.', done: st => st.level >= 3 },
    { t: 'Brot aus Luft: Stelle <b>Ammoniak</b> her (Stickstoff + Wasserstoff, Druck, Eisen).', done: st => st.known.nh3 },
    { t: 'Baue dein Werk aus. Achte auf <b>Kühlung</b> und <b>Abgase</b> – und stelle ein Medikament her.', done: st => Object.keys(st.known).some(id => SUBS[id] && SUBS[id].cat === 'pharma') },
    { t: 'Erforsche die <b>Biotechnologie</b>: Penicillin, Insulin, Antikörper, mRNA …', done: st => st.known.vaccine },
    { t: 'Du hast einen Weltkonzern aufgebaut. Die Katzen sind stolz auf dich. Entdecke alle Stoffe!', done: () => false }
  ];

  const U = K.ui = {
    $, esc, ico, pic, pics,
    init() {
      $('#btn-menu').innerHTML = pic('menu'); $('.modal-close').innerHTML = pic('cross');
      document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => {
        K.sfx('blip');
        if (b.dataset.view) { U.closeModal(); K.setView(b.dataset.view); } else U.openModal(b.dataset.modal);
      }));
      $('.modal-close').addEventListener('click', U.closeModal);
      $('#modal').addEventListener('mousedown', e => { if (e.target.id === 'modal') U.closeModal(); });
      $('#modal').addEventListener('click', onModalClick);
      $('#btn-mute').addEventListener('click', () => { K.state.muted = !K.state.muted; U.hud(); });
      $('#btn-music').addEventListener('click', () => { K.state.music = !K.state.music; U.hud(); });
      $('#btn-speed').addEventListener('click', () => { K.state.speed = K.state.speed === 1 ? 2 : K.state.speed === 2 ? 4 : 1; U.hud(); });
      $('#btn-menu').addEventListener('click', () => U.openModal('menu'));
      window.addEventListener('resize', () => U.fitHud());
      window.addEventListener('keydown', e => { if (e.key === 'Escape' && modal) U.closeModal(); });
      // Tooltips für alles mit data-sub
      document.addEventListener('mousemove', e => {
        const el = e.target.closest && e.target.closest('[data-tip]');
        const tip = $('#tip');
        if (!el) { tip.classList.add('hidden'); return; }
        const s = SUBS[el.dataset.tip];
        if (s) {
          const f = G.demandMult(s.id), mk = !G.offered(s.id) ? '<div class="accent">ausgelistet – wird nicht verkauft</div>' : f > 1.001 ? `<div class="good">heute gefragt: +${Math.round((f - 1) * 100)} %</div>` : f < 0.999 ? `<div class="bad">Überangebot: −${Math.round((1 - f) * 100)} %</div>` : '';
          tip.innerHTML = `<div>${esc(s.name)} <span class="f">${esc(s.formula)}</span></div><div class="gold">Wert: ${K.fmt(G.price(s.id))} $${s.buy !== undefined ? ' · Einkauf: ' + K.fmt(s.buy) + ' $' : ''}</div>` + mk + (s.d ? `<div class="d">${esc(s.d)}</div>` : '') + tagLine(s);
        }
        else tip.innerHTML = esc(el.dataset.tip);
        tip.classList.remove('hidden');
        const w = tip.offsetWidth, h = tip.offsetHeight;
        tip.style.left = Math.min(window.innerWidth - w - 6, e.clientX + 14) + 'px';
        tip.style.top = Math.min(window.innerHeight - h - 6, e.clientY + 14) + 'px';
      });
      K.on('toast', t => U.toast((t.icon ? pic(t.icon) + ' ' : '') + esc(t.text), t.kind));
      K.on('discover', d => { U.toast(`<img src="${K.gfx.subIcon(d.sub.id)}"><div><div class="h">NEU ENTDECKT!</div>${esc(d.sub.name)} <span class="accent">${esc(d.sub.formula)}</span><br><span class="gold">+${K.fmt(d.bonus)} $ Patentprämie</span></div>`, 'discover', 4500); K.sfx('discover'); });
      K.on('levelup', L => { U.toast(`${pic('star')} Stufe ${L.n}: ${esc(L.name)} ${pic('star')}<br><span style="font-size:18px">Neue Rohstoffe, Geräte und Maschinen freigeschaltet!</span>`, 'level', 7000); K.sfx('level'); K.refreshPanels(); });
      K.on('achievement', a => { U.toast(`${pic('trophy', 'big')}<div><div class="h">ERFOLG!</div>${esc(a.name)}<br><span class="dim">${esc(a.d)}</span><br><span class="gold">+${K.fmt(a.reward)} $</span></div>`, 'discover', 6000); K.sfx('trophy'); });
      K.on('story', s => {
        U.toast(`${ico(s.done.icon)}<div><div class="h">GROSSKUNDE BELIEFERT!</div>${esc(s.done.client)} ist begeistert.<br><span class="gold">+${K.fmt(s.reward)} $ Prämie</span>${s.done.gift ? '<br>' + esc(s.done.gift) : ''}</div>`, 'discover', 9000);
        K.sfx('level');
        if (s.next) setTimeout(() => U.toast(`${pic('arrow')} Neuer Großkunde: <span class="gold">${esc(s.next.client)}</span> – siehe Markt.`, 'good', 7000), 2500);
        K.refreshPanels();
      });
      K.on('recall', r => { U.toast(`${pic('warn', 'big')}<div><div class="h">CHARGENRÜCKRUF!</div>Unreine Ware ist aufgeflogen und muss zurückgeholt werden.<br><span class="bad">−${K.fmt(r.fine)} $</span><br><span class="dim">Reinigungsstufe und Prüflabor einbauen!</span></div>`, 'discover', 9000); K.sfx('error'); });
      K.on('market', () => {
        const n = G.marketNews();
        U.toast(`${pic('news', 'big')}<div><div class="h">MARKTBERICHT</div>${esc(n.boom || n.hot)}<br><span class="dim">Details im Markt.</span></div>`, 'discover', 6000);
      });
      K.on('newcat', c => { setTimeout(() => { U.toast(`${pic('paw')} Eine Katze ist zugelaufen! Sie heißt <span class="gold">${esc(c.name)}</span>.`, 'good', 6000); K.sfx('meow'); }, 1500); });
    },
    toast(html, kind, ms) {
      const el = document.createElement('div');
      el.className = 'toast ' + (kind || 'info');
      el.innerHTML = html;
      const box = $('#toasts');
      box.appendChild(el);
      while (box.children.length > 6) box.removeChild(box.firstChild);
      setTimeout(() => el.remove(), ms || 3500);
    },
    hud(dt) {
      const st = K.state;
      $('#hud-money').textContent = K.fmt(st.money) + ' $';
      if (lastEarned !== null && dt) incomeEma += ((st.stats.earned - lastEarned) / dt - incomeEma) * Math.min(1, dt / 3);
      lastEarned = st.stats.earned;
      $('#hud-income').textContent = incomeEma > 0.05 ? '+' + K.fmt(incomeEma) + ' $/s' : '';
      const L = K.LEVELS[st.level - 1], N = G.nextLevel(), n = G.discoveredCount();
      const el = $('#hud-level');
      el.querySelector('.level-name').textContent = 'Stufe ' + L.n + ' · ' + L.name;
      el.querySelector('.bar i').style.width = (N ? Math.min(100, (n - L.need) / (N.need - L.need) * 100) : 100) + '%';
      el.querySelector('.level-count').textContent = N ? `${n} / ${N.need} Stoffe entdeckt` : `${n} / ${G.totalDiscoverable()} Stoffe entdeckt`;
      const mi = st.muted ? 'speakeroff' : 'speaker', mb = $('#btn-mute'); if (mb.dataset.i !== mi) { mb.dataset.i = mi; mb.innerHTML = pic(mi); }
      const mu = st.music ? 'note' : 'mute', mc = $('#btn-music'); if (mc.dataset.i !== mu) { mc.dataset.i = mu; mc.innerHTML = pic(mu); }
      mc.classList.toggle('on', !!st.music);
      const dl = K.daylight(), ck = (dl.dark > 0.5 ? 'moon' : 'sun') + '|' + dl.day + '|' + dl.hour, ce = $('#hud-clock');
      if (ce.dataset.k !== ck) { ce.dataset.k = ck; ce.innerHTML = pic(dl.dark > 0.5 ? 'moon' : 'sun') + '<span class="ck-day">Tag ' + dl.day + ' ·&nbsp;</span>' + String(dl.hour).padStart(2, '0') + ' Uhr'; }
      $('#btn-mute').classList.toggle('on', !st.muted);
      $('#btn-speed').textContent = st.speed + '×';
      document.querySelectorAll('#tabs button[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === K.view));
      while (st.tutorial < GOALS.length - 1 && GOALS[st.tutorial].done(st)) st.tutorial++;
      const g = $('#goal'), txt = pic('arrow') + ' ' + GOALS[st.tutorial].t;
      if (g.dataset.t !== txt) { g.dataset.t = txt; g.innerHTML = txt; K.resize && K.resize(); }
      U.fitHud();
    },
    /** Kopfzeile stufenweise verdichten (c1 … c4), bis sie in die Fensterbreite passt; c4 = zweizeilig als letzte Stufe. */
    fitHud() {
      const h = $('#hud'); if (!h) return;
      let c = +(h.dataset.c || 0);
      const set = v => { c = v; h.dataset.c = v; for (let i = 1; i <= 4; i++) h.classList.toggle('c' + i, i <= v); };
      const over = () => h.scrollWidth > h.clientWidth + 1;
      while (c < 4 && over()) set(c + 1);
      while (c > 0) { set(c - 1); if (over()) { set(c + 1); break; } }
    },
    openModal(name) { modal = name; $('#modal').classList.remove('hidden'); U.renderModal(); },
    closeModal() { modal = null; $('#modal').classList.add('hidden'); },
    modalOpen: () => !!modal,
    renderModal() {
      if (!modal) return;
      const body = $('#modal .modal-body');
      const sc = body.querySelector('.scroll'), top = sc ? sc.scrollTop : 0;
      body.innerHTML = RENDER[modal]();
      const sc2 = body.querySelector('.scroll'); if (sc2) sc2.scrollTop = top;
    }
  };

  function tagLine(s) {
    const names = { acid: 'Säure', base: 'Base', toxic: 'giftig', explosive: 'explosiv', fuel: 'brennbar', oxidizer: 'brandfördernd', culture: 'lebende Kultur', protein: 'hitzeempfindlich', catalyst: 'Katalysator', waste: 'Abfall', shock: 'stoßempfindlich', drug: 'Arznei' };
    const t = s.tags.filter(x => names[x]).map(x => names[x]);
    return t.length ? `<div class="bad">${t.join(' · ')}</div>` : '';
  }

  const tabs = (key, list) => {
    modalTab[key] = modalTab[key] || list[0][0];
    return '<div class="subtabs">' + list.map(([id, name]) => `<button data-act="tab" data-key="${key}" data-id="${id}" class="${modalTab[key] === id ? 'on' : ''}">${name}</button>`).join('') + '</div>';
  };

  // ------------------------------------------------------------ Markt (Reiter: Marktbericht, Sortiment, Lager, Umsatz)
  const catName = c => K.CATEGORIES[c] || c;
  const byName = (a, b) => SUBS[a].name.localeCompare(SUBS[b].name);
  /** Alles, was man verkaufen kann: bekannte Stoffe mit positivem Wert (Abfälle gehen immer in die Entsorgung). */
  const sellable = () => Object.keys(K.state.known).filter(id => SUBS[id] && SUBS[id].value > 0);
  /** Trendpfeil aus dem Marktbericht (leer bei normaler Nachfrage). */
  function trend(id) {
    const f = G.demandMult(id);
    if (f > 1.001) return `<span class="trend good">${pic('trendup')}+${Math.round((f - 1) * 100)} %</span>`;
    if (f < 0.999) return `<span class="trend bad">${pic('trenddown')}−${Math.round((1 - f) * 100)} %</span>`;
    return '<span class="trend"></span>';
  }
  const offerBtn = id => G.offered(id)
    ? `<button class="mini sw good" data-act="offer" data-id="${id}" data-tip="Wird verkauft. Klicken zum Auslisten.">${pic('check')} im Angebot</button>`
    : `<button class="mini sw" data-act="offer" data-id="${id}" data-tip="Wird nicht verkauft – Verkaufsrampen lagern es ein. Klicken zum Anbieten.">${pic('tagoff')} ausgelistet</button>`;
  /** Lagerbestand (ab 1 Einheit), nach Branche und Name sortiert. */
  function stockIds(st) {
    const cats = Object.keys(K.CATEGORIES), ci = id => { const i = cats.indexOf(SUBS[id].cat); return i < 0 ? 99 : i; };
    return Object.keys(st.inv).filter(id => SUBS[id] && st.inv[id] >= 1).sort((a, b) => ci(a) - ci(b) || byName(a, b));
  }
  /** Kurze Mengenangabe für die Inventarfelder. */
  const qty = n => { n = Math.floor(n); return n < 1e4 ? String(n) : n < 1e6 ? Math.floor(n / 1e3) + 'k' : n < 1e9 ? Math.floor(n / 1e6) + 'M' : Math.floor(n / 1e9) + 'G'; };
  const money = v => v >= 0 ? '+' + K.fmt(v) + ' $' : '−' + K.fmt(-v) + ' $';
  /** Verkaufstheke über dem Inventar: zeigt die angewählten Stoffe und verkauft sie. */
  function counter(st) {
    picked = picked.filter(id => SUBS[id] && (st.inv[id] || 0) >= 1);
    const ids = stockIds(st);
    let worth = 0;
    for (const id of ids) if (G.offered(id) && SUBS[id].value > 0) worth += G.price(id) * Math.floor(st.inv[id]);
    let h = '<div class="counter">';
    if (!picked.length) h += `<div class="ct-row">${pic('coin', 'big')}<div><div class="t">Verkaufstheke</div><div class="dim">Klicke unten auf die Symbole der Stoffe, die du verkaufen willst – gern auch mehrere.</div></div></div>`;
    else if (picked.length === 1) {
      const id = picked[0], s = SUBS[id], n = Math.floor(st.inv[id]), p = G.price(id), sat = Math.round(G.saturation(id) * 100);
      h += `<div class="ct-row"><img class="big" src="${K.gfx.subIcon(id)}" alt="" data-tip="${id}"><div style="flex:1;min-width:0"><div class="t">${esc(s.name)} <span class="f">${esc(s.formula)}</span></div>` +
        `<div><span class="accent">${K.fmt(n)} im Lager</span> · <span class="gold">${K.fmt(p)} $</span> pro Stück${s.value > 0 ? ` · <span class="${sat < 70 ? 'bad' : 'dim'}">Marktpreis ${sat} %</span>` : ''} ${trend(id)}</div></div>` +
        (G.offered(id)
          ? '<div class="ct-btns">' + [1, 10].filter(k => k < n).map(k => `<button class="good" data-act="sellPick" data-n="${k}">${k} verkaufen <span class="gold">${money(p * k)}</span></button>`).join('') + `<button class="good" data-act="sellPick" data-n="1e12">Alle ${K.fmt(n)} verkaufen <span class="gold">${money(p * n)}</span></button></div>`
          : `<div class="ct-btns"><span class="accent">ausgelistet – wird nicht verkauft</span>${offerBtn(id)}</div>`) + '</div>';
    } else {
      const on = picked.filter(id => G.offered(id)), off = picked.length - on.length;
      const sum = k => on.reduce((a, id) => a + G.price(id) * Math.min(k, Math.floor(st.inv[id])), 0);
      h += `<div class="ct-row"><div class="ct-icons">${picked.map(id => `<span data-tip="${id}" class="${G.offered(id) ? '' : 'unl'}">${ico(id)}</span>`).join('')}</div>` +
        `<div style="flex:1"><div class="t">${picked.length} Stoffe angewählt</div>${off ? `<div class="accent">${off} davon ausgelistet – ${off > 1 ? 'bleiben' : 'bleibt'} im Lager</div>` : ''}</div>` +
        `<div class="ct-btns"><button class="good" data-act="sellPick" data-n="1" ${on.length ? '' : 'disabled'}>je 1 <span class="gold">${money(sum(1))}</span></button><button class="good" data-act="sellPick" data-n="10" ${on.length ? '' : 'disabled'}>je 10 <span class="gold">${money(sum(10))}</span></button><button class="good" data-act="sellPick" data-n="1e12" ${on.length ? '' : 'disabled'}>Alles verkaufen <span class="gold">${money(sum(1e12))}</span></button></div></div>`;
    }
    return h + `<div class="ct-tools"><span class="dim">Lagerwert zu heutigen Preisen</span><span class="gold">${K.fmt(worth)} $</span><span style="flex:1"></span>` +
      (ids.length ? '<button class="mini" data-act="pickAll">Alles Angebotene anwählen</button>' : '') + (picked.length ? '<button class="mini" data-act="unpick">Auswahl aufheben</button>' : '') + '</div></div>';
  }

  const MARKET = {
    news(st) {
      const d = st.demand, n = G.marketNews(), pct = f => Math.round(Math.abs(f - 1) * 100);
      let h = '<div class="paper"><div class="mast">KATALYST-KURIER<span>' + (d.hot.length ? 'Tag ' + (d.day + 1) + ' · Marktbericht' : 'Marktbericht') + '</span></div>';
      if (!d.hot.length) h += '<div class="pad dim">Noch ist es ruhig. Sobald du eigene Produkte herstellst, steht hier jeden Morgen, was gefragt ist.</div>';
      else {
        if (d.boom) h += `<div class="hl">${pic('trendup', 'big')}<div><div class="t">${esc(n.boom)}</div><div class="good">${esc(catName(d.boom))}: alle Preise +${pct(K.MARKET.boom)} %</div></div></div>`;
        if (d.slump) h += `<div class="hl">${pic('trenddown', 'big')}<div><div class="t">${esc(n.slump)}</div><div class="bad">${esc(catName(d.slump))}: alle Preise −${pct(K.MARKET.slump)} %</div></div></div>`;
        h += `<div class="hl">${pic('star', 'big')}<div style="flex:1"><div class="t">${esc(n.hot)}:</div>`;
        for (const id of d.hot) {
          const have = Math.floor(st.inv[id] || 0);
          h += `<div class="row" style="cursor:default" data-tip="${id}">${ico(id)}<span class="nm">${esc(SUBS[id].name)}</span><span class="pr">${K.fmt(G.price(id))} $</span>${trend(id)}` +
            (have && G.offered(id) ? `<button class="mini" data-act="sell" data-id="${id}" data-n="1e12">${K.fmt(have)} verkaufen</button>` : '') + '</div>';
        }
        h += '</div></div><div class="foot">Der nächste Bericht erscheint morgen früh um 6 Uhr.</div>';
      }
      h += '</div>';
      const s = G.storyCurrent();
      if (s) {
        h += `<h3>Großkunde ${st.story.i + 1} / ${K.STORY.length}</h3><div class="story">${ico(s.icon)}<div style="flex:1"><div class="t">${esc(s.client)} <span class="dim">· ${esc(s.place)}</span></div><div class="q">„${esc(s.text)}“</div>`;
        for (const id in s.need) { const got = st.story.prog[id] || 0; h += `<div class="buf" data-tip="${id}">${ico(id)}<span style="width:150px;overflow:hidden;white-space:nowrap">${esc(SUBS[id].name)}</span><div class="meter ${got >= s.need[id] ? 'hp' : ''}"><i style="width:${Math.min(100, got / s.need[id] * 100)}%"></i></div><span style="min-width:90px">${K.fmt(Math.floor(got))} / ${K.fmt(s.need[id])}</span></div>`; }
        const off = Object.keys(s.need).filter(id => !G.offered(id));
        if (off.length) h += `<div class="gold">${pic('warn')} Ausgelistet: ${off.map(id => esc(SUBS[id].name)).join(', ')} – so kann nichts geliefert werden (Reiter Sortiment).</div>`;
        h += `<div class="gold">Prämie: ${K.fmt(G.storyReward(s))} $${s.cat ? ' · und eine Überraschung' : ''}</div><div class="d dim">Geliefert wird automatisch bei jedem Verkauf – aus dem Lager oder direkt aus der Fabrik.</div></div></div>`;
      } else h += `<h3>Großkunden</h3><div class="pad good">${pic('trophy')} Du hast alle Großkunden beliefert. Die ganze Stadt – und der Mond – danken dir.</div>`;
      h += '<h3>Aufträge</h3><div class="grid">';
      st.contracts.forEach((c, i) => {
        const s = SUBS[c.sub];
        h += `<div class="card" data-tip="${s.id}">${ico(s.id)}<div style="flex:1"><div class="t">${K.fmt(c.qty)} × ${esc(s.name)}</div><div class="meter"><i style="width:${(1 - c.left / c.qty) * 100}%"></i></div><div class="gold">Prämie: ${K.fmt(c.reward)} $ ${trend(c.sub)}</div><div class="d">Wird beim Verkaufen automatisch beliefert.</div>` +
          `<button class="mini" data-act="decline" data-id="${i}" data-tip="Auftrag ablehnen – dafür kommt ein anderer. Schon Geliefertes zählt nicht mehr.">Ablehnen</button></div></div>`;
      });
      h += '</div>';
      if (!st.contracts.length) h += '<div class="pad dim">Gerade keine Aufträge. Neue gibt es für eigene Produkte, die im Sortiment sind.</div>';
      return h;
    },
    range(st, pool) {
      const filt = modalTab.mrange || 'all', story = G.storyCurrent();
      let h = '<div class="pad dim">Hier legst du fest, was du überhaupt verkaufst. <span class="accent">Ausgelistete</span> Stoffe nehmen die Verkaufsrampen nicht zum Verkauf an, sondern lagern sie ein – praktisch für Zwischenprodukte und Katalysatoren, die du selbst brauchst. Dafür gibt es keine Aufträge und keine Meldungen im Marktbericht. Abfälle gehen immer in die Entsorgung.</div>' +
        `<div class="btnrow"><button data-act="offerAll" data-id="all">${pic('check')} Alles anbieten</button><button data-act="offerAll" data-id="raw" data-tip="Zugekaufte Rohstoffe bringen beim Verkauf nur den halben Einkaufspreis.">${pic('tagoff')} Rohstoffe auslisten</button><button data-act="offerAll" data-id="catalyst" data-tip="Katalysatoren und Kulturen brauchst du für die Maschinen.">${pic('tagoff')} Katalysatoren auslisten</button></div>` +
        tabs('mrange', [['all', 'Alle'], ['on', 'Im Angebot'], ['off', 'Ausgelistet']]);
      const cats = Object.keys(K.CATEGORIES);
      for (const id of pool) if (!cats.includes(SUBS[id].cat)) cats.push(SUBS[id].cat);
      let shown = 0;
      for (const cat of cats) {
        const all = pool.filter(id => SUBS[id].cat === cat).sort(byName);
        if (!all.length) continue;
        const ids = all.filter(id => filt === 'all' || (filt === 'on') === G.offered(id));
        if (!ids.length) continue;
        shown += ids.length;
        h += `<div class="cathead"><h3>${esc(catName(cat))} · ${all.filter(G.offered).length} / ${all.length} im Angebot</h3><button class="mini" data-act="offerCat" data-id="${cat}" data-on="1">alle an</button><button class="mini" data-act="offerCat" data-id="${cat}" data-on="0">alle aus</button></div>`;
        for (const id of ids) {
          const s = SUBS[id], on = G.offered(id), wait = story && story.need[id] && !on;
          h += `<div class="row${on ? '' : ' unl'}" style="cursor:default" data-tip="${id}">${ico(id)}<span class="nm">${esc(s.name)}${s.buy !== undefined ? ' <span class="dim">· Rohstoff</span>' : ''}${wait ? ' <span class="gold">· Großkunde wartet!</span>' : ''}</span><span class="pr">${K.fmt(G.price(id))} $</span>${trend(id)}${offerBtn(id)}</div>`;
        }
      }
      if (!shown) h += '<div class="pad dim">' + (filt === 'off' ? 'Nichts ausgelistet – alles Bekannte wird verkauft.' : 'Noch nichts zum Verkaufen bekannt.') + '</div>';
      return h;
    },
    /** Lager als Inventar: ein Feld pro Stoff mit Pixel-Symbol und Menge; anklicken = anwählen (mehrere möglich). */
    stock(st) {
      const ids = stockIds(st);
      if (!ids.length) return '<div class="pad dim">Das Lager ist leer. Im Labor „Einlagern“ oder in der Fabrik eine Verkaufsrampe auf „Einlagern“ stellen.</div>';
      let h = '', cat = null;
      for (const id of ids) {
        if (SUBS[id].cat !== cat) { h += (cat === null ? '' : '</div>') + `<h3>${esc(catName(SUBS[id].cat))}</h3><div class="slots">`; cat = SUBS[id].cat; }
        const f = G.demandMult(id), on = G.offered(id);
        const mark = !on ? pic('tagoff', 'mark') : f > 1.001 ? pic('trendup', 'mark') : f < 0.999 ? pic('trenddown', 'mark') : '';
        h += `<button class="slot${picked.includes(id) ? ' sel' : ''}${on ? '' : ' unl'}" data-act="pick" data-id="${id}" data-tip="${id}"><img src="${K.gfx.subIcon(id)}" alt="">${mark}<span class="n">${qty(st.inv[id])}</span></button>`;
      }
      return h + '</div><div class="pad dim">Klick auf ein Symbol wählt den Stoff an, ein zweiter Klick wieder ab – du kannst mehrere auf einmal verkaufen. Kleine Zeichen oben links: grüner Pfeil = heute gefragt, roter Pfeil = Überangebot, durchgestrichenes Schild = ausgelistet.<br><br>Die Prozentzahl an der Theke zeigt die Marktsättigung: Wer den Markt mit einem Produkt überschwemmt, drückt den Preis – er erholt sich mit der Zeit. Vielfalt lohnt sich! Abfälle kosten Entsorgungsgebühr.<br><br><span class="accent">Qualität:</span> Die Fabrik verkauft je nach Reinheit: hochreine Ware bringt bis zu 30 % mehr. Arzneien müssen hochrein, Lebensmittel mindestens rein sein – sonst gibt es Abschläge und es droht ein Chargenrückruf. Verkäufe aus dem Labor-Lager sind davon nicht betroffen.</div>';
    },
    sales(st) {
      const s = st.sales, ids = Object.keys(s.by).filter(id => SUBS[id]).sort((a, b) => s.by[b] - s.by[a]);
      const days = s.hist.concat([{ day: s.day, sum: s.sum, top: ids[0], today: true }]), max = Math.max(1, ...days.map(x => x.sum));
      let h = `<div class="kv big"><span>Umsatz heute (Tag ${s.day + 1})</span><span class="gold">${K.fmt(s.sum)} $</span></div>`;
      h += '<h3>Die letzten Tage</h3><div class="days">' + days.map(x => `<div class="col${x.today ? ' today' : ''}"><span class="v">${K.fmt(x.sum)}</span><div class="bar" style="height:${Math.max(4, Math.round(x.sum / max * 90))}px"></div><span class="l">${x.today ? 'heute' : 'Tag ' + (x.day + 1)}</span>` +
        (x.top && SUBS[x.top] ? `<span data-tip="${x.top}">${ico(x.top)}</span>` : '<span class="ico"></span>') + '</div>').join('') + '</div>';
      if (days.length < 2) h += '<div class="pad dim">Jeden Morgen um 6 Uhr wird der Tag abgerechnet. Unter jedem Balken steht der Bestseller des Tages.</div>';
      h += '<h3>Bestseller heute</h3>';
      if (!ids.length) h += '<div class="pad dim">Heute wurde noch nichts verkauft.</div>';
      const top = s.by[ids[0]] || 1;
      for (const id of ids.slice(0, 12)) h += `<div class="buf" data-tip="${id}">${ico(id)}<span class="nm">${esc(SUBS[id].name)}</span><div class="meter hp"><i style="width:${s.by[id] / top * 100}%"></i></div><span>${K.fmt(s.by[id])} $</span></div>`;
      if (ids.length > 12) h += `<div class="pad dim">… und ${ids.length - 12} weitere Produkte</div>`;
      return h + `<div class="kv" style="margin-top:8px"><span>Gesamterlös seit Spielbeginn</span><span class="gold">${K.fmt(st.stats.earned)} $</span></div>`;
    }
  };

  const RENDER = {
    shop() {
      const st = K.state;
      let h = '<h2>SHOP</h2><div class="scroll"><h3>Laborgeräte</h3><div class="grid">';
      for (const t of K.LAB_TOOLS) {
        if (!t.cost) continue;
        const own = st.tools[t.id], locked = t.tier > st.level;
        h += `<div class="card">${pic(t.id, 'big')}<div><div class="t">${K.PROCS[t.id].name}</div><div class="d">${esc(t.d)}</div>` +
          (own ? '<div class="good">' + pic('check') + ' vorhanden</div>' : locked ? `<div class="dim">ab Stufe ${t.tier}</div>` : `<button class="good" data-act="buyTool" data-id="${t.id}" ${st.money < t.cost ? 'disabled' : ''}>Kaufen · ${K.fmt(t.cost)} $</button>`) + '</div></div>';
      }
      h += '</div><h3>Labor-Ausbau</h3><div class="grid">';
      for (const u of K.LAB_UPGRADES) {
        const own = st.upgrades[u.id], locked = u.tier > st.level || (u.req && !st.upgrades[u.req]);
        h += `<div class="card">${u.icon ? pic(u.icon, 'big') : ''}<div><div class="t">${esc(u.name)}</div><div class="d">${esc(u.d)}</div>` +
          (own ? '<div class="good">' + pic('check') + ' vorhanden</div>' : locked ? `<div class="dim">${u.tier > st.level ? 'ab Stufe ' + u.tier : 'benötigt Vorgänger'}</div>` : `<button class="good" data-act="buyUpgrade" data-id="${u.id}" ${st.money < u.cost ? 'disabled' : ''}>Kaufen · ${K.fmt(u.cost)} $</button>`) + '</div></div>';
      }
      const hc = G.hintCost(), land = K.LAND[st.land + 1], cur = K.LAND[st.land];
      h += `</div><h3>Forschung</h3><div class="grid"><div class="card">${pic('book', 'big')}<div><div class="t">Fachzeitschrift lesen</div><div class="d">Verrät Zutaten und Methode einer Reaktion, die du noch nicht kennst. Landet im Journal unter „Ideen“.</div><button class="good" data-act="hint" ${st.money < hc ? 'disabled' : ''}>Hinweis kaufen · ${K.fmt(hc)} $</button></div></div></div>`;
      h += `<h3>Werksgelände</h3><div class="grid"><div class="card">${pic('land', 'big')}<div><div class="t">Grundstück: ${cur[0]} × ${cur[1]} Felder</div>` +
        (land ? `<div class="d">Erweitern auf ${land[0]} × ${land[1]} Felder.</div><button class="good" data-act="land" ${st.money < land[2] ? 'disabled' : ''}>Erweitern · ${K.fmt(land[2])} $</button>` : '<div class="good">Maximale Größe erreicht.</div>') + '</div></div></div></div>';
      return h;
    },
    journal() {
      const st = K.state;
      let h = '<h2>LABORJOURNAL</h2>' + tabs('journal', [['subs', 'Stoffe'], ['rx', 'Reaktionen'], ['hints', 'Ideen (' + Object.keys(st.hints).length + ')']]) + '<div class="scroll">';
      const tab = modalTab.journal;
      if (tab === 'subs') {
        for (const cat in K.CATEGORIES) {
          const all = Object.values(SUBS).filter(s => s.cat === cat), known = all.filter(s => st.known[s.id]);
          if (!all.length) continue;
          h += `<h3>${K.CATEGORIES[cat]} · ${known.length} / ${all.length}</h3><div class="grid">`;
          for (const s of known.sort((a, b) => a.name.localeCompare(b.name)))
            h += `<div class="card" data-tip="${s.id}">${ico(s.id)}<div><div class="t">${esc(s.name)}</div><div class="f">${esc(s.formula)}</div><div class="gold">${K.fmt(s.value)} $</div></div></div>`;
          if (known.length < all.length) h += `<div class="card unknown"><div><div class="t">??? × ${all.length - known.length}</div><div class="d">noch unentdeckt</div></div></div>`;
          h += '</div>';
        }
      } else if (tab === 'rx') {
        const list = Object.keys(st.rx).map(id => K.chem.byId(id)).filter(Boolean);
        if (!list.length) h += '<div class="pad dim">Noch keine Reaktion entdeckt. Ab ins Labor!</div>';
        for (const p in K.PROCS) {
          const sub = list.filter(r => r.proc === p);
          if (!sub.length) continue;
          h += `<h3>${pic(p)} ${K.PROCS[p].name} · ${sub.length}</h3><div class="log">`;
          for (const r of sub) h += `<div class="e"><span class="eq">${esc(K.rxText(r))}</span>${r.name ? ' <span class="dim">– ' + esc(r.name) + '</span>' : ''}${r.boom ? ' <span class="bad">' + pic('warn') + ' explosiv</span>' : ''}${r.q >= 3 ? ' <span class="bad">' + pic('hot') + ' stark exotherm</span>' : ''}</div>`;
          h += '</div>';
        }
      } else {
        const list = Object.keys(st.hints).map(id => K.chem.byId(id)).filter(Boolean);
        h += '<div class="pad dim">Ideen aus der Fachzeitschrift – probiere sie im Labor aus. Neue Hinweise gibt es im Shop.</div><div class="log">';
        for (const r of list) h += `<div class="e"><span class="hint">${esc(r.ins.map(x => SUBS[x.id].name).join(' + '))}${r.cat ? ' [' + esc(SUBS[r.cat].name) + ']' : ''}</span> — ${pic(r.proc)} ${K.PROCS[r.proc].name} → ???</div>`;
        h += '</div>';
      }
      return h + '</div>';
    },
    market() {
      const st = K.state, pool = sellable();
      let h = '<h2>MARKT</h2>' + tabs('market', [['news', pic('news') + ' Marktbericht'], ['range', pic('tag') + ' Sortiment · ' + pool.filter(G.offered).length + ' / ' + pool.length], ['stock', pic('crate') + ' Lager'], ['sales', pic('chart') + ' Umsatz']]);
      if (modalTab.market === 'stock') h += counter(st); // Verkaufstheke bleibt beim Blättern stehen
      return h + '<div class="scroll">' + MARKET[modalTab.market](st, pool) + '</div>';
    },
    trophies() {
      const st = K.state, done = K.ACHIEVEMENTS.filter(a => st.ach[a.id]).length, seen = K.MUSEUM.filter(id => st.known[id]).length;
      let h = '<h2>ERFOLGE &amp; MUSEUM</h2>' + tabs('trophies', [['ach', 'Erfolge ' + done + ' / ' + K.ACHIEVEMENTS.length], ['museum', 'Museum ' + seen + ' / ' + K.MUSEUM.length]]) + '<div class="scroll">';
      if (modalTab.trophies === 'ach') {
        h += '<div class="grid">';
        for (const a of K.ACHIEVEMENTS.slice().sort((x, y) => (st.ach[y.id] || 0) - (st.ach[x.id] || 0)))
          h += `<div class="card ${st.ach[a.id] ? 'got' : 'unknown'}">${pic(st.ach[a.id] ? 'trophy' : 'lock', 'big')}<div><div class="t">${esc(a.name)}</div><div class="d">${esc(a.d)}</div><div class="gold">${st.ach[a.id] ? pic('check') + ' erreicht' : 'Belohnung: ' + K.fmt(a.reward) + ' $'}</div></div></div>`;
        h += '</div>';
      } else {
        h += '<div class="pad dim">Jedes besondere Produkt, das du zum ersten Mal herstellst, bekommt hier seine eigene Vitrine.</div><div class="museum">';
        for (const id of K.MUSEUM) {
          const s = SUBS[id], got = st.known[id];
          h += `<div class="vitrine ${got ? '' : 'empty'}" ${got ? 'data-tip="' + id + '"' : ''}><div class="glass"><img src="${K.gfx.subIcon(id)}" alt=""></div><div class="plinth">${got ? esc(s.name) : '???'}</div></div>`;
        }
        h += '</div>';
      }
      return h + '</div>';
    },
    menu() {
      const st = K.state;
      return `<h2>MENÜ</h2><div class="scroll"><h3>Deine Katzen</h3><div class="grid">` +
        st.cats.map(c => `<div class="card"><img class="ico" src="${K.gfx.cat(c.coat, 'sit').toDataURL()}"><div><div class="t">${esc(c.name)}</div><div class="d">Werkskatze · unkaputtbar · süß</div></div></div>`).join('') +
        `</div><h3>Statistik</h3><div class="kv"><span>Katzen gestreichelt</span><span class="gold">${st.stats.pets}</span></div><div class="kv"><span>Explosionen</span><span class="bad">${st.stats.booms}</span></div><div class="kv"><span>Gesamtumsatz</span><span class="gold">${K.fmt(st.stats.earned)} $</span></div><div class="kv"><span>Chargenrückrufe</span><span class="bad">${st.stats.recalls} (${K.fmt(st.stats.recallCost)} $)</span></div><div class="kv"><span>Umweltstrafen</span><span class="bad">${K.fmt(st.stats.fines)} $</span></div><div class="kv"><span>Reaktionen entdeckt</span><span class="accent">${Object.keys(st.rx).length}</span></div>` +
        `<h3>Steuerung</h3><div class="pad dim">Labor: Stoff anklicken = ins Gefäß (Umschalt = 5×). Katzen anklicken = streicheln.<br>Fabrik: Maschine wählen und platzieren · Rechtsklick/Esc = abbrechen · Mausrad = Zoom · Ziehen oder WASD = Kamera · <b>L</b> = Leitung ziehen · <b>Entf</b> = abreißen.</div>` +
        `<h3>Spielstand</h3><div class="btnrow"><button data-act="save">Jetzt speichern</button><button class="bad" data-act="reset">Neues Spiel (alles löschen)</button></div></div>`;
    }
  };

  function onModalClick(e) {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const a = b.dataset.act, id = b.dataset.id, st = K.state;
    if (a === 'tab') modalTab[b.dataset.key] = id;
    else if (a === 'buyTool') K.sfx(G.buyTool(id) ? 'buy' : 'error');
    else if (a === 'buyUpgrade') K.sfx(G.buyUpgrade(id) ? 'buy' : 'error');
    else if (a === 'hint') {
      const r = G.buyHint();
      if (r) { K.sfx('buy'); modalTab.journal = 'hints'; U.toast('Neue Idee: ' + esc(r.ins.map(x => SUBS[x.id].name).join(' + ')) + ' — ' + K.PROCS[r.proc].name, 'good', 6000); }
      else { K.sfx('error'); U.toast(r === false ? 'Mit deinen aktuellen Stoffen und Geräten gibt es gerade nichts Neues. Kaufe neue Geräte oder steige auf!' : 'Zu wenig Geld.', 'bad'); }
    }
    else if (a === 'land') K.sfx(K.factory.buyLand() ? 'buy' : 'error');
    else if (a === 'sell') { const g = G.sellInv(id, +b.dataset.n); if (g) K.sfx('buy'); }
    else if (a === 'offer') { G.setOffered(id, !G.offered(id)); K.sfx('blip'); }
    else if (a === 'offerCat' || a === 'offerAll') {
      const on = a === 'offerAll' ? id === 'all' : b.dataset.on === '1';
      const hit = a === 'offerCat' ? (s => s.cat === id) : id === 'raw' ? (s => s.buy !== undefined) : id === 'catalyst' ? (s => s.tags.includes('catalyst') || s.tags.includes('culture')) : () => true;
      for (const x of sellable()) if (hit(SUBS[x])) G.setOffered(x, on);
      K.sfx('blip');
    }
    else if (a === 'decline') K.sfx(G.declineContract(+id) ? 'blip' : 'error');
    else if (a === 'pick') { picked = picked.includes(id) ? picked.filter(x => x !== id) : picked.concat(id); K.sfx('blip'); }
    else if (a === 'pickAll') { picked = stockIds(st).filter(x => G.offered(x)); K.sfx('blip'); }
    else if (a === 'unpick') { picked = []; K.sfx('blip'); }
    else if (a === 'sellPick') {
      let sum = 0, n = 0;
      for (const x of picked.slice()) { const g = G.sellInv(x, +b.dataset.n); if (g) { sum += g; n++; } }
      if (n) { K.sfx('buy'); U.toast(`${pic('coin')} ${n > 1 ? n + ' Stoffe verkauft' : 'Verkauft'}: <span class="${sum >= 0 ? 'gold' : 'bad'}">${money(sum)}</span>`, sum >= 0 ? 'good' : 'bad'); }
      else K.sfx('error');
    }
    else if (a === 'save') { G.save(); U.toast('Gespeichert.', 'good'); }
    else if (a === 'reset') { if (confirm('Wirklich ALLES löschen und neu anfangen?')) { G.reset(); U.closeModal(); } }
    U.renderModal(); K.refreshPanels();
  }
})(KAT);
