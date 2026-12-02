// v59: power-ups from blocks, shield, double jump, magnet, cart ride, finale look
const { chromium } = require('playwright');
const L = process.env.L || 'en', OUT = '/tmp/claude-0/mango/arc2/'; require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport: {width: +(process.env.W || 390), height: +(process.env.H || 844)}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(l => localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: l, name: 'Meera', gender: 'f', coins: 50, owned: [], grand: 1})), L);
  await p.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ path: '/tmp/claude-0/three/package/build/three.min.js', contentType: 'application/javascript' }));
  await p.route(/supabase\.co\/(rest|realtime|functions)|wss:|youtube|\/api\//, r => r.abort());
  await p.goto((process.env.BASE || 'http://localhost:8766') + '/index-rec.html'); await p.waitForTimeout(2500);
  await p.fill('#nameIn', 'Meera'); await p.click('#startForm button.primary'); await p.waitForTimeout(3500);
  const shot = n => p.screenshot({path: OUT + L + '_p' + n + '.png'});
  const ev = f => p.evaluate(f);
  await ev(() => __lfs.open()); await p.waitForTimeout(400); await p.click('#lfs [data-lfs=start]'); await p.waitForTimeout(300);
  await ev(() => __lfs.STN().forEach(s => s.done = true));
  await ev(() => { __lfs.ENT().find(e => e.t === 'dog').gone = true; });
  // bump the bicycle block (x 33, row 4) from below
  await ev(() => { const G = __lfs.G, h = G.hero; G.clock = 0; h.x = 33*16 + 3; h.y = 7*16 - h.h; h.vx = 0; G.jumpBuf = .12; G.keys.J = true; });
  await p.waitForTimeout(250); await ev(() => __lfs.G.keys.J = false); await p.waitForTimeout(500);
  console.log('item after bump', await ev(() => JSON.stringify(__lfs.G.parts.filter(q => q.item).map(q => ({k: q.item, x: Math.round(q.x/16*10)/10, y: Math.round(q.y), land: !!q.land})))));
  await shot('01_bump');
  await ev(() => __lfs.G.keys.R = true); await p.waitForTimeout(550); await ev(() => __lfs.G.keys.R = false);
  console.log('bike', await ev(() => __lfs.G.pw.bike.toFixed(1))); await p.waitForTimeout(150); await shot('02_bike');
  // magnet pulls coins
  await ev(() => { const G = __lfs.G, h = G.hero; h.x = 61*16; h.y = 7*16 - h.h; __lfs.takeItem({item: 'mango'}); __lfs.takeItem({item: 'diya'}); __lfs.takeItem({item: 'beads'}); });
  const c0 = await ev(() => __lfs.G.coins); await p.waitForTimeout(1600);
  console.log('magnet coins', c0, '->', await ev(() => __lfs.G.coins), 'pw', await ev(() => JSON.stringify(__lfs.G.pw)));
  await shot('03_powers');
  // the shield absorbs a dog
  await ev(() => { const G = __lfs.G, h = G.hero, d = __lfs.ENT().find(e => e.t === 'dog'); G.pw.bike = 0; G.freeze = 0; h.inv = 0; h.x = d.x - 4; h.y = 7*16 - h.h; });
  await p.waitForTimeout(300); console.log('shield', await ev(() => JSON.stringify({shield: __lfs.G.pw.shield, hits: __lfs.G.hits, clock: __lfs.G.clock.toFixed(2)})));
  // double jump
  const dj = await ev(() => new Promise(res => { const G = __lfs.G, h = G.hero; h.x = 45*16; h.y = 7*16 - h.h; h.vy = 0; h.inv = 0; G.pw.dj = 5; G.jumpBuf = .12; G.keys.J = true;
    let minY = h.y, second = false; const t0 = performance.now(); const iv = setInterval(() => { minY = Math.min(minY, h.y);
      if (!second && performance.now() - t0 > 330) { second = true; G.jumpBuf = .12; }
      if (performance.now() - t0 > 1400) { clearInterval(iv); G.keys.J = false; res(Math.round(7*16 - 22 - minY)); } }, 16); }));
  console.log('double-jump rise px', dj, '(single ≈ 67)');
  // the cart ride
  await ev(() => { const G = __lfs.G, h = G.hero; G.pw.dj = 0; G.pw.bike = 0; G.pw.magnet = 0; G.clock = 20; h.x = 175.2*16; h.y = 7*16 - h.h; h.vx = 0; G.keys.R = true; });
  let rode = false, shotR = false;
  for (let i = 0; i < 60; i++) { await p.waitForTimeout(120);
    const s = await ev(() => { const G = __lfs.G, h = G.hero, C = __lfs.CART(); if (!h.riding && !C.done && h.on && h.x > C.x - 14 && h.x < C.x + 4) { G.jumpBuf = .12; G.keys.J = true; setTimeout(() => G.keys.J = false, 300); } return {ride: h.riding, x: Math.round(h.x/16), cx: Math.round(C.x/16), done: C.done}; });
    if (s.ride) { rode = true; if (!shotR) { shotR = true; await p.waitForTimeout(500); await shot('04_cart'); } }
    if (s.done) { console.log('cart done', JSON.stringify(s)); break; } }
  console.log('rode', rode);
  // the finale look
  await ev(() => { const G = __lfs.G, h = G.hero; G.keys.R = true; h.x = 246*16; }); await p.waitForTimeout(3200); await shot('05_finale');
  console.log('st', await ev(() => __lfs.G.st), 'errors', JSON.stringify(errs)); await b.close();
})();
