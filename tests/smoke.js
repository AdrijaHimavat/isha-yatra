// Smoke test of a release build served over HTTP: loads through index.html in several languages,
// checks for page errors, measures what was downloaded, enters the grounds and switches language.
// usage: BASE=http://localhost:8766 node tests/smoke.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8766', OUT = process.env.OUT || '/tmp/claude-0/smoke/';
require('fs').mkdirSync(OUT, {recursive: true});
const CASES = [['en', 'Enter the grounds'], ['fa', null], ['hi', null], ['ja', null]];
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  let bad = 0;
  for (const [L, expect] of CASES) {
    const ctx = await b.newContext({viewport: {width: 390, height: 844}});
    const p = await ctx.newPage(); const errs = [], bytes = {};
    p.on('pageerror', e => errs.push(e.message));
    p.on('response', async r => { try { const u = new URL(r.url()); if (u.host.startsWith('localhost')) { const len = +(r.headers()['content-length'] || 0) || (await r.body()).length; bytes[u.pathname] = len; } } catch (_) {} });
    await p.addInitScript(l => localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: l})), L);
    await p.route(/supabase\.co|wss:|youtube|cdnjs|jsdelivr|fonts\.g/, r => r.abort());
    const t0 = Date.now(); await p.goto(BASE + '/index.html');
    await p.waitForSelector('#startForm button.primary', {timeout: 30000});
    const ready = Date.now() - t0;
    const label = await p.evaluate(() => document.querySelector('#startForm button.primary').textContent.trim());
    const dir = await p.evaluate(() => [document.documentElement.lang, document.body.classList.contains('rtl')]);
    await p.fill('#nameIn', 'Meera'); await p.click('#startForm button.primary'); await p.waitForTimeout(3500);
    await p.screenshot({path: OUT + L + '_in.png'});
    let switched = '';
    if (L === 'fa') {   // switch language in the game: the new pack is fetched on demand
      await p.evaluate(() => { const s = document.querySelector('#langSel2'); s.value = 'hi'; s.dispatchEvent(new Event('change')); });
      await p.waitForTimeout(1500); switched = await p.evaluate(() => document.querySelector('#startForm button.primary').textContent.trim() + ' | ' + document.documentElement.lang);
    }
    const kb = Object.fromEntries(Object.entries(bytes).map(([k, v]) => [k.replace(/^\//, ''), Math.round(v/1024)]));
    const ok = !errs.length && (!expect || label === expect) && (L === 'en' || label !== 'Enter the grounds');
    if (!ok) bad++;
    console.log(L, ok ? 'OK' : 'FAIL', `ready ${ready} ms`, JSON.stringify({label, dir, switched, kb, errs}));
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
