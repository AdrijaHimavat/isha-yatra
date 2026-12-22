// v54: bus stop spot, boarding / get off / ride, return ride, and a camera sweep on the trail (fix off vs on)
const { chromium } = require('playwright');
const OUT = '/tmp/claude-0/mango/bus/'; require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport: {width: 390, height: 844}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => setInterval(() => { const c = document.querySelector('#drCard'); if (c && !c.hidden) c.hidden = true; }, 60));   // the gift card of today's date is tested in drops.js
  await p.addInitScript(() => localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: 'en', name: 'Meera', gender: 'f', coins: 50, owned: [], grand: 1})));
  await p.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ path: __dirname + '/../vendor/three-r128.min.js', contentType: 'application/javascript' }));
  await p.route(/supabase\.co\/(rest|realtime|functions)|wss:|youtube|\/api\//, r => r.abort());
  await p.goto((process.env.BASE || 'http://localhost:8766') + '/index-rec.html'); await p.waitForTimeout(2500);
  await p.fill('#nameIn', 'Meera'); await p.click('#startForm button.primary'); await p.waitForTimeout(4000);
  const shot = n => p.screenshot({path: OUT + n + '.png'});
  const ui = () => p.evaluate(() => [document.querySelector('#placeName').textContent, document.querySelector('.actions').innerText.replace(/\n/g, ' | ')]);
  await p.evaluate(() => { window.__hourOv = 10; __adn(); document.querySelector('#occBan').hidden = true; if (window.__tour) __tour.guide.g.position.set(90, 0, 90); });
  // 1. the places-bar view of the bus
  await p.evaluate(() => { const i = [...document.querySelectorAll('#tabs button')].findIndex(b => /Velliangiri/.test(b.textContent)); document.querySelectorAll('#tabs button')[i].click(); });
  await p.waitForTimeout(3500); console.log('tab', await ui()); await shot('01_tab');
  // 2. board → not now; board → get off; board → ride → base camp
  await p.evaluate(() => __dbg.ACTIONS.vyBus()); await p.waitForTimeout(500); await shot('02_board');
  await p.click('#vyBoard [data-vyb=no]'); await p.waitForTimeout(300); console.log('not now hidden', await p.evaluate(() => document.querySelector('#vyBoard').hidden));
  await p.evaluate(() => { __vyfix.RIDE.dur = 60; __dbg.ACTIONS.vyBus(); }); await p.waitForTimeout(300); await p.click('#vyBoard [data-vyb=go]'); await p.waitForTimeout(1500); await shot('03_ride');
  await p.click('#vyRideOff'); await p.waitForTimeout(800);
  console.log('got off', await p.evaluate(() => { const q = __dbg.player.a.g.position; return [q.x.toFixed(1), q.z.toFixed(1), document.body.classList.contains('vy'), window.__vyLock]; })); await shot('04_gotoff');
  await p.evaluate(() => { __vyfix.RIDE.dur = 4.6; __vyfix.RIDE.fast = 3; __dbg.ACTIONS.vyBus(); }); await p.waitForTimeout(300); await p.click('#vyBoard [data-vyb=go]');
  await p.waitForFunction(() => document.body.classList.contains('vy'), null, {timeout: 20000}).catch(() => {}); await p.waitForTimeout(1500); console.log('arrived', await p.evaluate(() => [document.body.classList.contains('vy'), __dbg.player.a.g.position.x.toFixed(0)]), await ui()); await shot('05_basecamp');
  // 3. camera sweep along the trail: fix off, then on
  const sweep = async on => p.evaluate(async on => {
    const fix = window.__vyCamFix; if (!on) window.__vyCamFix = null;
    const res = {n: 0, under: 0, tree: 0, los: 0, worst: []}, P = __dbg.player.a.g.position, cam = __dbg.cam, C = __dbg.camera, F = __vyfix;
    for (let k = 0; k < 24; k += on ? 1 : 3) { const s = 40 + k*(__vyfix.VY.LEN - 80)/23, o = [-2, 0, 2, 3.5][k % 4], a = __vyfix.VY.at(s, o);
      for (let j = 0; j < 8; j++) { P.set(a.x, a.y, a.z); cam.yaw = j*Math.PI/4; cam.pitch = .12; cam.dist = j % 2 ? 9 : 6.5; F.VC.k = 1; F.VC.up = 0;
        const fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); await fr(); P.set(a.x, a.y, a.z); await fr();
        const c = C.position, hx = a.x, hy = a.y + 1.3, hz = a.z; res.n++;
        const u = c.y < F.meshY(c.x, c.z) + .5, len = Math.hypot(c.x - hx, c.y - hy, c.z - hz), h = F.firstHit(hx, hy, hz, c.x, c.y, c.z), t = isFinite(h) && h < len - .25;
        let los = false; for (let i = 1; i <= 8; i++) { const q = i/9, x = hx + (c.x - hx)*q, z = hz + (c.z - hz)*q, y = hy + (c.y - hy)*q; if (F.meshY(x, z) > y + .05) los = true; }
        if (u) res.under++; if (t) res.tree++; if (los) res.los++; if ((u || t || los) && res.worst.length < 4) res.worst.push([k, j, u, t, los]); } }
    window.__vyCamFix = fix; return res; }, on);
  const vp = p.viewportSize(); await p.setViewportSize({width: 200, height: 360}); await p.evaluate(() => __lv.QL.apply('low'));   // geometry only: small and light
  console.log('sweep OFF', JSON.stringify(await sweep(false)));
  console.log('sweep ON ', JSON.stringify(await sweep(true)));
  await p.setViewportSize(vp); await p.evaluate(() => __lv.QL.apply('medium'));
  // screenshots in bamboo (hill 2) and pines (hill 5) with the fix on
  for (const [nm, hill, o, yaw] of [['06_bamboo', 1, 3.5, 1.2], ['07_pines', 4, -3, 2.4], ['08_bank', 2, 3.5, 4.0]]) {
    await p.evaluate(([hill, o, yaw]) => { const s = __vyfix.VY.landS(hill) - 20, a = __vyfix.VY.at(s, o), P = __dbg.player.a.g.position; P.set(a.x, a.y, a.z); __dbg.cam.yaw = yaw; __dbg.cam.pitch = .12; __dbg.cam.dist = 8; }, [hill, o, yaw]);
    await p.waitForTimeout(1800); await shot(nm); }
  // 4. back to Isha: stay on the mountain, then really go home
  await p.evaluate(() => { __vyfix.RIDE.fast = 1; __vyfix.RIDE.dur = 60; __dbg.ACTIONS.vyHome(); }); await p.waitForTimeout(1500); await shot('09_ride_home'); await p.click('#vyRideOff'); await p.waitForTimeout(800);
  console.log('stayed', await p.evaluate(() => document.body.classList.contains('vy')));
  await p.evaluate(() => { __vyfix.RIDE.dur = 4.6; __vyfix.RIDE.fast = 3; __dbg.ACTIONS.vyHome(); }); await p.waitForTimeout(3500);
  console.log('home', await p.evaluate(() => { const q = __dbg.player.a.g.position; return [document.body.classList.contains('vy'), q.x.toFixed(1), q.z.toFixed(1)]; }), await ui()); await shot('10_home');
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
