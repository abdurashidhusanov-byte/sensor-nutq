/* Til va lug'at mashqlari: alaliya, afaziya, fonematik eshitish */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const T = (a, b) => SN.T(a, b);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const lang = () => (SN.store.child() && SN.store.child().lang) || SN.lang();
  const code = () => SN.C().code;
  const age = () => SN.ageCfg(SN.store.child());
  const nChoices = () => (age().n <= 2 ? 2 : age().n <= 3 ? 3 : 4);
  const lexKey = w => `lex:${lang()}:${w}`;
  const allWords = () => SN.LEXICON.flatMap(c => c.items.map(i => ({ e: i.e, w: i[lang()], cat: c.id })));

  // Natijani yakunlash ekrani
  function finish(el, ok, total, again) {
    el.innerHTML = `<div class="card stage"><div class="big-emoji">🏅</div><h2>${T('Ajoyib!', 'Отлично!')} ${ok} / ${total}</h2>
      <div class="row" style="justify-content:center"><button class="btn big" id="ag">🔁 ${T('Yana', 'Ещё')}</button><button class="btn sec" onclick="history.back()">⬅ ${T('Orqaga', 'Назад')}</button></div></div>`;
    $('#ag', el).onclick = again;
  }

  // Ovoz bilan topshiriq berish: namuna yozuvi / TTS, bo'lmasa kattalarga matn
  async function prompt(el, text, key) {
    const r = await SN.audio.say(text, key, code());
    const p = $('#adultSay', el);
    if (r === false && p) p.innerHTML = `👨‍👩‍👧 ${T('Kattalar ayting', 'Взрослый говорит')}: «<b>${esc(text)}</b>»`;
  }

  /* --- Aytish + kattalar bahosi (nomlash, taqlid, gap, qatorlar, gapni tugatish) --- */
  function sayJudge(el, module, items, render) {
    let i = 0, ok = 0, sinceBreak = 0;
    const show = () => {
      if (i >= items.length) return finish(el, ok, items.length, () => { i = 0; ok = 0; items = shuffle(items); show(); });
      const it = items[i]; const asr = SN.audio.recognitionAvailable() && it.answer;
      el.innerHTML = `<div class="card stage"><div class="progress"><i style="width:${i / items.length * 100}%"></i></div>
        ${render(it)}
        <div class="row" style="justify-content:center;margin-top:12px">
          ${it.say ? `<button class="btn sec big" id="hear">🔊 ${T('Eshit', 'Слушай')}</button>` : ''}
          ${asr ? `<button class="btn big" id="mic">🎤 ${T('Ayt', 'Скажи')}</button>` : ''}
          ${it.reveal ? `<button class="btn ghost" id="rv">💡 ${T('Yordam', 'Подсказка')}</button>` : ''}</div>
        <p id="heard" class="muted"></p><p id="adultSay" class="small muted"></p>
        <div class="judge"><button class="btn ok big" id="ok">✅ ${T("To'g'ri", 'Верно')}</button><button class="btn warn big" id="no">🔁 ${T('Yana urin', 'Ещё раз')}</button></div>
        <button class="btn ghost" id="skip">${T("O'tkazib yuborish", 'Пропустить')} ⏭</button></div>`;
      const mark = (good, mode) => {
        SN.store.addAttempt({ sound: module, item: it.answer || it.label, ok: good, mode });
        if (good) { ok++; SN.fb.good(); SN.store.addStars(1); SN.ui.refresh(); setTimeout(() => { i++; if (++sinceBreak >= age().breakEvery) { sinceBreak = 0; SN.ui.sensorBreak(show); } else show(); }, 900); }
        else SN.fb.tryAgain();
      };
      if (it.say) $('#hear', el).onclick = () => prompt(el, it.say, it.key);
      if (it.reveal) $('#rv', el).onclick = () => { $('#heard', el).innerHTML = it.reveal; };
      $('#ok', el).onclick = () => mark(true, 'adult');
      $('#no', el).onclick = () => mark(false, 'adult');
      $('#skip', el).onclick = () => { i++; show(); };
      const mic = $('#mic', el);
      if (mic) mic.onclick = async () => {
        mic.classList.add('listening'); mic.disabled = true; $('#heard', el).textContent = T('Tinglayapman...', 'Слушаю...');
        const r = await SN.audio.recognize(it.answer, code(), age().asr);
        mic.classList.remove('listening'); mic.disabled = false;
        if (!r.supported || r.error) { $('#heard', el).textContent = T('Eshitilmadi – kattalar baho bersin.', 'Не расслышал – оценит взрослый.'); return; }
        $('#heard', el).innerHTML = `${T('Eshitildi', 'Услышано')}: «<b>${esc(r.heard)}</b>» · ${Math.round(r.score * 100)}%`;
        if (r.ok) mark(true, 'asr'); else SN.fb.tryAgain();
      };
    };
    show();
  }

  /* --- Rasm tanlash (tushunish, fonematik eshitish, ortiqchasi) --- */
  function pick(el, module, rounds, title) {
    let i = 0, ok = 0, sinceBreak = 0;
    const show = () => {
      if (i >= rounds.length) return finish(el, ok, rounds.length, () => { i = 0; ok = 0; show(); });
      const r = rounds[i];
      el.innerHTML = `<div class="card stage"><div class="progress"><i style="width:${i / rounds.length * 100}%"></i></div>
        <h2>${r.q}</h2>
        ${r.say ? `<button class="btn big" id="hear">🔊 ${T('Eshit', 'Слушай')}</button><p id="adultSay" class="small muted"></p>` : ''}
        <div class="grid" style="margin-top:12px">${r.opts.map((o, k) => `<button class="tile" data-k="${k}"><span class="e" style="font-size:4rem">${o.e}</span>${r.showWords ? `<span class="t">${esc(o.w)}</span>` : ''}</button>`).join('')}</div></div>`;
      if (r.say) { $('#hear', el).onclick = () => prompt(el, r.say, r.key); setTimeout(() => prompt(el, r.say, r.key), 300); }
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        const good = +b.dataset.k === r.ans;
        SN.store.addAttempt({ sound: module, item: r.label, ok: good, mode: 'pick' });
        if (good) { b.style.outline = '4px solid var(--ok)'; ok++; SN.fb.good(); SN.store.addStars(1); SN.ui.refresh(); setTimeout(() => { i++; if (++sinceBreak >= age().breakEvery) { sinceBreak = 0; SN.ui.sensorBreak(show); } else show(); }, 900); }
        else { b.style.opacity = 0.35; SN.fb.tryAgain(); }
      });
    };
    show();
  }

  function catPicker(el, title, start) {
    const n = age().items;
    el.innerHTML = `<h1>${title}</h1><div class="grid">
      <button class="tile" data-c=""><span class="e">🎲</span><span class="t">${T('Aralash', 'Вперемешку')}</span></button>
      ${SN.LEXICON.map(c => `<button class="tile" data-c="${c.id}"><span class="e">${c.e}</span><span class="t">${SN.L(c.t)}</span></button>`).join('')}</div>`;
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      const pool = b.dataset.c ? allWords().filter(w => w.cat === b.dataset.c) : allWords();
      start(shuffle(pool).slice(0, n), pool);
    });
  }

  const M = {};
  M.imitation = el => {
    const items = shuffle(SN.C().imitation).slice(0, age().items).map(x => ({ label: x.w, answer: null, say: x.w, key: lexKey(x.w) }));
    const C = SN.C().imitation;
    el.innerHTML = `<h1>🐮 ${T('Kim qanday gapiradi?', 'Кто как говорит?')}</h1><div id="st"></div>`;
    sayJudge($('#st', el), 'imitation', items, it => { const x = C.find(c => c.w === it.label); return `<div class="big-emoji">${x.e}</div><p>${esc(x.s)}</p><div class="big-word">${esc(x.w)}</div>`; });
  };
  M.naming = el => catPicker(el, '🖼️ ' + T('Bu nima?', 'Что это?'), sel => {
    const items = sel.map(w => ({ label: w.w, answer: w.w, e: w.e, say: w.w, key: lexKey(w.w), reveal: `<span class="big-word">${esc(w.w)}</span>` }));
    sayJudge(el, 'naming', items, it => `<div class="big-emoji">${it.e}</div><h2>${T('Bu nima?', 'Что это?')}</h2>`);
  });
  M.comprehension = el => catPicker(el, '👆 ' + T("Qani? Ko'rsat!", 'Где? Покажи!'), (sel, pool) => {
    const rounds = sel.map(w => {
      const others = shuffle(pool.length >= nChoices() ? pool.filter(x => x.w !== w.w) : allWords().filter(x => x.w !== w.w)).slice(0, nChoices() - 1);
      const opts = shuffle([w, ...others]);
      return { q: lang() === 'ru' ? `Где ${w.w}?` : `${w.w.charAt(0).toUpperCase() + w.w.slice(1)} qani?`, say: lang() === 'ru' ? `Где ${w.w}?` : `${w.w} qani?`, key: lexKey(w.w), opts, ans: opts.indexOf(w), label: w.w };
    });
    pick(el, 'comprehension', rounds);
  });
  M.oddone = el => {
    const rounds = Array.from({ length: age().items }, () => {
      const cats = shuffle(SN.LEXICON).slice(0, 2);
      const same = shuffle(cats[0].items).slice(0, 3).map(i => ({ e: i.e, w: i[lang()] }));
      const odd = { e: cats[1].items[0].e, w: cats[1].items[0][lang()] };
      const opts = shuffle([...same, odd]);
      return { q: T('Qaysi biri ortiqcha?', 'Что лишнее?'), opts, ans: opts.indexOf(odd), label: odd.w, showWords: age().n >= 7 };
    });
    el.innerHTML = `<h1>🧩 ${T('Ortiqchasini top', 'Четвёртый лишний')}</h1><div id="st"></div>`;
    pick($('#st', el), 'oddone', rounds);
  };
  M.phrase = el => {
    const C = SN.C(), small = age().n <= 2;
    const items = Array.from({ length: age().items }, () => {
      const s = C.subjects[Math.floor(Math.random() * C.subjects.length)], a = C.actions[Math.floor(Math.random() * C.actions.length)];
      const ans = small ? a.w : `${s.w} ${a.w}`;
      return { label: ans, answer: ans, s, a, say: ans, key: lexKey(ans), reveal: `<span class="big-word" style="font-size:1.6rem">${esc(ans)}</span>` };
    });
    el.innerHTML = `<h1>💬 ${T('Gap tuz', 'Составь фразу')}</h1><div id="st"></div>`;
    sayJudge($('#st', el), 'phrase', items, it => `<div class="big-emoji">${small ? '' : it.s.e} ${it.a.e}</div><h2>${small ? T('Nima qilyapti?', 'Что делает?') : T('Kim? Nima qilyapti?', 'Кто? Что делает?')}</h2>`);
  };
  M.sequences = el => {
    const seqs = SN.C().sequences;
    el.innerHTML = `<h1>🔢 ${T('Avtomatlashgan qatorlar', 'Автоматизированные ряды')}</h1>
      <p class="muted">${T("Kattalar bilan birga, ritmda ayting. Afaziya va duduqlanishda ravon nutqni tiklashga yordam beradi.", 'Проговаривайте вместе со взрослым, в ритме. Помогает восстановлению плавной речи при афазии и заикании.')}</p>
      <div class="grid">${seqs.map((s, k) => `<button class="tile" data-k="${k}"><span class="e">${['🔢', '📅', '🍂', '🌗'][k] || '📜'}</span><span class="t">${esc(s.t)}</span></button>`).join('')}</div><div id="st" style="margin-top:14px"></div>`;
    let h = null;
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const s = seqs[+b.dataset.k], st = $('#st', el);
      st.innerHTML = `<div class="card stage"><div id="row" class="row" style="justify-content:center;gap:8px">${s.items.map((x, i) => `<span class="pill" data-i="${i}" style="font-size:1.4rem;padding:8px 12px">${esc(x)}</span>`).join('')}</div>
        <div class="row" style="justify-content:center;margin-top:14px"><button class="btn big" id="go">▶ ${T('Birga aytamiz', 'Говорим вместе')}</button></div>
        <div class="judge"><button class="btn ok big" id="ok">✅ ${T("To'g'ri", 'Верно')}</button><button class="btn warn big" id="no">🔁 ${T('Yana', 'Ещё')}</button></div></div>`;
      $('#go', st).onclick = () => {
        clearInterval(h); let i = 0; const step = age().n <= 3 ? 1600 : 1200;
        h = setInterval(() => { st.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('ok', +x.dataset.i === i)); SN.audio.tone([700], 0.04); SN.fb.vibrate('tick'); if (++i > s.items.length) clearInterval(h); }, step);
      };
      $('#ok', st).onclick = () => { SN.store.addAttempt({ sound: 'sequences', item: s.t, ok: true, mode: 'adult' }); SN.fb.good(); SN.store.addStars(2); SN.ui.refresh(); };
      $('#no', st).onclick = () => { SN.store.addAttempt({ sound: 'sequences', item: s.t, ok: false, mode: 'adult' }); SN.fb.tryAgain(); };
    });
    return () => clearInterval(h);
  };
  M.complete = el => {
    const items = shuffle(SN.C().complete).slice(0, age().items).map(x => ({ label: x.a, answer: x.a, q: x.q, say: x.q.replace('...', ''), key: lexKey(x.q), reveal: `<span style="font-size:3rem">${x.e}</span> <b>${esc(x.a)}</b>` }));
    el.innerHTML = `<h1>✍️ ${T('Gapni tugat', 'Закончи фразу')}</h1><div id="st"></div>`;
    sayJudge($('#st', el), 'complete', items, it => `<div class="big-word" style="font-size:1.8rem">${esc(it.q)}</div>`);
  };
  M.phonemic = (el, sid) => {
    const S = SN.C().sounds;
    const s = S.find(x => x.id === sid);
    if (!s) {
      el.innerHTML = `<h1>👂 ${T('Eshit va top', 'Услышь и найди')}</h1><p class="muted">${T("Qaysi tovushni farqlaymiz? So'z aytiladi – bola mos rasmni tanlaydi.", 'Какой звук различаем? Звучит слово – ребёнок выбирает картинку.')}</p>
        <div class="grid">${S.map(x => `<button class="tile letter" data-id="${x.id}"><span class="e">${x.letter}</span><span class="s">↔ ${(S.find(y => y.id === x.pair) || {}).letter || '—'}</span></button>`).join('')}</div>`;
      el.querySelectorAll('[data-id]').forEach(b => b.onclick = () => location.hash = '#/lex/phonemic/' + b.dataset.id);
      return;
    }
    const pair = S.find(x => x.id === s.pair) || S.find(x => x.id !== s.id);
    const rounds = Array.from({ length: age().items }, () => {
      const a = s.words[Math.floor(Math.random() * s.words.length)];
      const others = shuffle(pair.words.filter(w => w.e !== a.e)).slice(0, nChoices() - 1);
      const opts = shuffle([a, ...others]);
      return { q: T("Qaysi so'zni eshitding?", 'Какое слово ты услышал?'), say: a.w, key: `${lang()}:${s.id}:${a.w}`, opts, ans: opts.indexOf(a), label: a.w, showWords: age().n >= 7 };
    });
    el.innerHTML = `<h1>👂 ${s.letter} ↔ ${pair.letter}</h1><div id="st"></div>`;
    pick($('#st', el), 'phonemic:' + s.id, rounds);
  };

  SN.lex = M;
})();
