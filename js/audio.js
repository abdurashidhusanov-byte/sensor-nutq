/* Mikrofon tahlili (internetsiz): ovoz kuchi, jarangdorlik (asosiy ton), spektral markaz.
   Nutqni tanish (internet bo'lsa, brauzer orqali). */
(function () {
  let ctx = null, stream = null, src = null, analyser = null, gainNode = null;
  let timeBuf, freqBuf, running = false, listeners = new Set(), raf = null;
  let noiseFloor = 0.008;

  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  async function start() {
    if (running) return true;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error(SN.T("Bu brauzer mikrofonni qo'llamaydi.", 'Браузер не поддерживает микрофон.'));
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const c = ac();
    src = c.createMediaStreamSource(stream);
    gainNode = c.createGain(); gainNode.gain.value = SN.store.db.settings.micGain || 1;
    analyser = c.createAnalyser(); analyser.fftSize = 2048; analyser.smoothingTimeConstant = 0.3;
    src.connect(gainNode); gainNode.connect(analyser);
    timeBuf = new Float32Array(analyser.fftSize);
    freqBuf = new Float32Array(analyser.frequencyBinCount);
    running = true; loop();
    return true;
  }

  function stop() {
    running = false; if (raf) cancelAnimationFrame(raf);
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; src = null; analyser = null; listeners.clear();
  }

  // Avtokorrelyatsiya orqali asosiy ton (bolalar: 150–600 Hz)
  function pitch(buf, sr) {
    const n = buf.length; let rms = 0;
    for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < noiseFloor * 1.5) return { f0: 0, clarity: 0 };
    const minLag = Math.floor(sr / 700), maxLag = Math.floor(sr / 80);
    let best = -1, bestLag = 0, r0 = 0;
    for (let i = 0; i < n - maxLag; i += 2) r0 += buf[i] * buf[i];
    const corr = new Float32Array(maxLag + 2);
    for (let lag = minLag; lag <= maxLag; lag++) {
      let s = 0;
      for (let i = 0; i < n - maxLag; i += 2) s += buf[i] * buf[i + lag];
      corr[lag] = s;
      if (s > best) best = s;
    }
    // subgarmonik xatoni oldini olish: maksimumga yaqin birinchi cho'qqi
    bestLag = minLag;
    for (let lag = minLag + 1; lag < maxLag; lag++) {
      if (corr[lag] >= 0.85 * best && corr[lag] >= corr[lag - 1] && corr[lag] >= corr[lag + 1]) { bestLag = lag; best = corr[lag]; break; }
    }
    const clarity = r0 > 0 ? best / r0 : 0;
    return { f0: clarity > 0.45 ? sr / bestLag : 0, clarity };
  }

  function features() {
    analyser.getFloatTimeDomainData(timeBuf);
    analyser.getFloatFrequencyData(freqBuf);
    const sr = ctx.sampleRate;
    let sum = 0; for (let i = 0; i < timeBuf.length; i++) sum += timeBuf[i] * timeBuf[i];
    const rms = Math.sqrt(sum / timeBuf.length);
    // spektral markaz (300 Hz – 11 kHz)
    const binHz = sr / analyser.fftSize; let num = 0, den = 0, hi = 0, all = 0;
    const lo = Math.floor(300 / binHz), up = Math.min(freqBuf.length - 1, Math.floor(11000 / binHz));
    for (let i = lo; i <= up; i++) {
      const m = Math.pow(10, freqBuf[i] / 20);
      num += m * i * binHz; den += m; all += m;
      if (i * binHz > 4000) hi += m;
    }
    const centroid = den > 0 ? num / den : 0;
    const p = pitch(timeBuf, sr);
    const level = Math.max(0, Math.min(1, (20 * Math.log10(rms + 1e-9) + 60) / 50)); // -60..-10 dB -> 0..1
    const active = rms > noiseFloor * 2;
    return {
      rms, level, active, f0: p.f0, clarity: p.clarity,
      voiced: active && p.f0 > 0,
      centroid: active ? centroid : 0,
      hiRatio: all > 0 ? hi / all : 0,
      spectrum: freqBuf, wave: timeBuf, binHz
    };
  }

  function loop() {
    if (!running) return;
    if (gainNode) gainNode.gain.value = SN.store.db.settings.micGain || 1;
    const f = features();
    listeners.forEach(fn => { try { fn(f); } catch (e) { console.error(e); } });
    raf = requestAnimationFrame(loop);
  }

  // Shovqin darajasini o'lchash (jimlikda 1 soniya)
  async function calibrate() {
    await start();
    return new Promise(res => {
      const vals = []; const fn = f => vals.push(f.rms);
      listeners.add(fn);
      setTimeout(() => {
        listeners.delete(fn);
        vals.sort((a, b) => a - b);
        const med = vals[Math.floor(vals.length / 2)] || 0.005;
        noiseFloor = Math.max(0.003, Math.min(0.05, med * 1.3));
        res(noiseFloor);
      }, 1200);
    });
  }

  /* ---- Ovoz chiqarish ---- */
  function tone(freqs, dur = 0.15, type = 'sine', gap = 0.02) {
    const s = SN.store.db.settings; if (!s.audio) return;
    const c = ac(); let t = c.currentTime;
    freqs.forEach(f => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.25 * s.volume, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
      t += dur + gap;
    });
  }

  function findVoice(lang) {
    if (!('speechSynthesis' in window)) return null;
    const v = speechSynthesis.getVoices(); const p = (lang || 'uz').slice(0, 2);
    return v.find(x => x.lang && x.lang.toLowerCase().startsWith(p)) || null;
  }
  if ('speechSynthesis' in window) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); }

  async function say(text, key, lang) {
    // 1) logoped/ota-ona yozib qo'ygan namuna, 2) brauzer TTS ovozi (shu tilda bo'lsa)
    if (key) {
      const blob = await SN.rec.get(key);
      if (blob) {
        return new Promise(res => {
          const a = new Audio(URL.createObjectURL(blob));
          a.volume = SN.store.db.settings.volume; a.onended = res; a.onerror = res;
          a.play().catch(res);
        });
      }
    }
    const v = findVoice(lang);
    if (v) {
      return new Promise(res => {
        const u = new SpeechSynthesisUtterance(text);
        u.voice = v; u.lang = v.lang; u.rate = 0.8; u.volume = SN.store.db.settings.volume;
        u.onend = res; u.onerror = res; speechSynthesis.cancel(); speechSynthesis.speak(u);
        setTimeout(res, 8000);
      });
    }
    return false; // namuna yo'q
  }
  async function hasSample(key, lang) { return !!(await SN.rec.get(key)) || !!findVoice(lang); }

  /* ---- Yozib olish ---- */
  async function record(ms = 2500) {
    const s = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(s); const chunks = [];
    mr.ondataavailable = e => chunks.push(e.data);
    const done = new Promise(res => mr.onstop = () => { s.getTracks().forEach(t => t.stop()); res(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })); });
    mr.start(); setTimeout(() => mr.state !== 'inactive' && mr.stop(), ms);
    return done;
  }

  /* ---- Nutqni tanish (Web Speech API, uz-UZ; internet kerak) ---- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function norm(s) {
    return (s || '').toLowerCase().replace(/[ʻʼ’‘`´]/g, "'").replace(/[.,!?;:"«»()-]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function lev(a, b) {
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function recognitionAvailable() { return !!SR && navigator.onLine && SN.store.db.settings.recognition; }
  function recognize(target, lang = 'uz-UZ', threshold = 0.8, timeout = 6000) {
    return new Promise(res => {
      if (!recognitionAvailable()) return res({ supported: false });
      const r = new SR(); r.lang = lang; r.interimResults = false; r.maxAlternatives = 5;
      let done = false; const fin = v => { if (!done) { done = true; try { r.abort(); } catch (e) {} res(v); } };
      r.onresult = e => {
        const alts = Array.from(e.results[0]).map(a => norm(a.transcript));
        const t = norm(target); let bestScore = 0, heard = alts[0] || '';
        alts.forEach(a => {
          a.split(' ').concat([a]).forEach(w => {
            const sc = 1 - lev(w, t) / Math.max(w.length, t.length, 1);
            if (sc > bestScore) { bestScore = sc; heard = a; }
          });
        });
        fin({ supported: true, heard, score: bestScore, ok: bestScore >= threshold });
      };
      r.onerror = e => fin({ supported: true, error: e.error });
      r.onend = () => fin({ supported: true, error: 'no-speech' });
      try { r.start(); } catch (e) { fin({ supported: false }); }
      setTimeout(() => fin({ supported: true, error: 'timeout' }), timeout);
    });
  }

  SN.audio = {
    findVoice,
    start, stop, calibrate, tone, say, hasSample, record, recognize, recognitionAvailable,
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    get running() { return running; },
    get noiseFloor() { return noiseFloor; },
    unlock: ac
  };
})();
