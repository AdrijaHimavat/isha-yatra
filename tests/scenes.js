// Pictures of the special scenes people are in: start screen, cart, inside the dome, mountain gear, tent, stretcher (rec.py test variant).
// usage: BASE=http://localhost:8766 OUT=/tmp/scenes PART=a|b node tests/scenes.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8766', OUT = process.env.OUT || '/tmp/scenes'; require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const p = await (await b.newContext({viewport: {width: 390, height: 700}, hasTouch: true, isMobile: true, deviceScaleFactor: 1})).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: 'en', name: 'Meera', gender: 'f', lv: {weather: false, quality: 'medium', amb: 0}})));
  await p.route(/supabase\.co|wss:|youtube|cdnjs|jsdelivr|fonts\.g/, r => r.abort()); await p.goto(BASE + '/index-rec.html'); await p.waitForSelector('#startForm button.primary', {timeout: 60000}); await p.fill('#nameIn', 'M');
  const shot = async n => { await p.screenshot({path: `${OUT}/${n}.jpg`, type: 'jpeg', quality: 88}); console.log(n); }, W = ms => p.waitForTimeout(ms);
  if ((process.env.PART || 'a') === 'a') {
    await W(1500); await shot('start'); await p.click('#startForm button.primary'); await W(1500); await p.addStyleTag({content: 'body>*:not(#app){visibility:hidden!important} body>* *{visibility:inherit} #app{visibility:visible!important}'});
    await p.evaluate(() => { window.__hourOv = 9.5; __adn(); }); await W(500); await shot('walkview');
    await p.evaluate(() => { __dbg.player.riding = true; __dbg.refreshUI(); __dbg.cam.yaw += 2.4; }); await W(2500); await shot('cart');
    await p.evaluate(() => { __dbg.player.riding = false; const q = __dbg.player.a.g.position; q.set(0, 0, -28); }); await W(1500); await shot('dome');
    await p.evaluate(() => { __dbg.player.a.pose = 'sit'; __dbg.player.sitting = true; }); await W(1500); await shot('domesit');
  } else {
    await p.click('#startForm button.primary'); await W(1500); await p.addStyleTag({content: 'body>*:not(#app){visibility:hidden!important} body>* *{visibility:inherit} #app{visibility:visible!important}'});
    await p.evaluate(() => { const V = __vy; V.VYS.gear = {pack: 1, stick: 1, torch: 1, tent: 1}; V.goMountain(false); }); await W(5000);
    await p.evaluate(() => { document.querySelectorAll('.primary').forEach(b => b.offsetParent && /start|begin|climb|go/i.test(b.textContent) && b.click()); }); await W(1500); await shot('mountain');
    await p.evaluate(() => { __dbg.cam.yaw += Math.PI*.75; }); await W(1500); await shot('mountainfront');
    await p.evaluate(() => { __vy.faintStart(); }); for (const [n, t] of [['faint', 1.2], ['lift', 5.1], ['carry', 7]]) { await p.waitForFunction(t => !__vy.RES.st || __vy.RES.st.t > t, t, {timeout: 60000}); await shot(n); }
  }
  console.log('scenes done', JSON.stringify([...new Set(errs)].slice(0, 3))); await b.close();
})();
