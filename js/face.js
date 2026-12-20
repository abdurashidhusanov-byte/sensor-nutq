/* Kamera bilan artikulyatsion va mimika mashqlarini tekshirish.
   MediaPipe Face Landmarker (qurilmada ishlaydi, rasm hech qayerga yuborilmaydi) yuz ifodalarini 0..1 qiymatda beradi:
   tabassum, lab cho'zish, og'iz ochish, lunj shishirish, qosh ko'tarish, ko'z yumish. */
(function () {
  const T = (a, b) => SN.T(a, b);
  let landmarker = null, loading = null, stream = null, raf = 0;

  const bs = (m, k) => (m[k] || 0);
  const avg = (m, a, b) => (bs(m, a) + bs(m, b)) / 2;
  // Har bir ifoda uchun qiymat (0..1) va chegara
  const SIG = {
    smile: { v: m => avg(m, 'mouthSmileLeft', 'mouthSmileRight'), thr: 0.45, t: { uz: 'Tabassum', ru: 'Улыбка' } },
    pucker: { v: m => Math.max(bs(m, 'mouthPucker'), bs(m, 'mouthFunnel') * 0.9), thr: 0.45, t: { uz: "Lablar oldinga", ru: 'Губы вперёд' } },
    jaw: { v: m => bs(m, 'jawOpen'), thr: 0.35, t: { uz: "Og'iz ochiq", ru: 'Рот открыт' } },
    jawWide: { v: m => bs(m, 'jawOpen'), thr: 0.5, t: { uz: "Og'iz keng ochiq", ru: 'Рот широко открыт' } },
    jawSmall: { v: m => bs(m, 'jawOpen'), thr: 0.15, t: { uz: "Og'iz biroz ochiq", ru: 'Рот приоткрыт' } },
    tongue: { v: m => Math.max(bs(m, 'tongueOut') * 2.5, bs(m, 'jawOpen') * 0.9), thr: 0.3, t: { uz: "Til chiqarilgan / og'iz ochiq", ru: 'Язык высунут / рот открыт' } },
    cheek: { v: m => bs(m, 'cheekPuff'), thr: 0.3, t: { uz: 'Lunjlar shishgan', ru: 'Щёки надуты' } },
    brow: { v: m => Math.max(bs(m, 'browInnerUp'), avg(m, 'browOuterUpLeft', 'browOuterUpRight')), thr: 0.45, t: { uz: "Qoshlar yuqorida", ru: 'Брови подняты' } },
    blink: { v: m => avg(m, 'eyeBlinkLeft', 'eyeBlinkRight'), thr: 0.5, t: { uz: "Ko'zlar yumiq", ru: 'Глаза закрыты' } }
  };
  /* Mashq -> tekshiruv. hold: ifodani ushlab turish (soniya); reps: navbatma-navbat takrorlash.
     part: true – kamera faqat og'iz holatini ko'radi, til holatini kattalar tasdiqlaydi. */
  const CHECK = {
    jilmayish: { hold: 'smile' }, karnay: { hold: 'pucker' }, jilmayish_karnay: { reps: ['smile', 'pucker'], n: 5 },
    kosacha: { hold: 'tongue', part: true }, belkurak: { hold: 'tongue', part: true }, til_pastga: { hold: 'jaw', part: true },
    otcha: { hold: 'jawSmall', part: true }, rassom: { hold: 'jaw', part: true }, barabanchi: { hold: 'jawSmall', part: true },
    motor: { hold: 'jawSmall', part: true }, til_orqa: { hold: 'jaw', part: true }, esnash: { hold: 'jawWide' }, chayqash: { hold: 'jawSmall', part: true },
    puflash: { hold: 'jawSmall', part: true }, sovuq_shamol: { hold: 'smile' }, iliq_shamol: { hold: 'pucker' },
    m_qosh: { hold: 'brow' }, m_ko_z: { reps: ['blink', '!blink'], n: 5 }, m_lunj: { hold: 'cheek' }, m_ochiq: { reps: ['jaw', '!jaw'], n: 5 }
  };

  async function load(onStatus) {
    if (landmarker) return landmarker;
    if (loading) return loading;
    loading = (async () => {
      onStatus && onStatus(T("Yuzni tanish moduli yuklanmoqda (birinchi marta ~18 MB)...", 'Загружается модуль распознавания лица (первый раз ~18 МБ)...'));
      const base = new URL('vendor/mediapipe/', document.baseURI).href;
      const mp = await import(base + 'vision_bundle.mjs');
      const files = await mp.FilesetResolver.forVisionTasks(base + 'wasm');
      const opts = d => ({ baseOptions: { modelAssetPath: base + 'face_landmarker.task', delegate: d }, outputFaceBlendshapes: true, runningMode: 'VIDEO', numFaces: 1 });
      try { landmarker = await mp.FaceLandmarker.createFromOptions(files, opts('GPU')); }
      catch (e) { landmarker = await mp.FaceLandmarker.createFromOptions(files, opts('CPU')); }
      return landmarker;
    })();
    try { return await loading; } catch (e) { loading = null; throw e; }
  }

  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    if (stream) stream.getTracks().forEach(t => t.stop()); stream = null;
  }

  const has = id => !!CHECK[id];
  const evalSig = (name, m) => { const neg = name[0] === '!', s = SIG[neg ? name.slice(1) : name], v = s.v(m); return { v, on: neg ? v < s.thr * 0.6 : v >= s.thr, thr: s.thr, s }; };

  /* Mashqni kamera bilan bajarish. el – joy, id – SN.GYM kaliti, sec – ushlab turish vaqti, onDone(ok) */
  async function exercise(el, id, sec, onDone) {
    const chk = CHECK[id], g = SN.GYM[id];
    el.innerHTML = `<div class="facecam" id="fc"><video id="fv" playsinline muted autoplay></video>
      <div class="fc-top"><span id="fcMsg">📷 ${T('Kamera yoqilmoqda...', 'Включается камера...')}</span></div>
      <div class="fc-bot"><div class="fc-lbl" id="fcLbl"></div><div class="fc-meter"><i id="fcVal"></i><b id="fcThr"></b></div>
      <div class="fc-prog"><i id="fcProg"></i></div></div><div class="fc-ok" id="fcOk">✅</div></div>
      ${chk.part ? `<p class="small muted">ℹ️ ${T("Kamera og'iz holatini tekshiradi. Til to'g'ri turganini kattalar tasdiqlaydi.", 'Камера проверяет положение рта. Правильность положения языка подтверждает взрослый.')}</p>` : ''}`;
    const $ = s => el.querySelector(s), msg = t => { const m = $('#fcMsg'); if (m) m.textContent = t; };
    const v = $('#fv');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
      v.srcObject = stream; await v.play().catch(() => {});
    } catch (e) { msg('⚠️ ' + T("Kameraga ruxsat berilmadi. Brauzer sozlamalarida kamerani yoqing.", 'Нет доступа к камере. Разрешите камеру в настройках браузера.')); return; }
    let lm; try { lm = await load(msg); } catch (e) { msg('⚠️ ' + T("Yuzni tanish moduli yuklanmadi (internetni tekshiring). Ko'zgu sifatida ishlating, kattalar baho bersin.", 'Модуль распознавания не загрузился (проверьте интернет). Используйте как зеркало, оценит взрослый.')); return; }
    if (!stream) return;
    const reps = chk.reps, need = reps ? chk.n : sec;
    let prog = 0, phase = 0, last = performance.now(), lostFor = 0, done = false, lastVideoTime = -1;
    const first = reps ? reps[0] : chk.hold;
    $('#fcLbl').textContent = (SIG[first.replace('!', '')].t[SN.lang()] || '') + (reps ? ` → ${SIG[reps[1].replace('!', '')].t[SN.lang()]}${reps[1][0] === '!' ? ' ✖' : ''}` : '');
    msg(reps ? `🔁 0 / ${need}` : `⏱ 0 / ${need} ${T('soniya', 'сек')}`);
    const finish = () => {
      done = true; $('#fc').classList.add('win'); msg(T('Barakalla! To\'g\'ri bajarding!', 'Молодец! Всё правильно!'));
      setTimeout(() => { stop(); onDone(true); }, 1300);
    };
    const tick = () => {
      if (!stream || done) return;
      raf = requestAnimationFrame(tick);
      if (v.readyState < 2 || v.currentTime === lastVideoTime) return;
      lastVideoTime = v.currentTime;
      const now = performance.now(), dt = Math.min(0.2, (now - last) / 1000); last = now;
      let r; try { r = lm.detectForVideo(v, now); } catch (e) { return; }
      const cats = r && r.faceBlendshapes && r.faceBlendshapes[0];
      if (!cats) { lostFor += dt; if (lostFor > 0.5) { msg('🙂 ' + T("Yuzingni kameraga qarat", 'Посмотри в камеру')); $('#fc').classList.remove('hit'); } return; }
      lostFor = 0;
      const m = {}; cats.categories.forEach(c => { m[c.categoryName] = c.score; });
      const target = reps ? reps[phase] : chk.hold, e = evalSig(target, m);
      const shown = target[0] === '!' ? 1 - e.v : e.v;
      $('#fcVal').style.width = Math.round(Math.min(1, shown) * 100) + '%';
      $('#fcThr').style.left = Math.round((target[0] === '!' ? 1 - e.thr * 0.6 : e.thr) * 100) + '%';
      $('#fc').classList.toggle('hit', e.on);
      if (reps) {
        if (e.on) { phase = (phase + 1) % reps.length; if (phase === 0) { prog++; SN.fb.tick(); } }
        msg(`🔁 ${prog} / ${need}`);
      } else {
        if (e.on) { prog += dt; if (Math.floor(prog) !== Math.floor(prog - dt)) SN.fb.tick(); }
        msg(e.on ? `⏱ ${Math.floor(prog)} / ${need} ${T('soniya', 'сек')} 👍` : `${g.e} ${T("Ko'rsat", 'Покажи')}: ${SIG[chk.hold].t[SN.lang()]}`);
      }
      $('#fcProg').style.width = Math.min(100, prog / need * 100) + '%';
      if (prog >= need) finish();
    };
    raf = requestAnimationFrame(tick);
  }

  SN.face = { has, exercise, stop, load, CHECK };
})();
