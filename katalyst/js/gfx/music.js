// KATalyst – Chiptune-Musik (WebAudio, komplett prozedural – keine Audiodateien)
// Zwei Stücke: 'lab' (ruhig, C-Dur) und 'factory' (treibend, a-Moll). Nachts weicher und langsamer.
// Aufbau pro Takt: Bass (Dreieck) · Akkord-Arpeggio (Rechteck, leise) · Melodie · bei 'factory' zusätzlich Hi-Hat.
var KAT = globalThis.KAT = globalThis.KAT || {};
(function (K) {
  'use strict';
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // Melodie je Takt: [MIDI-Note oder 0 (Pause), Länge in Achteln] – ein Takt = 8 Achtel
  const SONGS = {
    lab: {
      bpm: 88,
      chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62], [60, 64, 67], [52, 55, 59], [53, 57, 60], [55, 59, 62]],
      melody: [
        [[76, 2], [79, 2], [76, 1], [74, 1], [72, 2]], [[69, 2], [72, 2], [76, 3], [0, 1]],
        [[77, 2], [76, 1], [74, 1], [72, 2], [69, 2]], [[74, 3], [71, 1], [74, 2], [79, 2]],
        [[79, 2], [76, 2], [72, 2], [76, 2]], [[71, 2], [76, 2], [79, 3], [0, 1]],
        [[81, 2], [79, 1], [77, 1], [76, 2], [74, 2]], [[74, 2], [71, 2], [72, 4]]
      ]
    },
    factory: {
      bpm: 108, hat: true,
      chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60], [55, 59, 62], [57, 60, 64]],
      melody: [
        [[69, 1], [72, 1], [76, 2], [72, 1], [76, 1], [81, 2]], [[81, 2], [77, 2], [72, 2], [77, 2]],
        [[76, 1], [79, 1], [84, 2], [79, 2], [76, 2]], [[74, 2], [79, 2], [83, 3], [0, 1]],
        [[81, 1], [76, 1], [72, 2], [76, 1], [72, 1], [69, 2]], [[65, 2], [69, 2], [72, 2], [77, 2]],
        [[79, 2], [74, 2], [71, 2], [74, 2]], [[69, 4], [0, 4]]
      ]
    }
  };
  let ac = null, master = null, timer = null, scene = 'lab', playing = 'lab', step = 0, nextT = 0, noiseBuf = null;

  function note(freq, t, dur, type, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  function hat(t, vol) {
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.05 | 0, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); }
    const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter();
    f.type = 'highpass'; f.frequency.value = 6000; g.gain.value = vol; s.buffer = noiseBuf; s.connect(f).connect(g).connect(master); s.start(t);
  }

  function schedule() {
    const st = K.state;
    if (!ac || !st) return;
    master.gain.setTargetAtTime(st.music ? 0.55 : 0, ac.currentTime, 0.2);
    if (!st.music) { nextT = Math.max(nextT, ac.currentTime + 0.05); return; }
    const night = K.daylight().dark > 0.5;
    while (nextT < ac.currentTime + 0.3) {
      if (step % 8 === 0) playing = scene; // Szenenwechsel erst am Taktanfang
      const song = SONGS[playing], e = 60 / (song.bpm * (night ? 0.86 : 1)) / 2; // Dauer einer Achtel
      const bar = (step / 8 | 0) % song.chords.length, s8 = step % 8, ch = song.chords[bar];
      if (s8 === 0 || s8 === 4) note(hz(ch[0] - 12), nextT, e * 3.2, 'triangle', 0.11);
      note(hz(ch[[0, 1, 2, 1, 0, 2, 1, 2][s8]] + (night ? 0 : 12)), nextT, e * 0.9, 'square', night ? 0.012 : 0.018);
      let pos = 0;
      for (const [m, len] of song.melody[bar]) { if (pos === s8 && m) note(hz(m - (night ? 12 : 0)), nextT, e * len * 0.95, night ? 'triangle' : 'square', night ? 0.07 : 0.035); pos += len; }
      if (song.hat && !night && s8 % 2 === 1) hat(nextT, 0.03);
      nextT += e; step++;
    }
  }

  K.music = {
    /** Nach der ersten Nutzereingabe aufrufen (Browser erlauben vorher keinen Ton). */
    kick() {
      if (timer) return;
      ac = K.audioCtx(); if (!ac) return;
      master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
      nextT = ac.currentTime + 0.1;
      timer = setInterval(schedule, 100);
    },
    setScene(s) { if (SONGS[s]) scene = s; }
  };
})(KAT);
