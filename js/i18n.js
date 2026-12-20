/* Ikki tilli interfeys: T('o'zbekcha', 'русский') */
window.SN = window.SN || {};
(function () {
  const KEY = 'sensor-nutq-lang';
  let lang = localStorage.getItem(KEY) || ((navigator.language || '').startsWith('ru') ? 'ru' : 'uz');
  SN.lang = () => lang;
  SN.setLang = l => { lang = l; localStorage.setItem(KEY, l); document.documentElement.lang = l; };
  SN.T = (uz, ru) => (lang === 'ru' && ru != null ? ru : uz);
  // ikki tilli obyektdan tanlash: {uz:'..', ru:'..'}
  SN.L = o => (o == null ? '' : typeof o === 'string' ? o : (o[lang] != null ? o[lang] : o.uz));
  document.documentElement.lang = lang;
})();
