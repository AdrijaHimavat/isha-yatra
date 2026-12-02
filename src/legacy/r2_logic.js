/* ---------- release 2: Vastra stall, Naga Shrine, Kalabhairava Sthanam ---------- */
(() => { const T = __I18N__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
const stone = M(0x8f887c), granite = M(0x2c2a27), brassM = M(0xd9a441), redCloth = M(0xa3121a);
/* Naga Shrine: a dark stone panel with a coiled cobra in relief, facing the Suryakund's front */
(() => {
  const g = new THREE.Group(); g.position.set(NAGA.x, 0, NAGA.z); g.rotation.y = 0; scene.add(g);   // front faces +z
  add(g, new THREE.BoxGeometry(5.2, .3, 4.2), stone, 0, .15, 0);
  add(g, new THREE.BoxGeometry(5.6, .12, 4.6), M(0xa59d90), 0, .06, 0);
  add(g, new THREE.BoxGeometry(3.4, 3.0, .55), M(0x1e1c1a), 0, 1.8, -1.3);                 // the stone panel
  add(g, new THREE.BoxGeometry(3.7, .35, .7), M(0x3a3632), 0, 3.4, -1.3);              // cap
  const relief = M(0x7a6a58);
  // a coiled serpent body rising in a gentle S curve, tapering at both ends; no head or face
  const pts = []; for (let i = 0; i <= 60; i++) { const t = i/60, a = t*Math.PI*4.2, r = .78 - t*.45; pts.push(new THREE.Vector3(Math.cos(a)*r, .55 + Math.sin(a)*r*.62 + t*.25, 0)); }
  const x0 = Math.cos(Math.PI*4.2)*.33;
  for (let i = 1; i <= 22; i++) { const t = i/22; pts.push(new THREE.Vector3(x0*(1 - t) + Math.sin(t*Math.PI*1.6)*.26, .8 + t*1.0, 0)); }
  const curve = new THREE.CatmullRomCurve3(pts), TS = 200, RS = 10, tube = new THREE.TubeGeometry(curve, TS, .095, RS), pa = tube.attributes.position, P = new THREE.Vector3(), V = new THREE.Vector3();
  for (let i = 0; i <= TS; i++) { const t = i/TS, k = Math.min(1, .25 + t*3) * (t > .82 ? Math.max(.12, 1 - (t - .82)/.18*.88) : 1); curve.getPointAt(t, P);
    for (let j = 0; j <= RS; j++) { const n = i*(RS + 1) + j; V.fromBufferAttribute(pa, n).sub(P).multiplyScalar(k).add(P); pa.setXYZ(n, V.x, V.y, V.z); } }
  tube.computeVertexNormals();
  const body = new THREE.Mesh(tube, relief); body.position.set(0, 1.15, -.98); body.scale.z = .6; g.add(body);
  for (let i = 0; i < 26; i++) { const t = .08 + i/26*.8; curve.getPointAt(t, P); add(g, new THREE.SphereGeometry(.03, 5, 4), M(0x8f7e68), P.x, P.y + 1.15 + .06, -.98 + .05, false); }
  add(g, new THREE.BoxGeometry(3.5, .28, .08), redCloth, 0, 3.12, -1.0);                // red cloth along the top
  for (let i = 0; i < 9; i++) add(g, new THREE.SphereGeometry(.07, 6, 5), M(i % 2 ? 0xf6c445 : 0xf29b1d), -1.4 + i*.35, 2.95, -.98, false);
  // offering ledge with flowers and lamps
  add(g, new THREE.BoxGeometry(2.6, .5, .7), stone, 0, .55, -.45);
  for (let i = 0; i < 14; i++) add(g, new THREE.SphereGeometry(.06, 6, 5), M([0xf29b1d, 0xfffaf0, 0xc8102e, 0xf6c445][i % 4]), -1 + (i % 7)*.33 + rand(-.05, .05), .84, -.55 + Math.floor(i/7)*.2, false);
  makeFlame(g, -1.05, .8, -.2, 1.3, brassM); makeFlame(g, 1.05, .8, -.2, 1.3, brassM); glowAt(g, 0, 1.2, -.3, 2.4);
  boardSign(g, 'Naga Shrine', '#2a2622', 2.8, 1.3, 1.6, -.35, 2.6, .55);
  col(NAGA.x, NAGA.z - 1.2, 1.9);
})();
/* Kalabhairava Sthanam: a large dark oval stone with a red tilak and garlands, red curtains behind, under an open mandapam */
(() => {
  const g = new THREE.Group(); g.position.set(KBH.x, 0, KBH.z); g.rotation.y = Math.PI/2; scene.add(g);   // local +z faces +x (towards the path)
  add(g, new THREE.BoxGeometry(6.4, .35, 6.4), stone, 0, .17, 0);
  add(g, new THREE.BoxGeometry(6.8, .14, 6.8), M(0xa59d90), 0, .07, 0);
  // red curtains in folds behind the form
  for (let i = 0; i < 9; i++) { const x = -2.4 + i*.6, c = add(g, new THREE.BoxGeometry(.5, 3.6, .1), M(i % 2 ? 0xa3121a : 0x8a0e16), x, 2.15, -2.3 + (i % 2)*.08); }
  add(g, new THREE.BoxGeometry(5.6, .3, .3), M(0x5a1010), 0, 4.0, -2.3);
  // carved base and the oval form
  add(g, new THREE.CylinderGeometry(1.35, 1.5, .45, 28), M(0x4a423a), 0, .58, -.4);
  add(g, new THREE.CylinderGeometry(1.2, 1.3, .35, 28), M(0x5a5048), 0, .98, -.4);
  const formM = new THREE.MeshPhongMaterial({color: 0x161412, shininess: 70, specular: 0x555555});
  const form = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), formM); form.scale.set(.98, 1.3, .86); form.position.set(0, 2.35, -.4); form.castShadow = true; g.add(form);
  add(g, new THREE.BoxGeometry(.11, .85, .04), M(0xc8102e), 0, 2.6, .43, false);          // red tilak
  add(g, new THREE.SphereGeometry(.07, 8, 6), M(0xffffff), 0, 3.08, .4, false);
  // garlands: white beads and green leaves draped over the stone
  const beads = new THREE.Group(); beads.position.set(0, 2.55, -.4); g.add(beads);
  for (let i = 0; i < 40; i++) { const a = -Math.PI*.95 + i/39*Math.PI*.9; add(beads, new THREE.SphereGeometry(.045, 6, 5), M(0xf5efe0), Math.cos(a)*.93, Math.sin(a)*1.05, .52 + Math.sin(a)*.12, false); }
  for (let i = 0; i < 26; i++) { const a = i/26*Math.PI*2; const lf = add(g, new THREE.SphereGeometry(.1, 6, 4), M(i % 2 ? 0x3f7d2a : 0x2f6b20), Math.cos(a)*.95, 3.3, -.4 + Math.sin(a)*.82, false); lf.scale.set(1.3, .5, .8); }
  // brass lamps
  [-1.6, 1.6].forEach(x => { add(g, new THREE.CylinderGeometry(.05, .12, 1.1, 10), brassM, x, .9, .6); makeFlame(g, x, 1.45, .6, 1.4, brassM); });
  glowAt(g, 0, 2.2, .4, 3.6, 0xffa050);
  // open mandapam: four dark pillars and a roof
  [[-2.8, -2.8], [2.8, -2.8], [-2.8, 2.8], [2.8, 2.8]].forEach(([x, z]) => add(g, new THREE.BoxGeometry(.4, 4.4, .4), M(0x3a3430), x, 2.55, z));
  add(g, new THREE.BoxGeometry(6.8, .4, 6.8), M(0x3a3430), 0, 4.9, 0);
  const roofTop = add(g, new THREE.ConeGeometry(4.6, 1.4, 4), M(0x2c2622), 0, 5.8, 0); roofTop.rotation.y = Math.PI/4;
  add(g, new THREE.SphereGeometry(.3, 12, 8), brassM, 0, 6.65, 0);
  boardSign(g, 'Kalabhairava Sthanam', '#5a1010', 0, 4.25, 3.05, 0, 3.6, .6);
  col(KBH.x, KBH.z, 1.7);
  [[-2.8, -2.8], [2.8, -2.8], [-2.8, 2.8], [2.8, 2.8]].forEach(([x, z]) => { const w = g.localToWorld(new THREE.Vector3(x, 0, z)); col(w.x, w.z, .45); });
})();
/* offerings */
ACTIONS.nagaFlower = () => { const s = {x: NAGA.x + rand(-.6, .6), z: NAGA.z + 1.3, ry: Math.PI};
  goTo(routeFor(s), () => { place(player.a, s); timedPose(player.a, 'bow', 1.8);
    burst(NAGA.x, 1.4, NAGA.z + .2, 18, 'petal', {x: 0, z: -1}); Sound.bell(740, .12); save.flowers = (save.flowers || 0) + 1; persist(); refreshUI(); toast(tr('You offered flowers to the Naga 🙏')); }); };
ACTIONS.kbLamp = () => { const s = {x: KBH.x + 2.1, z: KBH.z + rand(-.5, .5), ry: -Math.PI/2};
  goTo(routeFor(s), () => { place(player.a, s); timedPose(player.a, 'namaskar', 2.2);
    const f = makeFlame(scene, KBH.x + 1.3, .4, KBH.z + rand(-.9, .9), 1.2, brassM); f.userData.grow = 0; setTimeout(() => { scene.remove(f); const k = flames.indexOf(f); if (k >= 0) flames.splice(k, 1); }, 60000);
    Sound.bell(520, .16); save.lamps = (save.lamps || 0) + 1; persist(); refreshUI(); toast(tr('Your lamp is lit for Kalabhairava 🪔')); }); };
renderTabs();

/* ---------- Vastra: the dressing stall ---------- */
const dressBox = $('#dressBox');
const buy = (k, i) => { const p = PRICE[k][i]; if ((save.coins || 0) < p) { toast(tr('Not enough coins yet. Work on the Save Soil farm to earn more 🌱')); return false; }
  save.coins -= p; save.owned = (Array.isArray(save.owned) ? save.owned : []).concat(k + i); Sound.coin(); toast(tr('Unlocked! 🎉')); return true; };
const DIVS = [['f', '👩', 'Female'], ['m', '👨', 'Male'], ['gf', '✨', 'Goddess'], ['gm', '✨', 'God']];
function lockDiv(){ document.querySelectorAll('#genderSeg button').forEach(b => { const v = b.dataset.v; if (!v || v[0] !== 'g') return; const lk = !owns('div', v.slice(-1));
  b.classList.toggle('locked', lk); let s = b.querySelector('.lk'); if (lk && !s) { s = document.createElement('span'); s.className = 'lk'; s.textContent = ' 🔒'; b.appendChild(s); } else if (!lk && s) s.remove(); }); }
if (!save.grand) { const o = Array.isArray(save.owned) ? save.owned.slice() : [];
  if (save.acc && PRICE.acc[save.acc] && !o.includes('acc' + save.acc)) o.push('acc' + save.acc);
  if (save.divine && !o.includes('div' + save.gender)) o.push('div' + save.gender);
  save.owned = o; save.grand = 1; persist(); syncSeg(); }
setInterval(() => { if (!save.hintVastra && started && (save.coins || 0) >= 5 && dressBox.hidden) { save.hintVastra = 1; persist(); toast(tr('You have {n} coins! Spend them on garlands and clothes at the Vastra stall by the entrance 👗', {n: save.coins})); } }, 4000);
function dressRender(){
  $('#drCoins').textContent = save.coins || 0;
  const cur = (save.divine ? 'g' : '') + save.gender;
  $('#drDiv').innerHTML = DIVS.map(([v, ic, n]) => `<button type="button" data-k="div" data-v="${v}" class="${cur === v ? 'on' : ''}">${ic} ${tr(n)}${v[0] === 'g' && !owns('div', v.slice(-1)) ? `<span class="price">🪙 ${PRICE.div[v.slice(-1)]}</span>` : ''}</button>`).join('');
  $('#drStyle').innerHTML = STYLES[save.gender].map((n, i) => `<button type="button" data-k="style" data-v="${i}" class="${(save.style || 0) === i ? 'on' : ''}">${tr(n)}</button>`).join('');
  $('#drCloth').innerHTML = CLOTHES[save.gender].map((c, i) => `<button type="button" class="sw${save.cloth === i ? ' on' : ''}" data-k="cloth" data-v="${i}" aria-label="Outfit ${i + 1}" style="background:linear-gradient(135deg,${hex(c.body)} 55%,${hex(c.sash)} 55%)">${owns('cloth', i) ? '' : `<span class="price">${PRICE.cloth[i]}</span>`}</button>`).join('');
  $('#drAcc').innerHTML = ACCS.map((n, i) => `<button type="button" data-k="acc" data-v="${i}" class="${(save.acc || 0) === i ? 'on' : ''}">${ACC_ICON[i]} ${tr(n)}${owns('acc', i) ? '' : `<span class="price">🪙 ${PRICE.acc[i]}</span>`}</button>`).join('');
}
let armed = null;
$('#dressBox').addEventListener('click', e => {
  if (e.target.id === 'dressBox' || e.target.id === 'drClose') { dressBox.hidden = true; return; }
  const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, v = b.dataset.v, i = k === 'div' ? v.slice(-1) : +v;
  if ((k === 'div' ? v[0] === 'g' : k !== 'style') && !owns(k, i)) {
    if (armed !== k + i) { armed = k + i; document.querySelectorAll('#dressBox .armed').forEach(x => x.classList.remove('armed')); b.classList.add('armed'); toast(tr('Tap again to buy for {n} 🪙', {n: PRICE[k][i]})); setTimeout(() => { if (armed === k + i) { armed = null; b.classList.remove('armed'); } }, 3500); return; }
    armed = null; if (!buy(k, i)) return;
  }
  if (k === 'div') { save.divine = v[0] === 'g'; if (i !== save.gender) { save.gender = i; save.style = 0; save.cloth = 0; } }
  else if (k === 'style') save.style = i; else if (k === 'cloth') save.cloth = i; else save.acc = i;
  persist(); buildPlayer(); syncSeg(); dressRender(); refreshUI(); try { Net.push(true); } catch (_) {}
  timedPose(player.a, 'namaskar', 1.2);
});
ACTIONS.openDress = () => { if (player.sitting) standUp(); dressRender(); dressBox.hidden = false; };
window.__r2 = {NAGA, KBH, PRICE, owns, dressRender};
