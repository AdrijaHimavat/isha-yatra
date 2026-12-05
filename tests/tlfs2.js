// "Late for Sadhana?" level 2 (rainy morning): the level picker, then an autopilot run to Adiyogi
const { chromium } = require('playwright');
const L = process.env.L || 'en', OUT = process.env.OUT || '/tmp/claude-0/lfs2/'; require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport: {width: +(process.env.W || 390), height: +(process.env.H || 844)}, deviceScaleFactor: +(process.env.DSF || 1)});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(l => { localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: l, name: 'Meera', gender: 'f', coins: 50, owned: [], grand: 1})); window.__dropDate = '2026-12-12'; }, L);
  await p.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ path: '/tmp/claude-0/three/package/build/three.min.js', contentType: 'application/javascript' }));
  await p.route(/supabase\.co\/(rest|realtime|functions)|wss:|youtube|\/api\//, r => r.abort());
  await p.goto((process.env.BASE || 'http://localhost:8767') + '/' + (process.env.REC || 'index-rec.html')); await p.waitForTimeout(2500);
  await p.fill('#nameIn', 'Meera'); await p.click('#startForm button.primary'); await p.waitForTimeout(3500);
  const shot = n => p.screenshot({path: OUT + L + '_' + n + '.png'});
  const fails = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'ok   ' : 'FAIL ') + m); };
  // the day before, level 2 is still locked
  await p.evaluate(() => { window.__dropDate = '2026-12-11'; }); await p.waitForTimeout(1200);
  await p.evaluate(() => __lfs.open(2)); await p.waitForTimeout(500);
  ok(await p.evaluate(() => __lfs.lv() === 1 && !document.querySelector('#lfsCard .lfs-lv')), 'Dec 11: no level picker, level 1');
  await p.evaluate(() => __lfs.close());
  await p.evaluate(() => { window.__dropDate = '2026-12-12'; }); await p.waitForTimeout(1200);
  // open from the day card route
  await p.evaluate(() => __drops.goDrop('lfs2')); await p.waitForTimeout(700);
  ok(await p.evaluate(() => __lfs.lv() === 2), 'goDrop(lfs2) opens level 2');
  ok(await p.evaluate(() => document.querySelectorAll('#lfsCard .lfs-lv [data-lfs=lv]').length === 2), 'picker shows 2 levels');
  await shot('01_title');
  // switch to level 1 and back with the picker
  await p.click('#lfsCard [data-lfs=lv][data-n="1"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __lfs.lv() === 1 && document.querySelector('#lfsCard [data-n="1"]').getAttribute('aria-checked') === 'true'), 'picker switches to level 1');
  await p.click('#lfsCard [data-lfs=lv][data-n="2"]'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => __lfs.lv() === 2 && __lfs.ENT().some(e => e.t === 'frog') && __lfs.ENT().some(e => e.t === 'drip')), 'level 2 has frogs and leaky roofs');
  await p.click('#lfs [data-lfs=start]'); await p.waitForTimeout(300);
  await p.evaluate(() => { const G = __lfs.G; G.keys.R = true; const T = 16;
    const solidAt = tx => __lfs.hole({x: tx*T - G.hero.w - 3, w: G.hero.w}) === false;
    window.__ap = setInterval(() => { const h = G.hero; if (!h || G.st !== 'play') return;
      const bike = G.pw.bike > 0, look = bike ? 36 : 24;
      const ahead = __lfs.ENT().some(e => !e.gone && !['coin', 'glotus', 'palm', 'coconut', 'drip'].includes(e.t) && (e.t !== 'sprinkler' || e.on || e.x - (h.x + h.w) < 30) && e.x - (h.x + h.w) > -4 && e.x - (h.x + h.w) < (e.t === 'peacock' ? 70 : look));
      const log = __lfs.MOV().find(m => m.x0 > 90*T), C = __lfs.CART();
      const holeAhead = [3, 7].some(d => { const tx = Math.floor((h.x + h.w + d)/T); return tx < 262 && (tx < 93 || tx > 100) && (!solidAt(tx) || (tx >= 67 && tx <= 69)); });
      let run = true, jump = false;
      if (!h.onMov && h.x > 89*T && h.x < 93*T && log.x > 94.2*T) run = false;
      if (h.onMov && h.onMov === log) { run = log.x > 96.4*T; if (run && h.x + h.w > log.x + log.w - 6) jump = true; }
      else if (h.x > 90*T && h.x < 93*T && log.x <= 94.2*T && h.x + h.w > 92.6*T) jump = true;
      if (C && !C.done && !h.riding && h.x > C.x - 30 && h.x < C.x + 4) jump = true;
      if ([9, 115, 230].some(bx => Math.abs(h.x + h.w/2 - (bx*T + 8)) < 5)) jump = true;   // bump the umbrella blocks
      G.keys.R = run && !h.riding;
      if (window.__hold > 0) { window.__hold -= 16; G.keys.J = true; } else G.keys.J = false;
      if (h.on && !h.riding && (jump || (run && (ahead || holeAhead)))) { G.jumpBuf = .12; G.keys.J = true; window.__hold = 380; } }, 16); });
  const shots = {}; const want = (k, c) => { if (c && !shots[k]) { shots[k] = 1; return true; } };
  const pwSeen = new Set(); let maxX = 0;
  for (let i = 0; i < 520; i++) { await p.waitForTimeout(400); const s = await p.evaluate(() => { const G = __lfs.G, h = G.hero;
      return {st: G.st, x: Math.round(h.x/16), clock: G.clock.toFixed(1), coins: G.coins, score: G.score, lotus: G.lotus, hits: G.hits,
        pw: Object.entries(G.pw).filter(([k, v]) => v).map(([k]) => k).join(','), ride: h.riding, onLog: !!h.onMov, fz: G.freeze > 0 && G.freezeK && G.freezeK.k}; });
    maxX = Math.max(maxX, s.x); s.pw.split(',').filter(Boolean).forEach(k => pwSeen.add(k));
    if (want('umb', s.pw.includes('umb'))) await shot('02_umbrella');
    if (want('frog', s.x > 26 && s.x < 31)) await shot('03_frog');
    if (want('drip', s.x > 128 && s.x < 132)) await shot('04_drip');
    if (want('log', s.onLog && s.x > 90)) await shot('05_log');
    if (want('ride', s.ride)) await shot('06_cart');
    if (want('fin', s.st === 'finale')) { await p.waitForTimeout(1600); await shot('07_finale'); }
    if (i % 20 === 0) console.log(JSON.stringify(s));
    if (s.st !== 'play' && s.st !== 'finale') { console.log('END', JSON.stringify(s)); break; } }
  console.log('powerups seen', [...pwSeen].join(','));
  ok(pwSeen.has('umb'), 'umbrella power-up taken');
  await p.waitForTimeout(900); await shot('08_end');
  console.log('card', await p.evaluate(() => document.querySelector('#lfsCard').innerText.replace(/\n+/g, ' | ')));
  ok(maxX > 240, 'reached the end of level 2 (max x ' + maxX + ')');
  ok(await p.evaluate(() => !!(__dbg.save.lfsLv && __dbg.save.lfsLv[2] && __dbg.save.lfsLv[2].s > 0)), 'level 2 best score saved separately');
  await p.evaluate(() => clearInterval(window.__ap));
  // wet stone is slippery: let go of the run key and the hero keeps sliding, unlike on the dry path
  await p.evaluate(() => { __lfs.reset(); __lfs.G.keys.R = false; __lfs.STN().forEach(s => s.done = true); });
  const vxAfter = (x, row) => p.evaluate(([x, row]) => { const G = __lfs.G, h = G.hero; Object.assign(h, {x: x*16, y: row*16 - h.h, vx: 94, vy: 0, on: true, inv: 0}); G.keys.R = G.keys.L = G.keys.J = false;
    for (let i = 0; i < 8; i++) __lfs.step(1/60); return Math.abs(h.vx); }, [x, row]);
  const dry = await vxAfter(2, 7), wet = await vxAfter(23.2, 4); console.log('vx after 8 frames: dry', dry.toFixed(1), 'wet', wet.toFixed(1));
  ok(wet > dry + 20, 'wet stone is slippery');
  await p.evaluate(() => __lfs.close());
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL OK'); await b.close(); process.exit(fails.length ? 1 : 0);
})();
