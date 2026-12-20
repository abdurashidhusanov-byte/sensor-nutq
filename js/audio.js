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
    session('play-and-record');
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
    stream = null; src = null; analyser = null; listeners.clear(); session('playback');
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

  /* iPhone: ovozsiz rejim tugmasi Web Audio'ni o'chirib qo'ymasligi uchun audio sessiya turini belgilash */
  function session(type) { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) {} }

  /* ---- Gapirish (TTS) ----
     Telefonlarda o'zbekcha ovoz deyarli yo'q. Shuning uchun: 1) o'zbek ovozi, 2) turk ovozi (o'zbek matni turk imlosiga
     o'giriladi, talaffuzi yaqin), 3) rus ovozi (matn kirillga o'giriladi). Rus tili uchun to'g'ridan-to'g'ri rus ovozi. */
  let voices = [], unlocked = false;
  const loadVoices = () => { if ('speechSynthesis' in window) voices = speechSynthesis.getVoices() || []; return voices; };
  function voicesReady() {
    if (!('speechSynthesis' in window)) return Promise.resolve([]);
    if (loadVoices().length) return Promise.resolve(voices);
    return new Promise(res => {
      const t = setTimeout(() => res(loadVoices()), 1500);
      speechSynthesis.addEventListener('voiceschanged', () => { clearTimeout(t); res(loadVoices()); }, { once: true });
    });
  }
  if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  const byLang = p => {
    const m = voices.filter(x => x.lang && x.lang.toLowerCase().replace('_', '-').startsWith(p));
    return m.find(x => x.localService && /female|milena|yelda|katya|google/i.test(x.name)) || m.find(x => x.localService) || m[0] || null;
  };
  const APO = /[ʻʼ’‘`´']/g;
  function uzToTr(t) {
    return t.replace(/o[ʻʼ’‘`´']/gi, m => m[0] === 'O' ? 'O' : 'o').replace(/g[ʻʼ’‘`´']/gi, m => m[0] === 'G' ? 'Ğ' : 'ğ')
      .replace(/sh/g, 'ş').replace(/Sh|SH/g, 'Ş').replace(/ch/g, 'ç').replace(/Ch|CH/g, 'Ç')
      .replace(/q/g, 'k').replace(/Q/g, 'K').replace(/x/g, 'h').replace(/X/g, 'H').replace(/j/g, 'c').replace(/J/g, 'C').replace(APO, '');
  }
  function uzToCyr(t) {
    const pairs = [[/o[ʻʼ’‘`´']/g, 'о'], [/O[ʻʼ’‘`´']/g, 'О'], [/g[ʻʼ’‘`´']/g, 'г'], [/G[ʻʼ’‘`´']/g, 'Г'], [/sh/gi, 'ш'], [/ch/gi, 'ч'], [/ng/g, 'нг'],
      [/ya/gi, 'я'], [/yo/gi, 'ё'], [/yu/gi, 'ю'], [/ye/gi, 'е'], [/\be/g, 'э'], [/\bE/g, 'Э'], [/ts/g, 'ц']];
    pairs.forEach(([r, v]) => { t = t.replace(r, v); });
    const m = { a: 'а', b: 'б', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'дж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й', z: 'з' };
    return t.replace(APO, '').replace(/[a-zA-Z]/g, ch => { const lo = ch.toLowerCase(), c = m[lo] || ch; return ch === lo ? c : c.charAt(0).toUpperCase() + c.slice(1); });
  }
  // Mos ovoz va matnni o'girish usuli
  function plan(lang) {
    const p = (lang || 'uz').slice(0, 2).toLowerCase();
    let v = byLang(p); if (v) return { v, conv: x => x };
    if (p === 'uz') {
      v = byLang('tr'); if (v) return { v, conv: uzToTr };
      v = byLang('ru'); if (v) return { v, conv: uzToCyr };
    }
    return null;
  }
  function findVoice(lang) { const r = plan(lang); return r ? r.v : null; }

  const idle = () => new Promise(res => { const t0 = Date.now(); const h = setInterval(() => { if (!speechSynthesis.speaking || Date.now() - t0 > 3500) { clearInterval(h); res(); } }, 100); });
  // Oldindan yozib olingan haqiqiy o'zbekcha ovoz (voice/uz/*.mp3, index.json)
  let uzIdx = null, uzIdxP = null, cur = null;
  const vnorm = s => String(s).toLowerCase().replace(/[ʻʼ‘’`´]/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  function uzIndex() {
    if (uzIdx) return Promise.resolve(uzIdx);
    if (!uzIdxP) uzIdxP = fetch('voice/uz/index.json').then(r => r.ok ? r.json() : {}).catch(() => ({})).then(j => (uzIdx = j));
    return uzIdxP;
  }
  function stopVoice() { if (cur) { try { cur.pause(); } catch (e) {} cur = null; } }
  function playUrl(url) {
    session('playback');
    return new Promise(res => {
      stopVoice(); const a = new Audio(url); cur = a;
      let done = false; const fin = ok => { if (!done) { done = true; clearTimeout(h); if (cur === a) cur = null; res(ok); } };
      let h = setTimeout(() => fin(true), 15000);
      a.volume = Math.max(0.3, SN.store.db.settings.volume); a.onended = () => fin(true); a.onerror = () => fin(false);
      a.play().catch(() => fin(false));
    });
  }
  async function realUz(text, queue) {
    if (SN.store.db.settings.realVoice === false) return false;
    const idx = await uzIndex(), f = idx[vnorm(text)];
    if (!f) return false;
    if (queue && cur) await new Promise(r => { const h = setInterval(() => { if (!cur) { clearInterval(h); r(); } }, 100); setTimeout(() => { clearInterval(h); r(); }, 5000); });
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
    return playUrl('voice/uz/' + f);
  }
  function hasRealUz(text) { return !!(uzIdx && uzIdx[vnorm(text)]); }
  async function preloadUz(onProg) {
    const idx = await uzIndex(), files = [...new Set(Object.values(idx))];
    let n = 0; const c = 'caches' in window ? await caches.open('sensor-nutq-voice') : null;
    for (const f of files) {
      try { const u = 'voice/uz/' + f; if (c && !(await c.match(u))) await c.add(u); } catch (e) {}
      n++; if (onProg) onProg(n, files.length);
    }
    return files.length;
  }

  function speak(text, lang, rate = 0.85, queue = false) {
    if (/^uz/i.test(lang || '')) return realUz(text, queue).then(ok => ok || speakTts(text, lang, rate, queue));
    return speakTts(text, lang, rate, queue);
  }
  function speakTts(text, lang, rate = 0.85, queue = false) {
    return voicesReady().then(async () => {
      if (queue && 'speechSynthesis' in window && speechSynthesis.speaking) await idle();
      const pl = plan(lang);
      if (!pl) return false;
      session('playback');
      return new Promise(res => {
        const u = new SpeechSynthesisUtterance(pl.conv(text));
        u.voice = pl.v; u.lang = pl.v.lang; u.rate = rate; u.pitch = 1.1; u.volume = Math.max(0.3, SN.store.db.settings.volume);
        let done = false; const fin = () => { if (!done) { done = true; res(true); } };
        u.onend = fin; u.onerror = fin; speechSynthesis.cancel(); speechSynthesis.speak(u);
        setTimeout(fin, 1500 + text.length * 160);
      });
    });
  }

  function playBlob(blob) {
    session('playback');
    return new Promise(res => {
      const url = URL.createObjectURL(blob), a = new Audio(url);
      let done = false; const fin = () => { if (!done) { done = true; clearTimeout(h); URL.revokeObjectURL(url); res(); } };
      let h = setTimeout(fin, 8000);
      a.volume = Math.max(0.3, SN.store.db.settings.volume); a.onended = fin; a.onerror = fin;
      a.onloadedmetadata = () => { if (isFinite(a.duration)) { clearTimeout(h); h = setTimeout(fin, a.duration * 1000 + 700); } };
      a.play().catch(fin);
    });
  }

  async function say(text, key, lang, queue) {
    // 1) logoped/ota-ona yozib qo'ygan namuna, 2) telefon ovozi (o'zbek, turk yoki rus)
    if (key) { const blob = await SN.rec.get(key); if (blob) { await playBlob(blob); return true; } }
    return speak(text, lang, 0.85, queue);
  }
  // Qisqa maqtov va dalda (ovozli yordamchi)
  const PRAISE = { uz: ['Barakalla!', "Zo'r!", 'Ajoyib!', 'Qoyil!', 'Juda yaxshi!'], ru: ['Молодец!', 'Отлично!', 'Здорово!', 'Умница!', 'Очень хорошо!'] };
  const AGAIN = { uz: ["Yana bir bor urinib ko'r!", 'Yana bir marta!'], ru: ['Попробуй ещё раз!', 'Ещё разок!'] };
  function helper(kind) {
    if (!SN.store.db.settings.voiceHelp || !SN.store.db.settings.audio) return;
    const c = SN.store.child(), l = (c && c.lang) || SN.lang(), list = (kind === 'good' ? PRAISE : AGAIN)[l] || PRAISE.uz;
    speak(list[Math.floor(Math.random() * list.length)], l === 'ru' ? 'ru-RU' : 'uz-UZ', 0.95);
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

  /* ---- Bolaning ovozini eshitish (internetsiz) ----
     Ovoz boshlanishini kutadi, gapirib bo'lgach (jimlik) to'xtaydi va yozuvni qaytaradi. */
  async function capture({ maxWait = 6000, maxLen = 5000, silence = 800, onLevel } = {}) {
    session('play-and-record');
    const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    const c = ac(); if (c.state === 'suspended') await c.resume().catch(() => {});
    const node = c.createMediaStreamSource(s), an = c.createAnalyser(); an.fftSize = 1024; node.connect(an);
    const buf = new Float32Array(an.fftSize);
    const types = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg'];
    const mime = window.MediaRecorder && types.find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t));
    let mr = null; const chunks = [];
    try { mr = new MediaRecorder(s, mime ? { mimeType: mime } : undefined); mr.ondataavailable = e => e.data && e.data.size && chunks.push(e.data); mr.start(100); } catch (e) { mr = null; }
    const t0 = performance.now(); let base = [], thr = 0.02, onset = 0, last = 0, peak = 0;
    await new Promise(res => {
      const h = setInterval(() => {
        an.getFloatTimeDomainData(buf); let sum = 0; for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
        const rms = Math.sqrt(sum / buf.length), now = performance.now() - t0;
        if (now < 300) { base.push(rms); return; }
        if (base && base.length) { base.sort((a, b) => a - b); thr = Math.max(0.012, Math.min(0.08, base[Math.floor(base.length / 2)] * 3)); base = null; }
        const lvl = Math.max(0, Math.min(1, (20 * Math.log10(rms + 1e-9) + 60) / 50));
        onLevel && onLevel(lvl, rms > thr);
        if (rms > thr) { if (!onset) onset = now; last = now; peak = Math.max(peak, rms); }
        if ((onset && now - last > silence) || (onset && now - onset > maxLen) || (!onset && now > maxWait)) { clearInterval(h); res(); }
      }, 30);
    });
    const dur = onset ? (last - onset) / 1000 : 0;
    let blob = null;
    if (mr) { blob = await new Promise(res => { mr.onstop = () => res(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })); try { mr.stop(); } catch (e) { res(null); } }); }
    s.getTracks().forEach(t => t.stop()); node.disconnect(); session('playback');
    return { voice: !!onset && dur > 0.15, dur, peak, blob };
  }

  // Avval brauzerning nutq tanishi (bo'lsa), ishlamasa – ovozni eshitib, yozib olish
  const asrBroken = {};
  const FATAL = ['language-not-supported', 'service-not-allowed', 'not-allowed', 'network', 'audio-capture', 'bad-grammar'];
  async function listen(target, lang = 'uz-UZ', threshold = 0.8, onLevel) {
    if (target && recognitionAvailable() && !asrBroken[lang]) {
      const r = await recognize(target, lang, threshold);
      if (r.supported && !r.error) return Object.assign({ mode: 'asr', voice: true }, r);
      if (!r.supported || FATAL.includes(r.error)) asrBroken[lang] = true;
      else return { mode: 'asr', voice: false, error: r.error };
    }
    try { return Object.assign({ mode: 'vad' }, await capture({ onLevel })); }
    catch (e) { return { mode: 'vad', voice: false, error: 'mic', message: e.message }; }
  }

  SN.audio = {
    findVoice, speak, speakTts, say, helper, playBlob, capture, listen, session, voicesReady,
    uzIndex, hasRealUz, preloadUz, stopVoice,
    start, stop, calibrate, tone, hasSample, record, recognize, recognitionAvailable,
    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    get running() { return running; },
    get noiseFloor() { return noiseFloor; },
    unlock() {
      const c = ac(); session('playback');
      // iPhone: birinchi gapirish foydalanuvchi bosishi ichida bo'lishi kerak – jim gap bilan ochib qo'yamiz
      try { if (!unlocked && 'speechSynthesis' in window) { unlocked = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
      return c;
    }
  };
})();
