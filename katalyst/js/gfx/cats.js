// KATalyst – Katzen! Sie laufen herum, schlafen, lassen sich streicheln und flüchten bei Explosionen.
// Katzen kommen NIE zu Schaden – sie rennen nur weg und kommen wieder.
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const rnd = (a, b) => a + Math.random() * (b - a);

  /**
   * opts.spot()      -> {x, y, perch?}  zufälliger Zielpunkt (Füße der Katze)
   * opts.exit(cat)   -> {x, y}          Fluchtpunkt
   * opts.fx          -> Partikelsystem
   */
  function makeSet(opts) {
    const S = {
      list: [],
      sync() {
        const cats = K.state.cats;
        while (S.list.length < cats.length) {
          const p = opts.spot();
          S.list.push({ info: cats[S.list.length], x: p.x, y: p.y, tx: p.x, ty: p.y, state: 'sit', t: rnd(1, 4), dir: 1, anim: 0, perch: false });
        }
        if (S.list.length > cats.length) S.list.length = cats.length;
        S.list.forEach((c, i) => { c.info = cats[i]; });
      },
      update(dt) {
        S.sync();
        for (const c of S.list) {
          c.t -= dt; c.anim += dt;
          if (c.state === 'walk' || c.state === 'flee' || c.state === 'return') {
            const sp = c.state === 'flee' ? 90 : c.state === 'return' ? 28 : 14;
            const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
            if (Math.abs(dx) > 0.5) c.dir = dx > 0 ? 1 : -1;
            if (d < sp * dt + 0.5) {
              c.x = c.tx; c.y = c.ty;
              if (c.state === 'flee') { c.state = 'hide'; c.t = rnd(3, 6); }
              else { c.state = Math.random() < 0.4 || c.perch ? 'sleep' : 'sit'; c.t = c.state === 'sleep' ? rnd(8, 22) : rnd(2, 6); }
            } else { c.x += dx / d * sp * dt; c.y += dy / d * sp * dt; }
          } else if (c.state === 'hide') {
            if (c.t <= 0) { const p = opts.spot(); c.tx = p.x; c.ty = p.y; c.perch = !!p.perch; c.state = 'return'; }
          } else if (c.t <= 0) {
            const p = opts.spot(); c.tx = p.x; c.ty = p.y; c.perch = !!p.perch; c.state = 'walk';
          } else if (c.state === 'sleep' && opts.fx && Math.random() < dt * 0.5) opts.fx.zed(c.x + 3, c.y - 8);
        }
      },
      draw(x) {
        const list = S.list.slice().sort((a, b) => a.y - b.y);
        for (const c of list) {
          if (c.state === 'hide') continue;
          const pose = c.state === 'sleep' ? 'sleep' : c.state === 'sit' ? 'sit' : c.state === 'flee' ? 'puff' : 'walk' + ((c.anim * (c.state === 'return' ? 8 : 5) | 0) % 2);
          const sp = K.gfx.cat(c.info.coat, pose, opts.suit);
          const X = Math.round(c.x - sp.width / 2), Y = Math.round(c.y - sp.height);
          x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(X + 2, Y + sp.height - 1, sp.width - 4, 1);
          if (c.dir < 0) { x.save(); x.translate(X + sp.width, Y); x.scale(-1, 1); x.drawImage(sp, 0, 0); x.restore(); }
          else x.drawImage(sp, X, Y);
        }
      },
      hit(px, py) {
        for (const c of S.list) if (c.state !== 'hide' && Math.abs(px - c.x) < 9 && py > c.y - 13 && py < c.y + 3) return c;
        return null;
      },
      pet(c) {
        K.state.stats.pets++;
        if (opts.fx) opts.fx.hearts(c.x, c.y - 12, 3);
        K.sfx(Math.random() < 0.5 ? 'meow' : 'purr');
        if (c.state === 'walk' || c.state === 'return') { c.state = 'sit'; c.t = rnd(2, 4); }
        else c.t = Math.max(c.t, 2);
      },
      /** Alle Katzen im Umkreis flüchten (r = Infinity: alle). */
      scare(px, py, r) {
        for (const c of S.list) {
          if (c.state === 'hide' || Math.hypot(c.x - px, c.y - py) > r) continue;
          const e = opts.exit(c); c.tx = e.x; c.ty = e.y; c.state = 'flee'; c.perch = false;
        }
      }
    };
    return S;
  }
  K.cats = { makeSet };
})(KAT);
