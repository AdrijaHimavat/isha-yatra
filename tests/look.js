// Sacred places keep their exact shapes: every solid mesh there in build A (live) must exist, at the same place and size, in build B.
// Also: heads stay under the cart roof, labels stay readable, no page errors. (both are rec.py test variants)
// usage: OLD=http://localhost:8767 NEW=http://localhost:8766 node tests/look.js
const { chromium } = require('playwright');
const OLD = process.env.OLD || 'http://localhost:8801', NEW = process.env.NEW || 'http://localhost:8802';
const AREAS = {Adiyogi: [0, 96, 22], Nandi: [0, -6, 6], Suryakund: [32, -22, 9], Chandrakund: [-32, 14, 9], Dhyanalinga: [0, -34, 14], Bhairavi: [-30, -20, 9], Naga: [36, -6, 6], Kalabhairava: [-30, -6, 6.5], ...JSON.parse(process.env.AREAS || '{}')};
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']}); let bad = 0;
  const ok = (n, c, info = '') => { if (!c) bad++; console.log(c ? 'ok  ' : 'BAD ', n, info); };
  const read = async base => { const p = await (await b.newContext({viewport: {width: 240, height: 400}})).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { window.__fastShaders = 1; localStorage.setItem('isha-yatra-v2', JSON.stringify({lang: 'en', name: 'M', gender: 'f', lv: {weather: false, quality: 'low', amb: 0}})); });
    await p.route(/supabase\.co|wss:|youtube|cdnjs|jsdelivr|fonts\.g/, r => r.abort()); await p.goto(base + '/index-rec.html'); await p.waitForSelector('#startForm button.primary', {timeout: 60000}); await p.waitForTimeout(500);
    const r = await p.evaluate(AREAS => { const D = __dbg, out = {}; D.scene.updateMatrixWorld(true);
      const people = new Set([...D.npcs.map(n => n.a.g), D.player.a.g]); const moving = o => { for (let q = o; q; q = q.parent) if (people.has(q) || (window.__xmas && q === __xmas.G) || (q.userData && q.userData.av)) return true; return false; };
      const skins = new Set(D.SKINS.map(c => new THREE.Color(c).getHexString())); D.scene.traverse(o => { if (o.isMesh && o.material.color && skins.has(o.material.color.getHexString())) { let q = o; while (q.parent && q.parent !== D.scene) q = q.parent; people.add(q); } });
      const loose = o => { const g = o.geometry; g.boundingSphere || g.computeBoundingSphere(); const sc = new THREE.Vector3().setFromMatrixScale(o.matrixWorld), m = [].concat(o.material)[0]; return m.isMeshBasicMaterial || g.boundingSphere.radius*Math.max(sc.x, sc.y, sc.z) < .13; };   // flames, markers and scattered petals
      const sig = o => { const P = o.geometry.attributes.position, e = o.matrixWorld.elements; let h = 0; for (let i = 0; i < P.count; i++) h = (h*31 + Math.round(P.getX(i)*1000)*7 + Math.round(P.getY(i)*1000)*13 + Math.round(P.getZ(i)*1000)*17) | 0; return P.count + ':' + h + '@' + [...e].map(v => Math.round(v*50)/50 + 0).join(','); };
      for (const k in AREAS) { const [x, z, r] = AREAS[k], L = {}; D.scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.position || o.material.transparent || moving(o) || loose(o)) return; const e = o.matrixWorld.elements; if (Math.hypot(e[12] - x, e[14] - z) > r) return; const m = [].concat(o.material)[0]; L[sig(o)] = [o.geometry.type, m.type, m.color && m.color.getHexString(), e[12].toFixed(1), e[13].toFixed(1), e[14].toFixed(1)].join(' '); }); out[k] = L; }
      return out; }, AREAS); return {p, r, errs}; };
  const [A, B] = await Promise.all([read(OLD), read(NEW)]);
  for (const k in AREAS) { const miss = Object.keys(A.r[k]).filter(s => !(s in B.r[k])); ok(k + ': same shapes', !miss.length, `${Object.keys(A.r[k]).length} meshes, ${miss.length} different`); const g = {}; miss.forEach(s => { const t = A.r[k][s]; g[t] = (g[t] || 0) + 1; }); Object.entries(g).slice(0, 14).forEach(([t, n]) => console.log('     ', n, t)); }
  await B.p.fill('#nameIn', 'M'); await B.p.click('#startForm button.primary'); await B.p.waitForTimeout(1500);
  const h = await B.p.evaluate(async () => { const D = __dbg; const T = f => new Promise(r => { let n = 0; const go = () => ++n > 12 ? r(f()) : requestAnimationFrame(go); go(); }); const V = D.player.a.head.getWorldPosition.bind(D.player.a.head), v = D.camera.position.clone(); D.ACTIONS.board(); await new Promise(r => setTimeout(r, 4000)); const seat = await T(() => { V(v); return v.y; }); D.ACTIONS.getOff(); const lab = D.npcs.map(n => n.a.g.children.find(c => c.isSprite) || null).filter(Boolean)[0]; return {seat, lab: lab && [lab.material.toneMapped, lab.scale.x, lab.scale.y]}; });
  ok('head under the cart roof', h.seat > 1.2 && h.seat < 2.9, 'head at ' + h.seat.toFixed(2)); console.log('label', JSON.stringify(h.lab)); ok('no page errors', !B.errs.length, B.errs.slice(0, 3).join(' | '));
  await b.close(); console.log(bad ? bad + ' BAD' : 'look OK'); process.exit(bad ? 1 : 0);
})();
