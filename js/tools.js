/* Tanaffus va sensor instrumentlari: taymer, nafas, metronom, tinchlantiruvchi ovoz,
   pufakchalar, ko'zgu (kamera), harakat o'yini (kamera), harakat kartalari, bo'shashish */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const T = (a, b) => SN.T(a, b);
  const age = () => SN.ageCfg(SN.store.child());

  let camStream = null;
  async function camera(video) {
    camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 }, audio: false });
    video.srcObject = camStream; await video.play(); return camStream;
  }
  function stopCam() { if (camStream) camStream.getTracks().forEach(t => t.stop()); camStream = null; }
  const camErr = (el, e) => el.innerHTML = `<div class="card"><h2>📷 ${T('Kamera kerak', 'Нужна камера')}</h2><p>${T('Kameraga ruxsat bering.', 'Разрешите доступ к камере.')}</p><p class="small muted">${e.message || e.name}</p></div>`;

  /* ---- 1. Vizual taymer ---- */
  function timer(el) {
    let h = null;
    el.innerHTML = `<h1>⏳ ${T('Vizual taymer', 'Визуальный таймер')}</h1>
      <p class="muted">${T("Bola qancha vaqt qolganini ko'radi – bu xavotirni kamaytiradi va o'tishlarni osonlashtiradi.", 'Ребёнок видит, сколько осталось времени – это снижает тревожность и облегчает переключение.')}</p>
      <div class="card stage"><svg viewBox="0 0 200 200" width="240" height="240"><circle cx="100" cy="100" r="90" fill="#e9eef1"/>
        <path id="pie" fill="#e8590c"/><circle cx="100" cy="100" r="8" fill="#1d2b36"/></svg>
        <div class="timer" id="tl">0:00</div>
        <div class="chips" style="justify-content:center">${[1, 2, 3, 5, 10].map(m => `<button class="chip" data-m="${m}">${m} ${T('daq', 'мин')}</button>`).join('')}</div>
        <p><button class="btn sec" id="st">⏹ ${T("To'xtatish", 'Стоп')}</button></p></div>`;
    const pie = $('#pie', el);
    const draw = frac => {
      if (frac <= 0) { pie.setAttribute('d', ''); return; }
      if (frac >= 1) frac = 0.9999;
      const a = frac * 2 * Math.PI, x = 100 + 90 * Math.sin(a), y = 100 - 90 * Math.cos(a);
      pie.setAttribute('d', `M100,100 L100,10 A90,90 0 ${frac > 0.5 ? 1 : 0},1 ${x},${y} Z`);
    };
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
      clearInterval(h); const total = +b.dataset.m * 60, end = Date.now() + total * 1000;
      h = setInterval(() => {
        const left = Math.max(0, (end - Date.now()) / 1000);
        draw(left / total); const tl = $('#tl', el); if (!tl) return clearInterval(h);
        tl.textContent = Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0');
        if (left <= 0) { clearInterval(h); SN.audio.tone([784, 659, 523], 0.3, 'triangle'); SN.fb.vibrate('good'); SN.ui.toast(T('Vaqt tugadi!', 'Время вышло!')); }
      }, 250);
    });
    $('#st', el).onclick = () => { clearInterval(h); draw(0); $('#tl', el).textContent = '0:00'; };
    return () => clearInterval(h);
  }

  /* ---- 2. Nafas trenajori (pacer) ---- */
  function breathe(el) {
    const small = age().n <= 3;
    const pat = small ? [3, 0, 3] : [4, 2, 6];
    let h = null, run = false;
    el.innerHTML = `<h1>🫁 ${T('Nafas trenajori', 'Дыхательный тренажёр')}</h1>
      <p class="muted">${T(`Doira kattalashganda – burun orqali nafas oling (gulni hidlang), kichrayganda – og'iz orqali sekin chiqaring (shamni puflang). Ritm: ${pat.join('–')} soniya.`, `Круг растёт – вдох носом (нюхаем цветок), уменьшается – медленный выдох ртом (задуваем свечу). Ритм: ${pat.join('–')} с.`)}</p>
      <div class="card stage"><div id="ball" style="width:120px;height:120px;border-radius:50%;margin:30px auto;background:radial-gradient(#74c0fc,#1f7a8c);transition:transform 1s ease-in-out;display:flex;align-items:center;justify-content:center;font-size:3rem">🌸</div>
      <div class="big-word" id="ph" style="font-size:1.8rem">—</div><p>${T('Takror', 'Повтор')}: <b id="cy">0</b></p>
      <button class="btn big" id="go">▶ ${T('Boshlash', 'Начать')}</button></div>`;
    const ball = $('#ball', el), ph = $('#ph', el);
    $('#go', el).onclick = () => {
      run = !run; $('#go', el).textContent = run ? '⏸' : '▶ ' + T('Boshlash', 'Начать'); if (!run) return clearTimeout(h);
      let cy = 0;
      const step = i => {
        if (!run || !$('#ball', el)) return;
        const d = pat[i]; if (!d) return step((i + 1) % 3);
        if (i === 0) { ball.style.transition = `transform ${d}s ease-in-out`; ball.style.transform = 'scale(2)'; ph.textContent = T('Nafas ol 🌸', 'Вдох 🌸'); ball.textContent = '🌸'; SN.audio.tone([440], 0.2); }
        if (i === 1) { ph.textContent = T('Ushlab tur', 'Задержи'); }
        if (i === 2) { ball.style.transition = `transform ${d}s ease-in-out`; ball.style.transform = 'scale(1)'; ph.textContent = T("Sekin chiqar 🕯️", 'Медленный выдох 🕯️'); ball.textContent = '🕯️'; SN.audio.tone([330], 0.2); SN.fb.vibrate('tick'); }
        h = setTimeout(() => { if (i === 2) { cy++; $('#cy', el).textContent = cy; if (cy % 5 === 0) { SN.store.addStars(1); SN.ui.refresh && SN.ui.refresh(); } } step((i + 1) % 3); }, d * 1000);
      };
      step(0);
    };
    return () => { run = false; clearTimeout(h); };
  }

  /* ---- 3. Metronom ---- */
  function metronome(el) {
    let h = null, bpm = SN.store.db.settings.metroBpm || 60, n = 0, beatsPer = 4;
    el.innerHTML = `<h1>🎵 ${T('Metronom', 'Метроном')}</h1>
      <p class="muted">${T("Duduqlanishda bo'g'inlab ritmik gapirish, dizartriyada temp, harakat tanaffusida qadam va qarsak uchun.", 'Для слоговой ритмичной речи при заикании, темпа при дизартрии, шагов и хлопков в перерывах.')}</p>
      <div class="card stage"><div class="lamp" id="lp" style="font-size:3rem">🎵</div>
      <div class="big-word" id="bv">${bpm} BPM</div><input type="range" id="bp" min="30" max="160" value="${bpm}">
      <div class="chips" style="justify-content:center;margin-top:10px">${[2, 3, 4].map(b => `<button class="chip ${b === 4 ? 'on' : ''}" data-b="${b}">${b}/4</button>`).join('')}</div>
      <p><button class="btn big" id="go">▶ ${T('Boshlash', 'Начать')}</button></p></div>`;
    const lp = $('#lp', el);
    const tick = () => { const acc = n % beatsPer === 0; n++; lp.classList.add('on'); setTimeout(() => lp.classList.remove('on'), 100); SN.audio.tone([acc ? 1000 : 700], 0.04, 'square'); SN.fb.vibrate('tick'); };
    const start = () => { clearInterval(h); n = 0; h = setInterval(tick, 60000 / bpm); tick(); };
    $('#bp', el).oninput = e => { bpm = +e.target.value; $('#bv', el).textContent = bpm + ' BPM'; SN.store.db.settings.metroBpm = bpm; SN.store.save(); if (h) start(); };
    el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { beatsPer = +b.dataset.b; el.querySelectorAll('[data-b]').forEach(x => x.classList.toggle('on', x === b)); });
    $('#go', el).onclick = () => { if (h) { clearInterval(h); h = null; $('#go', el).textContent = '▶ ' + T('Boshlash', 'Начать'); } else { start(); $('#go', el).textContent = '⏸ ' + T("To'xtatish", 'Стоп'); } };
    return () => clearInterval(h);
  }

  /* ---- 4. Tinchlantiruvchi ovozlar (generatsiya, internetsiz) ---- */
  function calm(el) {
    let nodes = [], cur = null;
    const stop = () => { nodes.forEach(n => { try { n.stop ? n.stop() : n.disconnect(); } catch (e) {} }); nodes = []; cur = null; };
    const play = kind => {
      stop(); cur = kind; const c = SN.audio.unlock(), sr = c.sampleRate, len = sr * 4;
      const buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (kind === 'white') d[i] = w * 0.3;
        else if (kind === 'pink' || kind === 'rain') { b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; d[i] = (b0 + b1 + b2 + w * 0.02) * 0.9; if (kind === 'rain' && Math.random() < 0.0004) d[i] += (Math.random() - 0.5) * 0.9; }
        else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
      }
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const g = c.createGain(); g.gain.value = SN.store.db.settings.volume * 0.6;
      let out = src;
      if (kind === 'waves') { const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 0.12; lg.gain.value = 0.35 * g.gain.value; lfo.connect(lg); lg.connect(g.gain); lfo.start(); nodes.push(lfo); }
      out.connect(g); g.connect(c.destination); src.start(); nodes.push(src, g);
    };
    const kinds = [['rain', '🌧️', T("Yomg'ir", 'Дождь')], ['waves', '🌊', T("To'lqin", 'Волны')], ['pink', '🍃', T('Shamol', 'Ветер')], ['brown', '🌋', T('Chuqur shovqin', 'Глубокий шум')], ['white', '⚪', T('Oq shovqin', 'Белый шум')]];
    el.innerHTML = `<h1>🎧 ${T('Tinchlantiruvchi ovozlar', 'Успокаивающие звуки')}</h1>
      <p class="muted">${T("Eshitish sezgirligi yuqori yoki qo'zg'aluvchan bolani tinchlantirish uchun. Ovozni past qiling.", 'Для успокоения возбудимого ребёнка или при слуховой чувствительности. Держите громкость низкой.')}</p>
      <div class="grid">${kinds.map(([k, e, t]) => `<button class="tile" data-k="${k}"><span class="e">${e}</span><span class="t">${t}</span></button>`).join('')}</div>
      <p><button class="btn sec big" id="st">⏹ ${T("To'xtatish", 'Стоп')}</button></p>`;
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { play(b.dataset.k); el.querySelectorAll('[data-k]').forEach(x => x.style.outline = x === b ? '3px solid var(--pri)' : ''); });
    $('#st', el).onclick = stop;
    return stop;
  }

  /* ---- 5. Pufakchalar (taktil-vizual) ---- */
  function bubbles(el) {
    el.innerHTML = `<h1>🫧 ${T('Pufakchalarni yor', 'Лопай пузыри')}</h1>
      <p class="muted">${T("Barmoq bilan pufakchalarga teging – ular yoriladi, tebranadi va ovoz chiqaradi.", 'Касайтесь пузырей пальцем – они лопаются со звуком и вибрацией.')} <b id="cnt">0</b></p>
      <canvas id="cv" style="width:100%;height:60vh;background:linear-gradient(#e3fafc,#c5f6fa);border-radius:20px;touch-action:none"></canvas>`;
    const cv = $('#cv', el), c = cv.getContext('2d'); let bs = [], raf, cnt = 0;
    const resize = () => { cv.width = cv.clientWidth * devicePixelRatio; cv.height = cv.clientHeight * devicePixelRatio; };
    resize();
    const add = () => bs.push({ x: Math.random() * cv.width, y: cv.height + 40, r: (25 + Math.random() * 35) * devicePixelRatio, v: (0.6 + Math.random()) * devicePixelRatio, hue: Math.random() * 360 });
    for (let i = 0; i < 8; i++) { add(); bs[i].y = Math.random() * cv.height; }
    const loop = () => {
      c.clearRect(0, 0, cv.width, cv.height);
      bs.forEach(b => { b.y -= b.v * (SN.store.db.settings.reducedMotion ? 0.4 : 1); c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fillStyle = `hsla(${b.hue},80%,75%,.45)`; c.fill(); c.strokeStyle = `hsla(${b.hue},70%,50%,.7)`; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(b.x - b.r / 3, b.y - b.r / 3, b.r / 5, 0, 7); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); });
      bs = bs.filter(b => b.y > -b.r); while (bs.length < 8) add();
      raf = requestAnimationFrame(loop);
    };
    loop();
    cv.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * devicePixelRatio, y = (e.clientY - r.top) * devicePixelRatio;
      const i = bs.findIndex(b => Math.hypot(b.x - x, b.y - y) < b.r);
      if (i >= 0) { const b = bs.splice(i, 1)[0]; SN.audio.tone([400 + (1 - b.r / 150) * 600], 0.08, 'sine'); SN.fb.vibrate('tick'); cnt++; $('#cnt', el).textContent = cnt; if (cnt % 15 === 0) { SN.store.addStars(1); SN.ui.refresh && SN.ui.refresh(); } }
    });
    return () => cancelAnimationFrame(raf);
  }

  /* ---- 6. Ko'zgu (kamera) – artikulyatsiya uchun ---- */
  async function mirror(el) {
    const ids = Object.keys(SN.GYM).filter(k => SN.GYM[k].type !== 'massage');
    let gi = 0;
    el.innerHTML = `<h1>🪞 ${T("Ko'zgu", 'Зеркало')}</h1>
      <p class="muted">${T("Bola o'z og'zini ko'rib mashq qiladi. «✅ Tekshirish» bosilsa, kamera mashq to'g'ri bajarilganini tekshiradi.", 'Ребёнок видит свой рот и повторяет упражнение. Кнопка «✅ Проверить» – камера проверит правильность.')}</p>
      <div id="mbox"></div>
      <div class="row" style="justify-content:center;margin-top:10px"><button class="btn sec" id="pv">⬅</button><button class="btn sun" id="ck">✅ ${T('Tekshirish', 'Проверить')}</button><button class="btn" id="nx">${T('Keyingi mashq', 'Следующее')} ➡</button></div>`;
    const plain = async () => {
      SN.face.stop();
      const g = SN.GYM[ids[gi]];
      $('#mbox', el).innerHTML = `<div style="position:relative"><video id="v" playsinline muted style="width:100%;border-radius:20px;transform:scaleX(-1);background:#000;max-height:60vh;object-fit:cover"></video>
        <div id="ov" style="position:absolute;left:10px;right:10px;bottom:10px;background:rgba(255,255,255,.92);border-radius:14px;padding:10px;text-align:center"><span style="font-size:2rem">${g.e}</span> <b>${SN.L(g.name)}</b><br><span class="small">${SN.L(g.text)}</span></div></div>`;
      $('#ck', el).disabled = !SN.face.has(ids[gi]);
      if (SN.store.db.settings.autoSay) { const c = SN.store.child(), l = (c && c.lang) || SN.lang(); SN.audio.speak((g.name[l] || SN.L(g.name)) + '. ' + (g.text[l] || SN.L(g.text)), l === 'ru' ? 'ru-RU' : 'uz-UZ', 0.9); }
      try { await camera($('#v', el)); } catch (e) { camErr(el, e); }
    };
    $('#nx', el).onclick = () => { gi = (gi + 1) % ids.length; stopCam(); plain(); };
    $('#pv', el).onclick = () => { gi = (gi + ids.length - 1) % ids.length; stopCam(); plain(); };
    $('#ck', el).onclick = () => {
      stopCam(); const g = SN.GYM[ids[gi]];
      SN.face.exercise($('#mbox', el), ids[gi], Math.max(3, Math.round(g.sec * 0.6)), ok => { if (ok) { SN.fb.good(); SN.store.addStars(1); SN.ui.refresh(); setTimeout(plain, 600); } });
    };
    await plain();
    return () => { stopCam(); SN.face.stop(); };
  }

  /* ---- 7. Harakat o'yini (kamera, harakatni aniqlash) ---- */
  async function motion(el) {
    el.innerHTML = `<h1>🙌 ${T("Harakat qil – yulduzni ushla!", 'Двигайся – лови звёзды!')}</h1>
      <p class="muted">${T("Kameradan 1–2 metr uzoqda turing. Qo'l yoki tana bilan ekrandagi yulduzga yeting – yulduz portlaydi. Vestibulyar va proprioseptiv faollashtirish uchun.", 'Встаньте в 1–2 м от камеры. Дотянитесь рукой или телом до звезды на экране – она лопнет. Для вестибулярной и проприоцептивной активации.')}</p>
      <div style="position:relative"><video id="v" playsinline muted style="width:100%;border-radius:20px;transform:scaleX(-1);background:#000;max-height:65vh;object-fit:cover"></video>
      <div id="tg" style="position:absolute;font-size:4rem;transform:translate(-50%,-50%);transition:left .2s,top .2s">⭐</div>
      <div style="position:absolute;top:8px;left:8px;background:#fff;border-radius:12px;padding:6px 12px;font-weight:800">⭐ <span id="sc">0</span></div></div>`;
    try { await camera($('#v', el)); } catch (e) { camErr(el, e); return () => {}; }
    const v = $('#v', el), tg = $('#tg', el), W = 64, H = 48;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d', { willReadFrequently: true });
    let prev = null, tx = 0.3, ty = 0.4, score = 0, raf, hits = 0, lastPop = 0;
    const place = () => { tx = 0.15 + Math.random() * 0.7; ty = 0.15 + Math.random() * 0.6; tg.style.left = tx * 100 + '%'; tg.style.top = ty * 100 + '%'; tg.textContent = ['⭐', '🎈', '🍎', '🦋', '🌟'][Math.floor(Math.random() * 5)]; };
    place();
    const loop = () => {
      if (!$('#v', el)) return;
      c.save(); c.scale(-1, 1); c.drawImage(v, -W, 0, W, H); c.restore();
      const img = c.getImageData(0, 0, W, H).data;
      if (prev) {
        const cx = Math.floor(tx * W), cy = Math.floor(ty * H), r = 6; let diff = 0, n = 0;
        for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
          if (x < 0 || y < 0 || x >= W || y >= H) continue; const i = (y * W + x) * 4;
          diff += Math.abs(img[i] - prev[i]) + Math.abs(img[i + 1] - prev[i + 1]) + Math.abs(img[i + 2] - prev[i + 2]); n++;
        }
        const m = diff / (n * 3);
        if (m > 28 && performance.now() - lastPop > 600) hits++; else hits = Math.max(0, hits - 0.2);
        if (hits >= 3) { hits = 0; lastPop = performance.now(); score++; $('#sc', el).textContent = score; SN.fb.good(); if (score % 5 === 0) { SN.store.addStars(1); SN.ui.refresh && SN.ui.refresh(); } SN.store.gameResult('motion', score); place(); }
      }
      prev = img; raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { cancelAnimationFrame(raf); stopCam(); };
  }

  /* ---- 8. Harakat kartalari ---- */
  function cards(el) {
    const c = SN.store.child(), prof = c && SN.store.db.profiles[c.id];
    const rec = SN.fb.recommend(prof && prof.result, c);
    const pool = SN.BREAKS.filter(b => b.minAge <= age().n && rec.breakCats.includes(b.cat));
    const cats = { vestibular: T('Muvozanat', 'Равновесие'), proprio: T('Kuch / tana', 'Сила / тело'), tactile: T('Teginish', 'Тактильные'), calm: T('Tinchlanish', 'Успокоение') };
    let h = null;
    el.innerHTML = `<h1>🤸 ${T('Harakat kartalari', 'Карточки движений')}</h1>
      <p class="muted">${T('Kartalar bolaning yoshi va sensor profiliga qarab tanlanadi.', 'Карточки подбираются по возрасту и сенсорному профилю ребёнка.')}</p>
      <div class="chips">${Object.entries(cats).filter(([k]) => rec.breakCats.includes(k)).map(([k, t]) => `<button class="chip" data-c="${k}">${t}</button>`).join('')}<button class="chip on" data-c="">${T('Hammasi', 'Все')}</button></div>
      <div class="card stage" style="margin-top:12px"><div class="big-emoji" id="e">🎲</div><div class="big-word" id="t" style="font-size:1.6rem"></div><div class="timer" id="tm"></div>
      <button class="btn big" id="go">🎲 ${T('Karta olish', 'Взять карточку')}</button></div>`;
    let cat = '';
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cat = b.dataset.c; el.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); });
    $('#go', el).onclick = () => {
      const p = pool.filter(b => !cat || b.cat === cat); if (!p.length) return;
      const b = p[Math.floor(Math.random() * p.length)]; $('#e', el).textContent = b.e; $('#t', el).textContent = SN.L(b.text);
      clearInterval(h); let t = 10; $('#tm', el).textContent = t;
      h = setInterval(() => { t--; const tm = $('#tm', el); if (!tm) return clearInterval(h); tm.textContent = t; if (t <= 0) { clearInterval(h); SN.fb.good(); SN.store.addStars(1); SN.ui.refresh && SN.ui.refresh(); } }, 1000);
    };
    return () => clearInterval(h);
  }

  /* ---- 9. Bo'shashish (Muz va suv) ---- */
  function relax(el) {
    const S = [
      ['🧊', 'Qo\'llarni mushtga tug\'ing – muzdek qattiq!', 'Сожми кулаки – крепко, как льдинка!', 5],
      ['💧', "Endi bo'shating – qo'llar suvdek yumshoq.", 'Теперь расслабь – руки мягкие, как вода.', 6],
      ['🐢', "Yelkalarni quloqqa ko'taring... ushlab turing.", 'Подними плечи к ушам... подержи.', 5],
      ['🌊', "Tushiring – yelkalar bo'shashdi.", 'Опусти – плечи расслабились.', 6],
      ['🍋', "Yuzni burishtiring – limon yegandek!", 'Сморщи лицо, как будто съел лимон!', 4],
      ['😌', "Yuzni bo'shating. Jag' erkin, til yumshoq.", 'Расслабь лицо. Челюсть свободна, язык мягкий.', 6],
      ['🫁', "Sekin nafas oling... va sekin chiqaring: «hhh».", 'Медленный вдох... и медленный выдох: «ххх».', 8],
      ['🌈', "Barakalla! Tanangiz tinch va yengil.", 'Молодец! Тело спокойное и лёгкое.', 4]
    ];
    let i = 0, h = null;
    el.innerHTML = `<h1>🧘 ${T("Bo'shashish: muz va suv", 'Релаксация: лёд и вода')}</h1>
      <p class="muted">${T("Duduqlanish va dizartriyada mushak tarangligini kamaytirish uchun. Kattalar matnni sekin, tinch ovozda o'qiydi.", 'Для снятия мышечного напряжения при заикании и дизартрии. Взрослый читает текст медленно и спокойно.')}</p>
      <div class="card stage"><div class="big-emoji" id="e">🧘</div><div class="big-word" id="t" style="font-size:1.5rem"></div><div class="progress"><i id="pr"></i></div>
      <button class="btn big" id="go">▶ ${T('Boshlash', 'Начать')}</button></div>`;
    const step = () => {
      if (i >= S.length) { SN.fb.good(); SN.store.addStars(2); SN.ui.refresh && SN.ui.refresh(); return; }
      const s = S[i]; $('#e', el).textContent = s[0]; $('#t', el).textContent = T(s[1], s[2]); $('#pr', el).style.width = (i + 1) / S.length * 100 + '%';
      SN.audio.tone([s[0] === '🧊' || s[0] === '🐢' || s[0] === '🍋' ? 520 : 330], 0.3);
      i++; h = setTimeout(() => $('#e', el) && step(), s[3] * 1000);
    };
    $('#go', el).onclick = () => { clearTimeout(h); i = 0; step(); };
    return () => clearTimeout(h);
  }

  SN.tools = {
    list: [
      { id: 'timer', e: '⏳', t: { uz: 'Vizual taymer', ru: 'Визуальный таймер' }, fn: timer },
      { id: 'breathe', e: '🫁', t: { uz: 'Nafas trenajori', ru: 'Дыхательный тренажёр' }, fn: breathe },
      { id: 'metronome', e: '🎵', t: { uz: 'Metronom', ru: 'Метроном' }, fn: metronome },
      { id: 'calm', e: '🎧', t: { uz: 'Tinchlantiruvchi ovozlar', ru: 'Успокаивающие звуки' }, fn: calm },
      { id: 'bubbles', e: '🫧', t: { uz: 'Pufakchalar', ru: 'Пузыри' }, fn: bubbles },
      { id: 'cards', e: '🤸', t: { uz: 'Harakat kartalari', ru: 'Карточки движений' }, fn: cards },
      { id: 'motion', e: '🙌', t: { uz: "Harakat o'yini (kamera)", ru: 'Игра с движением (камера)' }, fn: motion },
      { id: 'mirror', e: '🪞', t: { uz: "Ko'zgu (kamera)", ru: 'Зеркало (камера)' }, fn: mirror },
      { id: 'relax', e: '🧘', t: { uz: "Bo'shashish", ru: 'Релаксация' }, fn: relax }
    ],
    stopCam
  };
})();
