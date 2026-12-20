/* Multisensor javob: ko'rish + eshitish + tebranish (telefon va ESP32 bilakuzuk).
   Sensor profilga qarab modallik avtomatik moslashadi. */
(function () {
  /* ---------- Sensor profil natijasi ---------- */
  function analyzeProfile(answers) {
    // answers: indekslar bo'yicha 0..4
    const res = {};
    Object.keys(SN.DOMAINS).forEach(d => res[d] = { over: [], seek: [], under: [] });
    SN.QUESTIONS.forEach((q, i) => { if (answers[i] != null) res[q.d][q.t].push(answers[i]); });
    const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
    const out = {};
    Object.keys(res).forEach(d => {
      const o = avg(res[d].over), s = avg(res[d].seek), u = avg(res[d].under);
      let type = 'tipik';
      if (o >= 2.5 && o >= s) type = 'sezgir';
      else if (s >= 2.5) type = 'izlovchi';
      else if (u >= 2.5) type = 'past';
      out[d] = { over: o, seek: s, under: u, type };
    });
    return out;
  }

  // Profil -> tavsiya etilgan sozlamalar (dissertatsiyadagi moslashuv algoritmi)
  function recommend(prof, child) {
    const T = SN.T, age = SN.ageCfg(child);
    const r = { visual: true, audio: true, vibration: true, vibStrength: 2, reducedMotion: false, volume: 0.6, breakEvery: age.breakEvery, breakCats: ['vestibular', 'proprio', 'tactile', 'calm'], notes: [] };
    if (!prof) return r;
    const n = (uz, ru) => r.notes.push(T(uz, ru));
    if (prof.tactile.type === 'sezgir') { r.vibStrength = 1; r.breakCats = r.breakCats.filter(c => c !== 'tactile'); n("Teri sezgirligi yuqori: tebranish kuchsiz, taktil tanaffuslar chiqarilmaydi. Bola rozi bo'lmasa, tebranishni o'chiring.", 'Высокая тактильная чувствительность: вибрация слабая, тактильные перерывы исключены. Если ребёнок против – отключите вибрацию.'); }
    if (prof.tactile.type === 'izlovchi' || prof.proprio.type === 'izlovchi') { r.vibStrength = 3; n('Taktil va proprioseptiv sezgini izlaydi: tebranish kuchli, asosiy javob kanali tebranish. Proprioseptiv tanaffuslar foydali.', 'Поиск тактильных/проприоцептивных ощущений: сильная вибрация как основной канал, полезны проприоцептивные перерывы.'); }
    if (prof.audio.type === 'sezgir') { r.volume = 0.25; n("Eshitish sezgirligi yuqori: ovozlar past, asosiy kanal – ko'rish va tebranish.", 'Высокая слуховая чувствительность: тихие звуки, основной канал – зрение и вибрация.'); }
    if (prof.audio.type === 'past') { r.volume = 0.9; n("Eshitish reaksiyasi past: ovozlar balandroq, ko'rish bilan birga.", 'Сниженная слуховая реакция: звуки громче, вместе со зрительным подкреплением.'); }
    if (prof.visual.type === 'sezgir') { r.reducedMotion = true; n("Ko'rish sezgirligi yuqori: animatsiyalar sokin, effektlar kamaytirilgan.", 'Высокая зрительная чувствительность: спокойные анимации, минимум эффектов.'); }
    if (prof.vestibular.type === 'izlovchi' || prof.proprio.type === 'izlovchi') { r.breakEvery = Math.max(2, age.breakEvery - 2); n('Harakatga ehtiyoj yuqori: harakat tanaffuslari tez-tez.', 'Высокая потребность в движении: частые двигательные перерывы.'); }
    if (prof.vestibular.type === 'sezgir') { r.breakCats = r.breakCats.filter(c => c !== 'vestibular'); n("Muvozanat sezgirligi: tanaffuslarda sakrash va aylanish mashqlari berilmaydi.", 'Вестибулярная чувствительность: прыжки и кружение в перерывах исключены.'); }
    if (prof.oral.type === 'sezgir') n("Og'iz sezgirligi: artikulyatsion massaj va zondni ehtiyotkorlik bilan, asta-sekin qo'llang.", 'Оральная гиперчувствительность: массаж и зонды вводите осторожно и постепенно.');
    if (prof.oral.type === 'izlovchi') n("Og'iz sezgisini izlaydi: artikulyatsion gimnastika, chaynash mashqlari va vibromassaj foydali.", 'Оральный поиск ощущений: полезны артикуляционная гимнастика, жевательные упражнения, вибромассаж.');
    if (!r.notes.length) n("Sensor profil tipik: barcha kanallar o'rtacha darajada.", 'Сенсорный профиль типичный: все каналы на среднем уровне.');
    return r;
  }

  /* ---------- ESP32 bilakuzuk (Bluetooth LE, Nordic UART) ---------- */
  const NUS = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
  const NUS_RX = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
  let bleChar = null, bleDev = null;
  async function connectBand() {
    if (!navigator.bluetooth) throw new Error(SN.T("Bu brauzerda Bluetooth yo'q. Android'da Chrome yoki kompyuterda Chrome/Edge'dan foydalaning.", "В этом браузере нет Bluetooth. Используйте Chrome на Android или Chrome/Edge на компьютере."));
    bleDev = await navigator.bluetooth.requestDevice({ filters: [{ namePrefix: 'SensorNutq' }], optionalServices: [NUS] });
    const srv = await bleDev.gatt.connect();
    const s = await srv.getPrimaryService(NUS);
    bleChar = await s.getCharacteristic(NUS_RX);
    bleDev.addEventListener('gattserverdisconnected', () => { bleChar = null; SN.ui && SN.ui.toast(SN.T('Bilakuzuk uzildi', 'Браслет отключён')); });
    return bleDev.name;
  }
  function bandSend(cmd) {
    if (!bleChar) return;
    try { bleChar.writeValueWithoutResponse ? bleChar.writeValueWithoutResponse(new TextEncoder().encode(cmd)) : bleChar.writeValue(new TextEncoder().encode(cmd)); } catch (e) { /* band */ }
  }

  /* ---------- Tebranish ---------- */
  const PAT = {
    good: [[60, 40, 60], [90, 50, 90, 50, 90], [150, 60, 150, 60, 200]],
    try: [[40], [80], [140]],
    tick: [[15], [25], [40]]
  };
  function vibrate(kind) {
    const s = SN.store.db.settings; if (!s.vibration) return;
    const lvl = Math.max(1, Math.min(3, s.vibStrength)) - 1;
    const p = PAT[kind][lvl];
    if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} }
    bandSend(kind === 'good' ? 'G' + (lvl + 1) : kind === 'try' ? 'T' + (lvl + 1) : 'K' + (lvl + 1));
  }
  let contOn = false;
  function continuous(on) { // jarangdorlik o'yinida uzluksiz tebranish
    if (on === contOn) return; contOn = on;
    const s = SN.store.db.settings; if (!s.vibration) return;
    bandSend(on ? '1' : '0');
    if (navigator.vibrate) { try { navigator.vibrate(on ? 120 : 0); } catch (e) {} }
  }

  /* ---------- Ko'rish effekti ---------- */
  function burst(kind) {
    const s = SN.store.db.settings; if (!s.visual) return;
    const layer = document.getElementById('fx'); if (!layer) return;
    const em = kind === 'good' ? ['⭐', '🌟', '✨', '🎉', '💫'] : ['💪', '🙂'];
    const n = s.reducedMotion ? 1 : (kind === 'good' ? 14 : 3);
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'fx-p' + (s.reducedMotion ? ' calm' : '');
      d.textContent = em[i % em.length];
      d.style.left = (s.reducedMotion ? 50 : 10 + Math.random() * 80) + '%';
      d.style.animationDelay = (Math.random() * 0.3) + 's';
      d.style.fontSize = (s.reducedMotion ? 80 : 30 + Math.random() * 40) + 'px';
      layer.appendChild(d); setTimeout(() => d.remove(), 1800);
    }
  }

  function good() {
    burst('good');
    SN.audio.tone([523, 659, 784, 1046], 0.12, 'triangle');
    vibrate('good');
    setTimeout(() => SN.audio.helper('good'), 450);
  }
  function tryAgain() {
    burst('try');
    SN.audio.tone([392, 330], 0.15, 'sine');
    vibrate('try');
    setTimeout(() => SN.audio.helper('try'), 350);
  }
  function tick() { SN.audio.tone([880], 0.05, 'sine'); vibrate('tick'); }

  SN.fb = { analyzeProfile, recommend, connectBand, bandSend, vibrate, continuous, good, tryAgain, tick, burst,
    get bandConnected() { return !!bleChar; } };
})();
