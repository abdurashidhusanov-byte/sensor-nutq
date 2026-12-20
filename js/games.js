/* Biofeedback o'yinlari (mikrofon orqali, internetsiz ishlaydi) */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const T = (a, b) => SN.T(a, b);
  const age = () => SN.ageCfg(SN.store.child());

  async function needMic(el) {
    try { await SN.audio.start(); return true; }
    catch (e) {
      el.innerHTML = `<div class="card"><h2>🎤 ${T('Mikrofon kerak', 'Нужен микрофон')}</h2>
        <p>${T("Mikrofonga ruxsat bering: manzil satridagi 🔒 belgisini bosib, «Mikrofon – Ruxsat» ni tanlang.", 'Разрешите доступ к микрофону: нажмите 🔒 в адресной строке → «Микрофон – Разрешить».')}</p>
        <p class="muted small">${e.message || e.name}</p>
        <button class="btn" onclick="location.reload()">${T('Qayta urinish', 'Повторить')}</button></div>`;
      return false;
    }
  }

  /* ------------ Spektr / to'lqin vizualizatsiyasi ------------ */
  function drawViz(canvas, f, mode = 'spec') {
    const c = canvas.getContext('2d');
    const w = canvas.width = canvas.clientWidth * devicePixelRatio, h = canvas.height = canvas.clientHeight * devicePixelRatio;
    c.clearRect(0, 0, w, h);
    if (mode === 'spec') {
      const maxHz = 10000, n = Math.floor(maxHz / f.binHz), bw = w / n;
      for (let i = 0; i < n; i++) {
        const v = Math.max(0, (f.spectrum[i] + 100) / 70), bh = Math.min(1, v) * h, hz = i * f.binHz;
        c.fillStyle = hz < 1000 ? '#4cc9f0' : hz < 4000 ? '#80ed99' : '#ffd166';
        c.fillRect(i * bw, h - bh, Math.max(1, bw - 0.5), bh);
      }
      c.fillStyle = 'rgba(255,255,255,.6)'; c.font = (11 * devicePixelRatio) + 'px sans-serif';
      [1000, 4000, 8000].forEach(hz => { c.fillText(hz / 1000 + 'k', hz / maxHz * w + 3, 14 * devicePixelRatio); c.fillRect(hz / maxHz * w, 0, 1, h); });
    } else {
      c.strokeStyle = '#80ed99'; c.lineWidth = 2 * devicePixelRatio; c.beginPath();
      for (let i = 0; i < f.wave.length; i += 4) { const x = i / f.wave.length * w, y = h / 2 + f.wave[i] * h * 2; i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
    }
  }
  const win = (game, stars, msg) => { SN.fb.good(); SN.store.addStars(stars); SN.ui.toast(msg); SN.ui.refresh && SN.ui.refresh(); };

  /* ------------ 1. Puflash: qayiqcha ------------ */
  async function breath(el) {
    const target = age().breath;
    el.innerHTML = `<h1>⛵ ${T('Qayiqchani puf!', 'Подуй на кораблик!')}</h1>
      <p class="muted">${T("Og'izni «karnay» qilib uzoq va bir tekis puflang. Qayiqcha shamol bilan suzadi.", 'Сложите губы трубочкой и дуйте долго и плавно – кораблик поплывёт.')} ${T('Maqsad', 'Цель')}: ${target} s</p>
      <div class="scene" style="background:linear-gradient(#bde0fe 0 60%,#4dabf7 60%)">
        <div class="actor" style="right:16px;top:10px">☀️</div>
        <div class="actor" id="boat" style="left:2%;bottom:30%">⛵</div>
        <div class="actor" style="right:4%;bottom:30%">🏝️</div>
      </div>
      <div class="card" style="margin-top:12px"><div class="row" style="justify-content:space-between">
        <div><b>${T('Nafas', 'Выдох')}:</b> <span id="cur" class="timer" style="font-size:2rem">0.0</span> s</div>
        <div><b>${T('Eng yaxshi', 'Лучший')}:</b> <span id="best">0.0</span> s</div></div>
        <div class="meter" style="margin-top:8px"><i id="lv"></i><div class="lbl">${T('Shamol kuchi', 'Сила ветра')}</div></div></div>
      <div class="row"><button class="btn sec" id="again">🔄 ${T('Qaytadan', 'Заново')}</button></div>`;
    if (!(await needMic(el))) return () => {};
    let x = 2, run = 0, best = 0, startT = 0, finished = false, lastTick = 0, last = performance.now();
    const boat = $('#boat', el), speed = 76 / target;
    const off = SN.audio.on(f => {
      const now = performance.now(), dt = (now - last) / 1000; last = now;
      const blowing = f.active && f.level > 0.22 && (!f.voiced || f.hiRatio > 0.2);
      $('#lv', el).style.width = (f.level * 100) + '%';
      if (blowing && !finished) {
        if (!startT) startT = now;
        run = (now - startT) / 1000;
        x = Math.min(78, x + speed * dt);
        boat.style.left = x + '%'; boat.style.transform = `rotate(${Math.sin(now / 200) * 6}deg)`;
        if (now - lastTick > 1000) { lastTick = now; SN.fb.vibrate('tick'); }
      } else if (startT) { best = Math.max(best, run); startT = 0; $('#best', el).textContent = best.toFixed(1); }
      $('#cur', el).textContent = run.toFixed(1);
      if (x >= 78 && !finished) {
        finished = true; best = Math.max(best, run);
        const rec = SN.store.gameResult('breath', +best.toFixed(1));
        win('breath', 3, rec ? T(`🏆 Yangi rekord: ${best.toFixed(1)} s!`, `🏆 Новый рекорд: ${best.toFixed(1)} с!`) : T('Qayiqcha orolga yetdi! +3 ⭐', 'Кораблик доплыл! +3 ⭐'));
      }
    });
    $('#again', el).onclick = () => { x = 2; finished = false; run = 0; startT = 0; boat.style.left = '2%'; };
    return off;
  }

  /* ------------ 2. Ovoz raketasi ------------ */
  async function rocket(el) {
    const hold = age().hold;
    el.innerHTML = `<h1>🚀 ${T('Ovoz raketasi', 'Ракета голоса')}</h1>
      <p class="muted">${T(`«Aaaa» deb cho'zib ayting. Raketani yashil zonada ${hold} soniya ushlab turing: juda baland ham, juda past ham emas.`, `Тяните «Аааа». Удержите ракету в зелёной зоне ${hold} с – не слишком громко и не слишком тихо.`)}</p>
      <div class="scene" style="background:linear-gradient(#0b132b,#3a506b)">
        <div style="position:absolute;left:0;right:0;bottom:45%;height:25%;background:rgba(105,219,124,.25);border-top:2px dashed #69db7c;border-bottom:2px dashed #69db7c"></div>
        <div class="actor" style="left:10%;top:8%;font-size:2rem">⭐</div><div class="actor" style="right:20%;top:20%;font-size:1.6rem">✨</div>
        <div class="actor" id="rk" style="left:45%;bottom:0">🚀</div>
      </div>
      <div class="card" style="margin-top:12px"><b>${T('Zonada', 'В зоне')}:</b> <span id="hold" class="timer" style="font-size:2rem">0.0</span> / ${hold} s
        <div class="progress"><i id="pr"></i></div></div>`;
    if (!(await needMic(el))) return () => {};
    let h = 0, last = performance.now(), sm = 0, finished = false;
    const rk = $('#rk', el);
    return SN.audio.on(f => {
      const now = performance.now(), dt = (now - last) / 1000; last = now;
      sm = sm * 0.8 + (f.voiced ? f.level : f.level * 0.3) * 0.2;
      const b = Math.min(80, sm * 100); rk.style.bottom = b + '%';
      const inZone = b >= 45 && b <= 70 && f.voiced;
      if (inZone && !finished) h += dt; else h = Math.max(0, h - dt * 0.5);
      $('#hold', el).textContent = h.toFixed(1);
      $('#pr', el).style.width = Math.min(100, h / hold * 100) + '%';
      if (h >= hold && !finished) {
        finished = true; SN.store.gameResult('rocket', 1); win('rocket', 3, T('Raketa koinotga uchdi! +3 ⭐', 'Ракета улетела в космос! +3 ⭐'));
        setTimeout(() => { h = 0; finished = false; }, 2500);
      }
    });
  }

  /* ------------ 3. Jarangli chiroq ------------ */
  const VT = () => SN.store.child() && SN.store.child().lang === 'ru' ? [
    { say: 'ззз', voiced: true, e: '🦟', hint: 'Комарик «ззз» – рука на горле' }, { say: 'ссс', voiced: false, e: '🐍', hint: 'Змейка «ссс» – горло молчит' },
    { say: 'жжж', voiced: true, e: '🐝', hint: 'Жук «жжж»' }, { say: 'шшш', voiced: false, e: '🌬️', hint: 'Ветер «шшш»' },
    { say: 'ммм', voiced: true, e: '🐄', hint: 'Корова «ммм»' }, { say: 'ффф', voiced: false, e: '🐈', hint: 'Кошка фыркает «ффф»' }
  ] : [
    { say: 'zzz', voiced: true, e: '🦟', hint: "Chivin kabi «zzz» – tomoqqa qo'l qo'ying" }, { say: 'sss', voiced: false, e: '🐍', hint: 'Ilon kabi «sss» – tomoq jim' },
    { say: 'jjj', voiced: true, e: '🐝', hint: 'Ari kabi «jjj»' }, { say: 'shhh', voiced: false, e: '🌬️', hint: 'Shamol kabi «shhh»' },
    { say: 'mmm', voiced: true, e: '🐄', hint: 'Sigir kabi «mmm»' }, { say: 'fff', voiced: false, e: '🐈', hint: 'Mushuk kabi «fff»' }
  ];
  async function voicing(el) {
    const tasks = VT(); let ti = 0;
    el.innerHTML = `<h1>💡 ${T('Jarangli chiroq', 'Звонкая лампочка')}</h1>
      <p class="muted">${T("Jarangli tovushda (ovoz paychalari tebransa) chiroq yonadi va bilakuzuk tebranadi. Jarangsiz tovushda chiroq o'chiq.", 'При звонком звуке (голосовые связки вибрируют) лампочка горит и браслет вибрирует. При глухом – не горит.')}</p>
      <div class="card stage"><div style="font-size:4rem" id="te"></div><div class="big-word" id="ts"></div><p id="th" class="muted"></p>
      <div class="lamp" id="lamp">💡</div><div class="progress"><i id="pr"></i></div><p id="st" class="small muted"></p>
      <div class="row" style="justify-content:center"><button class="btn sec" id="skip">${T('Keyingisi', 'Дальше')} ➡</button></div></div>
      <canvas class="viz" id="cv"></canvas>`;
    if (!(await needMic(el))) return () => {};
    let ok = 0, last = performance.now(), lock = false;
    const show = () => { const t = tasks[ti % tasks.length]; $('#te', el).textContent = t.e; $('#ts', el).textContent = t.say; $('#th', el).textContent = t.hint; ok = 0; };
    show(); $('#skip', el).onclick = () => { ti++; show(); };
    const off = SN.audio.on(f => {
      const now = performance.now(), dt = (now - last) / 1000; last = now;
      const lamp = $('#lamp', el); if (!lamp) return;
      lamp.classList.toggle('on', f.voiced); SN.fb.continuous(f.voiced); drawViz($('#cv', el), f, 'wave');
      const t = tasks[ti % tasks.length];
      $('#st', el).textContent = f.active ? (f.voiced ? `${T('Jarangli', 'Звонкий')} · ${Math.round(f.f0)} Hz` : T('Jarangsiz (shovqin)', 'Глухой (шум)')) : T('Jimlik', 'Тишина');
      if (lock) return;
      if (f.active && f.voiced === t.voiced) ok += dt; else if (f.active) ok = Math.max(0, ok - dt);
      $('#pr', el).style.width = Math.min(100, ok / 1.5 * 100) + '%';
      if (ok >= 1.5) {
        lock = true; SN.fb.continuous(false); win('voicing', 1, '⭐');
        SN.store.addAttempt({ sound: 'voicing', item: t.say, ok: true, mode: 'game' });
        setTimeout(() => { ti++; show(); lock = false; if (ti % tasks.length === 0) SN.store.gameResult('voicing', 1); }, 1200);
      }
    });
    return () => { off(); SN.fb.continuous(false); };
  }

  /* ------------ 4. S / Sh farqi ------------ */
  async function sibilant(el) {
    const ru = SN.store.child() && SN.store.child().lang === 'ru';
    const tasks = [{ id: 's', say: ru ? 'ссс' : 'sss', e: '🐍' }, { id: 'sh', say: ru ? 'шшш' : 'shhh', e: ru ? '🌬️' : '🚂' }];
    let ti = 0;
    el.innerHTML = `<h1>🐍 ${T('Ilon va poyezd', 'Змейка и ветер')}</h1>
      <p class="muted">${T('«sss» – ilon (ingichka, sovuq ovoz), «shhh» – poyezd (yo\'g\'on, iliq ovoz). Strelka kerakli tomonga borsin!', '«ссс» – змейка (тонкий, холодный звук), «шшш» – ветер (низкий, тёплый). Стрелка должна уйти в нужную сторону!')}</p>
      <div class="card stage"><div style="font-size:5rem" id="te"></div><div class="big-word" id="ts"></div>
        <div class="row" style="justify-content:space-between;margin-top:10px"><b>${tasks[1].e} ${ru ? 'Ш' : 'Sh'}</b><b>${ru ? 'С' : 'S'} 🐍</b></div>
        <div class="meter"><div class="zone" id="zone"></div><i id="needle" style="width:6px;background:#e8590c;left:50%"></i></div>
        <div class="progress"><i id="pr"></i></div><p class="small muted" id="st"></p>
        <div class="row" style="justify-content:center"><button class="btn sec" id="sw">${T('Almashtirish', 'Сменить')} 🔁</button></div>
        <details class="small muted"><summary>${T('Sozlash (logoped uchun)', 'Настройка (для логопеда)')}</summary>
          <p>${T('Chegara chastotasi', 'Граничная частота')}: <b id="bv"></b> Hz</p><input type="range" id="bd" min="2500" max="8000" step="100"></details>
      </div><canvas class="viz" id="cv"></canvas>`;
    if (!(await needMic(el))) return () => {};
    const s = SN.store.db.settings; s.sBoundary = s.sBoundary || 4600;
    $('#bd', el).value = s.sBoundary; $('#bv', el).textContent = s.sBoundary;
    $('#bd', el).oninput = e => { s.sBoundary = +e.target.value; $('#bv', el).textContent = s.sBoundary; SN.store.save(); };
    let ok = 0, last = performance.now(), sm = 0, lock = false;
    const show = () => { const t = tasks[ti % 2]; $('#te', el).textContent = t.e; $('#ts', el).textContent = t.say; const z = $('#zone', el); z.style.left = t.id === 's' ? '55%' : '0'; z.style.width = '45%'; ok = 0; };
    $('#sw', el).onclick = () => { ti++; show(); }; show();
    return SN.audio.on(f => {
      const now = performance.now(), dt = (now - last) / 1000; last = now;
      const cv = $('#cv', el); if (!cv) return; drawViz(cv, f, 'spec');
      const fric = f.active && !f.voiced && f.centroid > 1500;
      if (fric) sm = sm ? sm * 0.85 + f.centroid * 0.15 : f.centroid;
      $('#needle', el).style.left = Math.max(0, Math.min(100, (sm - 2000) / 7000 * 100)) + '%';
      $('#st', el).textContent = fric ? `${Math.round(sm)} Hz` : T('Uzun «sss» yoki «shhh» ayting', 'Протяните «ссс» или «шшш»');
      if (lock) return;
      const t = tasks[ti % 2], good = fric && (t.id === 's' ? sm > s.sBoundary : sm < s.sBoundary);
      if (good) ok += dt; else if (fric) ok = Math.max(0, ok - dt);
      $('#pr', el).style.width = Math.min(100, ok / 1.5 * 100) + '%';
      if (ok >= 1.5) {
        lock = true; win('sibilant', 1, '⭐');
        SN.store.addAttempt({ sound: t.id, item: t.say + ' (spektr)', ok: true, mode: 'game' }); SN.store.gameResult('sibilant', 1);
        setTimeout(() => { ti++; show(); lock = false; }, 1200);
      }
    });
  }

  /* ------------ 5. Qushcha: ovoz balandligi (ohang) ------------ */
  async function pitch(el) {
    el.innerHTML = `<h1>🐦 ${T('Qushcha uchadi', 'Птичка летает')}</h1>
      <p class="muted">${T("«Aaa» yoki «uuu» deb ayting. Ingichka ovoz – qushcha yuqoriga, yo'g'on ovoz – pastga uchadi. Yulduzni ushlang!", 'Пойте «ааа» или «ууу». Высокий голос – птичка вверх, низкий – вниз. Поймайте звёздочку!')}</p>
      <div class="scene" id="sc" style="background:linear-gradient(#a5d8ff,#e7f5ff)">
        <div class="actor" id="star" style="right:12%;top:20%">⭐</div>
        <div class="actor" id="bird" style="left:12%;bottom:40%">🐦</div>
      </div>
      <div class="card" style="margin-top:12px"><div class="row" style="justify-content:space-between"><span id="hz" class="pill">—</span>
        <span>${T('Yulduzlar', 'Звёзды')}: <b id="sc2">0</b></span><button class="btn sec" id="cal">🎚 ${T('Diapazonni sozlash', 'Настроить диапазон')}</button></div>
        <p class="small muted" id="rng"></p></div>`;
    if (!(await needMic(el))) return () => {};
    const s = SN.store.db.settings; s.pitchLo = s.pitchLo || 180; s.pitchHi = s.pitchHi || 450;
    const rng = () => $('#rng', el).textContent = `${T('Diapazon', 'Диапазон')}: ${Math.round(s.pitchLo)}–${Math.round(s.pitchHi)} Hz`;
    rng();
    let y = 40, targetY = 75, score = 0, hold = 0, last = performance.now(), cal = null;
    const newTarget = () => { targetY = targetY > 50 ? 10 + Math.random() * 25 : 55 + Math.random() * 25; $('#star', el).style.top = (100 - targetY - 10) + '%'; };
    newTarget();
    $('#cal', el).onclick = () => { cal = { lo: 1e9, hi: 0, until: performance.now() + 5000 }; SN.ui.toast(T("5 soniya: eng yo'g'on va eng ingichka ovozda «aaa» deng", '5 секунд: протяните «ааа» самым низким и самым высоким голосом'), 5000); };
    return SN.audio.on(f => {
      const now = performance.now(), dt = (now - last) / 1000; last = now;
      const bird = $('#bird', el); if (!bird) return;
      if (f.voiced) {
        $('#hz', el).textContent = Math.round(f.f0) + ' Hz';
        if (cal) { cal.lo = Math.min(cal.lo, f.f0); cal.hi = Math.max(cal.hi, f.f0); }
        const p = (Math.log(f.f0) - Math.log(s.pitchLo)) / (Math.log(s.pitchHi) - Math.log(s.pitchLo));
        y = y * 0.85 + Math.max(2, Math.min(88, p * 86 + 2)) * 0.15;
      } else y = Math.max(2, y - dt * 8);
      if (cal && now > cal.until) { if (cal.hi > cal.lo * 1.2) { s.pitchLo = cal.lo * 0.95; s.pitchHi = cal.hi * 1.05; SN.store.save(); rng(); } cal = null; }
      bird.style.bottom = y + '%';
      if (Math.abs(y - targetY) < 12 && f.voiced) { hold += dt; if (hold > 0.6) { hold = 0; score++; $('#sc2', el).textContent = score; SN.fb.good(); SN.store.addStars(1); SN.ui.refresh && SN.ui.refresh(); newTarget(); SN.store.gameResult('pitch', score); } }
      else hold = Math.max(0, hold - dt);
    });
  }

  /* ------------ 6. Yumshoq boshlash (duduqlanish) ------------ */
  async function softOnset(el) {
    const minRise = age().n <= 3 ? 110 : 150;
    el.innerHTML = `<h1>🌸 ${T('Yumshoq boshlash', 'Мягкое начало')}</h1>
      <p class="muted">${T("Ovozni sekin, yumshoq boshlang – xuddi gul ochilgandek: «h-aaa». Keskin boshlasangiz – grafik «tik» bo'ladi.", 'Начинайте голос плавно и мягко, как распускается цветок: «х-ааа». Резкое начало даёт «острый» пик.')}</p>
      <div class="card stage"><div class="big-emoji" id="fl">🌱</div><div class="big-word" id="msg">${T('Ayting: aaa', 'Скажите: ааа')}</div>
      <canvas class="viz" id="cv" style="height:140px"></canvas>
      <div class="row" style="justify-content:center;margin-top:8px"><span class="pill" id="rt">—</span> <span>${T('Yumshoq', 'Мягких')}: <b id="okc">0</b> / <b id="all">0</b></span></div></div>`;
    if (!(await needMic(el))) return () => {};
    const cv = $('#cv', el); let env = [], state = 'idle', t0 = 0, peak = 0, quiet = 0, okc = 0, all = 0, last = performance.now();
    const nf = () => SN.audio.noiseFloor * 3;
    return SN.audio.on(f => {
      const now = performance.now(), dt = now - last; last = now;
      if (!$('#cv', el)) return;
      env.push(f.rms); if (env.length > 150) env.shift();
      const c = cv.getContext('2d'), w = cv.width = cv.clientWidth * devicePixelRatio, h = cv.height = cv.clientHeight * devicePixelRatio;
      const mx = Math.max(0.05, ...env); c.strokeStyle = '#ffd166'; c.lineWidth = 3 * devicePixelRatio; c.beginPath();
      env.forEach((v, i) => { const x = i / 150 * w, yy = h - v / mx * h * 0.9; i ? c.lineTo(x, yy) : c.moveTo(x, yy); }); c.stroke();
      if (state === 'idle') { if (f.rms > nf()) { state = 'rise'; t0 = now; peak = f.rms; } }
      else if (state === 'rise') {
        peak = Math.max(peak, f.rms);
        if (now - t0 > 450) {
          // ko'tarilish vaqti: 90% cho'qqigacha
          let i90 = 0; const seg = env.slice(-Math.round(450 / Math.max(dt, 8)));
          for (let i = 0; i < seg.length; i++) if (seg[i] >= peak * 0.9) { i90 = i; break; }
          const rise = i90 * (450 / seg.length); all++;
          const soft = rise >= minRise; if (soft) okc++;
          $('#rt', el).textContent = Math.round(rise) + ' ms'; $('#okc', el).textContent = okc; $('#all', el).textContent = all;
          $('#fl', el).textContent = soft ? '🌸' : '🌵';
          $('#msg', el).textContent = soft ? T('Yumshoq! Barakalla', 'Мягко! Молодец') : T('Keskin. Sekinroq boshla', 'Резко. Начни мягче');
          soft ? (SN.fb.good(), SN.store.addStars(1), SN.ui.refresh && SN.ui.refresh()) : SN.fb.tryAgain();
          SN.store.addAttempt({ sound: 'onset', item: Math.round(rise) + 'ms', ok: soft, mode: 'game' });
          SN.store.gameResult('softOnset', okc);
          state = 'wait'; quiet = 0;
        }
      } else if (state === 'wait') { if (f.rms < nf()) { quiet += dt; if (quiet > 500) state = 'idle'; } else quiet = 0; }
    });
  }

  /* ------------ 7. Ritm bilan gapirish (metronom) ------------ */
  async function rhythm(el) {
    const c = SN.store.child(), C = SN.C();
    const items = C.rhythm.filter(x => age().n <= 3 ? x.length <= 3 : true);
    const bpm0 = age().n <= 3 ? 50 : age().n <= 5 ? 60 : 72;
    let ii = 0, bpm = (SN.store.db.settings.rhythmBpm || bpm0);
    el.innerHTML = `<h1>🥁 ${T('Ritm bilan gapir', 'Говорим в ритме')}</h1>
      <p class="muted">${T("Har bir zarbada bitta bo'g'in ayting. Qo'l bilan stolga urib turish ham mumkin.", 'На каждый удар – один слог. Можно отстукивать рукой по столу.')}</p>
      <div class="card stage"><div id="syl" class="row" style="justify-content:center;gap:8px;font-size:2.2rem;font-weight:900"></div>
        <div class="lamp" id="beat" style="width:90px;height:90px;font-size:2.5rem">🥁</div>
        <div class="row" style="justify-content:center"><button class="btn big" id="go">▶ ${T('Boshlash', 'Начать')}</button><button class="btn sec" id="nx">${T('Keyingisi', 'Дальше')} ➡</button></div>
        <div class="switch"><b>${T('Temp', 'Темп')}: <span id="bv">${bpm}</span> BPM</b><input type="range" id="bp" min="40" max="120" value="${bpm}"></div>
        <p id="res" class="muted"></p></div>`;
    if (!(await needMic(el))) return () => {};
    let timer = null, beats = [], onsets = [], above = false, lowT = 0;
    const show = () => { const it = items[ii % items.length]; $('#syl', el).innerHTML = it.map((s, k) => `<span data-k="${k}" class="pill" style="font-size:2rem;padding:8px 14px">${s}</span>`).join(''); $('#res', el).textContent = ''; };
    show();
    $('#bp', el).oninput = e => { bpm = +e.target.value; $('#bv', el).textContent = bpm; SN.store.db.settings.rhythmBpm = bpm; SN.store.save(); };
    $('#nx', el).onclick = () => { clearInterval(timer); ii++; show(); };
    $('#go', el).onclick = () => {
      clearInterval(timer); const it = items[ii % items.length]; let k = -2; beats = []; onsets = [];
      const step = 60000 / bpm;
      const tickF = () => {
        const b = $('#beat', el); if (!b) return clearInterval(timer);
        b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 120);
        SN.audio.tone([k < 0 ? 660 : 880], 0.05); SN.fb.vibrate('tick');
        el.querySelectorAll('[data-k]').forEach(x => x.classList.toggle('ok', +x.dataset.k === k));
        if (k >= 0) beats.push(performance.now());
        k++;
        if (k > it.length) {
          clearInterval(timer);
          setTimeout(() => {
            let hit = 0; beats.forEach(bt => { if (onsets.some(o => Math.abs(o - bt) < Math.min(300, step * 0.4))) hit++; });
            const ok = hit >= Math.ceil(it.length * 0.7);
            $('#res', el).textContent = T(`Ritmda: ${hit} / ${it.length}`, `В ритме: ${hit} / ${it.length}`);
            ok ? (SN.fb.good(), SN.store.addStars(1), SN.ui.refresh && SN.ui.refresh()) : SN.fb.tryAgain();
            SN.store.addAttempt({ sound: 'rhythm', item: it.join('-'), ok, mode: 'game' }); SN.store.gameResult('rhythm', hit);
          }, step * 0.5);
        }
      };
      tickF(); timer = setInterval(tickF, step);
    };
    const off = SN.audio.on(f => {
      const now = performance.now(), thr = SN.audio.noiseFloor * 3;
      if (!above && f.rms > thr && now - lowT > 90) { above = true; onsets.push(now); }
      if (above && f.rms < thr * 0.7) { above = false; lowT = now; }
    });
    return () => { off(); clearInterval(timer); };
  }

  /* ------------ Yakka tovush biofeedback (mashq ichida) ------------ */
  async function soundScope(el) {
    el.innerHTML = `<p class="muted small">${T("Tovushni cho'zib ayting – ekranda tovush «rasmi» ko'rinadi. Ko'k – past, yashil – o'rta, sariq – yuqori chastota.", 'Протяните звук – на экране появится его «картинка». Синий – низкие, зелёный – средние, жёлтый – высокие частоты.')}</p>
      <canvas class="viz" id="cv"></canvas>
      <div class="row" style="justify-content:center;margin-top:8px"><span class="pill" id="vs">—</span> <span class="pill" id="lvp">—</span></div>`;
    if (!(await needMic(el))) return () => {};
    return SN.audio.on(f => {
      const cv = $('#cv', el); if (!cv) return; drawViz(cv, f, 'spec');
      $('#vs', el).textContent = !f.active ? T('Jimlik', 'Тишина') : f.voiced ? T('Jarangli 💡', 'Звонкий 💡') : T('Jarangsiz 🌬️', 'Глухой 🌬️');
      $('#vs', el).className = 'pill ' + (f.active ? (f.voiced ? 'ok' : 'warn') : '');
      $('#lvp', el).textContent = T('Kuch', 'Сила') + ': ' + Math.round(f.level * 100) + '%';
      SN.fb.continuous(f.voiced && SN.store.db.settings.vibration);
    });
  }

  SN.games = { fns: { breath, rocket, voicing, sibilant, pitch, softOnset, rhythm }, soundScope, drawViz, needMic };
})();
