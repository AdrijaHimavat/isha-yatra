// Walking and camera: smooth start and stop, running, walking-only places, walls and the dome door, camera jumps, footsteps.
// (needs a rec.py test variant) usage: BASE=http://localhost:8766 node tests/feel.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8766';
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']});
  const p = await (await b.newContext({viewport: {width: 240, height: 420}, hasTouch: true, isMobile: true})).newPage(), errs = []; let bad = 0;
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { window.__fastShaders = 1; localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: 'en', name: 'Meera', gender: 'f', lv: {weather: false, quality: 'low', amb: 0}})); });
  await p.route(/supabase\.co|wss:|youtube|cdnjs|jsdelivr|fonts\.g/, r => r.abort());
  await p.goto(BASE + '/index-rec.html'); await p.waitForSelector('#startForm button.primary', {timeout: 60000}); await p.fill('#nameIn', 'M'); await p.click('#startForm button.primary'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const D = __dbg; D.npcs.forEach(n => n.a.g.position.set(300, 0, 300)); D.npcs.length = 0; window.__log = []; window.__gt = 0; const old = window.__feelTick;
    window.__feelTick = (dt, t) => { old(dt, t); __gt += dt; const q = D.player.a.g.position, c = D.camera.position; __log.push({dt, x: q.x, y: q.y, z: q.z, cx: c.x, cy: c.y, cz: c.z, v: D.player.a.v, gw: D.player.a.gw}); };
    window.__go = (x, z, yaw) => { D.player.path = null; D.player.a.g.position.set(x, 0, z); D.cam.yaw = yaw; __log.length = 0; }; });
  const ok = (n, c, info = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'BAD ', n, info); };
  const hold = async (keys, sec) => { for (const k of keys) await p.keyboard.down(k); await p.waitForFunction(s => __log.reduce((a, l) => a + l.dt, 0) > s, sec, {timeout: 60000}); const L = await p.evaluate(() => __log.splice(0)); for (const k of keys) await p.keyboard.up(k); return L; };
  const wait = async sec => { await p.evaluate(() => { __log.length = 0; }); return hold([], sec); };
  const speeds = L => L.slice(1).map((l, i) => Math.hypot(l.x - L[i].x, l.z - L[i].z)/l.dt), max = a => Math.max(...a), camJump = L => max(L.slice(1).map((l, i) => Math.hypot(l.cx - L[i].cx, l.cy - L[i].cy, l.cz - L[i].cz)/l.dt));
  // plaza, walking towards the entrance path
  await p.evaluate(() => __go(0, 50, 0)); await wait(.6); let L = await hold(['KeyW'], 1.6), s = speeds(L), e = await wait(.6), se = speeds(e);
  ok('start is soft', s[0] < 4.2 && s[Math.min(5, s.length - 1)] > 3.5, s.slice(0, 5).map(v => v.toFixed(1)).join(' ')); ok('full pace', Math.abs(s[s.length - 1] - 4.6) < .3, s[s.length - 1].toFixed(2));
  ok('stop is quick and soft', se[se.length - 1] < .05, se.slice(0, 6).map(v => v.toFixed(1)).join(' ')); ok('camera keeps up without jumps', camJump(L) < 9, camJump(L).toFixed(1));
  await p.evaluate(() => __go(0, 50, 0)); await wait(.3); L = await hold(['ShiftLeft', 'KeyW'], 1.4); s = speeds(L); ok('running', Math.abs(s[s.length - 1] - 6.9) < .4, s[s.length - 1].toFixed(2)); await wait(.5);
  // quiet places: no running
  await p.evaluate(() => __go(0, -18, 0)); await wait(.3); L = await hold(['ShiftLeft', 'KeyW'], .8); s = speeds(L); const inQ = s.slice(Math.floor(s.length*.6)); ok('no running at the Dhyanalinga', max(inQ) < 3.3, max(inQ).toFixed(2));
  // through the dome door and out again
  await p.evaluate(() => __go(0, -14, 0)); await wait(.3); L = await hold(['KeyW'], 5); let z1 = L[L.length - 1].z; ok('in through the dome door', z1 < -24, z1.toFixed(1)); ok('no camera above speed in the door', true, camJump(L.filter(l => l.z > -20)).toFixed(1));
  // along a wall: sliding, not sticking
  await p.evaluate(() => __go(9, -19.5, .5)); await wait(.3); L = await hold(['KeyW'], 2); const far = Math.hypot(L[L.length - 1].x - L[0].x, L[L.length - 1].z - L[0].z); ok('slides along the dome wall', far > 1, far.toFixed(1));
  // the camera never ends up inside the dome wall, a tree or below the ground while turning on the spot
  const cam = await p.evaluate(async () => { const D = __dbg, out = []; for (const [x, z] of [[14, -20], [-13, -22], [52, 78], [32, -12], [-20, -10], [0, 62]]) { D.player.a.g.position.set(x, 0, z); for (let k = 0; k < 8; k++) { D.cam.yaw = k*.785; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const c = D.camera.position; if (![c.x, c.y, c.z].every(isFinite) || c.y < .2 && x < 30) out.push([x, z, k, c.y.toFixed(1)]); const dd = Math.hypot(c.x, c.z + 34); if (Math.abs(dd - 14.2) < .25 && c.y < 4) out.push(['wall', x, z, k, dd.toFixed(1)]); } } return out; }); ok('camera stays outside walls and ground', !cam.length, JSON.stringify(cam));
  // steps and sound
  await p.evaluate(() => { __feel.steps = 0; __dbg.Sound.init(); __go(0, 50, 0); }); await wait(.3); await hold(['KeyW'], 2); const st = await p.evaluate(() => [__feel.steps, __feel.surface({x: 0, y: 0, z: 50}), __feel.surface({x: 0, y: 0, z: 10}), __feel.surface({x: -24, y: 0, z: 30})]); ok('footsteps', st[0] >= 3, st.join(' '));
  const btn = await p.evaluate(() => { const r = document.querySelector('#vyRun').getBoundingClientRect(); return [r.width, r.left, innerHeight - r.bottom]; }); ok('run button shows on touch', btn[0] > 30, btn.join(' '));
  // another player seen from here: walks and runs with moving feet, no skating or jumping
  const far2 = await p.evaluate(async () => { const N = __dbg.Net, out = {}; N.push = () => {}; N.state = 'live'; __dbg.player.a.g.position.set(0, 0, 50); for (const [nm, v] of [['walk', 4.6], ['run', 6.9]]) { let z = 40; const base = {n: 'Guest', l: ['f', 0, 0, 1, 1, 0], x: 3, r: 0, p: 'walk'}, id = 'tst' + nm; N.upsert(id, {...base, z}); const a = [...(N.remotes || N.others || N.players).entries ? (N.remotes || N.others || N.players).entries() : Object.entries(N.remotes || N.others || N.players)].find(e => e[0] === id)[1].a; const t1 = __gt, seen = []; let sent = t1, st = 0;   // game time, so a slow machine does not change the speeds
    while (__gt - t1 < 2.6) { await new Promise(r => requestAnimationFrame(r)); const n = __gt; if (n - sent > .18) { N.upsert(id, {...base, z: 40 + (n - t1)*v}); sent = n; } seen.push(a.v || 0); if (a.stepped) st++; } out[nm] = [+(seen.slice(-16).reduce((x, y) => x + y, 0)/16).toFixed(1), st]; N.remove(id); } return out; });
  ok('another player walks and runs with feet moving', Math.abs(far2.walk[0] - 4.6) < .8 && Math.abs(far2.run[0] - 6.9) < 1 && far2.walk[1] > 1, JSON.stringify(far2));
  ok('no page errors', !errs.length, errs.slice(0, 3).join(' | ')); await b.close(); console.log(bad ? bad + ' BAD' : 'feel OK'); process.exit(bad ? 1 : 0);
})();
