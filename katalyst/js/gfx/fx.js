// KATalyst – Partikel, Bildschirmwackeln, Soundeffekte
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const HEART = ['.x.x.', 'xxxxx', 'xxxxx', '.xxx.', '..x..'];
  const ZED = ['xxx', '..x', '.x.', 'xxx'];

  function makeSystem() {
    const S = {
      p: [], shake: 0, flash: 0, flashCol: '#ffffff',
      add(o) { if (S.p.length < 900) S.p.push(Object.assign({ vx: 0, vy: 0, g: 0, s: 1, life: 1, kind: 'sq', c: '#fff' }, o, { max: o.life || 1 })); },
      explosion(x, y, power) {
        const n = 30 + power * 30;
        for (let i = 0; i < n; i++) {
          const a = rnd(0, 6.283), v = rnd(10, 60 + power * 35);
          S.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, g: 60, life: rnd(0.4, 1.1), s: rnd(1, 3 + power) | 0, c: ['#ffffff', '#fff3a0', '#ffc83c', '#ff7a1e', '#d8341a'][rnd(0, 5) | 0] });
        }
        for (let i = 0; i < n / 2; i++) S.add({ x: x + rnd(-8, 8) * power, y: y + rnd(-6, 6) * power, vx: rnd(-12, 12), vy: rnd(-30, -8), life: rnd(1, 2.6), s: rnd(2, 4 + power) | 0, c: ['#3a3a40', '#55555c', '#77777f'][rnd(0, 3) | 0], kind: 'smoke' });
        S.shake = Math.max(S.shake, 0.3 + power * 0.25); S.flash = Math.min(1, 0.4 + power * 0.2); S.flashCol = '#fff6d0';
      },
      smoke(x, y, c, n, spread) {
        for (let i = 0; i < (n || 1); i++) S.add({ x: x + rnd(-1, 1) * (spread || 1), y, vx: rnd(-4, 4), vy: rnd(-16, -7), life: rnd(0.8, 2), s: rnd(1, 3.5) | 0, c, kind: 'smoke' });
      },
      sparks(x, y, c, n) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), v = rnd(15, 70); S.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, g: 120, life: rnd(0.3, 0.9), c: c || '#ffe36a' }); } },
      foam(x, y, c, n) { for (let i = 0; i < n; i++) S.add({ x: x + rnd(-6, 6), y, vx: rnd(-14, 14), vy: rnd(-45, -15), g: 70, life: rnd(0.8, 1.8), s: rnd(1, 3) | 0, c: i % 3 ? '#ffffff' : c }); },
      hearts(x, y, n) { for (let i = 0; i < n; i++) S.add({ x: x + rnd(-5, 5), y: y + rnd(-2, 2), vx: rnd(-5, 5), vy: rnd(-16, -9), life: rnd(0.8, 1.4), c: '#ff5b7f', kind: 'heart' }); },
      zed(x, y) { S.add({ x, y, vx: 3, vy: -6, life: 1.6, c: '#cfe8ff', kind: 'z' }); },
      update(dt) {
        S.shake = Math.max(0, S.shake - dt); S.flash = Math.max(0, S.flash - dt * 2.5);
        for (let i = S.p.length - 1; i >= 0; i--) {
          const p = S.p[i];
          p.life -= dt;
          if (p.life <= 0) { S.p[i] = S.p[S.p.length - 1]; S.p.pop(); continue; }
          p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        }
      },
      /** Versatz fürs Bildschirmwackeln */
      offset() { return S.shake > 0 ? [Math.round(rnd(-1, 1) * S.shake * 6), Math.round(rnd(-1, 1) * S.shake * 6)] : [0, 0]; },
      draw(x) {
        for (const p of S.p) {
          const a = p.life / p.max;
          x.fillStyle = p.c;
          if (p.kind === 'smoke') { x.globalAlpha = Math.min(1, a * 1.4) * 0.8; const s = p.s + (1 - a) * 2 | 0; x.fillRect(p.x - s / 2 | 0, p.y - s / 2 | 0, s, s); x.globalAlpha = 1; }
          else if (p.kind === 'heart' || p.kind === 'z') {
            const map = p.kind === 'heart' ? HEART : ZED;
            x.globalAlpha = Math.min(1, a * 2);
            for (let j = 0; j < map.length; j++) for (let i = 0; i < map[j].length; i++) if (map[j][i] === 'x') x.fillRect((p.x | 0) + i, (p.y | 0) + j, 1, 1);
            x.globalAlpha = 1;
          } else x.fillRect(p.x | 0, p.y | 0, p.s, p.s);
        }
      },
      drawFlash(x, w, h) { if (S.flash > 0) { x.globalAlpha = S.flash; x.fillStyle = S.flashCol; x.fillRect(0, 0, w, h); x.globalAlpha = 1; } }
    };
    return S;
  }

  // ------------------------------------------------------------ Sound (WebAudio, ohne Dateien)
  let ac = null;
  function ctx() {
    if (K.state && K.state.muted) return null;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; }
    return ac;
  }
  function tone(f0, f1, dur, type, vol, delay) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol || 0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, lp) {
    const a = ctx(); if (!a) return;
    const n = a.sampleRate * dur | 0, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = lp || 900; g.gain.value = vol || 0.3;
    s.buffer = buf; s.connect(f).connect(g).connect(a.destination); s.start();
  }
  const SFX = {
    blip: () => tone(520, 660, 0.06, 'square', 0.04),
    add: () => tone(300, 420, 0.07, 'triangle', 0.08),
    buy: () => { tone(660, 880, 0.08, 'square', 0.04); tone(990, 1320, 0.1, 'square', 0.04, 0.07); },
    error: () => tone(180, 110, 0.18, 'sawtooth', 0.05),
    none: () => tone(240, 200, 0.15, 'triangle', 0.06),
    react: () => { tone(440, 660, 0.1, 'triangle', 0.08); tone(660, 990, 0.14, 'triangle', 0.07, 0.09); },
    discover: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.14, 'square', 0.045, i * 0.09)),
    level: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.18, 'square', 0.05, i * 0.1)),
    boom: () => { noise(0.9, 0.5, 700); tone(120, 30, 0.5, 'sawtooth', 0.12); },
    pop: () => noise(0.12, 0.3, 2500),
    fizz: () => noise(0.6, 0.08, 6000),
    meow: () => { tone(700, 1100, 0.12, 'triangle', 0.07); tone(1100, 600, 0.25, 'triangle', 0.07, 0.11); },
    purr: () => { for (let i = 0; i < 6; i++) tone(55, 50, 0.07, 'sawtooth', 0.05, i * 0.09); },
    place: () => tone(200, 140, 0.1, 'square', 0.05),
    trophy: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, f, 0.16, 'triangle', 0.07, i * 0.08))
  };
  /** Gemeinsamer AudioContext (auch für die Musik); wird beim ersten Klick erzeugt. */
  K.audioCtx = function () { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; } return ac; };
  K.fx = { makeSystem };
  K.sfx = name => { try { SFX[name] && SFX[name](); } catch (e) { /* kein Audio */ } };
})(KAT);
