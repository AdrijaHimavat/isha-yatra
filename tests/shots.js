// Fixed-camera pictures of the world, for comparing two builds side by side (needs a rec.py test variant).
// usage: BASE=http://localhost:8766 OUT=/tmp/shots Q=high HOURS=7,12.5,18.2,21.5 ONLY=entrance,kund node tests/shots.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8766', OUT = process.env.OUT || '/tmp/claude-0/shots/', Q = process.env.Q || 'high';
const HOURS = (process.env.HOURS || '6.6,12.5,18.2,21.5').split(',').map(Number), ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const [VW, VH] = (process.env.SIZE || '390x844').split('x').map(Number);
require('fs').mkdirSync(OUT, {recursive: true});
// name: player x,z,facing; camera eye; look-at
const VIEWS = {
  entrance:  {p: [0, 60, Math.PI], eye: [3.5, 2.9, 66], at: [0, 2.2, 40]},
  adiyogi:   {p: [0, 56, 0], eye: [4, 3.2, 44], at: [0, 13, 96]},
  dhyana:    {p: [2, -12, Math.PI], eye: [-4.6, 3.6, -7], at: [0, 3.5, -34]},
  inside:    {p: [0, -26, Math.PI], eye: [0, 3, -23.6], at: [0, 3.2, -34]},
  bhairavi:  {p: [-20, -19, -1.5], eye: [-13.5, 3, -16.5], at: [-30, 3.6, -20]},
  kund:      {p: [32, -14, Math.PI], eye: [35.5, 4.2, -12.5], at: [31, -1, -24]},
  lawn:      {p: [-20, 28, .6], eye: [-22, 1.9, 21], at: [-14, 1.2, 40]},
  bhiksha:   {p: [22, 25, 1.5], eye: [17, 3.4, 30], at: [36, 2, 24]},
  banyan:    {p: [52, 78, 1], eye: [47, 3, 74], at: [64, 6, 84]},
  mango:     {p: [76, 90, 1], eye: [72, 2.6, 82], at: [82, 3, 94]},
  farm:      {p: [24, -42, 3.1], eye: [22, 3, -40], at: [25, 1, -52]},
  velliangiri: {vy: 60, p: null},
  summit: {vy: 900, p: null},
};
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const ctx = await b.newContext({viewport: {width: VW, height: VH}, deviceScaleFactor: +(process.env.DPR || 1)});
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && /THREE|shader|WebGL/i.test(m.text())) errs.push(m.text().slice(0, 1500)); });
  await p.addInitScript(q => localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: 'en', name: 'Meera', gender: 'f', lv: {weather: false, quality: q, amb: 0}})), Q);
  await p.route(/supabase\.co|wss:|youtube|cdnjs|jsdelivr|fonts\.g/, r => r.abort());
  await p.goto(BASE + '/index-rec.html'); await p.waitForSelector('#startForm button.primary', {timeout: 60000});
  await p.fill('#nameIn', 'Meera'); await p.click('#startForm button.primary'); await p.waitForTimeout(2500);
  await p.addStyleTag({content: 'body>*:not(#app){visibility:hidden!important} #app{visibility:visible!important}'});
  for (const [name, v] of Object.entries(VIEWS)) { if (ONLY && !ONLY.includes(name)) continue;
    for (const h of HOURS) {
      await p.evaluate(({v, h}) => { const a = __dbg.player.a, P = a.g.position; __dbg.player.path = null; window.__hourOv = h;
        if (v.vy) { const V = __vy.VY, q = V.at(v.vy, 0), n = V.at(v.vy - 7, 1.2), f = V.at(v.vy + 14, 0); P.set(q.x, q.y, q.z); a.ry = a.g.rotation.y = q.h; v.eye = [n.x, q.y + 3.2, n.z]; v.at = [f.x, f.y + 1.6, f.z]; window.__vyHour = h; __vy.VYS.food = __vy.VYS.water = 100; }
        else { P.set(v.p[0], 0, v.p[1]); a.ry = a.g.rotation.y = v.p[2]; }
        window.__camHook = c => { c.position.set(...v.eye); c.lookAt(...v.at); }; __adn(); }, {v, h});
      await p.waitForTimeout(+(process.env.WAIT || 1500));
      await p.evaluate(() => __adn()); await p.waitForTimeout(500);
      await p.screenshot({path: `${OUT}/${name}_${h}.jpg`, quality: 88, type: 'jpeg', timeout: 120000});
    }
  }
  console.log('shots done', JSON.stringify([...new Set(errs)])); await b.close();
})();
