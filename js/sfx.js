/* Hayvon va narsalar ovozlari: internetsiz, Web Audio bilan sintez qilinadi.
   Ovoz avval WAV faylga yoziladi va <audio> orqali chalinadi (iPhone ovozsiz rejimida ham eshitiladi). */
(function () {
  const SR = 22050;
  const cache = {};

  // --- yordamchi bloklar ---
  function env(c, g, t0, a, peak, hold, rel) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + a);
    g.gain.setValueAtTime(peak, t0 + a + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + hold + rel);
  }
  function noise(c, dur) {
    const b = c.createBuffer(1, Math.ceil(SR * dur), SR), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = b; return s;
  }
  function osc(c, type, f) { const o = c.createOscillator(); o.type = type; o.frequency.value = f; return o; }
  function bp(c, f, q) { const x = c.createBiquadFilter(); x.type = 'bandpass'; x.frequency.value = f; x.Q.value = q; return x; }
  function lp(c, f, q = 1) { const x = c.createBiquadFilter(); x.type = 'lowpass'; x.frequency.value = f; x.Q.value = q; return x; }
  function hp(c, f) { const x = c.createBiquadFilter(); x.type = 'highpass'; x.frequency.value = f; return x; }
  function vib(c, target, rate, depth, t0, t1) { const l = osc(c, 'sine', rate), g = c.createGain(); g.gain.value = depth; l.connect(g); g.connect(target); l.start(t0); l.stop(t1); }
  // Ovozli "hayvon" manbai: arra to'lqin + ikki formant
  function voice(c, out, t0, dur, f0s, f1s, f2s, peak = 0.5, vibr) {
    const o = osc(c, 'sawtooth', f0s[0][1]);
    f0s.forEach(([t, f]) => o.frequency.linearRampToValueAtTime(f, t0 + t));
    if (vibr) vib(c, o.frequency, vibr[0], vibr[1], t0, t0 + dur);
    const g = c.createGain(); env(c, g, t0, 0.03, peak, Math.max(0.01, dur - 0.18), 0.15);
    const a = bp(c, f1s[0][1], 4), b = bp(c, f2s[0][1], 6), mix = c.createGain(); mix.gain.value = 1;
    f1s.forEach(([t, f]) => a.frequency.linearRampToValueAtTime(f, t0 + t));
    f2s.forEach(([t, f]) => b.frequency.linearRampToValueAtTime(f, t0 + t));
    const bg = c.createGain(); bg.gain.value = 0.5;
    o.connect(a); o.connect(b); a.connect(mix); b.connect(bg); bg.connect(mix); mix.connect(g); g.connect(out);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  const S = {
    cat: { d: 1.0, f(c, o) { voice(c, o, 0.02, 0.85, [[0, 420], [0.25, 620], [0.6, 560], [0.85, 380]], [[0, 500], [0.3, 1100], [0.85, 600]], [[0, 1400], [0.3, 2200], [0.85, 1200]], 0.6); } },
    dog: { d: 0.9, f(c, o) { [0.02, 0.42].forEach(t => { voice(c, o, t, 0.2, [[0, 320], [0.2, 190]], [[0, 700], [0.2, 450]], [[0, 1300], [0.2, 900]], 0.9); const n = noise(c, 0.15), g = c.createGain(), f = bp(c, 900, 1); env(c, g, t, 0.005, 0.25, 0.04, 0.1); n.connect(f); f.connect(g); g.connect(o); n.start(t); }); } },
    cow: { d: 1.7, f(c, o) { voice(c, o, 0.02, 1.55, [[0, 115], [0.3, 125], [1.2, 110], [1.55, 95]], [[0, 250], [0.4, 650], [1.55, 350]], [[0, 800], [0.4, 1100], [1.55, 700]], 0.8, [5, 3]); } },
    sheep: { d: 1.1, f(c, o) { voice(c, o, 0.02, 0.95, [[0, 330], [0.95, 300]], [[0, 700], [0.2, 950], [0.95, 800]], [[0, 1500], [0.95, 1400]], 0.6, [16, 25]); } },
    rooster: { d: 1.6, f(c, o) { voice(c, o, 0.02, 1.5, [[0, 480], [0.15, 620], [0.35, 700], [0.45, 900], [1.1, 880], [1.5, 600]], [[0, 700], [0.5, 1000], [1.5, 800]], [[0, 1800], [1.5, 1600]], 0.55, [7, 15]); } },
    frog: { d: 1.0, f(c, o) { [0.02, 0.5].forEach(t => { const s = osc(c, 'sawtooth', 170), am = c.createGain(), g = c.createGain(), f = bp(c, 650, 3); am.gain.value = 0; vib(c, am.gain, 32, 1, t, t + 0.35); env(c, g, t, 0.02, 0.9, 0.22, 0.1); s.connect(f); f.connect(am); am.connect(g); g.connect(o); s.start(t); s.stop(t + 0.4); }); } },
    car: { d: 0.9, f(c, o) { [0.02, 0.45].forEach(t => [400, 505].forEach(fq => { const s = osc(c, 'square', fq), g = c.createGain(), f = lp(c, 2000); env(c, g, t, 0.01, 0.15, 0.22, 0.05); s.connect(f); f.connect(g); g.connect(o); s.start(t); s.stop(t + 0.32); })); } },
    train: { d: 1.8, f(c, o) { for (let k = 0; k < 4; k++) { const t = 0.02 + k * 0.22, n = noise(c, 0.2), g = c.createGain(), f = bp(c, 600 + (k % 2) * 300, 1.2); env(c, g, t, 0.01, 0.5, 0.05, 0.12); n.connect(f); f.connect(g); g.connect(o); n.start(t); }
      [740, 880, 1110].forEach(fq => { const s = osc(c, 'triangle', fq), g = c.createGain(); env(c, g, 0.95, 0.05, 0.12, 0.6, 0.15); s.connect(g); g.connect(o); s.start(0.95); s.stop(1.8); }); } },
    clock: { d: 1.3, f(c, o) { for (let k = 0; k < 4; k++) { const t = 0.02 + k * 0.3, n = noise(c, 0.03), g = c.createGain(), f = bp(c, k % 2 ? 1500 : 2600, 8); env(c, g, t, 0.001, 1, 0.005, 0.03); n.connect(f); f.connect(g); g.connect(o); n.start(t); } } },
    snake: { d: 1.4, f(c, o) { const n = noise(c, 1.4), g = c.createGain(), f = hp(c, 4200); env(c, g, 0.02, 0.15, 0.35, 0.9, 0.25); n.connect(f); f.connect(g); g.connect(o); n.start(0); } },
    bee: { d: 1.5, f(c, o) { const s = osc(c, 'sawtooth', 220), g = c.createGain(), f = lp(c, 1400, 2); vib(c, s.frequency, 6, 18, 0, 1.5); vib(c, f.frequency, 3, 400, 0, 1.5); env(c, g, 0.02, 0.1, 0.35, 1.1, 0.25); s.connect(f); f.connect(g); g.connect(o); s.start(0); s.stop(1.5); } },
    baby: { d: 1.4, f(c, o) { [0.02, 0.7].forEach(t => voice(c, o, t, 0.55, [[0, 420], [0.15, 520], [0.55, 380]], [[0, 600], [0.2, 1200], [0.55, 900]], [[0, 1700], [0.55, 2000]], 0.5, [9, 12])); } },
    drum: { d: 1.0, f(c, o) { [0.02, 0.45].forEach(t => { const s = osc(c, 'sine', 140), g = c.createGain(); s.frequency.setValueAtTime(140, t); s.frequency.exponentialRampToValueAtTime(48, t + 0.3); env(c, g, t, 0.003, 1, 0.02, 0.32); s.connect(g); g.connect(o); s.start(t); s.stop(t + 0.4);
      const n = noise(c, 0.1), ng = c.createGain(), f = lp(c, 1500); env(c, ng, t, 0.002, 0.3, 0.01, 0.07); n.connect(f); f.connect(ng); ng.connect(o); n.start(t); }); } },
    drop: { d: 0.9, f(c, o) { [0.02, 0.45].forEach(t => { const s = osc(c, 'sine', 700), g = c.createGain(); s.frequency.setValueAtTime(700, t); s.frequency.exponentialRampToValueAtTime(1700, t + 0.08); env(c, g, t, 0.003, 0.6, 0.02, 0.12); s.connect(g); g.connect(o); s.start(t); s.stop(t + 0.2); }); } },
    horse: { d: 1.4, f(c, o) { voice(c, o, 0.02, 1.25, [[0, 700], [0.2, 1150], [0.6, 1000], [1.25, 520]], [[0, 900], [0.3, 1300], [1.25, 700]], [[0, 2000], [1.25, 1500]], 0.45, [11, 90]); } }
  };
  // Emoji bo'yicha ovoz
  const BY_EMOJI = { '🐱': 'cat', '🐈': 'cat', '🐶': 'dog', '🐕': 'dog', '🐄': 'cow', '🐮': 'cow', '🐑': 'sheep', '🐓': 'rooster', '🐔': 'rooster', '🐸': 'frog', '🚗': 'car', '🚂': 'train',
    '⏰': 'clock', '🐍': 'snake', '🐝': 'bee', '👶': 'baby', '🥁': 'drum', '💧': 'drop', '🐴': 'horse', '🐎': 'horse' };

  function wav(buf) {
    const d = buf.getChannelData(0), n = d.length, ab = new ArrayBuffer(44 + n * 2), v = new DataView(ab);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(d[i]));
    const k = peak > 0 ? 0.9 / peak : 1;
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, SR, true); v.setUint32(28, SR * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i] * k)) * 32767, true);
    return new Blob([ab], { type: 'audio/wav' });
  }
  async function render(id) {
    if (cache[id]) return cache[id];
    const def = S[id]; if (!def) return null;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC) return null;
    const c = new OAC(1, Math.ceil(SR * def.d), SR);
    const master = c.createGain(); master.gain.value = 0.8; master.connect(c.destination);
    def.f(c, master);
    const buf = await c.startRendering();
    return (cache[id] = wav(buf));
  }
  async function play(idOrEmoji) {
    if (!SN.store.db.settings.audio) return false;
    const id = S[idOrEmoji] ? idOrEmoji : BY_EMOJI[idOrEmoji];
    if (!id) return false;
    try { const b = await render(id); if (!b) return false; await SN.audio.playBlob(b); return true; } catch (e) { return false; }
  }
  SN.sfx = { play, has: e => !!(S[e] || BY_EMOJI[e]), ids: Object.keys(S) };
})();
