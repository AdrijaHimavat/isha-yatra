// v58: places menu + "Late for Sadhana?" played by a simple autopilot
const { chromium } = require('playwright');
const L = process.env.L || 'en', OUT = '/tmp/claude-0/mango/arc2/'; require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const p = await b.newPage({viewport: {width: +(process.env.W || 390), height: +(process.env.H || 844)}});
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => setInterval(() => { const c = document.querySelector('#drCard'); if (c && !c.hidden) c.hidden = true; }, 60));   // the gift card of today's date is tested in drops.js
  await p.addInitScript(l => localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: l, name: 'Meera', gender: 'f', coins: 50, owned: [], grand: 1})), L);
  await p.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ path: '/tmp/claude-0/three/package/build/three.min.js', contentType: 'application/javascript' }));
  await p.route(/supabase\.co\/(rest|realtime|functions)|wss:|youtube|\/api\//, r => r.abort());
  await p.goto((process.env.BASE || 'http://localhost:8766') + '/' + (process.env.REC || 'index-rec.html')); await p.waitForTimeout(2500);
  await p.fill('#nameIn', 'Meera'); await p.click('#startForm button.primary'); await p.waitForTimeout(4000);
  const shot = n => p.screenshot({path: OUT + L + '_' + n + '.png'});
  await p.evaluate(() => { window.__hourOv = 10.5; __adn(); document.querySelector('#occBan').hidden = true; });
  await shot('01_bar');
  for (const c of ['sacred', 'ashram', 'play']) { await p.click(`#tabs [data-cat=${c}]`); await p.waitForTimeout(400);
    console.log(c, await p.evaluate(() => [...document.querySelectorAll('#tabs .pm-tile:not([hidden])')].map(t => t.innerText.replace(/\s+/g, ' ').trim()).join(' | '))); await shot('02_' + c); }
  await p.click('#tabs [data-cat=sacred]'); await p.waitForTimeout(300);
  await p.evaluate(() => { const t = [...document.querySelectorAll('#tabs .pm-tile')].find(x => x.textContent.includes('🔱')); t.click(); }); await p.waitForTimeout(1200);
  console.log('adiyogi', await p.evaluate(() => { const q = __dbg.player.a.g.position; return [q.x.toFixed(1), q.z.toFixed(1), !document.querySelector('#tabs .pm-sheet') || document.querySelector('#tabs .pm-sheet').hidden]; }));
  // the game, from the Play menu
  await p.click('#tabs [data-cat=play]'); await p.waitForTimeout(300);
  await p.evaluate(() => { const t = [...document.querySelectorAll('#tabs .pm-tile')].find(x => x.textContent.includes('⏰')); t.click(); }); await p.waitForTimeout(800); await shot('03_title');
  await p.click('#lfs [data-lfs=start]'); await p.waitForTimeout(300);
  // autopilot: run right, jump over things and water, wait for the log, hop on the cart
  await p.evaluate(() => { const G = __lfs.G; G.keys.R = true; window.__ap = setInterval(() => { const h = G.hero; if (!h || G.st !== 'play') return; const T = 16;
    const bike = G.pw.bike > 0, look = bike ? 36 : 24;
    const ahead = __lfs.ENT().some(e => !e.gone && !['coin', 'glotus', 'palm', 'coconut'].includes(e.t) && (e.t !== 'sprinkler' || e.on || e.x - (h.x + h.w) < 30) && e.x - (h.x + h.w) > -4 && e.x - (h.x + h.w) < (e.t === 'peacock' ? 70 : look));
    const log = __lfs.MOV()[0], C = __lfs.CART();
    let run = true, jump = false;
    if (!h.onMov && h.x > 89*T && h.x < 93*T && log.x > 94.2*T) run = false;           // wait at the channel for the log
    if (h.onMov) { run = log.x > 96.4*T; if (run && h.x + h.w > log.x + log.w - 6) jump = true; }
    else if (h.x > 90*T && h.x < 93*T && log.x <= 94.2*T && h.x + h.w > 92.6*T) jump = true;
    if (C && !C.done && !h.riding && h.x > C.x - 30 && h.x < C.x + 4) jump = true;
    G.keys.R = run && !h.riding;
    if (window.__hold > 0) { window.__hold -= 16; G.keys.J = true; } else G.keys.J = false;
    if (h.on && !h.riding && (jump || (run && (ahead || (!h.onMov && __lfs.hole(h)))))) { G.jumpBuf = .12; G.keys.J = true; window.__hold = 380; } }, 16); });
  const shots = {}; const want = (k, c) => { if (c && !shots[k]) { shots[k] = 1; return true; } };
  let pwSeen = new Set();
  for (let i = 0; i < 500; i++) { await p.waitForTimeout(400); const s = await p.evaluate(() => { const G = __lfs.G, h = G.hero; return {st: G.st, x: Math.round(h.x/16), clock: G.clock.toFixed(1), coins: G.coins, score: G.score, lotus: G.lotus, hits: G.hits,
      pw: Object.entries(G.pw).filter(([k, v]) => v).map(([k]) => k).join(','), white: h.white, mat: h.mat, ride: h.riding, onLog: !!h.onMov, fz: G.freeze > 0 && G.freezeK && G.freezeK.k}; });
    s.pw.split(',').filter(Boolean).forEach(k => pwSeen.add(k));
    if (want('shower', s.fz === 'shower')) await shot('04_shower');
    if (want('log', s.onLog)) await shot('05_log');
    if (want('clothes', s.fz === 'clothes')) await shot('06_clothes');
    if (want('bike', s.pw.includes('bike'))) await shot('07_bike');
    if (want('ride', s.ride)) await shot('08_cart');
    if (want('dawn', +s.clock > 26 && !s.ride)) await shot('09_dawn');
    if (want('hurry', +s.clock > 35.2)) await shot('10_hurry');
    if (want('fin', s.st === 'finale')) { await p.waitForTimeout(1600); await shot('11_finale'); }
    if (i % 15 === 0) console.log(JSON.stringify(s));
    if (s.st !== 'play' && s.st !== 'finale') { console.log('END', JSON.stringify(s)); break; } }
  console.log('powerups seen', [...pwSeen].join(','));
  await p.waitForTimeout(900); await shot('12_end');
  console.log('card', await p.evaluate(() => document.querySelector('#lfsCard').innerText.replace(/\n+/g, ' | ')));
  console.log('coins after', await p.evaluate(() => [__dbg.save.coins, JSON.stringify(__dbg.save.lfsDay), __dbg.save.lfsBest]));
  await p.evaluate(() => clearInterval(window.__ap));
  const go = await p.$('#lfs [data-lfs=adiyogi]'); if (go) { await go.click(); await p.waitForTimeout(1200); console.log('went', await p.evaluate(() => { const q = __dbg.player.a.g.position; return [q.x.toFixed(1), q.z.toFixed(1), document.querySelector('#lfs').hidden]; })); }
  // the hub button and cabinet
  await p.evaluate(() => { const H = __hub.HUB, P = __dbg.player.a.g.position; P.set(H.x - 1, 0, H.z + 2); __dbg.cam.yaw = Math.PI*.15; __dbg.cam.pitch = .15; __dbg.cam.dist = 6; }); await p.waitForTimeout(1500);
  console.log('hub ui', await p.evaluate(() => document.querySelector('.actions').innerText.replace(/\n/g, ' | '))); await shot('08_cabinet');
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
