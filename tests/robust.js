// Robustness checks on the test variant (tools/rec.py): a failing module hook, GPU memory after players come and go,
// taps on buttons that keep refreshing, the 3D view pausing under full-screen panels, and Continue after a reload.
// usage: BASE=http://localhost:8766 node tests/robust.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8766';
const results = []; const check = (name, ok, info) => { results.push(ok); console.log(ok ? 'PASS' : 'FAIL', name, info === undefined ? '' : JSON.stringify(info)); };
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const ctx = await b.newContext({viewport: {width: 390, height: 844}});
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => setInterval(() => { const c = document.querySelector('#drCard'); if (c && !c.hidden) c.hidden = true; }, 60));   // the gift card of today's date is tested in drops.js
  await p.addInitScript(() => { if (!localStorage.getItem('isha-yatra-v2')) localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: 'en', name: 'Meera', gender: 'f'})); });
  await p.route(/supabase\.co|wss:|youtube|cdnjs|jsdelivr|fonts\.g/, r => r.abort());
  const enter = async () => { await p.goto(BASE + '/index-rec.html'); await p.waitForSelector('#startForm button.primary', {timeout: 30000}); await p.fill('#nameIn', 'Meera'); await p.click('#startForm button.primary'); await p.waitForTimeout(3000); };
  await enter();
  const frames = () => p.evaluate(() => __dbg.renderer.info.render.frame);

  // 1. a module hook that throws every frame must not stop the world from drawing
  await p.evaluate(() => { window.__yatraTick = () => { throw new Error('test: broken hook'); }; });
  const base0 = await frames(); await p.waitForTimeout(3000); const base = (await frames()) - base0;   // frames in 3 s on this machine
  const f0 = await frames(); await p.waitForTimeout(3000); const f1 = await frames();
  const off = await p.evaluate(() => !!(__dbg.HOOKS.yatra && __dbg.HOOKS.yatra.off));
  check('throwing hook: rendering continues and the hook is switched off', f1 - f0 >= Math.max(2, base*.6) && off, {frames: f1 - f0, base, off});
  await p.evaluate(() => { delete window.__yatraTick; });

  // 2. remote players joining and leaving 50 times: GPU memory returns to where it was
  const mem = () => p.evaluate(() => Object.assign({}, __dbg.renderer.info.memory));
  // warm-up: draw the whole scene once without frustum culling, so things that merely walk into view during the
  // loop (NPCs, name tags) are already on the GPU and only real leaks can raise the count
  await p.evaluate(() => { const R = __dbg.renderer, S = __dbg.scene, C = __dbg.camera, off = [];
    S.traverse(o => { if (o.frustumCulled) { o.frustumCulled = false; off.push(o); } }); R.render(S, C); off.forEach(o => { o.frustumCulled = true; }); });
  const m0 = await mem();
  await p.evaluate(async () => { const N = __dbg.Net; for (let i = 0; i < 50; i++) { N.upsert('tst' + (1000 + i), {n: 'Guest' + i, l: [i % 2 ? 'm' : 'f', 0, 0, 1, i % 5, 0], x: 2 + (i % 5), z: 20, r: 0, p: 'idle'}); await new Promise(r => requestAnimationFrame(r)); N.remove('tst' + (1000 + i)); } });
  await p.waitForTimeout(500); const m1 = await mem();
  check('50 players come and go: geometries and textures back to baseline', m1.geometries <= m0.geometries + 10 && m1.textures <= m0.textures + 2, {before: m0, after: m1});

  // 3. a tap on an action button lands even while the buttons are being refreshed all the time
  await p.evaluate(() => { window.__spam = setInterval(() => __dbg.refreshUI(), 30); });
  const sec = await p.$$eval('#secondary button', bs => bs.map(x => x.dataset.act));
  const target = sec.includes('sitHere') ? 'sitHere' : sec[0];
  await p.click(`#secondary button[data-act="${target}"]`); await p.waitForTimeout(400);
  const sat = await p.evaluate(() => !!__dbg.player.sitting);
  await p.evaluate(() => clearInterval(window.__spam));
  check('tap on a refreshing button is not lost', target !== 'sitHere' || sat, {buttons: sec, target, sat});
  await p.evaluate(() => __dbg.ACTIONS.standUp ? __dbg.ACTIONS.standUp() : null).catch(() => {});

  // 4. the 3D view pauses under the full-screen journal and comes back after
  const opened = await p.evaluate(() => { const b = document.querySelector('[data-act="journal"], #jrBtn, #tr2 [aria-label*="ournal"]'); if (b) { b.click(); return true; } return false; });
  await p.waitForTimeout(1200);
  const jrShown = await p.evaluate(() => { const j = document.querySelector('#jr'); return !!(j && !j.hidden); });
  const g0 = await frames(); await p.waitForTimeout(3000); const g1 = await frames();
  await p.keyboard.press('Escape'); await p.waitForTimeout(1200);
  const h0 = await frames(); await p.waitForTimeout(3000); const h1 = await frames();
  check('3D view pauses under the journal and resumes after', jrShown && g1 - g0 <= 1 && h1 - h0 >= Math.max(2, base*.6), {opened, jrShown, under: g1 - g0, after: h1 - h0, base});

  // 5. Continue: the saved spot comes back after a reload
  await p.evaluate(() => { const P = __dbg.player.a.g.position; P.set(-20, P.y, 40); });
  await p.waitForTimeout(5600);
  await enter();
  const pos = await p.evaluate(() => { const P = __dbg.player.a.g.position; return [+P.x.toFixed(2), +P.z.toFixed(2)]; });
  check('Continue: back at the saved spot after reload', Math.hypot(pos[0] + 20, pos[1] - 40) < 1.5, {pos});

  check('no page errors', !errs.length, errs);
  await b.close(); process.exit(results.every(Boolean) ? 0 : 1);
})();
