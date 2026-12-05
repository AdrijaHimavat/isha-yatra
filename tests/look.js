// The look setting: soft (default) vs classic. Sacred places identical in both, avatars the same height, labels readable, the setting persists, no page errors.
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8767', OUT = process.env.OUT || '/tmp/claude-0/look/test/'; require('fs').mkdirSync(OUT, {recursive: true});
(async () => {
  const b = await chromium.launch({args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader']});
  const fails = [], errs = []; const ok = (c, m) => { if (!c) fails.push(m); console.log((c ? 'ok   ' : 'FAIL ') + m); };
  const open = async (look, keep) => {
    const p = await (await b.newContext({viewport: {width: 390, height: 844}})).newPage(); p.on('pageerror', e => errs.push(look + ': ' + e.message));
    await p.addInitScript(([look, keep]) => { if (sessionStorage.getItem('look-test')) return; sessionStorage.setItem('look-test', '1');   // seed once per tab, so a reload keeps what the game saved
      const s = {lang: 'en', name: 'Meera', gender: 'f', lv: {quality: 'high'}}; if (look) s.look = look; localStorage.setItem('isha-yatra-v2', JSON.stringify(s)); }, [look, !!keep]);
    await p.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({path: '/tmp/claude-0/three/package/build/three.min.js', contentType: 'application/javascript'}));
    await p.route(/supabase\.co\/(rest|realtime|functions)|wss:|youtube|\/api\//, r => r.abort());
    await p.goto(BASE + '/index-rec.html'); await p.waitForSelector('#startForm button.primary', {timeout: 60000});
    await p.click('#startForm button.primary'); await p.waitForTimeout(3000); return p;
  };
  // what a look built: sacred meshes (vertex count + colour), avatar heights, the renderer and label settings
  const probe = p => p.evaluate(() => { const D = __dbg, sac = [];
    D.scene.traverse(o => { if (o.isMesh && o.userData.sacred) { const g = o.geometry, mats = [].concat(o.material);
      sac.push(g.attributes.position.count + ':' + (g.type) + ':' + mats.map(m => m.color ? m.color.getHexString() : '-').join('/')); } });
    const heights = [['f',0],['f',1],['f',2],['m',0],['m',1],['m',2],['f',0,1],['m',0,1]].map(([gender, style, divine]) => {
      const a = D.makeAvatar({gender, style, divine: !!divine, skin: D.SKINS[0], body: 0xe86a8a, sash: 0xd9a441}); a.g.updateMatrixWorld(true);
      return +new THREE.Box3().setFromObject(a.g).max.y.toFixed(3); });
    const sprites = []; D.scene.traverse(o => { if (o.isSprite) sprites.push(o.material.toneMapped); });
    return {sac: sac.sort(), heights, tm: D.renderer.toneMapping, soft: document.body.classList.contains('soft'), spritesOff: sprites.length && sprites.every(t => t === false), nSprites: sprites.length}; });

  const pc = await open('classic'), C = await probe(pc); await pc.screenshot({path: OUT + 'classic.png'});
  const ps = await open(null), S = await probe(ps); await ps.screenshot({path: OUT + 'soft.png'});
  ok(S.soft && !C.soft, 'soft is the default; classic when chosen');
  ok(S.tm === THREE_CUSTOM && C.tm === 0, 'soft uses the gentle colour grade, classic none (' + S.tm + '/' + C.tm + ')');
  ok(S.sac.length > 200 && S.sac.length === C.sac.length, 'same number of sacred meshes in both looks (' + S.sac.length + '/' + C.sac.length + ')');
  const cnt = L => L.reduce((m, x) => (m[x] = (m[x] || 0) + 1, m), {}), cs = cnt(C.sac), ss = cnt(S.sac);
  const diff = [...new Set([...S.sac, ...C.sac])].filter(k => cs[k] !== ss[k]).map(k => k + ' soft×' + (ss[k] || 0) + ' classic×' + (cs[k] || 0));
  ok(diff.length === 0, 'sacred places: same shapes and colours in both looks' + (diff.length ? ' ' + diff.slice(0, 4).join(' ') : ''));
  ok(S.heights.every((h, i) => Math.abs(h - C.heights[i]) < .02), 'avatars stand the same height in both looks (cart roof, labels, aura) ' + S.heights.join(','));
  ok(S.spritesOff && S.nSprites > 5, 'name labels skip the colour grade, so they stay crisp (' + S.nSprites + ')');
  // the setting: switch to classic in the 🎵 panel → the page reloads in classic, and it stays
  ok(await ps.evaluate(() => !!document.querySelector('#lvLook') && document.querySelector('#lvLook').value === 'soft'), 'the Look setting shows Soft');
  await Promise.all([ps.waitForNavigation({timeout: 20000}), ps.evaluate(() => { const s = document.querySelector('#lvLook'); s.value = 'classic'; s.dispatchEvent(new Event('change')); })]);
  await ps.waitForSelector('#startForm button.primary', {timeout: 60000}); await ps.click('#startForm button.primary'); await ps.waitForTimeout(2500);
  ok(await ps.evaluate(() => JSON.parse(localStorage.getItem('isha-yatra-v2')).look === 'classic' && !document.body.classList.contains('soft') && document.querySelector('#lvLook').value === 'classic'), 'after the reload the game is classic, and the setting remembers it');
  ok(errs.length === 0, 'no page errors ' + JSON.stringify(errs.slice(0, 3)));
  console.log(fails.length ? 'FAILED ' + fails.length : 'ALL OK'); await b.close(); process.exit(fails.length ? 1 : 0);
})();
const THREE_CUSTOM = 5;   // THREE.CustomToneMapping in r128
