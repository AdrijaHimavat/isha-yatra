// Frames per second at the entrance on an emulated phone (touch, 390×844, DPR 3), for one or more builds.
// usage: node tests/perf.js http://localhost:8767/index.html http://localhost:8767/index.html#classic
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  for (const url of process.argv.slice(2)) {
    const ctx = await b.newContext({viewport: {width: 390, height: 844}, deviceScaleFactor: 3, isMobile: true, hasTouch: true});
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    // a URL ending in #classic measures the classic look; otherwise the default (soft)
    await p.addInitScript(look => localStorage.setItem('isha-yatra-v2', JSON.stringify(Object.assign({lang: 'en', name: 'Meera', gender: 'f'}, look ? {look} : {}))), url.endsWith('#classic') ? 'classic' : null);
    await p.route(/supabase\.co|wss:|youtube|jsdelivr|fonts\.g/, r => r.abort());
    await p.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({path: __dirname + '/../vendor/three-r128.min.js', contentType: 'application/javascript'}));
    const t0 = Date.now(); await p.goto(url); await p.waitForSelector('#startForm button.primary', {timeout: 60000}); const ready = Date.now() - t0;
    await p.fill('#nameIn', 'Meera'); await p.tap('#startForm button.primary'); await p.waitForTimeout(4000);
    const fps = await p.evaluate(() => new Promise(res => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 8000) requestAnimationFrame(f); else res(n / ((performance.now() - t0)/1000)); }; requestAnimationFrame(f); }));
    console.log(url, JSON.stringify({ready_ms: ready, fps: +fps.toFixed(2), errors: errs.length}));
    await ctx.close();
  }
  await b.close();
})();
