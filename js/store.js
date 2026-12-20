/* Ma'lumotlarni saqlash: localStorage (JSON) + IndexedDB (ovoz yozuvlari) */
(function () {
  const KEY = 'sensor-nutq-db-v1';

  const defaults = () => ({
    children: [],          // {id, name, age, avatar, created}
    activeChild: null,
    settings: {
      visual: true, audio: true, vibration: true, vibStrength: 2,
      reducedMotion: false, volume: 0.6, recognition: true,
      breakEvery: 0, micGain: 1, voiceHelp: true, autoSay: true, realVoice: true
    },
    profiles: {},          // childId -> {answers:[], date, result}
    diagnostics: {},       // childId -> [{id,date,label,scores:{soundId:{iso,word}}}]
    attempts: {},          // childId -> [{t, sound, item, ok, mode}]
    games: {},             // childId -> {gameId: {best, plays}}
    stars: {},             // childId -> number
    stickers: {}           // childId -> [emoji]
  });

  let db;
  try { db = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
  catch (e) { db = defaults(); }
  db.settings = Object.assign(defaults().settings, db.settings || {});

  function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn(e); } }
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  SN.store = {
    get db() { return db; },
    save, uid,
    child() { return db.children.find(c => c.id === db.activeChild) || null; },
    addChild(c) { c.id = uid(); c.created = new Date().toISOString(); db.children.push(c); db.activeChild = c.id; save(); return c; },
    removeChild(id) {
      db.children = db.children.filter(c => c.id !== id);
      ['profiles', 'diagnostics', 'attempts', 'games', 'stars', 'stickers'].forEach(k => delete db[k][id]);
      if (db.activeChild === id) db.activeChild = db.children[0] ? db.children[0].id : null;
      save();
    },
    addAttempt(a) {
      const id = db.activeChild; if (!id) return;
      (db.attempts[id] = db.attempts[id] || []).push(Object.assign({ t: new Date().toISOString() }, a));
      save();
    },
    addStars(n) {
      const id = db.activeChild; if (!id) return 0;
      db.stars[id] = (db.stars[id] || 0) + n;
      // har 10 yulduzga stiker
      const st = db.stickers[id] = db.stickers[id] || [];
      const should = Math.floor(db.stars[id] / 10);
      let newSticker = null;
      while (st.length < should) { newSticker = SN.STICKERS[st.length % SN.STICKERS.length]; st.push(newSticker); }
      save(); return newSticker;
    },
    gameResult(game, value, higherBetter = true) {
      const id = db.activeChild; if (!id) return false;
      const g = (db.games[id] = db.games[id] || {});
      const r = g[game] = g[game] || { best: null, plays: 0, history: [] };
      r.plays++; r.history.push({ t: new Date().toISOString(), v: value });
      if (r.history.length > 200) r.history.shift();
      const rec = r.best === null || (higherBetter ? value > r.best : value < r.best);
      if (rec) r.best = value;
      save(); return rec;
    },
    exportJSON() { return JSON.stringify(db, null, 2); },
    importJSON(txt) { const d = JSON.parse(txt); db = Object.assign(defaults(), d); db.settings = Object.assign(defaults().settings, d.settings || {}); save(); },
    resetAll() { db = defaults(); save(); }
  };

  /* IndexedDB: namuna ovozlar (logoped / ota-ona yozib qo'yadi) */
  let idbP = null;
  function idb() {
    if (idbP) return idbP;
    idbP = new Promise((res, rej) => {
      if (!window.indexedDB) return rej(new Error('IndexedDB yo\'q'));
      const r = indexedDB.open('sensor-nutq-audio', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('rec');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return idbP;
  }
  function tx(mode, fn) {
    return idb().then(d => new Promise((res, rej) => {
      const t = d.transaction('rec', mode); const s = t.objectStore('rec');
      const out = fn(s);
      t.oncomplete = () => res(out && 'result' in out ? out.result : undefined);
      t.onerror = () => rej(t.error);
    }));
  }
  SN.rec = {
    put(key, blob) { return tx('readwrite', s => s.put(blob, key)); },
    get(key) { return tx('readonly', s => s.get(key)).then(r => (r instanceof Blob ? r : null)).catch(() => null); },
    del(key) { return tx('readwrite', s => s.delete(key)); },
    keys() { return tx('readonly', s => s.getAllKeys()).catch(() => []); }
  };
})();
