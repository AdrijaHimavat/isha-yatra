// A sheet of people: every outfit, accessory and pose, on the Adiyogi plaza (needs a rec.py test variant).
// ZOOM=index,height,distance looks closely at one part of the row; TAG names the file.
// usage: BASE=http://localhost:8766 OUT=/tmp/people SET=outfits|poses|poses2|acc|walk|items node tests/people.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8766', OUT = process.env.OUT || '/tmp/claude-0/people/', SETS = (process.env.SET || 'outfits,poses,acc,walk').split(',');
require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
  const p = await (await b.newContext({viewport: {width: 1500, height: 900}})).newPage(), errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && /THREE|shader|WebGL/i.test(m.text())) errs.push(m.text().slice(0, 1500)); });
  await p.addInitScript(q => localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: 'en', name: 'Meera', gender: 'f', lv: {weather: false, quality: q, amb: 0}})), process.env.Q || 'high');
  await p.route(/supabase\.co|wss:|youtube|cdnjs|jsdelivr|fonts\.g/, r => r.abort());
  await p.goto(BASE + '/index-rec.html'); await p.waitForSelector('#startForm button.primary', {timeout: 60000}); await p.fill('#nameIn', 'M'); await p.click('#startForm button.primary'); await p.waitForTimeout(1500);
  await p.addStyleTag({content: 'body>*:not(#app){visibility:hidden!important} #app{visibility:visible!important}'});
  for (const set of SETS) {
    const names = await p.evaluate(({set, yaw, Z_}) => { const D = __dbg, L = [], X = 0, Z = 46; window.__hourOv = 9.2; __adn(); D.npcs.forEach(n => n.a.g.position.y = -50); D.npcs.length = 0;
      (window.__pp || []).forEach(a => D.scene.remove(a.g)); D.player.a.g.position.set(X + 14, 0, Z + 8); D.player.path = null;
      const col = [[0xc8102e, 0xf6c445], [0x1f6f8b, 0xd9a441], [0x2f7d3a, 0xf6c445], [0x7a1f3d, 0xd9a441], [0xf4efe6, 0xe5862c], [0x3d5ea8, 0xf4efe6]];
      const mk = (o, pose, n) => { const [body, sash] = col[L.length % 6]; L.push(Object.assign(D.makeAvatar(Object.assign({gender: 'f', style: 0, skin: D.SKINS[L.length % D.SKINS.length], body, sash, pant: 0xefe9dc}, o)), {nm: n, pose})); return L[L.length - 1]; };
      if (set === 'outfits') { for (const g of ['f', 'm']) for (const st of [0, 1, 2]) mk({gender: g, style: st, beard: g === 'm' && st > 0}, 'idle', g + st); mk({gender: 'f'}, 'idle', 'robe').setRobe(true); mk({gender: 'm'}, 'idle', 'robe m').setRobe(true); mk({gender: 'f', divine: true, skin: 0x4a7fd8}, 'idle', 'devi'); mk({gender: 'm', style: 1, divine: true, skin: 0x4a7fd8}, 'idle', 'deva'); }
      if (set === 'acc') for (let i = 0; i < 10; i++) mk({gender: i % 2 ? 'm' : 'f', style: i % 3, acc: i}, 'idle', 'acc' + i);
      if (set === 'poses' || set === 'poses2') { const all = Object.keys(D.POSES).filter(k => k !== 'walk' && k !== 'presence'); (set === 'poses' ? all.slice(0, 14) : all.slice(14)).forEach((k, i) => { const a = mk({gender: i % 2 ? 'm' : 'f', style: (i >> 1) % 3}, k, k); if (k === 'silambam') a.staff.visible = true; }); }
      if (set === 'walk') [1.4, 1.4, 1.4, 2.6, 4.4, 4.4, 4.4, 6.5].forEach((v, i) => { const a = mk({gender: i % 2 ? 'm' : 'f', style: i % 3}, 'walk', 'v' + v); a.vv = v; a.phase = i*1.3; });
      if (set === 'items') [['banana', 'eat'], ['leaves', 'feed'], ['hoe', 'dig'], ['cup', 'sip'], ['plate', 'idle'], ['bucket', 'walk'], ...([['mango', 'idle'], ['can', 'dig']])].forEach(([k, ps], i) => { const a = mk({gender: i % 2 ? 'm' : 'f', style: i % 3}, ps, k); D.setHandItem(a, k); if (ps === 'walk') a.vv = 1.4; });
      const n = L.length, per = n > 10 ? Math.ceil(n/2) : n, gap = set === 'poses' || set === 'poses2' ? 1.75 : 1.25; window.__pp = L;
      L.forEach((a, i) => { const row = Math.floor(i/per), q = i % per; a.home = [X + (q - (per - 1)/2)*gap, Z - row*0]; a.row = row; a.g.position.set(a.home[0], 0, a.home[1] + (row ? 3.2 : 0)); a.ry = a.g.rotation.y = Math.PI + yaw; a.noGround = true; if (row) a.g.position.y = 1.9; });
      const w = per*gap; window.__camHook = c => { const d = w/2/Math.tan(c.fov*Math.PI/360)/c.aspect*1.04; c.position.set(X, per < n ? 2.6 : 1.5, Z - d); c.lookAt(X, per < n ? 1.9 : 1.0, Z); };
      if (Z_) { const k = Z_.i*gap - (per - 1)/2*gap; window.__camHook = c => { c.position.set(X + k, Z_.y, Z - Z_.d); c.lookAt(X + k, Z_.y - Z_.d*.03, Z); }; }
      window.__ppT = 0; const step = () => { if (window.__pp !== L) return; const dt = 1/30; window.__ppT += dt; for (const a of L) { if (a.vv) { a.g.position.x += a.vv*dt*Math.sin(a.ry); a.g.position.z += a.vv*dt*Math.cos(a.ry); D.animAvatar(a, dt, window.__ppT); a.g.position.x = a.home[0]; a.g.position.z = a.home[1]; a._x = a.home[0]; a._z = a.home[1]; } else D.animAvatar(a, dt, window.__ppT); } }; for (let i = 0; i < 60; i++) step(); const lp = () => { if (window.__pp !== L) return; step(); requestAnimationFrame(lp); }; requestAnimationFrame(lp); return L.map(a => a.nm); }, {set, yaw: +(process.env.YAW || .45), Z_: process.env.ZOOM ? (([i, y, d]) => ({i, y, d}))(process.env.ZOOM.split(',').map(Number)) : null});
    await p.waitForTimeout(+(process.env.WAIT || 2500)); await p.screenshot({path: `${OUT}/${set}${process.env.TAG || ''}.jpg`, quality: 90, type: 'jpeg'}); console.log(set, names.join(' '));
  }
  console.log('people done', JSON.stringify([...new Set(errs)].slice(0, 3))); await b.close();
})();
