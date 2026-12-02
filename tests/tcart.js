const { chromium } = require('playwright');
(async () => { const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']}); const p = await b.newPage({viewport: {width: 390, height: 844}});
  await p.addInitScript(() => localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: 'en', name: 'Meera', gender: 'f', coins: 50, owned: [], grand: 1})));
  await p.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ path: '/tmp/claude-0/three/package/build/three.min.js', contentType: 'application/javascript' }));
  await p.route(/supabase\.co\/(rest|realtime|functions)|wss:|youtube|\/api\//, r => r.abort());
  await p.goto((process.env.BASE || 'http://localhost:8766') + '/index-rec.html'); await p.waitForTimeout(2500); await p.fill('#nameIn', 'Meera'); await p.click('#startForm button.primary'); await p.waitForTimeout(3000);
  await p.evaluate(() => __lfs.open()); await p.waitForTimeout(300); await p.click('#lfs [data-lfs=start]'); await p.waitForTimeout(200);
  const log = await p.evaluate(() => new Promise(res => { __lfs.STN().forEach(s => s.done = true); const G = __lfs.G, h = G.hero, C = __lfs.CART(); h.x = 175.2*16; h.y = 7*16 - h.h; G.keys.R = true; const out = []; let jumped = false;
    const iv = setInterval(() => { if (!jumped && h.on && h.x > C.x - 30) { jumped = true; G.jumpBuf = .12; G.keys.J = true; setTimeout(() => G.keys.J = false, 400); }
      out.push([Math.round(h.x - C.x), Math.round(h.y + h.h), h.on, h.riding, Math.round(h.vy)]); if (out.length > 110) { clearInterval(iv); res(out); } }, 16); }));
  console.log(log.filter((r, i) => i % 8 == 0).map(r => r.join(',')).join(' | ')); await p.screenshot({path: '/tmp/claude-0/mango/arc2/en_p04_cart.png'}); await b.close(); })();
