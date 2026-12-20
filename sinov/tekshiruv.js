const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const ctx = await b.newContext({ viewport: { width: 420, height: 860 }, permissions: ['microphone', 'camera'] });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(p.url() + ' PAGEERR ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errs.push(p.url() + ' CONSOLE ' + m.text()); });
  const D = __dirname + '/rasmlar/'; const U = process.env.URL || 'http://localhost:8765/'; require('fs').mkdirSync(D, { recursive: true });
  const nav = async (h, w = 500) => { await p.goto(U + h); await p.waitForTimeout(w); };
  await nav('');
  await p.click('[data-l="ru"]'); await p.waitForTimeout(200);
  await p.click('#start'); await p.fill('#cn', 'Саша'); await p.selectOption('#ca', '3');
  await p.click('[data-ag="2-3"]'); await p.click('[data-lg="ru"]'); await p.click('[data-d="alalia"]'); await p.click('[data-d="dislalia"]'); await p.click('[data-t="sigma2"]');
  await p.screenshot({ path: D + 'r01form.png' }); await p.click('#cs'); await p.waitForTimeout(300);
  await p.screenshot({ path: D + 'r02home.png', fullPage: true });
  const routes = ['#/sounds', '#/sound/sh', '#/sound/sh/iso', '#/sound/sh/word', '#/gym/gym', '#/gym/massage', '#/gym/mimic', '#/tools', '#/stickers',
    '#/lex/imitation', '#/lex/naming', '#/lex/comprehension', '#/lex/oddone', '#/lex/phrase', '#/lex/sequences', '#/lex/complete', '#/lex/phonemic', '#/lex/phonemic/s'];
  for (const r of routes) await nav(r);
  for (const g of ['breath', 'rocket', 'voicing', 'sibilant', 'pitch', 'softOnset', 'rhythm']) { await nav('#/game/' + g, 1800); await p.screenshot({ path: D + 'g_' + g + '.png' }); }
  for (const t of ['timer', 'breathe', 'metronome', 'calm', 'bubbles', 'cards', 'motion', 'mirror', 'relax']) {
    await nav('#/tool/' + t, 1200);
    const btn = await p.$('#go, [data-m="1"], [data-k="rain"]'); if (btn) { await btn.click(); await p.waitForTimeout(1500); }
    await p.screenshot({ path: D + 't_' + t + '.png' });
  }
  // lexicon flows
  await nav('#/lex/naming'); await p.click('[data-c="animals"]'); await p.waitForTimeout(200); await p.click('#ok'); await p.waitForTimeout(1100); await p.screenshot({ path: D + 'l_naming.png' });
  await nav('#/lex/comprehension'); await p.click('[data-c=""]'); await p.waitForTimeout(600); await p.screenshot({ path: D + 'l_compr.png' }); await p.click('[data-k="0"]'); await p.waitForTimeout(1000);
  await nav('#/lex/phrase'); await p.screenshot({ path: D + 'l_phrase.png' });
  await nav('#/lex/sequences'); await p.click('[data-k="0"]'); await p.click('#go'); await p.waitForTimeout(1500); await p.screenshot({ path: D + 'l_seq.png' });
  await nav('#/game/rhythm', 1500); await p.click('#go'); await p.waitForTimeout(5000); await p.screenshot({ path: D + 'g_rhythm2.png' });
  // adult
  await nav('#/adult'); const q = await p.textContent('#modalBox .big-word'); const [a, bb] = q.match(/\d+/g).map(Number); await p.click(`[data-v="${a + bb}"]`); await p.waitForTimeout(300);
  for (const k of ['profile', 'diag', 'diag/new', 'diag/ss', 'diag/lex', 'results', 'samples', 'samples/_lex', 'samples/s', 'settings', 'band', 'data', 'help', 'children']) { await nav('#/adult/' + k, 400); }
  await nav('#/adult/diag/ss'); for (let i = 0; i < 20; i++) await p.click(i % 5 ? '#b1' : '#b2'); await p.click('#sv'); await p.waitForTimeout(300);
  await nav('#/adult/diag/lex'); await p.click('[data-i="0"][data-k="n"][data-v="1"]'); await p.click('#sv'); await p.waitForTimeout(300);
  await nav('#/adult/diag'); await p.screenshot({ path: D + 'a_diag.png', fullPage: true });
  await nav('#/adult/help'); await p.screenshot({ path: D + 'a_help.png', fullPage: true });
  await nav('#/adult/results'); await p.screenshot({ path: D + 'a_results.png', fullPage: true });
  // second child uz 7-9 stuttering
  await nav('#/adult/children'); await p.click('#add'); await p.fill('#cn', 'Jasur'); await p.selectOption('#ca', '8'); await p.click('[data-lg="uz"]'); await p.click('[data-d="stuttering"]'); await p.click('#cs'); await p.waitForTimeout(300);
  await p.click('#btnLang'); await nav(''); await p.screenshot({ path: D + 'u_home.png', fullPage: true });
  await nav('#/sound/r/tw'); await p.screenshot({ path: D + 'u_tw.png' });
  await nav('#/sound/q/word'); await p.screenshot({ path: D + 'u_word.png' });
  console.log('ERR', JSON.stringify(errs, null, 1));
  await b.close();
})();
