/* SENSOR-NUTQ — asosiy ilova: ekranlar va navigatsiya */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const T = (a, b) => SN.T(a, b), L = SN.L;
  const app = $('#app');
  const st = SN.store;
  let cleanup = null, navId = 0, adultUntil = 0;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const AVATARS = ['🧒', '👦', '👧', '🐻', '🐰', '🦁', '🐱', '🐶', '🦊', '🐼', '🐸', '🦄'];
  const fmtDate = iso => { const d = new Date(iso); return d.toLocaleDateString(SN.lang() === 'ru' ? 'ru-RU' : 'uz-UZ') + ' ' + d.toTimeString().slice(0, 5); };

  SN.C = () => { const c = st.child(); return SN.CONTENT[(c && c.lang) || SN.lang()] || SN.CONTENT.uz; };
  const age = () => SN.ageCfg(st.child());
  const clang = () => (st.child() && st.child().lang) || SN.lang();

  /* ---------- UI yordamchilari ---------- */
  const ui = SN.ui = {
    toast(msg, ms = 2400) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), ms); },
    modal(html, onMount) { const m = $('#modal'); $('#modalBox').innerHTML = html; m.hidden = false; onMount && onMount($('#modalBox')); },
    close() { $('#modal').hidden = true; $('#modalBox').innerHTML = ''; },
    refresh: () => refreshTop(),
    sensorBreak: then => sensorBreak(then)
  };
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') ui.close(); });

  function refreshTop() {
    const c = st.child();
    const sc = $('#starCount'), nv = '⭐ ' + (c ? (st.db.stars[c.id] || 0) : 0);
    if (sc.textContent !== nv) { sc.textContent = nv; sc.classList.remove('bump'); void sc.offsetWidth; sc.classList.add('bump'); }
    $('#brandSub').textContent = T('Multisensor logopediya', 'Мультисенсорная логопедия');
    $('#bandDot').classList.toggle('on', SN.fb.bandConnected);
    $('#btnLang').textContent = SN.lang() === 'ru' ? 'RU' : 'UZ';
    document.body.classList.toggle('reduced', !!st.db.settings.reducedMotion);
    document.documentElement.style.fontSize = (17 * age().font) + 'px';
  }
  const go = h => { location.hash = h; };
  $('#brand').onclick = () => go('#/');
  $('#btnBack').onclick = () => history.length > 1 ? history.back() : go('#/');
  $('#btnAdult').onclick = () => go('#/adult');
  $('#btnLang').onclick = () => { SN.setLang(SN.lang() === 'ru' ? 'uz' : 'ru'); render(); };

  /* ---------- Kattalar darvozasi ---------- */
  function adultGate(next) {
    if (Date.now() < adultUntil) return next();
    const a = 3 + Math.floor(Math.random() * 6), b = 4 + Math.floor(Math.random() * 5), ans = a + b;
    const opts = [ans, ans + 2, ans - 3].sort(() => Math.random() - 0.5);
    ui.modal(`<h2>👨‍👩‍👧 ${T('Kattalar uchun', 'Для взрослых')}</h2><p>${T('Davom etish uchun javobni tanlang:', 'Выберите ответ, чтобы продолжить:')}</p>
      <div class="big-word">${a} + ${b} = ?</div>
      <div class="row" style="justify-content:center;margin-top:14px">${opts.map(o => `<button class="btn big sec" data-v="${o}">${o}</button>`).join('')}</div>
      <p><button class="btn ghost" id="gcancel">${T('Bekor qilish', 'Отмена')}</button></p>`, box => {
      box.querySelectorAll('[data-v]').forEach(bt => bt.onclick = () => {
        if (+bt.dataset.v === ans) { adultUntil = Date.now() + 15 * 60 * 1000; ui.close(); next(); }
        else { ui.toast(T("Noto'g'ri", 'Неверно')); ui.close(); go('#/'); }
      });
      $('#gcancel', box).onclick = () => { ui.close(); go('#/'); };
    });
  }

  /* ---------- Nishon tovushni ajratish ---------- */
  function tokenize(w, lng) {
    const s = w.replace(/[ʻʼ’‘`]/g, "'"); const out = [];
    if (lng === 'ru') return Array.from(s);
    for (let i = 0; i < s.length;) {
      const two = s.slice(i, i + 2).toLowerCase();
      if (two === 'sh' || two === 'ch' || two === "g'" || two === "o'") { out.push(s.slice(i, i + 2)); i += 2; continue; }
      if (two === 'ng' && s[i + 2] !== "'") { out.push(s.slice(i, i + 2)); i += 2; continue; }
      out.push(s[i]); i++;
    }
    return out;
  }
  const hl = (w, snd) => tokenize(w, clang()).map(x => snd.tok.includes(x.toLowerCase()) ? `<b>${esc(x)}</b>` : esc(x)).join('');

  /* ---------- Sensor tanaffus ---------- */
  function sensorBreak(then) {
    const c = st.child(), prof = c && st.db.profiles[c.id];
    const rec = SN.fb.recommend(prof && prof.result, c);
    const pool = SN.BREAKS.filter(b => b.minAge <= age().n && rec.breakCats.includes(b.cat));
    const b = pool[Math.floor(Math.random() * pool.length)] || SN.BREAKS[0];
    ui.modal(`<h2>🤸 ${T('Sensor tanaffus!', 'Сенсорная пауза!')}</h2><div class="big-emoji">${b.e}</div><p class="big-word" style="font-size:1.5rem">${L(b.text)}</p>
      <div class="timer" id="bt">10</div><button class="btn big ok" id="bd">${T('Bajardim', 'Сделал')} ✅</button>`, box => {
      let t = 10; const h = setInterval(() => { t--; const el = $('#bt', box); if (el) el.textContent = t; if (t <= 0) clearInterval(h); }, 1000);
      $('#bd', box).onclick = () => { clearInterval(h); ui.close(); st.addStars(1); refreshTop(); then(); };
    });
  }

  /* ---------- Bolaning shaxsiy dasturi ---------- */
  function programFor(c) {
    const mods = [];
    (c.disorders || []).forEach(d => (SN.DISORDERS[d] ? SN.DISORDERS[d].program : []).forEach(m => { if (!mods.includes(m)) mods.push(m); }));
    if (!mods.length) mods.push('gym', 'sounds', 'breath', 'naming', 'phonemic');
    if (!mods.includes('tools')) mods.push('tools');
    return mods.filter(m => SN.MODULES[m] && SN.MODULES[m].minAge <= age().n);
  }
  function recommendedSounds(c) {
    const ids = new Set(); (c.dislaliaTypes || []).forEach(t => (SN.DISLALIA_SOUNDS[t] || []).forEach(x => ids.add(x)));
    return ids;
  }
  const tile = (m, extra = '') => `<button class="tile" data-go="${m.go}"><span class="e">${m.e}</span><span class="t">${L(m.t)}</span><span class="s">${L(m.s)}</span>${extra}</button>`;

  /* ================= EKRANLAR ================= */
  const routes = {};

  routes[''] = () => {
    const c = st.child();
    if (!c) return welcome();
    const prog = programFor(c);
    const others = Object.keys(SN.MODULES).filter(k => !prog.includes(k) && SN.MODULES[k].minAge <= age().n);
    const stars = st.db.stars[c.id] || 0, stk = (st.db.stickers[c.id] || []).length;
    const today = new Date().toISOString().slice(0, 10);
    const done = (st.db.attempts[c.id] || []).filter(a => (a.t || '').slice(0, 10) === today).length;
    const first = SN.MODULES[prog[0]];
    const hour = new Date().getHours();
    const hi = hour < 12 ? T('Xayrli tong', 'Доброе утро') : hour < 18 ? T('Salom', 'Привет') : T('Xayrli kech', 'Добрый вечер');
    app.innerHTML = `
      <section class="hero">
        <div class="hero-txt">
          <span class="kicker">✨ ${L(age().label)} · ${c.lang === 'ru' ? 'Русский' : "O'zbek tili"}</span>
          <h1>${hi}, <span class="swoosh">${esc(c.name)}</span>!</h1>
          <p>${(c.disorders || []).length ? T('Bugungi dastur', 'Программа на сегодня') + ': ' + c.disorders.map(d => L(SN.DISORDERS[d].t)).join(', ') + '.' : T("Bugun ham o'ynab, gapirishni o'rganamiz!", 'Сегодня снова играем и учимся говорить!')}</p>
          <div class="row">
            <button class="btn sun big" data-go="${first.go}">${first.e} ${T('Boshlaymiz', 'Начинаем')} <span class="arr">→</span></button>
            ${st.db.children.length > 1 ? `<button class="btn ghost" id="switch">👥 ${T('Boshqa bola', 'Другой ребёнок')}</button>` : ''}
          </div>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="ring"></div><div class="orb-shadow"></div><div class="orb"><span class="av">${c.avatar}</span></div>
          <span class="fl f1">🔤</span><span class="fl f2">⭐</span><span class="fl f3">🎈</span><span class="fl f4">🎵</span>
        </div>
        <span class="shape s1"></span><span class="shape s2"></span><span class="shape s3"></span>
      </section>
      <div class="stats">
        <button class="stat" data-go="#/stickers"><span class="si">⭐</span><div><b>${stars}</b><span>${T('yulduz', 'звёзд')}</span></div></button>
        <button class="stat" data-go="#/stickers"><span class="si">🏆</span><div><b>${stk}</b><span>${T('stiker', 'наклеек')}</span></div></button>
        <div class="stat"><span class="si">🎯</span><div><b>${done}</b><span>${T('bugun mashq', 'упражнений сегодня')}</span></div></div>
      </div>
      <div class="sec-h"><h2>⭐ ${T('Mening dasturim', 'Моя программа')}</h2><button class="link" data-go="#/tools">🧰 ${T('Tanaffus', 'Перерыв')} →</button></div>
      <div class="grid big">${prog.map(k => tile(SN.MODULES[k])).join('')}</div>
      ${others.length ? `<div class="sec-h"><h2>🧭 ${T("Boshqa bo'limlar", 'Другие разделы')}</h2></div><div class="grid">${others.map(k => tile(SN.MODULES[k])).join('')}
        <button class="tile" data-go="#/stickers"><span class="e">🏆</span><span class="t">${T('Mukofotlarim', 'Мои награды')}</span></button></div>` : ''}
      ${!st.db.profiles[c.id] ? `<div class="card note" style="margin-top:20px"><span class="ni">🧩</span><div><b>${T('Kattalar uchun', 'Для взрослых')}:</b> ${T("bolaning sensor profilini to'ldiring – dastur javob turini (ko'rish, ovoz, tebranish) bolaga moslaydi.", 'заполните сенсорный профиль ребёнка – программа подстроит каналы подкрепления (зрение, звук, вибрация).')}
        <div style="margin-top:10px"><button class="btn" data-go="#/adult/profile">${T("Sensor profilni to'ldirish", 'Заполнить сенсорный профиль')} <span class="arr">→</span></button></div></div></div>` : ''}`;
    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    const sw = $('#switch'); if (sw) sw.onclick = pickChild;
  };

  function pickChild() {
    ui.modal(`<h2>${T('Kim mashq qiladi?', 'Кто занимается?')}</h2><div class="grid">${st.db.children.map(c => `<button class="tile" data-id="${c.id}"><span class="e">${c.avatar}</span><span class="t">${esc(c.name)}</span></button>`).join('')}</div>`, box => {
      box.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { st.db.activeChild = b.dataset.id; st.save(); ui.close(); render(); });
    });
  }

  function welcome() {
    app.innerHTML = `
      <section class="hero welcome">
        <div class="hero-txt">
          <span class="kicker">🇺🇿 🇷🇺 ${T('2–9 yoshli bolalar uchun', 'для детей 2–9 лет')}</span>
          <h1>${T('Bolangiz nutqini', 'Развиваем речь')} <span class="swoosh">${T("o'yin orqali", 'через игру')}</span> ${T('rivojlantiramiz', 'вашего ребёнка')}</h1>
          <ul class="checks">
            <li>${T("Ko'rib, eshitib va tebranish orqali his qilib o'rganadi", 'Учится, видя, слыша и ощущая звуки через вибрацию')}</li>
            <li>${T("Dislaliya, dizartriya, duduqlanish, alaliya, afaziya", 'Дислалия, дизартрия, заикание, алалия, афазия')}</li>
            <li>${T("Internetsiz ishlaydi, ma'lumotlar qurilmada qoladi", 'Работает без интернета, данные остаются на устройстве')}</li>
          </ul>
          <div class="chips" style="margin-bottom:16px"><button class="chip ${SN.lang() === 'uz' ? 'on' : ''}" data-l="uz">🇺🇿 O'zbekcha</button><button class="chip ${SN.lang() === 'ru' ? 'on' : ''}" data-l="ru">🇷🇺 Русский</button></div>
          <button class="btn sun big" id="start">${T("Bolani qo'shish", 'Добавить ребёнка')} <span class="arr">→</span></button>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="ring"></div><div class="orb-shadow"></div><div class="orb"><span class="av">🗣️</span></div>
          <span class="fl f1">👂</span><span class="fl f2">⭐</span><span class="fl f3">🎈</span><span class="fl f4">📳</span>
        </div>
        <span class="shape s1"></span><span class="shape s2"></span><span class="shape s3"></span>
      </section>
      <div class="feat">
        <div class="card"><div class="fi">🎮</div><b>${T('Biofeedback o\'yinlari', 'Игры с биообратной связью')}</b><p>${T('Mikrofon bolaning nafasi va ovoziga javob beradi', 'Микрофон реагирует на дыхание и голос ребёнка')}</p></div>
        <div class="card"><div class="fi">🔤</div><b>${T('Ikki tilda', 'На двух языках')}</b><p>${T("O'zbek tilida 13, rus tilida 12 tovush", '13 узбекских и 12 русских звуков')}</p></div>
        <div class="card"><div class="fi">🧸</div><b>${T('Yoshga mos', 'По возрасту')}</b><p>${T('2–3, 3–5, 5–7 va 7–9 yosh guruhlari', 'Группы 2–3, 3–5, 5–7 и 7–9 лет')}</p></div>
        <div class="card"><div class="fi">📈</div><b>${T('Logoped uchun', 'Для логопеда')}</b><p>${T('Diagnostika, natijalar va hisobot', 'Диагностика, результаты и отчёты')}</p></div>
      </div>`;
    app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { SN.setLang(b.dataset.l); render(); });
    $('#start').onclick = () => childForm();
  }

  function childForm(ex) {
    let av = ex ? ex.avatar : AVATARS[0];
    const dis = new Set(ex ? ex.disorders || [] : []), dtypes = new Set(ex ? ex.dislaliaTypes || [] : []);
    ui.modal(`<h2>${ex ? T('Tahrirlash', 'Редактировать') : T('Yangi bola', 'Новый ребёнок')}</h2><div style="text-align:left">
      <label>${T('Ismi', 'Имя')}</label><input id="cn" maxlength="30" value="${ex ? esc(ex.name) : ''}">
      <label>${T('Yoshi', 'Возраст')}</label><select id="ca">${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(a => `<option ${ex && ex.age == a ? 'selected' : (!ex && a === 5 ? 'selected' : '')}>${a}</option>`).join('')}</select>
      <label>${T('Yosh guruhi (dastur murakkabligi)', 'Возрастная группа (сложность программы)')}</label>
      <div class="chips" id="ag">${Object.keys(SN.AGES).map(k => `<button class="chip" data-ag="${k}">${L(SN.AGES[k].label)}</button>`).join('')}</div>
      <label>${T('Bolaning nutq tili', 'Язык речи ребёнка')}</label>
      <div class="chips" id="lg"><button class="chip" data-lg="uz">O'zbek</button><button class="chip" data-lg="ru">Русский</button></div>
      <label>${T('Nutq holati (bir nechtasini tanlash mumkin)', 'Речевое нарушение (можно несколько)')}</label>
      <div class="chips">${Object.entries(SN.DISORDERS).map(([k, d]) => `<button class="chip ${dis.has(k) ? 'on' : ''}" data-d="${k}">${d.e} ${L(d.t)}</button>`).join('')}</div>
      <div id="dt" ${dis.has('dislalia') ? '' : 'hidden'}><label>${T('Dislaliya turi', 'Вид дислалии')}</label>
        <div class="chips">${Object.entries(SN.DISORDERS.dislalia.types).map(([k, t]) => `<button class="chip ${dtypes.has(k) ? 'on' : ''}" data-t="${k}">${L(t)}</button>`).join('')}</div></div>
      <label>${T('Izoh (tashxis, xususiyatlar)', 'Примечание (заключение, особенности)')}</label><input id="cd" value="${ex ? esc(ex.diag || '') : ''}">
      <label>${T('Rasm', 'Картинка')}</label><div class="chips">${AVATARS.map(a => `<button class="avatar-pick ${a === av ? 'on' : ''}" data-a="${a}">${a}</button>`).join('')}</div></div>
      <div class="row" style="justify-content:center;margin-top:16px"><button class="btn big" id="cs">${T('Saqlash', 'Сохранить')}</button><button class="btn ghost" id="cx">${T('Bekor', 'Отмена')}</button></div>`, box => {
      let ag = ex ? ex.ageGroup : SN.ageFromYears(5), lg = ex ? ex.lang : SN.lang();
      const mark = () => { box.querySelectorAll('[data-ag]').forEach(x => x.classList.toggle('on', x.dataset.ag === ag)); box.querySelectorAll('[data-lg]').forEach(x => x.classList.toggle('on', x.dataset.lg === lg)); };
      mark();
      $('#ca', box).onchange = e => { ag = SN.ageFromYears(+e.target.value); mark(); };
      box.querySelectorAll('[data-ag]').forEach(b => b.onclick = () => { ag = b.dataset.ag; mark(); });
      box.querySelectorAll('[data-lg]').forEach(b => b.onclick = () => { lg = b.dataset.lg; mark(); });
      box.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { dis.has(b.dataset.d) ? dis.delete(b.dataset.d) : dis.add(b.dataset.d); b.classList.toggle('on'); $('#dt', box).hidden = !dis.has('dislalia'); });
      box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { dtypes.has(b.dataset.t) ? dtypes.delete(b.dataset.t) : dtypes.add(b.dataset.t); b.classList.toggle('on'); });
      box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { av = b.dataset.a; box.querySelectorAll('[data-a]').forEach(x => x.classList.toggle('on', x === b)); });
      $('#cx', box).onclick = ui.close;
      $('#cs', box).onclick = () => {
        const name = $('#cn', box).value.trim(); if (!name) return ui.toast(T('Ismni kiriting', 'Введите имя'));
        const data = { name, age: +$('#ca', box).value, ageGroup: ag, lang: lg, avatar: av, diag: $('#cd', box).value.trim(), disorders: [...dis], dislaliaTypes: [...dtypes] };
        if (ex) { Object.assign(ex, data); st.save(); } else st.addChild(data);
        ui.close(); render();
      };
    });
  }

  /* --- Tovushlar ro'yxati --- */
  routes['sounds'] = () => {
    const c = st.child(), att = st.db.attempts[c.id] || [], rec = recommendedSounds(c);
    const groups = {}; SN.C().sounds.forEach(s => (groups[s.group] = groups[s.group] || []).push(s));
    app.innerHTML = `<h1>🔤 ${T("Qaysi tovushni o'rganamiz?", 'Какой звук учим?')}</h1>` + Object.keys(groups).map(g => `<h2>${g}</h2><div class="grid">${groups[g].map(s => {
      const a = att.filter(x => x.sound === s.id && x.mode !== 'game'); const ok = a.filter(x => x.ok).length;
      return `<button class="tile letter" data-id="${s.id}" ${rec.has(s.id) ? 'style="outline:3px solid var(--acc)"' : ''}><span class="e">${s.letter}</span><span class="s">${s.img.e} ${s.words.slice(0, 2).map(w => w.e).join(' ')}</span>${rec.has(s.id) ? `<span class="pill warn">${T('tavsiya', 'рекомендуется')}</span>` : ''}${a.length ? `<span class="pill ok">${ok}/${a.length}</span>` : ''}</button>`;
    }).join('')}</div>`).join('');
    app.querySelectorAll('[data-id]').forEach(b => b.onclick = () => go('#/sound/' + b.dataset.id));
  };

  /* --- Tovush mashqi --- */
  const STEPN = { gym: { uz: 'Gimnastika', ru: 'Гимнастика' }, iso: { uz: 'Tovush', ru: 'Звук' }, syl: { uz: "Bo'g'in", ru: 'Слог' }, word: { uz: "So'z", ru: 'Слово' }, phrase: { uz: 'Gap', ru: 'Фраза' }, tw: { uz: 'Tez aytish', ru: 'Скороговорка' } };
  routes['sound'] = (id, step) => {
    const s = SN.C().sounds.find(x => x.id === id); if (!s) return go('#/sounds');
    const steps = age().steps; step = steps.includes(step) ? step : steps[0];
    app.innerHTML = `<div class="row" style="justify-content:space-between"><h1>${s.letter}</h1><button class="btn sec" id="info">ℹ️ ${T('Qanday aytiladi?', 'Как произносить?')}</button></div>
      <div class="steps">${steps.map((k, i) => `<span class="${k === step ? 'on' : ''}" data-s="${k}" role="button">${i + 1}. ${L(STEPN[k])}</span>`).join('')}</div><div id="stage"></div>`;
    app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => go(`#/sound/${id}/${b.dataset.s}`));
    $('#info').onclick = () => ui.modal(`<h2>${s.letter}</h2><p style="text-align:left">${s.articulation}</p><p style="text-align:left" class="muted">${s.pairNote}</p><button class="btn" onclick="SN.ui.close()">OK</button>`);
    const stage = $('#stage');
    const next = () => { const i = steps.indexOf(step); if (i < steps.length - 1) go(`#/sound/${id}/${steps[i + 1]}`); else { SN.fb.good(); ui.toast(T('🎉 Barakalla! Mashq tugadi.', '🎉 Молодец! Занятие окончено.')); go('#/sounds'); } };
    if (step === 'gym') return gymRunner(stage, s.gym.slice(0, age().gymCount), next);
    if (step === 'iso') return isoStep(stage, s, next);
    const n = age().items;
    const items = step === 'syl' ? s.syllables.slice(0, n).map(x => ({ w: x, e: s.img.e }))
      : step === 'word' ? s.words.slice(0, n)
        : step === 'phrase' ? s.phrases.map(x => ({ w: x, e: '💬' }))
          : (s.tw || SN.C().generalTw).concat(s.tw ? [] : []).map(x => ({ w: x, e: '🌀' }));
    itemRunner(stage, s, items, step, next);
  };

  async function isoStep(el, s, next) {
    const sym = s.letter.split(' ')[1];
    el.innerHTML = `<div class="card stage"><div class="big-emoji">${s.img.e}</div><div class="big-word" style="color:var(--pri)">${esc(s.img.t)}</div>
      <p>${s.articulation}</p><div class="row" style="justify-content:center"><button class="btn sec" id="hear">🔊 ${T('Namunani eshitish', 'Послушать образец')}</button><button class="btn ghost" id="mir">🪞 ${T("Ko'zgu", 'Зеркало')}</button></div>
      <div id="scope" style="margin-top:12px"></div>
      <div class="judge"><button class="btn ok big" id="ok">✅ ${T("To'g'ri aytdi", 'Правильно')}</button><button class="btn warn big" id="no">🔁 ${T('Yana', 'Ещё')}</button></div>
      <p><button class="btn ghost" id="nx">${T('Keyingi bosqich', 'Следующий шаг')} ➡</button></p></div>`;
    $('#hear', el).onclick = async () => { const r = await SN.audio.say(sym, `${clang()}:${s.id}:${sym}`, SN.C().code); if (r === false) ui.toast(T("Namuna yo'q – kattalar aytib bersin yoki panelda yozib qo'ysin.", 'Нет образца – пусть взрослый произнесёт или запишет в панели.')); };
    $('#mir', el).onclick = () => go('#/tool/mirror');
    const my = navId;
    const off = await SN.games.soundScope($('#scope', el), s);
    if (my !== navId) { off && off(); return; }
    cleanup = () => { off && off(); SN.fb.continuous(false); };
    let n = 0;
    $('#ok', el).onclick = () => { SN.fb.good(); st.addAttempt({ sound: s.id, item: '[iso]', ok: true, mode: 'adult', step: 'iso' }); st.addStars(1); refreshTop(); if (++n >= (age().n <= 3 ? 2 : 3)) next(); };
    $('#no', el).onclick = () => { SN.fb.tryAgain(); st.addAttempt({ sound: s.id, item: '[iso]', ok: false, mode: 'adult', step: 'iso' }); };
    $('#nx', el).onclick = next;
  }

  let sinceBreak = 0;
  const maybeBreak = then => { if (++sinceBreak < (st.db.settings.breakEvery || age().breakEvery)) return then(); sinceBreak = 0; sensorBreak(then); };

  /* ---------- Mikrofon: bolani eshitish ----------
     Nutqni tanish bo'lsa – so'zni tekshiradi; bo'lmasa (masalan iPhone'da o'zbekcha) – ovozni eshitib, yozib oladi,
     bola o'z ovozini qayta eshitishi mumkin, bahoni kattalar beradi. */
  async function micFlow(el, target, judge) {
    const mic = $('#mic', el), out = $('#heard', el); if (!mic || !out) return;
    mic.classList.add('listening'); mic.disabled = true;
    out.innerHTML = `🎤 <b>${T('Tinglayapman... gapir!', 'Слушаю... говори!')}</b><div class="lvl"><i></i></div>`;
    const my = navId;
    const r = await SN.audio.listen(target, SN.C().code, age().asr, l => { const i = out.querySelector('.lvl i'); if (i) i.style.width = Math.round(l * 100) + '%'; });
    if (my !== navId || !document.body.contains(out)) return;
    mic.classList.remove('listening'); mic.disabled = false;
    if (r.error === 'mic') { out.innerHTML = '⚠️ ' + T("Mikrofonga ruxsat berilmadi. Brauzer sozlamalarida mikrofonni yoqing (Telegram ichida emas, Safari yoki Chrome'da oching).", 'Нет доступа к микрофону. Разрешите микрофон в настройках браузера (откройте в Safari или Chrome, не внутри Telegram).'); return; }
    if (!r.voice) { out.innerHTML = '🙉 ' + T("Ovoz eshitilmadi. Telefonga yaqinroq kelib, balandroq ayt.", 'Голос не услышан. Подойди ближе и скажи громче.'); return; }
    if (r.mode === 'asr') {
      out.innerHTML = `${T('Eshitildi', 'Услышано')}: «<b>${esc(r.heard)}</b>» · ${Math.round(r.score * 100)}%`;
      if (r.ok) judge(true, 'asr', r.heard); else { SN.fb.tryAgain(); judge(false, 'asr', r.heard, true); }
      return;
    }
    out.innerHTML = `✅ <b>${T('Eshitdim!', 'Услышал!')}</b> (${r.dur.toFixed(1)} ${T('soniya', 'сек')})
      ${r.blob ? `<button class="btn sec" id="me" style="margin:6px">▶ ${T("O'zingni eshit", 'Послушай себя')}</button>` : ''}
      <br><span class="small">${T("To'g'ri aytdimi? Kattalar ✅ yoki 🔁 tugmasini bossin.", 'Правильно ли сказал? Взрослый нажимает ✅ или 🔁.')}</span>`;
    const me = out.querySelector('#me'); if (me) me.onclick = () => SN.audio.playBlob(r.blob);
    SN.fb.burst && SN.fb.burst('try');
  }
  SN.ui.micFlow = (el, target, judge) => micFlow(el, target, judge);

  function itemRunner(el, s, items, step, next) {
    let i = 0, okCount = 0;
    const show = () => {
      if (i >= items.length) {
        el.innerHTML = `<div class="card stage"><div class="big-emoji">🏅</div><h2>${T('Ajoyib!', 'Отлично!')} ${okCount} / ${items.length}</h2>
          <div class="row" style="justify-content:center"><button class="btn sec" id="rep">🔁 ${T('Takrorlash', 'Повторить')}</button><button class="btn big" id="nx">${T('Keyingi bosqich', 'Следующий шаг')} ➡</button></div></div>`;
        $('#rep', el).onclick = () => { i = 0; okCount = 0; show(); }; $('#nx', el).onclick = next; return;
      }
      const it = items[i], key = `${clang()}:${s.id}:${it.w}`;
      const asr = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
      el.innerHTML = `<div class="card stage">
        <div class="progress"><i style="width:${i / items.length * 100}%"></i></div>
        <div class="big-emoji">${it.e}</div>
        <div class="big-word" ${step === 'tw' || step === 'phrase' ? 'style="font-size:1.7rem"' : ''}>${hl(it.w, s)}</div>
        ${it.pos ? `<span class="pill">${clang() === 'ru' ? `звук в ${it.pos} слова` : `tovush so'z ${it.pos}da`}</span>` : ''}
        <div class="row" style="justify-content:center;margin-top:14px">
          <button class="btn sec big" id="hear">🔊 ${T('Eshit', 'Слушай')}</button>
          ${asr ? `<button class="btn big" id="mic">🎤 ${T('Ayt', 'Скажи')}</button>` : ''}</div>
        <p id="heard" class="muted"></p>
        <div class="judge"><button class="btn ok big" id="ok">✅ ${T("To'g'ri", 'Верно')}</button><button class="btn warn big" id="no">🔁 ${T('Yana urin', 'Ещё раз')}</button></div>
        <p class="small muted">${T("🔊 – dastur aytib beradi, 🎤 – bola aytadi, dastur eshitadi. Yakuniy bahoni kattalar beradi.", '🔊 – программа произносит, 🎤 – ребёнок говорит, программа слушает. Итоговую оценку ставит взрослый.')}</p>
        <button class="btn ghost" id="skip">${T("O'tkazib yuborish", 'Пропустить')} ⏭</button></div>`;
      $('#hear', el).onclick = async () => { const r = await SN.audio.say(it.w, key, SN.C().code); if (r === false) ui.toast(T("Namuna yo'q – kattalar aytib bersin", 'Нет образца – произнесёт взрослый')); };
      const mark = (ok, mode, heard) => {
        st.addAttempt({ sound: s.id, item: it.w, ok, mode, step, heard });
        if (ok) { okCount++; SN.fb.good(); const stk = st.addStars(1); refreshTop(); if (stk) ui.toast(T('Yangi stiker: ', 'Новая наклейка: ') + stk); setTimeout(() => { i++; maybeBreak(show); }, 900); }
        else SN.fb.tryAgain();
      };
      $('#ok', el).onclick = () => mark(true, 'adult');
      $('#no', el).onclick = () => mark(false, 'adult');
      $('#skip', el).onclick = () => { i++; show(); };
      const mic = $('#mic', el);
      if (mic) mic.onclick = () => micFlow(el, step === 'syl' ? null : it.w, (ok, mode, heard, missOnly) => missOnly ? st.addAttempt({ sound: s.id, item: it.w, ok: false, mode, step, heard }) : mark(ok, mode, heard));
      if (st.db.settings.autoSay) setTimeout(() => { if (document.body.contains(el) && $('#hear', el)) SN.audio.say(it.w, key, SN.C().code, true); }, 450);
    };
    show();
  }

  /* --- Gimnastika / mimika / massaj --- */
  function gymRunner(el, ids, next) {
    let i = 0, timer = null;
    const show = () => {
      clearInterval(timer);
      if (i >= ids.length) { el.innerHTML = `<div class="card stage"><div class="big-emoji">💪</div><h2>${T('Tugadi!', 'Готово!')}</h2><button class="btn big" id="nx">${T('Davom etish', 'Продолжить')} ➡</button></div>`; $('#nx', el).onclick = next; return; }
      const g = SN.GYM[ids[i]], sec = Math.round(g.sec * (g.type === 'massage' ? 1 : age().gymMul));
      el.innerHTML = `<div class="card stage"><div class="progress"><i style="width:${i / ids.length * 100}%"></i></div>
        <div class="big-emoji">${g.e}</div><h2>${L(g.name)}</h2><p style="font-size:1.15rem">${L(g.text)}</p>
        <div class="timer" id="tm">${sec}</div>
        <div class="row" style="justify-content:center"><button class="btn big" id="go">▶ ${T('Boshlash', 'Начать')}</button><button class="btn sec" id="sk">${T('Keyingisi', 'Дальше')} ⏭</button>${SN.face.has(ids[i]) ? `<button class="btn sun" id="cam">📷 ${T('Kamera tekshirsin', 'Камера проверит')}</button>` : `<button class="btn ghost" id="mir">🪞</button>`}</div><div id="camBox"></div>
        ${g.type === 'massage' ? `<p class="small" style="color:var(--warn)">⚠️ ${T("Massajni faqat kattalar, toza qo'l bilan bajaradi. Og'riq yoki qarshilik bo'lsa – to'xtating. Dizartriyada logoped/nevrolog tavsiyasi bilan.", 'Массаж выполняет только взрослый чистыми руками. При боли или сопротивлении – остановитесь. При дизартрии – по рекомендации логопеда/невролога.')}</p>` : `<p class="small muted">${T("Oyna oldida bajaring: bola o'z og'zini ko'rishi muhim.", 'Выполняйте перед зеркалом: ребёнку важно видеть свой рот.')}</p>`}</div>`;
      $('#sk', el).onclick = () => { i++; show(); };
      const mir = $('#mir', el); if (mir) mir.onclick = () => go('#/tool/mirror');
      const camB = $('#cam', el);
      if (camB) camB.onclick = () => {
        clearInterval(timer); camB.disabled = true; $('#go', el).disabled = true; $('#tm', el).hidden = true;
        setTimeout(() => $('#camBox', el).scrollIntoView({ behavior: 'smooth', block: 'center' }), 300);
        SN.face.exercise($('#camBox', el), ids[i], sec, ok => { if (!ok) return; SN.fb.good(); st.addStars(1); refreshTop(); setTimeout(() => { i++; show(); }, 400); });
      };
      if (st.db.settings.autoSay) setTimeout(() => { if (document.body.contains(el)) SN.audio.speak((g.name[clang()] || L(g.name)) + '. ' + (g.text[clang()] || L(g.text)), clang() === 'ru' ? 'ru-RU' : 'uz-UZ', 0.9, true); }, 350);
      $('#go', el).onclick = () => {
        let t = sec; $('#go', el).disabled = true;
        timer = setInterval(() => {
          t--; const tm = $('#tm', el); if (!tm) return clearInterval(timer);
          tm.textContent = t; SN.fb.tick();
          if (t <= 0) { clearInterval(timer); SN.fb.good(); st.addStars(1); refreshTop(); setTimeout(() => { i++; show(); }, 800); }
        }, 1000);
      };
    };
    cleanup = () => { clearInterval(timer); SN.face.stop(); };
    show();
  }
  routes['gym'] = (type = 'gym') => {
    const ids = Object.keys(SN.GYM).filter(k => SN.GYM[k].type === type);
    const title = { gym: T('Artikulyatsion gimnastika', 'Артикуляционная гимнастика'), mimic: T('Mimika mashqlari', 'Мимическая гимнастика'), massage: T('Logopedik massaj', 'Логопедический массаж') }[type];
    app.innerHTML = `<h1>${title}</h1><p class="muted">${T('Har kuni 5–7 daqiqa.', 'Ежедневно 5–7 минут.')}</p>
      <div class="chips" style="margin-bottom:12px">${['gym', 'mimic', 'massage'].map(t => `<button class="chip ${t === type ? 'on' : ''}" data-t="${t}">${L(SN.MODULES[t].t)}</button>`).join('')}</div>
      <div class="grid">${ids.map(k => `<button class="tile" data-k="${k}"><span class="e">${SN.GYM[k].e}</span><span class="t">${L(SN.GYM[k].name)}</span></button>`).join('')}</div>
      <div style="margin-top:14px"><button class="btn big" id="all">▶ ${T('Hammasini ketma-ket', 'Все подряд')}</button></div><div id="stage" style="margin-top:14px"></div>`;
    app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => go('#/gym/' + b.dataset.t));
    const stage = $('#stage');
    const run = list => { gymRunner(stage, list, () => { stage.innerHTML = ''; ui.toast(T('Barakalla!', 'Молодец!')); }); stage.scrollIntoView({ behavior: 'smooth' }); };
    app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => run([b.dataset.k]));
    $('#all').onclick = () => run(type === 'gym' ? ids.slice(0, Math.max(4, age().gymCount * 2)) : ids);
  };

  /* --- O'yinlar --- */
  routes['game'] = async id => {
    const fn = SN.games.fns[id]; if (!fn) return go('#/');
    const my = navId; const off = await fn(app);
    if (my !== navId) { off && off(); return; }
    cleanup = off;
  };
  /* --- Til mashqlari --- */
  routes['lex'] = (id, arg) => { const fn = SN.lex[id]; if (!fn) return go('#/'); const off = fn(app, arg); if (typeof off === 'function') cleanup = off; };
  /* --- Instrumentlar --- */
  routes['tools'] = () => {
    app.innerHTML = `<h1>🧰 ${T('Tanaffus va sensor instrumentlari', 'Инструменты для перерыва и сенсорики')}</h1>
      <p class="muted">${T("Mashg'ulotlar orasida bolaning sensor tizimini tartibga solish, tinchlantirish yoki faollashtirish uchun.", 'Для регуляции сенсорной системы ребёнка между заданиями: успокоить или активизировать.')}</p>
      <div class="grid big">${SN.tools.list.map(t => `<button class="tile" data-id="${t.id}"><span class="e">${t.e}</span><span class="t">${L(t.t)}</span></button>`).join('')}</div>`;
    app.querySelectorAll('[data-id]').forEach(b => b.onclick = () => go('#/tool/' + b.dataset.id));
  };
  routes['tool'] = async id => {
    const t = SN.tools.list.find(x => x.id === id); if (!t) return go('#/tools');
    const my = navId; const off = await t.fn(app);
    if (my !== navId) { off && off(); return; }
    cleanup = off;
  };

  /* --- Mukofotlar --- */
  routes['stickers'] = () => {
    const c = st.child(), stars = st.db.stars[c.id] || 0, stk = st.db.stickers[c.id] || [];
    app.innerHTML = `<h1>🏆 ${esc(c.name)}</h1>
      <div class="card stage"><div class="big-word">⭐ ${stars}</div><p class="muted">${T('Har 10 yulduzga yangi stiker!', 'За каждые 10 звёзд – новая наклейка!')} ${10 - stars % 10} ⭐</p>
      <div class="progress"><i style="width:${stars % 10 * 10}%"></i></div></div>
      <div class="stickers">${stk.length ? stk.map(s => `<span>${s}</span>`).join('') : `<p class="muted">${T("Hali stiker yo'q.", 'Пока наклеек нет.')}</p>`}</div>`;
  };

  /* ================= KATTALAR PANELI ================= */
  routes['adult'] = (sub, a2) => adultGate(() => {
    if (sub && adult[sub]) return adult[sub](a2);
    const c = st.child();
    app.innerHTML = `<h1>👨‍⚕️ ${T('Logoped / ota-ona paneli', 'Панель логопеда / родителя')}</h1>
      ${c ? `<p>${T('Faol bola', 'Активный ребёнок')}: <b>${c.avatar} ${esc(c.name)}</b>, ${c.age} · ${L(age().label)}</p>` : ''}
      <div class="grid">
        ${[['children', '👥', T('Bolalar', 'Дети')], ['profile', '🧩', T('Sensor profil', 'Сенсорный профиль')], ['diag', '📋', T('Diagnostika', 'Диагностика')], ['results', '📈', T('Natijalar', 'Результаты')],
        ['samples', '🎙️', T('Namuna ovozlar', 'Образцы голоса')], ['settings', '⚙️', T('Sozlamalar', 'Настройки')], ['band', '⌚', T('Bilakuzuk (ESP32)', 'Браслет (ESP32)')], ['data', '💾', T('Eksport / zaxira', 'Экспорт / резерв')], ['help', '📖', T("Qo'llanma", 'Руководство')]]
        .map(([k, e, t]) => `<button class="tile" data-k="${k}"><span class="e">${e}</span><span class="t">${t}</span></button>`).join('')}
      </div>`;
    app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => go('#/adult/' + b.dataset.k));
  });

  const adult = {};
  const needChild = () => { if (!st.child()) { ui.toast(T("Avval bola qo'shing", 'Сначала добавьте ребёнка')); go('#/adult/children'); return false; } return true; };

  adult.children = () => {
    app.innerHTML = `<h1>👥 ${T('Bolalar', 'Дети')}</h1><div class="card" style="overflow-x:auto"><table><tr><th></th><th>${T('Ism', 'Имя')}</th><th>${T('Yosh', 'Возраст')}</th><th>${T('Til', 'Язык')}</th><th>${T('Holat', 'Нарушение')}</th><th></th></tr>
      ${st.db.children.map(c => `<tr><td style="font-size:1.8rem">${c.avatar}</td><td><b>${esc(c.name)}</b> ${c.id === st.db.activeChild ? `<span class="pill ok">${T('faol', 'активен')}</span>` : ''}</td><td>${c.age} (${L(SN.ageCfg(c).label)})</td><td>${(c.lang || 'uz').toUpperCase()}</td><td class="small">${(c.disorders || []).map(d => L(SN.DISORDERS[d].t)).join(', ') || '—'}</td>
      <td class="row"><button class="btn sec" data-a="${c.id}">${T('Tanlash', 'Выбрать')}</button><button class="btn ghost" data-e="${c.id}">✏️</button><button class="btn danger" data-d="${c.id}">🗑</button></td></tr>`).join('')}
      </table></div><button class="btn big" id="add">➕ ${T("Bola qo'shish", 'Добавить ребёнка')}</button>`;
    $('#add').onclick = () => childForm();
    app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { st.db.activeChild = b.dataset.a; st.save(); refreshTop(); adult.children(); });
    app.querySelectorAll('[data-e]').forEach(b => b.onclick = () => childForm(st.db.children.find(c => c.id === b.dataset.e)));
    app.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { if (confirm(T("Bola va uning barcha natijalari o'chirilsinmi?", 'Удалить ребёнка и все его результаты?'))) { st.removeChild(b.dataset.d); refreshTop(); adult.children(); } });
  };

  adult.profile = () => {
    if (!needChild()) return; const c = st.child();
    const prev = st.db.profiles[c.id], ans = prev ? prev.answers.slice() : [], sc = SN.SCALE[SN.lang()] || SN.SCALE.uz;
    app.innerHTML = `<h1>🧩 ${T('Sensor profil', 'Сенсорный профиль')}: ${esc(c.name)}</h1>
      <p class="muted">${T("Bolaning oxirgi 1–2 oydagi xulqiga qarab javob bering. Bu skrining so'rovnomasi, tibbiy tashxis emas.", 'Отвечайте по поведению ребёнка за последние 1–2 месяца. Это скрининговая анкета, не медицинский диагноз.')}</p>
      <div class="card">${SN.QUESTIONS.map((q, i) => `<div class="q"><div><span class="pill">${L(SN.DOMAINS[q.d])}</span> ${i + 1}. ${L(q.q)}</div>
        <div class="opts">${sc.map((t, v) => `<button data-q="${i}" data-v="${v}" class="${ans[i] === v ? 'on' : ''}">${t}</button>`).join('')}</div></div>`).join('')}</div>
      <button class="btn big" id="calc">${T('Natijani hisoblash', 'Рассчитать')}</button><div id="res"></div>`;
    app.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { ans[+b.dataset.q] = +b.dataset.v; app.querySelectorAll(`[data-q="${b.dataset.q}"]`).forEach(x => x.classList.toggle('on', x === b)); });
    const TY = { tipik: T('tipik', 'типичный'), sezgir: T('sezgir', 'гиперчувств.'), izlovchi: T('izlovchi', 'поиск ощущ.'), past: T('past reaksiya', 'гипочувств.') };
    const showRes = (prof, rec) => {
      $('#res').innerHTML = `<div class="card"><h2>${T('Natija', 'Результат')}</h2><div style="overflow-x:auto"><table><tr><th>${T('Soha', 'Сфера')}</th><th>${T('Sezgirlik', 'Гипер')}</th><th>${T('Izlash', 'Поиск')}</th><th>${T('Past', 'Гипо')}</th><th></th></tr>
        ${Object.keys(SN.DOMAINS).map(d => `<tr><td>${L(SN.DOMAINS[d])}</td><td>${prof[d].over.toFixed(1)}</td><td>${prof[d].seek.toFixed(1)}</td><td>${prof[d].under.toFixed(1)}</td><td><span class="pill ${prof[d].type === 'tipik' ? 'ok' : 'warn'}">${TY[prof[d].type]}</span></td></tr>`).join('')}</table></div>
        <h3>${T('Tavsiyalar', 'Рекомендации')}</h3><ul>${rec.notes.map(n => `<li>${n}</li>`).join('')}</ul>
        <button class="btn ok" id="apply">✅ ${T("Sozlamalarga qo'llash", 'Применить к настройкам')}</button></div>`;
      $('#apply').onclick = () => { const s = st.db.settings; ['vibStrength', 'reducedMotion', 'volume', 'breakEvery'].forEach(k => s[k] = rec[k]); s.vibration = true; st.save(); refreshTop(); ui.toast(T('Sozlamalar bolaga moslandi', 'Настройки адаптированы')); };
    };
    $('#calc').onclick = () => {
      const miss = SN.QUESTIONS.findIndex((_, i) => ans[i] == null);
      if (miss >= 0) return ui.toast(T(`${miss + 1}-savolga javob bering`, `Ответьте на вопрос ${miss + 1}`));
      const prof = SN.fb.analyzeProfile(ans);
      st.db.profiles[c.id] = { answers: ans, date: new Date().toISOString(), result: prof }; st.save();
      showRes(prof, SN.fb.recommend(prof, c));
    };
    if (prev) showRes(prev.result, SN.fb.recommend(prev.result, c));
  };

  /* --- Diagnostika: talaffuz, duduqlanish (%SS), lug'at --- */
  const score = d => { let t = 0, m = 0; Object.values(d.scores || {}).forEach(v => ['iso', 'word', 'phrase'].forEach(k => { if (v[k] != null) { t += v[k]; m += 3; } })); return m ? Math.round(t / m * 100) : 0; };
  const dval = d => d.type === 'ss' ? d.ss.toFixed(1) + '% SS' : d.type === 'lex' ? d.pct + '%' : score(d) + '%';
  adult.diag = (sid) => {
    if (!needChild()) return; const c = st.child();
    const list = st.db.diagnostics[c.id] = st.db.diagnostics[c.id] || [];
    if (sid === 'new') return diagForm(c, list, null);
    if (sid === 'ss') return ssCounter(c, list);
    if (sid === 'lex') return lexTest(c, list);
    const found = list.find(x => x.id === sid); if (found) return found.type === 'ss' || found.type === 'lex' ? ui.toast(dval(found)) : diagForm(c, list, found);
    const snd = list.filter(d => !d.type || d.type === 'sound');
    let cmp = '';
    if (snd.length >= 2) {
      const a = snd[0], b = snd[snd.length - 1];
      cmp = `<div class="card" style="overflow-x:auto"><h2>${T('Taqqoslash', 'Сравнение')}: «${esc(a.label)}» → «${esc(b.label)}»</h2><table><tr><th></th><th>${esc(a.label)}</th><th>${esc(b.label)}</th><th>Δ</th></tr>
        ${SN.C().sounds.map(s => { const sa = a.scores[s.id], sb = b.scores[s.id]; if (!sa && !sb) return ''; const sum = v => v ? (v.iso || 0) + (v.word || 0) + (v.phrase || 0) : 0; const fa = sum(sa), fb = sum(sb);
          return `<tr><td><b>${s.letter}</b></td><td>${fa}/9</td><td>${fb}/9</td><td><span class="pill ${fb > fa ? 'ok' : fb < fa ? 'warn' : ''}">${fb - fa > 0 ? '+' : ''}${fb - fa}</span></td></tr>`; }).join('')}
        <tr><th>${T('Umumiy', 'Итого')}</th><th>${score(a)}%</th><th>${score(b)}%</th><th>${score(b) - score(a) > 0 ? '+' : ''}${score(b) - score(a)}%</th></tr></table></div>`;
    }
    const TYPEN = { sound: T('Talaffuz', 'Звукопроизношение'), ss: T('Duduqlanish %SS', 'Заикание %SS'), lex: T("Lug'at testi", 'Словарный тест') };
    app.innerHTML = `<h1>📋 ${T('Diagnostika', 'Диагностика')}: ${esc(c.name)}</h1>
      <p class="muted">${T("Eksperiment uchun: kurs boshida «Boshlang'ich», oxirida «Yakuniy» diagnostika o'tkazing.", 'Для эксперимента: в начале курса – «Начальная», в конце – «Итоговая» диагностика.')}</p>
      <div class="grid"><button class="tile" id="n1"><span class="e">🔤</span><span class="t">${TYPEN.sound}</span><span class="s">0–3</span></button>
        <button class="tile" id="n2"><span class="e">🌊</span><span class="t">${TYPEN.ss}</span><span class="s">${T('Tutilishlar hisoblagichi', 'Счётчик запинок')}</span></button>
        <button class="tile" id="n3"><span class="e">🖼️</span><span class="t">${TYPEN.lex}</span><span class="s">${T('Nomlash + tushunish', 'Называние + понимание')}</span></button></div>
      <div class="card" style="margin-top:14px;overflow-x:auto"><table><tr><th>${T('Sana', 'Дата')}</th><th>${T('Turi', 'Тип')}</th><th>${T('Bosqich', 'Этап')}</th><th>${T('Natija', 'Результат')}</th><th></th></tr>
      ${list.map(d => `<tr><td class="small">${fmtDate(d.date)}</td><td>${TYPEN[d.type || 'sound']}</td><td>${esc(d.label)}</td><td><b>${dval(d)}</b></td><td>${!d.type || d.type === 'sound' ? `<button class="btn sec" data-id="${d.id}">${T('Ochish', 'Открыть')}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="5" class="muted">—</td></tr>`}
      </table></div>${cmp}`;
    $('#n1').onclick = () => go('#/adult/diag/new'); $('#n2').onclick = () => go('#/adult/diag/ss'); $('#n3').onclick = () => go('#/adult/diag/lex');
    app.querySelectorAll('[data-id]').forEach(b => b.onclick = () => go('#/adult/diag/' + b.dataset.id));
  };
  const LABELS = () => [T("Boshlang'ich", 'Начальная'), T('Oraliq', 'Промежуточная'), T('Yakuniy', 'Итоговая')];
  const labelChips = (cur) => `<div class="chips" id="lbl">${LABELS().map(l => `<button class="chip ${cur === l ? 'on' : ''}" data-l="${l}">${l}</button>`).join('')}</div>`;
  const bindLabels = (d) => app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { d.label = b.dataset.l; app.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('on', x === b)); });

  function diagForm(c, list, d) {
    const isNew = !d;
    d = d || { id: st.uid(), type: 'sound', date: new Date().toISOString(), label: list.length ? LABELS()[2] : LABELS()[0], scores: {}, note: '' };
    app.innerHTML = `<h1>📋 ${T('Talaffuz diagnostikasi', 'Обследование звукопроизношения')}</h1>
      <div class="card">${labelChips(d.label)}<p class="small muted">0 – ${L(SN.DIAG_SCALE[0].t)} · 1 – ${L(SN.DIAG_SCALE[1].t)} · 2 – ${L(SN.DIAG_SCALE[2].t)} · 3 – ${L(SN.DIAG_SCALE[3].t)}</p></div>
      <div class="card" style="overflow-x:auto"><table><tr><th></th><th>${T("So'zlar", 'Слова')}</th><th>${T('Alohida', 'Изолир.')}</th><th>${T("So'zda", 'В слове')}</th><th>${T('Gapda', 'Во фразе')}</th></tr>
      ${SN.C().sounds.map(s => { const v = d.scores[s.id] || {}; return `<tr><td><b style="font-size:1.3rem">${s.letter}</b></td><td class="small">${s.words.slice(0, 4).map(w => `${w.e} ${w.w}`).join(', ')}<br><span class="muted">${s.phrases[0]}</span></td>
        ${['iso', 'word', 'phrase'].map(k => `<td><div class="diag-opts">${[0, 1, 2, 3].map(n => `<button data-s="${s.id}" data-k="${k}" data-n="${n}" class="${v[k] === n ? 'on' : ''}">${n}</button>`).join('')}</div></td>`).join('')}</tr>`; }).join('')}
      </table></div>
      <div class="card"><label>${T('Izoh', 'Примечание')}</label><textarea id="note" rows="3">${esc(d.note || '')}</textarea></div>
      <div class="row"><button class="btn big" id="sv">💾 ${T('Saqlash', 'Сохранить')}</button>${!isNew ? `<button class="btn danger" id="del">🗑</button>` : ''}<button class="btn ghost" onclick="print()">🖨</button></div>`;
    bindLabels(d);
    app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      const v = d.scores[b.dataset.s] = d.scores[b.dataset.s] || {}; v[b.dataset.k] = +b.dataset.n;
      app.querySelectorAll(`[data-s="${b.dataset.s}"][data-k="${b.dataset.k}"]`).forEach(x => x.classList.toggle('on', x === b));
    });
    $('#sv').onclick = () => { d.note = $('#note').value; if (isNew) list.push(d); st.save(); ui.toast(T('Saqlandi', 'Сохранено')); go('#/adult/diag'); };
    const del = $('#del'); if (del) del.onclick = () => { if (confirm('?')) { list.splice(list.indexOf(d), 1); st.save(); go('#/adult/diag'); } };
  }

  function ssCounter(c, list) {
    const d = { id: st.uid(), type: 'ss', date: new Date().toISOString(), label: LABELS()[0], syl: 0, st: 0, ss: 0, sec: 0 };
    let t0 = 0, h = null;
    app.innerHTML = `<h1>🌊 ${T('Duduqlanish hisoblagichi (%SS)', 'Счётчик заикания (%SS)')}</h1>
      <p class="muted">${T("Bola 2–3 daqiqa gapiradi (rasm bo'yicha hikoya, savol-javob). Har bir bo'g'inda chap tugmani, har bir tutilish/takrorda o'ng tugmani bosing. %SS = tutilishlar / bo'g'inlar × 100.", 'Ребёнок говорит 2–3 минуты (рассказ по картинке, беседа). На каждый слог – левая кнопка, на каждую запинку – правая. %SS = запинки / слоги × 100.')}</p>
      <div class="card">${labelChips(d.label)}</div>
      <div class="card stage"><div class="row" style="justify-content:space-around"><div><div class="timer" id="sy">0</div>${T("bo'g'in", 'слогов')}</div><div><div class="timer" id="sx" style="color:var(--warn)">0</div>${T('tutilish', 'запинок')}</div><div><div class="timer" id="pc">0%</div>%SS</div></div>
        <p id="tm" class="muted">0:00</p>
        <div class="row" style="justify-content:center"><button class="btn big" id="b1" style="min-width:150px;min-height:110px">🗣 ${T("Bo'g'in", 'Слог')}</button><button class="btn big warn" id="b2" style="min-width:150px;min-height:110px">⚠️ ${T('Tutilish', 'Запинка')}</button></div>
        <p><button class="btn sec" id="und">↶ ${T('Bekor qilish', 'Отменить')}</button> <button class="btn ok" id="sv">💾 ${T('Saqlash', 'Сохранить')}</button></p></div>`;
    bindLabels(d);
    const upd = () => { d.ss = d.syl ? d.st / d.syl * 100 : 0; $('#sy').textContent = d.syl; $('#sx').textContent = d.st; $('#pc').textContent = d.ss.toFixed(1) + '%'; };
    const startT = () => { if (!t0) { t0 = Date.now(); h = setInterval(() => { d.sec = Math.round((Date.now() - t0) / 1000); const tm = $('#tm'); if (!tm) return clearInterval(h); tm.textContent = Math.floor(d.sec / 60) + ':' + String(d.sec % 60).padStart(2, '0'); }, 500); } };
    const hist = [];
    $('#b1').onclick = () => { startT(); d.syl++; hist.push('syl'); upd(); };
    $('#b2').onclick = () => { startT(); d.st++; d.syl++; hist.push('st'); upd(); };
    $('#und').onclick = () => { const x = hist.pop(); if (x === 'syl') d.syl--; if (x === 'st') { d.st--; d.syl--; } upd(); };
    $('#sv').onclick = () => { clearInterval(h); if (!d.syl) return ui.toast('0'); list.push(d); st.save(); ui.toast(T('Saqlandi', 'Сохранено')); go('#/adult/diag'); };
    cleanup = () => clearInterval(h);
  }

  function lexTest(c, list) {
    const lg = clang(), words = SN.LEXICON.flatMap(cat => cat.items.slice(0, 2).map(i => ({ e: i.e, w: i[lg] })));
    const d = { id: st.uid(), type: 'lex', date: new Date().toISOString(), label: LABELS()[0], res: {}, pct: 0 };
    app.innerHTML = `<h1>🖼️ ${T("Lug'at testi", 'Словарный тест')}</h1>
      <p class="muted">${T("Har bir rasm uchun: bola nomladimi (ekspressiv) va so'ralganda ko'rsata oldimi (impressiv).", 'Для каждой картинки: назвал ли ребёнок (экспрессивная речь) и показал ли по просьбе (импрессивная).')}</p>
      <div class="card">${labelChips(d.label)}</div>
      <div class="card" style="overflow-x:auto"><table><tr><th></th><th></th><th>${T('Nomladi', 'Назвал')}</th><th>${T("Ko'rsatdi", 'Показал')}</th></tr>
      ${words.map((w, i) => `<tr><td style="font-size:2rem">${w.e}</td><td>${esc(w.w)}</td>${['n', 'c'].map(k => `<td><div class="diag-opts">${[0, 1].map(v => `<button data-i="${i}" data-k="${k}" data-v="${v}">${v ? '✓' : '✗'}</button>`).join('')}</div></td>`).join('')}</tr>`).join('')}
      </table></div><button class="btn big" id="sv">💾 ${T('Saqlash', 'Сохранить')}</button>`;
    bindLabels(d);
    app.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { (d.res[b.dataset.i] = d.res[b.dataset.i] || {})[b.dataset.k] = +b.dataset.v; app.querySelectorAll(`[data-i="${b.dataset.i}"][data-k="${b.dataset.k}"]`).forEach(x => x.classList.toggle('on', x === b)); });
    $('#sv').onclick = () => {
      let n = 0, cc = 0; Object.values(d.res).forEach(r => { n += r.n || 0; cc += r.c || 0; });
      d.naming = Math.round(n / words.length * 100); d.compr = Math.round(cc / words.length * 100); d.pct = Math.round((d.naming + d.compr) / 2);
      list.push(d); st.save(); ui.toast(`${T('Nomlash', 'Называние')} ${d.naming}% · ${T('Tushunish', 'Понимание')} ${d.compr}%`); go('#/adult/diag');
    };
  }

  /* --- Natijalar --- */
  const MODN = k => { const base = k.split(':')[0]; const s = SN.C().sounds.find(x => x.id === k); if (s) return s.letter; return SN.MODULES[base] ? SN.MODULES[base].e + ' ' + L(SN.MODULES[base].t) + (k.includes(':') ? ' ' + k.split(':')[1] : '') : k; };
  adult.results = () => {
    if (!needChild()) return; const c = st.child();
    const att = st.db.attempts[c.id] || [], g = st.db.games[c.id] || {};
    const days = new Set(att.map(a => a.t.slice(0, 10)));
    const week = att.filter(a => Date.now() - new Date(a.t) < 7 * 864e5);
    const keys = [...new Set(att.map(a => a.sound))];
    app.innerHTML = `<h1>📈 ${T('Natijalar', 'Результаты')}: ${esc(c.name)}</h1>
      <div class="grid"><div class="tile"><span class="e">🗓</span><span class="t">${days.size}</span><span class="s">${T("mashg'ulot kuni", 'дней занятий')}</span></div>
      <div class="tile"><span class="e">🎯</span><span class="t">${att.length}</span><span class="s">${T('urinish', 'попыток')}</span></div>
      <div class="tile"><span class="e">✅</span><span class="t">${att.length ? Math.round(att.filter(a => a.ok).length / att.length * 100) : 0}%</span><span class="s">${T("to'g'ri", 'верно')}</span></div>
      <div class="tile"><span class="e">📅</span><span class="t">${week.length}</span><span class="s">${T('7 kunda', 'за 7 дней')}</span></div></div>
      <div class="card" style="margin-top:14px;overflow-x:auto"><h2>${T("Bo'limlar bo'yicha", 'По разделам')}</h2><table><tr><th></th><th>${T('Urinish', 'Попыток')}</th><th>${T("To'g'ri", 'Верно')}</th><th></th><th>${T('Oxirgi 10', 'Посл. 10')}</th></tr>
      ${keys.map(k => { const a = att.filter(x => x.sound === k), ok = a.filter(x => x.ok).length, l10 = a.slice(-10), p = Math.round(ok / a.length * 100), p10 = Math.round(l10.filter(x => x.ok).length / l10.length * 100);
        return `<tr><td><b>${esc(MODN(k))}</b></td><td>${a.length}</td><td>${ok}</td><td><div class="bar"><i style="width:${p}%"></i></div> ${p}%</td><td>${p10}%</td></tr>`; }).join('') || `<tr><td colspan="5" class="muted">—</td></tr>`}
      </table></div>
      <div class="card"><h2>${T("O'yinlar", 'Игры')}</h2><table>${Object.entries(g).map(([k, v]) => `<tr><td>${SN.MODULES[k] ? SN.MODULES[k].e + ' ' + L(SN.MODULES[k].t) : k}</td><td>${v.plays}×</td><td>${T('eng yaxshi', 'лучший')}: ${v.best}</td></tr>`).join('') || '<tr><td class="muted">—</td></tr>'}</table></div>
      <div class="card" style="overflow-x:auto"><h2>${T('Oxirgi urinishlar', 'Последние попытки')}</h2><table>
      ${att.slice(-25).reverse().map(a => `<tr><td class="small">${fmtDate(a.t)}</td><td>${esc(MODN(a.sound))}</td><td>${esc(a.item)}${a.heard ? ` <span class="small muted">(${esc(a.heard)})</span>` : ''}</td><td>${a.ok ? '✅' : '🔁'}</td><td class="small">${a.mode}</td></tr>`).join('')}</table></div>
      <button class="btn" id="csv">⬇️ CSV</button> <button class="btn ghost" onclick="print()">🖨</button>`;
    $('#csv').onclick = () => exportCSV(c);
  };

  function download(name, text, type = 'text/csv') {
    const blob = new Blob([(type === 'text/csv' ? '\ufeff' : '') + text], { type: type + ';charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  function exportCSV(c) {
    const q = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const rows = [['child', 'age', 'age_group', 'lang', 'disorders', 'time', 'module', 'step', 'item', 'correct', 'rater', 'heard'].join(';')];
    (st.db.attempts[c.id] || []).forEach(a => rows.push([c.name, c.age, c.ageGroup, c.lang, (c.disorders || []).join('+'), a.t, a.sound, a.step || '', a.item, a.ok ? 1 : 0, a.mode, a.heard || ''].map(q).join(';')));
    rows.push(''); rows.push(['DIAGNOSTICS', 'date', 'type', 'label', 'sound', 'iso', 'word', 'phrase', 'ss_percent', 'syllables', 'stutters', 'naming', 'comprehension'].join(';'));
    (st.db.diagnostics[c.id] || []).forEach(d => {
      if (d.type === 'ss') rows.push([c.name, d.date, 'ss', d.label, '', '', '', '', d.ss.toFixed(2), d.syl, d.st, '', ''].map(q).join(';'));
      else if (d.type === 'lex') rows.push([c.name, d.date, 'lex', d.label, '', '', '', '', '', '', '', d.naming, d.compr].map(q).join(';'));
      else Object.entries(d.scores).forEach(([k, v]) => rows.push([c.name, d.date, 'sound', d.label, k, v.iso, v.word, v.phrase].map(q).join(';')));
    });
    download(`sensor-nutq_${c.name}_${new Date().toISOString().slice(0, 10)}.csv`, rows.join('\n'));
  }

  /* --- Namuna ovozlar --- */
  adult.samples = async (sid) => {
    const lg = clang(), S = SN.C().sounds;
    if (!sid) {
      app.innerHTML = `<h1>🎙️ ${T('Namuna ovozlar', 'Образцы голоса')} (${lg.toUpperCase()})</h1><p class="muted">${T("Logoped yoki ota-ona so'zlarni to'g'ri talaffuz bilan yozib qo'yadi. Bola «🔊 Eshit» tugmasida shu ovozni eshitadi. Tanish ovoz (onasi, logopedi) eng samarali.", 'Логопед или родитель записывает слова с правильным произношением. Ребёнок слышит этот голос по кнопке «🔊». Знакомый голос (мамы, логопеда) – самый эффективный.')}</p>
        <h2>${T('Tovushlar', 'Звуки')}</h2><div class="grid">${S.map(x => `<button class="tile letter" data-id="${x.id}"><span class="e">${x.letter}</span></button>`).join('')}</div>
        <h2>${T("Lug'at va til mashqlari", 'Словарь и речевые упражнения')}</h2><div class="grid"><button class="tile" data-id="_lex"><span class="e">🖼️</span><span class="t">${T("Lug'at", 'Словарь')}</span></button>
        <button class="tile" data-id="_imit"><span class="e">🐮</span><span class="t">${L(SN.MODULES.imitation.t)}</span></button></div>`;
      app.querySelectorAll('[data-id]').forEach(b => b.onclick = () => go('#/adult/samples/' + b.dataset.id));
      return;
    }
    let items, keyOf;
    if (sid === '_lex') { items = SN.LEXICON.flatMap(c => c.items.map(i => i[lg])); keyOf = t => `lex:${lg}:${t}`; }
    else if (sid === '_imit') { items = SN.C().imitation.map(x => x.w); keyOf = t => `lex:${lg}:${t}`; }
    else { const s = S.find(x => x.id === sid); if (!s) return go('#/adult/samples'); items = [s.letter.split(' ')[1]].concat(s.syllables, s.words.map(w => w.w), s.phrases); keyOf = t => `${lg}:${s.id}:${t}`; }
    const keys = new Set(await SN.rec.keys());
    app.innerHTML = `<h1>🎙️ ${T('Namunalar', 'Образцы')}</h1><div class="card"><table>${items.map((t, i) => { const k = keyOf(t);
      return `<tr><td><b>${esc(t)}</b></td><td class="row"><button class="btn" data-r="${i}">⏺</button><button class="btn sec" data-p="${i}" ${keys.has(k) ? '' : 'disabled'}>▶</button><button class="btn ghost" data-x="${i}" ${keys.has(k) ? '' : 'disabled'}>🗑</button>${keys.has(k) ? '<span class="pill ok">✓</span>' : ''}</td></tr>`; }).join('')}</table></div>`;
    app.querySelectorAll('[data-r]').forEach(b => b.onclick = async () => {
      try { b.textContent = '🔴'; b.classList.add('listening'); const blob = await SN.audio.record(items[b.dataset.r].length > 12 ? 4000 : 2500); await SN.rec.put(keyOf(items[b.dataset.r]), blob); ui.toast('✅'); adult.samples(sid); }
      catch (e) { ui.toast(e.message); b.textContent = '⏺'; }
    });
    app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => SN.audio.say(items[b.dataset.p], keyOf(items[b.dataset.p]), SN.C().code));
    app.querySelectorAll('[data-x]').forEach(b => b.onclick = async () => { await SN.rec.del(keyOf(items[b.dataset.x])); adult.samples(sid); });
  };

  /* --- Sozlamalar --- */
  adult.settings = () => {
    const s = st.db.settings;
    const sw = (k, t, d) => `<div class="switch"><div><b>${t}</b><div class="small muted">${d}</div></div><input type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}></div>`;
    const rg = (k, t, min, max, step, d) => `<div class="switch"><div><b>${t}</b>: <span id="v_${k}">${s[k]}</span><div class="small muted">${d}</div></div><input type="range" data-r="${k}" min="${min}" max="${max}" step="${step}" value="${s[k]}"></div>`;
    const vUz = SN.audio.findVoice('uz'), vRu = SN.audio.findVoice('ru');
    const vName = v => v ? `${esc(v.name)} (${esc(v.lang)})` : '—';
    app.innerHTML = `<h1>⚙️ ${T('Sozlamalar', 'Настройки')}</h1>
      <div class="card"><h2>${T('Interfeys tili', 'Язык интерфейса')}</h2><div class="chips"><button class="chip ${SN.lang() === 'uz' ? 'on' : ''}" data-l="uz">O'zbekcha</button><button class="chip ${SN.lang() === 'ru' ? 'on' : ''}" data-l="ru">Русский</button></div>
</div>
      <div class="card"><h2>🗣️ ${T('Dastur ovozi', 'Голос программы')}</h2>
        ${sw('voiceHelp', '💬 ' + T('Ovozli yordamchi', 'Голосовой помощник'), T("To'g'ri javobda maqtaydi, xatoda dalda beradi", 'Хвалит за верный ответ, подбадривает при ошибке'))}
        ${sw('realVoice', '🎙️ ' + T("Haqiqiy o'zbekcha ovoz", 'Настоящий узбекский голос'), T("Oldindan yozilgan o'zbek ayol ovozi (telefon ovozi o'rniga)", 'Заранее записанный узбекский женский голос (вместо голоса телефона)'))}
        <div class="row"><button class="btn ghost" id="dlUz">⬇️ ${T("O'zbekcha ovozni oflayn saqlash", 'Сохранить узбекский голос офлайн')}</button> <span id="dlUzR" class="small muted"></span></div>
        ${sw('autoSay', '🔊 ' + T("So'zni o'zi aytib berish", 'Произносить слово автоматически'), T("Har bir yangi so'z va mashqni ovoz chiqarib aytadi", 'Озвучивает каждое новое слово и упражнение'))}
        <p class="small">UZ: <b>${vName(vUz)}</b>${vUz && !/^uz/i.test(vUz.lang) ? ' – ' + T("telefonda o'zbek ovozi yo'q, eng yaqin ovoz ishlatiladi. Eng yaxshisi – «Namunalar» bo'limida so'zlarni o'z ovozingizda yozib qo'ying.", 'узбекского голоса нет, используется ближайший. Лучше всего – записать слова своим голосом в разделе «Образцы».') : ''}<br>RU: <b>${vName(vRu)}</b></p>
        <div class="row"><button class="btn sec" id="tUz">▶ ${T('Sinash', 'Проверить')} UZ</button><button class="btn sec" id="tRu">▶ ${T('Sinash', 'Проверить')} RU</button><button class="btn sec" id="tAn">🐄 ${T('Hayvon ovozi', 'Звук животного')}</button></div>
        <p class="small muted">📱 iPhone: ${T("ovoz chiqmasa, yon tomondagi ovozsiz rejim tugmasini o'chiring va ovoz balandligini oshiring.", 'если нет звука – выключите беззвучный режим (переключатель сбоку) и прибавьте громкость.')}</p></div>
      <div class="card"><h2>${T('Javob kanallari', 'Каналы подкрепления')}</h2>
        ${sw('visual', "👁 " + T("Ko'rish effektlari", 'Зрительные эффекты'), '')}
        ${sw('audio', '🔊 ' + T('Ovozli signallar', 'Звуковые сигналы'), '')}
        ${sw('vibration', '📳 ' + T('Tebranish', 'Вибрация'), T('Telefon (Android) va bilakuzuk', 'Телефон (Android) и браслет'))}
        ${rg('vibStrength', T('Tebranish kuchi', 'Сила вибрации'), 1, 3, 1, '')}
        ${rg('volume', T('Ovoz balandligi', 'Громкость'), 0.1, 1, 0.05, '')}
        ${sw('reducedMotion', '🌙 ' + T('Sokin rejim', 'Спокойный режим'), T('Sensor sezgir bolalar uchun', 'Для сенсорно чувствительных детей'))}</div>
      <div class="card"><h2>${T('Mashq', 'Занятие')}</h2>
        ${rg('breakEvery', T('Sensor tanaffus', 'Сенсорная пауза'), 2, 15, 1, T('Necha mashqdan keyin', 'Через сколько заданий'))}
        ${sw('recognition', '🎤 ' + T('Avtomatik nutqni tanish', 'Автораспознавание речи'), T("Internet bo'lganda (Chrome). Taxminiy", 'При наличии интернета (Chrome). Приблизительно'))}</div>
      <div class="card"><h2>${T('Mikrofon', 'Микрофон')}</h2>
        ${rg('micGain', T('Sezgirlik', 'Чувствительность'), 0.5, 4, 0.1, '')}
        <button class="btn sec" id="cal">🤫 ${T("Shovqinni o'lchash (1 s jim turing)", 'Измерить шум (1 с тишины)')}</button> <span id="calr" class="small muted"></span></div>
      <div class="card"><button class="btn" id="test">🧪 ${T('Javobni sinash', 'Проверить подкрепление')}</button></div>`;
    app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { SN.setLang(b.dataset.l); render(); });
    app.querySelectorAll('[data-k]').forEach(i => i.onchange = () => { s[i.dataset.k] = i.checked; st.save(); refreshTop(); });
    app.querySelectorAll('[data-r]').forEach(i => i.oninput = () => { s[i.dataset.r] = +i.value; $('#v_' + i.dataset.r).textContent = i.value; st.save(); });
    $('#cal').onclick = async () => { try { const n = await SN.audio.calibrate(); $('#calr').textContent = n.toFixed(4); } catch (e) { ui.toast(e.message); } };
    $('#test').onclick = () => SN.fb.good();
    $('#tUz').onclick = async () => { if (!(await SN.audio.speak("Salom! Men Sensor-Nutqman. Qush, quyon, shaftoli.", 'uz-UZ'))) ui.toast(T('Ovoz topilmadi', 'Голос не найден')); };
    $('#tRu').onclick = async () => { if (!(await SN.audio.speak('Привет! Я Сенсор-Нутк. Шапка, рыба, санки.', 'ru-RU'))) ui.toast(T('Ovoz topilmadi', 'Голос не найден')); };
    $('#dlUz').onclick = async () => { const r = $('#dlUzR'); try { const n = await SN.audio.preloadUz((i, t) => { r.textContent = `${i} / ${t}`; }); r.textContent = '✅ ' + n + ' ' + T('ta fayl saqlandi', 'файлов сохранено'); } catch (e) { r.textContent = e.message; } };
    $('#tAn').onclick = () => SN.sfx.play(SN.sfx.ids[Math.floor(Math.random() * SN.sfx.ids.length)]);
    SN.audio.voicesReady().then(() => { if (!vUz && SN.audio.findVoice('uz') && location.hash.includes('settings')) adult.settings(); });
  };

  adult.band = () => {
    app.innerHTML = `<h1>⌚ ${T('Vibrotaktil bilakuzuk', 'Вибротактильный браслет')}</h1>
      <div class="card"><p>${T("ESP32 bilakuzuk Bluetooth orqali ulanadi. To'g'ri javobda – mukofot tebranishi, jarangli tovushda – uzluksiz tebranish, metronomda – har zarbada.", 'Браслет ESP32 подключается по Bluetooth. Верный ответ – вибро-награда, звонкий звук – непрерывная вибрация, метроном – на каждый удар.')}</p>
      <p class="small muted">${T("Android: Chrome; kompyuter: Chrome/Edge. iPhone'da Web Bluetooth yo'q.", 'Android: Chrome; компьютер: Chrome/Edge. На iPhone Web Bluetooth нет.')}</p>
      <p><b id="bs">${SN.fb.bandConnected ? '✅' : '—'}</b></p>
      <div class="row"><button class="btn big" id="cn">🔗 ${T('Ulash', 'Подключить')}</button><button class="btn sec" id="t1">✅</button><button class="btn sec" id="t2">🔁</button></div></div>
      <div class="card"><h2>${T("Yig'ish", 'Сборка')}</h2><ul>
        <li>ESP32 DevKit / ESP32-C3</li><li>${T('2 ta tanga vibromotor (3V, 10 mm)', '2 вибромотора-монетки (3В, 10 мм)')}</li><li>2N2222 + 1 kΩ + 1N4148 (${T('har bir motorga', 'на каждый мотор')})</li>
        <li>LiPo 3.7V 300–500 mAh + TP4056</li><li>${T('Yumshoq silikon bilakuzuk', 'Мягкий силиконовый браслет')}</li></ul>
        <p><code>firmware/esp32_bilakuzuk.ino</code></p></div>`;
    $('#cn').onclick = async () => { try { const n = await SN.fb.connectBand(); $('#bs').textContent = '✅ ' + n; refreshTop(); } catch (e) { ui.toast(e.message); } };
    $('#t1').onclick = () => SN.fb.good(); $('#t2').onclick = () => SN.fb.tryAgain();
  };

  adult.data = () => {
    app.innerHTML = `<h1>💾 ${T("Ma'lumotlar", 'Данные')}</h1>
      <div class="card"><p>${T("Ma'lumotlar faqat shu qurilmada saqlanadi va hech qayerga yuborilmaydi.", 'Данные хранятся только на этом устройстве и никуда не отправляются.')}</p>
      <div class="row"><button class="btn" id="ex">⬇️ ${T('Zaxira (JSON)', 'Резерв (JSON)')}</button><button class="btn sec" id="im">⬆️ ${T('Tiklash', 'Восстановить')}</button><input type="file" id="f" accept=".json" hidden>
      <button class="btn sec" id="csvall">⬇️ CSV (${T('hamma', 'все')})</button></div></div>
      <div class="card"><button class="btn danger" id="rs">🗑 ${T("Hammasini o'chirish", 'Удалить всё')}</button></div>`;
    $('#ex').onclick = () => download(`sensor-nutq-${new Date().toISOString().slice(0, 10)}.json`, st.exportJSON(), 'application/json');
    $('#im').onclick = () => $('#f').click();
    $('#f').onchange = e => { const r = new FileReader(); r.onload = () => { try { st.importJSON(r.result); ui.toast('✅'); refreshTop(); } catch (er) { ui.toast('❌'); } }; r.readAsText(e.target.files[0]); };
    $('#csvall').onclick = () => st.db.children.forEach(exportCSV);
    $('#rs').onclick = () => { if (confirm(T("Hammasi o'chiriladi. Davom etilsinmi?", 'Всё будет удалено. Продолжить?'))) { st.resetAll(); refreshTop(); go('#/'); } };
  };

  adult.help = () => {
    app.innerHTML = `<h1>📖 ${T("Qo'llanma", 'Руководство')}</h1>
      <div class="card"><h2>Sensor-Nutq</h2><p>${T("O'zbek va rus tilida so'zlashuvchi 2–9 yoshli bolalar uchun multisensor logopedik kompleks. Bola nutq materialini bir vaqtda ko'rish (spektr, chiroq, animatsiya), eshitish (namuna ovoz, ohang) va taktil (tebranish) kanallari orqali qabul qiladi. Sensor profilga qarab kanallar avtomatik moslashadi.", 'Мультисенсорный логопедический комплекс для детей 2–9 лет, говорящих на узбекском и русском. Ребёнок воспринимает речевой материал одновременно через зрение (спектр, лампочка, анимация), слух (образец, сигналы) и тактильный канал (вибрация). Каналы адаптируются по сенсорному профилю.')}</p></div>
      <div class="card"><h2>${T('Nuqsonlar bo\'yicha dasturlar', 'Программы по нарушениям')}</h2>${Object.values(SN.DISORDERS).map(d => `<h3>${d.e} ${L(d.t)}</h3><p class="small">${L(d.d)}</p><p class="small muted">${d.program.map(m => SN.MODULES[m].e + ' ' + L(SN.MODULES[m].t)).join(' · ')}</p>`).join('')}</div>
      <div class="card"><h2>${T('Yosh guruhlari', 'Возрастные группы')}</h2><ul>${Object.values(SN.AGES).map(a => `<li><b>${L(a.label)}</b>: ${a.steps.map(k => L(STEPN[k])).join(' → ')}; ${a.items} ${T('ta topshiriq', 'заданий')}, ${T('tanaffus har', 'пауза каждые')} ${a.breakEvery}</li>`).join('')}</ul></div>
      <div class="card"><h2>${T('Ish tartibi', 'Порядок работы')}</h2><ol>
        <li>${T("Bolani qo'shing: yosh guruhi, nutq tili, nuqson turi.", 'Добавьте ребёнка: возрастная группа, язык, вид нарушения.')}</li>
        <li>${T("Sensor profilni to'ldiring va tavsiyalarni qo'llang.", 'Заполните сенсорный профиль и примените рекомендации.')}</li>
        <li>${T("Boshlang'ich diagnostika: talaffuz, %SS (duduqlanish), lug'at testi.", 'Начальная диагностика: звукопроизношение, %SS (заикание), словарный тест.')}</li>
        <li>${T("Har kuni 15–20 daqiqa «Mening dasturim» bo'yicha, orada tanaffus instrumentlari.", 'Ежедневно 15–20 минут по «Моей программе», между заданиями – инструменты для перерыва.')}</li>
        <li>${T('4–8 haftadan keyin yakuniy diagnostika va CSV eksport.', 'Через 4–8 недель – итоговая диагностика и экспорт CSV.')}</li></ol></div>
      <div class="card"><h2>${T("Telefonga o'rnatish", 'Установка на телефон')}</h2><p>Android (Chrome): ⋮ → «${T("Bosh ekranga qo'shish", 'Добавить на главный экран')}». iPhone (Safari): ⬆️ → «На экран Домой».</p></div>
      <div class="card"><p class="small">${T("Dastur logopedni almashtirmaydi. Sensor profil – skrining, tashxis emas. Ovoz tahlili taxminiy. Massaj faqat mutaxassis tavsiyasi bilan.", 'Программа не заменяет логопеда. Сенсорный профиль – скрининг, не диагноз. Анализ голоса приблизительный. Массаж – только по рекомендации специалиста.')}</p></div>`;
  };

  /* ---------- Harakat: kartalarni ketma-ket chiqarish va 3D egilish ---------- */
  const calm = () => !!st.db.settings.reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stagger = root => root.querySelectorAll('.grid').forEach(g => [...g.children].forEach((el, i) => el.style.setProperty('--i', Math.min(i, 14))));
  new MutationObserver(() => stagger(app)).observe(app, { childList: true, subtree: true });
  new MutationObserver(() => stagger($('#modalBox'))).observe($('#modalBox'), { childList: true });
  let tilted = null;
  const untilt = () => { if (tilted) { tilted.style.setProperty('--rx', '0deg'); tilted.style.setProperty('--ry', '0deg'); tilted = null; } };
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || calm()) return;
    const t = e.target.closest && e.target.closest('.tile');
    if (t !== tilted) untilt();
    if (!t) return;
    const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    t.style.setProperty('--ry', ((x - .5) * 16).toFixed(2) + 'deg'); t.style.setProperty('--rx', ((.5 - y) * 14).toFixed(2) + 'deg');
    t.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); t.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    tilted = t;
  }, { passive: true });
  document.addEventListener('pointerleave', untilt);
  // Hero sahnasi: sichqoncha yoki telefon og'ishiga qarab parallaks
  const parallax = (dx, dy) => { if (calm()) return; const art = $('.hero-art'); if (art) art.style.transform = `rotateY(${dx * 10}deg) rotateX(${-dy * 8}deg) translate3d(${dx * 8}px, ${dy * 6}px, 0)`; };
  document.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') parallax(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); }, { passive: true });
  window.addEventListener('deviceorientation', e => { if (e.gamma != null) parallax(Math.max(-1, Math.min(1, e.gamma / 30)) / 2, Math.max(-1, Math.min(1, (e.beta - 40) / 30)) / 2); });

  /* ---------- Router ---------- */
  function render() {
    navId++;
    if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }
    SN.fb.continuous(false); SN.tools.stopCam(); SN.face.stop(); SN.audio.stopVoice(); if ('speechSynthesis' in window) speechSynthesis.cancel();
    if (SN.audio.running) SN.audio.stop();
    ui.close();
    const parts = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    const name = parts[0] || '';
    $('#btnBack').hidden = !name;
    if (!st.child() && name && name !== 'adult') { go('#/'); return; }
    refreshTop();
    (routes[name] || routes[''])(...parts.slice(1));
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', render);
  document.addEventListener('pointerdown', () => SN.audio.unlock(), { once: true });
  // eski bolalar yozuvlarini yangi formatga moslash
  st.db.children.forEach(c => { if (!c.ageGroup) c.ageGroup = SN.ageFromYears(c.age || 5); if (!c.lang) c.lang = 'uz'; if (!c.disorders) c.disorders = []; });
  render();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => r.update()).catch(() => {});
    // yangi versiya o'rnatilganda sahifani bir marta avtomatik yangilash
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !reloaded) { reloaded = true; location.reload(); } });
  }
})();
