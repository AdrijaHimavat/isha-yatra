/* ================= The Mango Tree: a short story garden beside the Tree of Humanity =================
   Inspired by Sadhguru's article "Life Is Like a Mango Tree" (isha.sadhguru.org, 2022). Every passage attributed to him is quoted
   word for word from that article, in the original English, unbroken, with a link. Everything else is the game's own narration. */
(() => { const T = __I18N_mango__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k;
const MG = {x: 84, z: 90}, PATCH = {x: 85, z: 90}, NEAR = 16;
const SRC = 'https://isha.sadhguru.org/en/wisdom/sadhguru-spot/life-like-mango-tree', SRCT = 'Life Is Like a Mango Tree';
// verified against the official article (word for word; the passages are kept whole and in their original order)
const Q = {
  religion: 'When I was a child, for four months in a year, mango was the religion in India.',
  principal: 'What? The examination is just another twenty days away, and you are going after mangoes?',
  reply: 'Examinations come twice a year. Mangoes come only once a year.',
  wait: '…initially, four, five years, nothing happens. You have to wait for years for a mango tree to bear fruits for the first time.',
  flowers: 'If you look at a mango tree in February, March, there will be nothing but green leaves. Then, some small, innocuous looking flowers will bloom.',
  fruit: 'Suddenly, one morning, you will see the tree is full of tiny little mangoes. From then on, they will be growing bigger by the day, until they are full of juice and sweetness.',
  life: 'This is how life is made – first you have to establish a solid basis. This takes time. The same applies to your sadhana. The seed is good – the very source of creation is within it. If the source of creation finds expression, you become an utterly beautiful piece of creation. You are given the raw material – what you make out of it is up to you.',
  water: 'Once the seed is planted, don’t dig it out after some time to see if it sprouts. Just keep watering it every day. Don’t wait in front of the mango tree, praying for fruits to come. And don’t try to pluck the mango prematurely. When it is time, the fruition will happen quickly. One day, the mango will drop on your head.',
  yoga: 'This is what <i>yoga-sthah kuru karmani</i> means. Establish yourself in yoga – then act. Beautiful things will come out of it.'};
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const E = x => x < 0 ? 0 : x > 1 ? 1 : x*x*(3 - 2*x), L = (a, b, k) => a + (b - a)*k, CL = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const MGX = {fast: 1};   // tests may speed the story up
const ST = () => { save.mg = save.mg || {s: 0}; return save.mg; };
let seed = 23; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- mango trees ---------- */
const barkM = MK_(0x6a5140, 'bark'), bark2 = MK_(0x7a5e48, 'bark'), canM = [0x45713a, 0x527f42, 0x3e6634, 0x5c8a48].map(c => NATURE.leafMat(c, NATURE.mangoTex));
const ICO = NATURE.crownSet({m: 20, h: 64, c: .52, sd: 5}), leafy = m => NATURE.lod(NATURE.shade(m, NATURE.mangoTex), ICO);
const FRUIT_G = new THREE.SphereGeometry(.075, 10, 8); FRUIT_G.scale(.85, 1.3, .78); FRUIT_G.translate(0, -.1, 0);
const FLOWER_G = new THREE.SphereGeometry(.042, 6, 5); FLOWER_G.scale(1, 2.2, 1); FLOWER_G.translate(0, .05, 0);
const SEED_G = new THREE.SphereGeometry(.06, 10, 8); SEED_G.scale(1.5, .55, 1);
const fruitMat = new THREE.MeshLambertMaterial({color: 0xffffff}), flowerMat = new THREE.MeshLambertMaterial({color: 0xf6ead0, emissive: 0x4a4228});
const cGreen = new THREE.Color(0x6fa83a), cYel = new THREE.Color(0xf2b52c), cBlush = new THREE.Color(0xe0662c), tmpC = new THREE.Color();
const limb = (par, a, b, r0, r1, mat) => { const d = new THREE.Vector3().subVectors(b, a), len = d.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, 8), mat);
  m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
const dummy = new THREE.Object3D();
function makeTree(x, z, scale, nFruit){
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  // the sapling: a thin stem with a few coppery young leaves
  const sap = new THREE.Group(); g.add(sap); add(sap, new THREE.CylinderGeometry(.018, .03, .62, 6), M(0x6b5a3a), 0, .31, 0, false);
  const sapLeafM = new THREE.MeshLambertMaterial({color: 0xa4513a, side: THREE.DoubleSide}), sapLeaves = [];
  for (let i = 0; i < 6; i++) { const lf = new THREE.Mesh(new THREE.PlaneGeometry(.07, .3), sapLeafM); lf.geometry.translate(0, .15, 0); const a = i/6*Math.PI*2;
    lf.position.set(0, .5 + (i % 3)*.04, 0); lf.rotation.set(0, a, .9 + (i % 2)*.25, 'YXZ'); sap.add(lf); sapLeaves.push(lf); }
  // the grown tree: a short trunk, spreading limbs, a dense dark dome of leaves
  const big = new THREE.Group(); g.add(big); const solid = new THREE.Group(); big.add(solid);
  limb(solid, V(0, 0, 0), V(.05, 1.6, 0), .3, .22, barkM);
  const cy = 3.75;
  for (let i = 0; i < 5; i++) { const a = i/5*Math.PI*2 + rnd()*.5, r = 1.5 + rnd()*.6; limb(solid, V(0, 1.45, 0), V(Math.cos(a)*r, 2.9 + rnd()*.6, Math.sin(a)*r), .17, .08, i % 2 ? barkM : bark2); }
  for (let i = 0; i < 15; i++) { const a = rnd()*Math.PI*2, rr = Math.sqrt(rnd()), s = 1.15 + rnd()*.5, m = leafy(new THREE.Mesh(ICO[0], canM[i % 4]));
    m.position.set(Math.cos(a)*rr*2.3, cy + (rnd() - .35)*1.1 - rr*.35, Math.sin(a)*rr*2.3); m.scale.set(s, s*.72, s); m.castShadow = true; m.receiveShadow = true; solid.add(m); }
  { const m = leafy(new THREE.Mesh(ICO[0], canM[1])); m.position.set(0, cy + .75, 0); m.scale.set(1.7, 1.1, 1.7); m.castShadow = true; solid.add(m); }
  // flowers: little cream panicles poking out of the dome
  const NF = 240, fl = new THREE.InstancedMesh(FLOWER_G, flowerMat, NF), fd = []; fl.castShadow = false; big.add(fl);
  for (let i = 0; i < NF; i++) { const a = rnd()*Math.PI*2, yy = -.25 + rnd()*1.15, u = Math.sqrt(Math.max(0, 1 - yy*yy)), n = V(Math.cos(a)*u, yy, Math.sin(a)*u).normalize();
    fd.push({p: V(n.x*3.4, cy - .1 + n.y*2.0, n.z*3.4), q: new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), V(n.x*.5, 1, n.z*.5).normalize()), th: rnd()*.6, s: .7 + rnd()*.6}); }
  // fruits: hanging below the outer leaves
  const NR = nFruit || 36, fr = new THREE.InstancedMesh(FRUIT_G, fruitMat, NR), rd = []; fr.castShadow = true; big.add(fr);
  for (let i = 0; i < NR; i++) { const a = rnd()*Math.PI*2, r = 2.0 + rnd()*1.2; rd.push({p: V(Math.cos(a)*r, cy - 1.15 - rnd()*.75 + (r - 2)*.2, Math.sin(a)*r), th: rnd()*.4, rip: rnd()*.5 - .25, blush: rnd(), ry: rnd()*6, hid: false}); }
  big.scale.setScalar(scale); sap.scale.setScalar(scale);
  const T = {g, sap, big, solid, fl, fd, fr, rd, scale, cy, sapLeaves, sapLeafM, gr: -1, fv: -1, rv: -1, pv: -1};
  T.set = (gr, flo, fru, rip) => {   // gr: 0 nothing · 1 sapling · 2 young tree · 3 grown
    if (gr !== T.gr) { T.gr = gr; sap.visible = gr > .05 && gr < 2.1; big.visible = gr >= 1.6;
      sap.scale.setScalar(scale*(gr < 1 ? E(gr)*.9 : L(.9, 1.6, CL(gr - 1)))); T.sapLeafM.color.setHex(gr < 1.5 ? 0xa4513a : 0x6f8a3a);
      big.scale.setScalar(scale*(gr < 2 ? L(.1, .42, CL((gr - 1.6)/.4)) : L(.42, 1, E(gr - 2)))); }
    if (flo !== T.fv) { T.fv = flo; for (let i = 0; i < fd.length; i++) { const d = fd[i], k = E((flo - d.th)/.4)*d.s; dummy.position.copy(d.p); dummy.quaternion.copy(d.q); dummy.scale.setScalar(Math.max(.0001, k)); dummy.updateMatrix(); fl.setMatrixAt(i, dummy.matrix); }
      fl.instanceMatrix.needsUpdate = true; fl.visible = flo > 0; }
    if (fru !== T.rv || rip !== T.pv) { T.rv = fru; T.pv = rip; for (let i = 0; i < rd.length; i++) { const d = rd[i], k = d.hid ? 0 : fru <= .25 ? E(fru/.25)*.25 : .25 + .75*E((fru - .25 - d.th*.3)/(.75 - d.th*.3));
        dummy.position.copy(d.p); dummy.rotation.set(0, d.ry, .12); dummy.scale.setScalar(Math.max(.0001, k)); dummy.updateMatrix(); fr.setMatrixAt(i, dummy.matrix);
        const r = CL(rip + d.rip); tmpC.copy(cGreen).lerp(cYel, E(r)); if (r > .6) tmpC.lerp(cBlush, (r - .6)*d.blush*.9); fr.setColorAt(i, tmpC); }
      fr.instanceMatrix.needsUpdate = true; if (fr.instanceColor) fr.instanceColor.needsUpdate = true; fr.visible = fru > 0; }
  };
  T.fruitWorld = i => { const v = rd[i].p.clone().multiplyScalar(big.scale.x); v.y += 0; return v.add(g.position); };
  return T;
}
// three old trees around the garden, heavy with fruit, and the player's own tree in the middle
const OLD = [makeTree(MG.x + 1, MG.z - 10.5, 1.2, 34), makeTree(MG.x + 11.5, MG.z + 1, 1.25, 34), makeTree(MG.x + 1.5, MG.z + 11, 1.15, 34)];
OLD.forEach((t, i) => { t.set(3, 0, 1, .55 + i*.1); t.g.rotation.y = i*1.7; col(t.g.position.x, t.g.position.z, .5); camBlockers.push(t.solid); });
const MINE = makeTree(PATCH.x, PATCH.z, 1, 30); camBlockers.push(MINE.solid);
// soil patch with a stone border, a hole, a mound and a seed for the planting
add(scene, new THREE.CylinderGeometry(1.15, 1.25, .06, 24), M(0x6b4a32), PATCH.x, .03, PATCH.z, false);
{ const r = add(scene, new THREE.TorusGeometry(1.22, .08, 5, 26), M(0xa89e8c), PATCH.x, .06, PATCH.z, false); r.rotation.x = Math.PI/2; }
const hole = add(scene, new THREE.CircleGeometry(.26, 18), M(0x2e2016), PATCH.x, .065, PATCH.z, false); hole.rotation.x = -Math.PI/2;
const mound = add(scene, new THREE.SphereGeometry(.24, 12, 8, 0, Math.PI*2, 0, Math.PI/2), M(0x5a3d29), PATCH.x + .45, .05, PATCH.z + .2, false);
const seedM = add(scene, SEED_G, M(0xd9c3a0), PATCH.x, .09, PATCH.z, false);
const patchGlow = glowAt(scene, PATCH.x, .4, PATCH.z, 2.6, 0x9be36b); patchGlow.visible = false;
const camGlow = glowAt(scene, PATCH.x - 2, 10, PATCH.z - 1, 4, 0xfff0b8); camGlow.visible = false; camGlow.material.fog = false; camGlow.material.opacity = .55;
// a ripe mango under an old tree (where the story begins), and a mango that falls later
const mkMango = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(.085, 14, 10), new THREE.MeshLambertMaterial({color: 0xf0a52c})); m.geometry.scale(.85, 1.25, .78); m.castShadow = true;
  const st = new THREE.Mesh(new THREE.CylinderGeometry(.006, .008, .045, 5), M(0x4a3a22)); st.position.y = .115; m.add(st); scene.add(m); return m; };
const START = {x: MG.x + .2, z: MG.z - 6.6};
const fallen = mkMango(); fallen.position.set(START.x, .075, START.z); fallen.rotation.set(0, .7, 1.45);
const fallenGlow = glowAt(scene, START.x, .3, START.z, 1.3, 0xffd27a);
const drop = mkMango(); drop.visible = false;
// water drops for watering
const WN = 40, wGeo = new THREE.BufferGeometry(); wGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(WN*3), 3));
const wPts = new THREE.Points(wGeo, new THREE.PointsMaterial({color: 0xbfe6ff, size: .07, transparent: true, opacity: .9})); wPts.visible = false; wPts.frustumCulled = false; scene.add(wPts);
// a path from the Tree of Humanity, a sign and a little bench
trail(68.2, 85.6, MG.x - 3.4, MG.z - .4, 2.0, cartRoadMat);
const signG = new THREE.Group(); signG.position.set(MG.x - 5.4, 0, MG.z - 3.6); signG.rotation.y = -Math.PI/2 + .35; scene.add(signG); boardSign(signG, '🥭 Mango Garden', '#5f7a2a', 0, 1.6, 0, 0, 2.6, .5);
col(signG.position.x, signG.position.z, .3);
{ const b = new THREE.Group(); b.position.set(MG.x - 2.2, 0, MG.z + 4.2); b.rotation.y = .5; scene.add(b); add(b, new THREE.BoxGeometry(1.6, .08, .42), M(0x8a5a32), 0, .45, 0); [-.65, .65].forEach(x => add(b, new THREE.BoxGeometry(.08, .45, .38), M(0x6b4a2a), x, .22, 0)); col(b.position.x, b.position.z, .6); }

/* ---------- overlays ---------- */
const el = (tag, id, cls, html) => { const e = document.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; if (html != null) e.innerHTML = html; document.body.appendChild(e); return e; };
const cap = el('div', 'mgCap', 'mg-cap'); cap.hidden = true;
const qbox = el('div', 'mgQ', 'mg-q'); qbox.hidden = true;
const fade = el('div', 'mgFade', 'mg-fade');
const seasons = el('div', 'mgSeason', 'mg-season');
const tag = el('div', 'mgTag', 'mg-tag'); tag.hidden = true;
const book = el('div', 'mgBook', 'mg-book', '<canvas id="mgCv"></canvas><button class="mg-x" data-mg="leave" aria-label="Close">✕</button><div class="mg-bk"><div class="mg-bt" id="mgBt"></div><div class="mg-bb" id="mgBb"></div></div>'); book.hidden = true;
const endc = el('div', 'mgEnd', 'mg-end'); endc.hidden = true;
const skipB = el('button', 'mgSkip', 'mg-skip'); skipB.hidden = true;
const cv = book.querySelector('#mgCv'), g2 = cv.getContext('2d');
let capT = 0;
function say(text, dur){ cap.innerHTML = '<span class="mg-leaf">🌿</span> ' + esc(text); cap.hidden = false; cap.classList.remove('out'); capT = dur || 5; }
const srcLine = who => (who === 'principal' ? esc(tr('— the principal, as Sadhguru recalls in')) : '— Sadhguru,') + ' <a href="' + SRC + '" target="_blank" rel="noopener">“' + SRCT + '” ↗</a>';
let qResolve = null;
function quote(key, who, inBook){
  return new Promise(res => { const h = '<div class="mg-qq">“' + (key === 'yoga' ? Q[key] : esc(Q[key])) + '”</div><div class="mg-qs">' + srcLine(who) + '</div>' +
    (lang !== 'en' ? '<div class="mg-qn">' + esc(tr('Quoted in the original English.')) + '</div>' : '') + '<button class="mg-next" data-mg="qnext">' + esc(tr('Next')) + ' ›</button>';
    const box = inBook ? document.getElementById('mgBt') : qbox; box.innerHTML = h; box.hidden = false; box.classList.add('quote'); if (!inBook) qbox.classList.remove('out');
    qResolve = () => { qResolve = null; if (!inBook) qbox.hidden = true; else { box.innerHTML = ''; box.classList.remove('quote'); } res(); };
    Sound.bell(784, .05); setTimeout(() => { const b = box.querySelector('.mg-next'); b && b.focus({preventScroll: true}); }, 60); });
}
function bookText(text, label){ const b = document.getElementById('mgBt'); b.classList.remove('quote'); b.innerHTML = (label ? '<b>' + esc(label) + '</b> ' : '<span class="mg-leaf">🌿</span> ') + esc(text); }
function bookBtns(list){ const b = document.getElementById('mgBb'); b.innerHTML = list.map(([t, a]) => '<button class="mg-bbt" data-mg="' + a + '">' + esc(t) + '</button>').join(''); const f = b.querySelector('button'); f && f.focus({preventScroll: true}); }
const btnWait = {};
const waitBtn = name => new Promise(res => { btnWait[name] = res; });
const fadeTo = (op, col, sec) => { fade.style.transition = 'opacity ' + (sec || 1)/MGX.fast + 's'; fade.style.background = col || '#000'; fade.style.opacity = op; return wait(sec || 1); };
let RUN = 0; const ABORT = {};
const wait = s => new Promise(r => setTimeout(r, s*1000/MGX.fast));
const chk = id => { if (id !== RUN) throw ABORT; };
// time-based animation: f(k) with k from 0 to 1 over dur seconds (independent of the frame rate)
const anim = async (id, dur, f) => { const t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0)/1000*MGX.fast/dur); f(k); if (k >= 1) return; await wait(.03); chk(id); } };
// a mango falling from a branch to the ground, with a little bounce (real time)
const fallTo = async (id, w0, land, roll) => { let vy = 0, y = w0.y, last = performance.now(), T = 0; drop.visible = true;
  for (;;) { const now = performance.now(), dt = Math.min(.05, (now - last)/1000*MGX.fast); last = now; T += dt; vy -= 9.8*dt; y += vy*dt; if (y < .075) { y = .075; vy = -vy*.32; if (Math.abs(vy) < .45) vy = 0; }
    const k = CL(T/.7); drop.position.set(L(w0.x, land.x, k), y, L(w0.z, land.z, k)); drop.rotation.z = k*(roll || 1.4); if (y <= .075 && vy === 0 && T > .7) return; await wait(.016); chk(id); } };

/* ---------- cinematic camera + locks ---------- */
let CS = null;   // {pos(t), look(t), t, k}
const camP = new THREE.Vector3(), camL = new THREE.Vector3(), tmpV = new THREE.Vector3();
function cine(posFn, lookFn, k){ if (!CS) { camP.copy(camera.position); camera.getWorldDirection(tmpV); camL.copy(camera.position).addScaledVector(tmpV, 6); }
  CS = {pos: posFn, look: lookFn, t: 0, k: k || 1.6, t0: performance.now(), last: performance.now()}; }
function lock(on){ window.__vyLock = on ? 1 : 0; document.body.classList.toggle('mg-cine', !!on); try { Sound.hush && Sound.hush('mango', !!on); } catch (_) {} if (!on) { CS = null; skipB.hidden = true; } refreshUI(); }
window.__mgCam = c => { if (!CS) return; const now = performance.now(), dt = Math.min(.5, (now - CS.last)/1000*MGX.fast); CS.last = now; CS.t = (now - CS.t0)/1000*MGX.fast; const k = 1 - Math.exp(-dt*CS.k*1.6); camP.lerp(CS.pos(CS.t), k); camL.lerp(CS.look(CS.t), k); c.position.copy(camP); c.lookAt(camL); };
const P = () => player.a.g.position, PA = () => player.a;
const face = (x, z) => { const p = P(); PA().ry = PA().g.rotation.y = Math.atan2(x - p.x, z - p.z); };
// in front of the player's face, leaning away from the nearest trunk (so the camera stays out of the leaves)
const awayCam = (cx, cz, dist, h) => { const p = P(); let dx = p.x - cx, dz = p.z - cz; const l = Math.hypot(dx, dz) || 1; const fx = Math.sin(PA().ry), fz = Math.cos(PA().ry);
  let x = fx + dx/l*.7, z = fz + dz/l*.7; const m = Math.hypot(x, z) || 1; return V(p.x + x/m*dist, h, p.z + z/m*dist); };
const handPos = () => { const v = new THREE.Vector3(); (PA().hand || PA().g).getWorldPosition(v); return v; };

/* ---------- the storybook (painted panels) ---------- */
const BK = {scene: null, t: 0, taps: [], st: 0, fall: 0, morph: 0, zoom: 0, under: 0, princ: 0, VH: 750, w: 0, h: 0, box: null};
function sizeBook(){ const dpr = Math.min(2, window.devicePixelRatio || 1), w = innerWidth, h = innerHeight; cv.width = w*dpr; cv.height = h*dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; g2.setTransform(dpr, 0, 0, dpr, 0, 0);
  BK.w = w; BK.h = h; const port = h > w*1.1; BK.VH = port ? 1000 : 750; const avH = h - (port ? 230 : 190) - 24, avW = w - 24, sc = Math.min(avW/1000, avH/BK.VH);
  BK.box = {x: (w - 1000*sc)/2, y: Math.max(12, (avH - BK.VH*sc)/2 + 12), s: sc}; }
addEventListener('resize', () => { if (!book.hidden) sizeBook(); });
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const grad = (g, y0, y1, stops) => { const q = g.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => q.addColorStop(i/(stops.length - 1), c)); return q; };
function ell(g, x, y, rx, ry, col, rot){ g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI*2); g.fillStyle = col; g.fill(); }
function mangoShape(g, x, y, s, col, blush, rot){ g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
  g.beginPath(); g.moveTo(0, -46); g.bezierCurveTo(30, -46, 38, -6, 30, 22); g.bezierCurveTo(22, 46, -6, 52, -22, 38); g.bezierCurveTo(-38, 22, -34, -20, -20, -38); g.bezierCurveTo(-14, -44, -6, -46, 0, -46); g.closePath();
  const q = g.createRadialGradient(-10, -16, 4, 0, 0, 52); q.addColorStop(0, '#fff3b0'); q.addColorStop(.35, col); q.addColorStop(1, blush || col); g.fillStyle = q; g.fill();
  g.strokeStyle = 'rgba(80,50,10,.25)'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#5a4022'; g.fillRect(-2, -54, 4, 10); g.restore(); }
function leafShape(g, x, y, len, ang, col){ g.save(); g.translate(x, y); g.rotate(ang); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len*.5, -len*.16, len, 0); g.quadraticCurveTo(len*.5, len*.16, 0, 0); g.fillStyle = col; g.fill();
  g.strokeStyle = 'rgba(20,40,10,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(2, 0); g.lineTo(len*.92, 0); g.stroke(); g.restore(); }
function treeBlob(g, x, gy, w, hgt, cols, t, fruit){ g.fillStyle = '#5a4030'; g.beginPath(); g.moveTo(x - w*.07, gy); g.lineTo(x - w*.04, gy - hgt*.45); g.lineTo(x + w*.04, gy - hgt*.45); g.lineTo(x + w*.08, gy); g.fill();
  const sw = Math.sin(t*.8 + x)*2; for (let i = 0; i < 9; i++) { const a = i/9*Math.PI*2, r = w*.28; ell(g, x + Math.cos(a)*r + sw, gy - hgt*.62 + Math.sin(a)*r*.5, w*.3, w*.22, cols[i % cols.length]); }
  ell(g, x + sw, gy - hgt*.72, w*.34, w*.24, cols[0]);
  if (fruit) for (let i = 0; i < fruit.length; i++) { const [fx, fy, c] = fruit[i]; mangoShape(g, x + fx*w + sw, gy - hgt*.5 + fy*hgt*.3, .16*w/150, c, '#e07030'); } }
const MOTES = Array.from({length: 34}, () => [Math.random(), Math.random(), .4 + Math.random()*.8, Math.random()*6]);
const ORCH_M = [{x: 300, y: 300, s: .62, c: '#f4a62a', b: '#e2662a', lab: S('Small and tangy')}, {x: 505, y: 350, s: .95, c: '#f2c14e', b: '#e0703a', lab: S('Big and honey-sweet')}, {x: 690, y: 290, s: .78, c: '#8fbf4a', b: '#c9c24a', lab: S('Still green outside, sweet inside')}];
function paintOrchard(g, VH, t){ const GY = VH - 230;
  g.fillStyle = grad(g, 0, GY, ['#f3bf78', '#ffd99a', '#fff0c6']); g.fillRect(0, 0, 1000, VH);
  const sun = g.createRadialGradient(790, GY - 250, 10, 790, GY - 250, 260); sun.addColorStop(0, 'rgba(255,250,220,1)'); sun.addColorStop(.2, 'rgba(255,236,170,.8)'); sun.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = sun; g.fillRect(0, 0, 1000, VH);
  const hill = (base, amp, f, ph, col) => { g.beginPath(); g.moveTo(0, VH); for (let x = 0; x <= 1000; x += 20) g.lineTo(x, base - Math.sin(x*f + ph)*amp - Math.sin(x*f*2.3 + ph)*amp*.3); g.lineTo(1000, VH); g.fillStyle = col; g.fill(); };
  hill(GY - 70, 40, .006, 1, '#dcc08a'); hill(GY - 30, 28, .009, 3, '#c7a86c');
  for (let i = 0; i < 8; i++) treeBlob(g, 40 + i*135, GY - 18, 70, 110, ['rgba(88,112,62,.75)', 'rgba(98,124,70,.75)'], t);
  g.fillStyle = grad(g, GY - 10, VH, ['#c9a45e', '#a98447']); g.fillRect(0, GY - 10, 1000, VH - GY + 10);
  treeBlob(g, 140, GY + 40, 230, 330, ['#3f6b34', '#4a7a3c', '#355f2e'], t, [[-.2, .3, '#f2b52c'], [.15, .45, '#e8a030'], [.3, .1, '#9fc24a']]);
  treeBlob(g, 870, GY + 50, 250, 360, ['#3a6230', '#4a7a3c', '#2f5a2a'], t, [[-.25, .25, '#f2c14e'], [0, .5, '#e8a030'], [.25, .3, '#f4a62a'], [.1, .05, '#8fbf4a']]);
  g.strokeStyle = 'rgba(120,96,40,.35)'; g.lineWidth = 2; for (let i = 0; i < 70; i++) { const x = (i*137) % 1000, y = GY + 20 + (i*53) % (VH - GY - 20); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y - 9); g.stroke(); }
  // a branch reaching in from the top, with long mango leaves and three mangoes to look at
  g.strokeStyle = '#5a4030'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(-20, 120); g.bezierCurveTo(250, 160, 520, 140, 1020, 170); g.stroke();
  g.lineWidth = 9; [[280, 165, 300, 250], [505, 160, 505, 290], [690, 165, 690, 230]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
  for (let i = 0; i < 26; i++) { const x = 20 + i*38, y = 130 + Math.sin(i*1.7)*16 + (x/1000)*30, sw = Math.sin(t*1.3 + i)*.08; leafShape(g, x, y, 120 + (i % 3)*20, (i % 2 ? .9 : 2.3) + sw + (i % 5)*.12, i % 3 ? '#3f6b34' : '#4f8040'); }
  ORCH_M.forEach((m, i) => { const sw = Math.sin(t*1.2 + i*2)*.06, hit = BK.taps.includes(i); g.save(); g.translate(m.x, m.y - 90*m.s); g.rotate(sw); g.translate(-m.x, -(m.y - 90*m.s));
    if (!hit) { const pulse = .5 + .5*Math.sin(t*3 + i); g.fillStyle = 'rgba(255,240,170,' + (.18 + .18*pulse) + ')'; g.beginPath(); g.arc(m.x, m.y, 70*m.s + 14, 0, Math.PI*2); g.fill(); }
    mangoShape(g, m.x, m.y, m.s*1.25, m.c, m.b, sw*.5); g.restore();
    if (hit) { const y = m.y + 70*m.s + 34; g.fillStyle = 'rgba(255,250,236,.95)'; g.beginPath(); g.arc(m.x, y, 26, 0, Math.PI*2); g.fill(); g.strokeStyle = '#4f8a2a'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(m.x - 11, y + 1); g.lineTo(m.x - 3, y + 9); g.lineTo(m.x + 12, y - 9); g.stroke(); } });
  MOTES.forEach(m => { const x = (m[0]*1000 + t*12*m[2]) % 1000, y = (m[1]*VH + Math.sin(t*m[2] + m[3])*20); g.fillStyle = 'rgba(255,245,200,.55)'; g.beginPath(); g.arc(x, y, 2.4*m[2], 0, Math.PI*2); g.fill(); }); }
function student(g, x, gy, h, shirt, t, i, pointing){ const bob = Math.sin(t*1.6 + i*1.3)*2, sil = '#3a3646';
  g.fillStyle = sil; g.fillRect(x - h*.07, gy - h*.42, h*.06, h*.42); g.fillRect(x + h*.01, gy - h*.42, h*.06, h*.42);   // legs
  g.fillStyle = shirt; rr(g, x - h*.13, gy - h*.8 + bob, h*.26, h*.42, h*.07); g.fill(); g.fillStyle = 'rgba(40,36,50,.55)'; rr(g, x - h*.13, gy - h*.8 + bob, h*.26, h*.42, h*.07); g.fill();
  if (pointing) { g.strokeStyle = sil; g.lineWidth = h*.06; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + h*.1, gy - h*.72 + bob); g.lineTo(x + h*.34, gy - h*.86 + bob + Math.sin(t*2)*3); g.stroke(); }
  ell(g, x, gy - h*.9 + bob, h*.1, h*.11, sil); g.fillStyle = 'rgba(255,230,180,.22)'; g.beginPath(); g.arc(x + h*.03, gy - h*.93 + bob, h*.06, -1.2, .3); g.fill(); }
function paintCollege(g, VH, t){ const GY = VH - 200;
  g.fillStyle = grad(g, 0, GY, ['#bfe0ec', '#e6efe0', '#f7ecd2']); g.fillRect(0, 0, 1000, VH);
  [[200, GY - 420, 1], [640, GY - 470, .8]].forEach(([x, y, s]) => { g.fillStyle = 'rgba(255,255,255,.7)'; [[0, 0, 60], [50, -16, 46], [95, 0, 52], [45, 14, 50]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(x + dx*s + Math.sin(t*.1)*20, y + dy*s, r*s, 0, Math.PI*2); g.fill(); }); });
  g.fillStyle = grad(g, GY, VH, ['#d8c08c', '#c4a872']); g.fillRect(0, GY, 1000, VH - GY);
  // the college: arches below, windows above, a tiled roof
  const bx = 300, bw = 420, top = GY - 330; g.fillStyle = '#efe2c2'; g.fillRect(bx, top + 30, bw, 300);
  g.fillStyle = '#a8442e'; g.beginPath(); g.moveTo(bx - 24, top + 34); g.lineTo(bx + 30, top - 30); g.lineTo(bx + bw - 30, top - 30); g.lineTo(bx + bw + 24, top + 34); g.fill();
  g.fillStyle = '#d9caa4'; g.fillRect(bx - 6, top + 150, bw + 12, 14); g.fillRect(bx - 6, top + 30, bw + 12, 10);
  for (let i = 0; i < 5; i++) { const x = bx + 22 + i*80; g.fillStyle = '#b9a47a'; g.beginPath(); g.moveTo(x, GY); g.lineTo(x, GY - 100); g.arc(x + 28, GY - 100, 28, Math.PI, 0); g.lineTo(x + 56, GY); g.fill();
    const lit = i === 2 && BK.princ > 0, wy = top + 62; g.fillStyle = lit ? 'rgba(255,214,140,' + (.5 + .5*BK.princ) + ')' : '#5d6f62'; g.fillRect(x + 8, wy, 40, 70);
    g.fillStyle = '#3f5f4a'; g.fillRect(x - 2, wy, 10, 70); g.fillRect(x + 48, wy, 10, 70);
    if (lit) { g.globalAlpha = BK.princ; ell(g, x + 28, wy + 30, 10, 11, '#2e2a36'); g.fillStyle = '#2e2a36'; rr(g, x + 12, wy + 40, 32, 30, 8); g.fill(); g.globalAlpha = 1; } }
  // a shady tree with the friends under it (left), a mango tree (right)
  treeBlob(g, 150, GY + 10, 260, 420, ['#55784a', '#4a6c40', '#5f8452'], t);
  [['#f2efe6', 105], ['#9fc0d8', 155], ['#d9c79a', 205], ['#f2efe6', 250], ['#b8c9a0', 192]].forEach(([c, x], i) => student(g, x + (i === 4 ? -10 : 0), GY + (i === 4 ? 26 : 8), i === 4 ? 150 : 170 - (i % 2)*10, c, t, i, i === 2));
  treeBlob(g, 860, GY + 10, 230, 400, ['#2f5a2a', '#3a6b30', '#2a4f26'], t, [[-.25, .2, '#f2c14e'], [.2, .35, '#f4a62a'], [0, .05, '#8fbf4a']]);
  if (BK.fall > 0 || BK.morph > 0) { const k = CL(BK.fall), y0 = GY - 250, y1 = GY - 16, y = k < .8 ? L(y0, y1, (k/.8)*(k/.8)) : y1 - Math.sin((k - .8)/.2*Math.PI)*18, x = 800 - k*22, m = E(BK.morph);
    if (m < 1) { g.globalAlpha = 1 - m; ell(g, x, GY - 2, 26*(.4 + .6*k), 6, 'rgba(60,40,10,.18)'); mangoShape(g, x, y, .5, '#f2c14e', '#e07030', k*.5); g.globalAlpha = 1; }
    if (m > 0) { g.save(); g.translate(x, y + 6); g.globalAlpha = m; const sg = g.createRadialGradient(0, 0, 4, 0, 0, 60); sg.addColorStop(0, 'rgba(255,245,200,.8)'); sg.addColorStop(1, 'rgba(255,245,200,0)'); g.fillStyle = sg; g.beginPath(); g.arc(0, 0, 60, 0, Math.PI*2); g.fill();
      ell(g, 0, 10, 24, 5, 'rgba(60,40,10,.2)'); const sd = g.createRadialGradient(-6, -5, 2, 0, 0, 26); sd.addColorStop(0, '#f4e6c6'); sd.addColorStop(1, '#cdb48a'); g.beginPath(); g.ellipse(0, 0, 25, 13, -.12, 0, Math.PI*2); g.fillStyle = sd; g.fill();
      g.strokeStyle = 'rgba(130,100,60,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-19, 2); g.quadraticCurveTo(0, -3, 20, -2); g.stroke(); g.restore(); g.globalAlpha = 1; } } }
function paintUnder(g, VH, t){ const k = t, SY = VH*.3, sx = 500, sy = SY + 190;
  g.fillStyle = grad(g, 0, SY, ['#cfe8f0', '#f4ecd0']); g.fillRect(0, 0, 1000, SY);
  g.fillStyle = grad(g, SY, VH, ['#7a5636', '#5f422a', '#4a3220']); g.fillRect(0, SY, 1000, VH - SY);
  g.strokeStyle = 'rgba(40,24,12,.35)'; g.lineWidth = 3; for (let j = 1; j < 5; j++) { g.beginPath(); for (let x = 0; x <= 1000; x += 25) g.lineTo(x, SY + j*VH*.15 + Math.sin(x*.01 + j)*10); g.stroke(); }
  for (let i = 0; i < 40; i++) ell(g, (i*211) % 1000, SY + 30 + (i*97) % (VH - SY - 30), 6 + (i % 4)*3, 4 + (i % 3)*2, i % 2 ? 'rgba(150,130,110,.6)' : 'rgba(110,90,70,.6)');
  g.fillStyle = '#5f8a3a'; g.fillRect(0, SY - 8, 1000, 12); g.strokeStyle = '#5f8a3a'; g.lineWidth = 3; for (let x = 4; x < 1000; x += 13) { g.beginPath(); g.moveTo(x, SY); g.lineTo(x + Math.sin(x)*4, SY - 14 - (x % 7)); g.stroke(); }
  const wet = CL(k/2.2); const wg = g.createRadialGradient(sx, sy, 10, sx, sy, 200); wg.addColorStop(0, 'rgba(30,20,12,' + .45*wet + ')'); wg.addColorStop(1, 'rgba(30,20,12,0)'); g.fillStyle = wg; g.fillRect(sx - 220, sy - 220, 440, 440);
  if (k < 3) for (let i = 0; i < 26; i++) { const ph = ((k*.55 + i/26) % 1), x = sx + Math.sin(i*2.1)*120*(1 - ph) + Math.sin(k*3 + i)*4, y = SY + ph*(sy - SY); g.fillStyle = 'rgba(150,200,255,' + (1 - ph)*.9 + ')'; g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI*2); g.fill(); }
  const sw = 1 + .14*E((k - 2)/1); g.save(); g.translate(sx, sy); g.scale(sw, sw); ell(g, 0, 0, 34, 20, '#d9c3a0', .15); g.strokeStyle = 'rgba(120,90,50,.6)'; g.lineWidth = 1.5;
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(-26, i*4); g.quadraticCurveTo(0, i*5.4, 26, i*4); g.stroke(); } g.restore();
  const root = E((k - 2.8)/2.6); if (root > 0) { g.strokeStyle = '#efe2c4'; g.lineCap = 'round'; const seg = (x0, y0, x1, y1, cx, cy, w, f) => { if (f <= 0) return; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); const n = 20; for (let i = 1; i <= n*f; i++) { const u = i/n; g.lineTo((1 - u)*(1 - u)*x0 + 2*(1 - u)*u*cx + u*u*x1, (1 - u)*(1 - u)*y0 + 2*(1 - u)*u*cy + u*u*y1); } g.stroke(); };
    seg(sx + 6, sy + 16, sx - 10, sy + 280, sx + 30, sy + 150, 7, root); [[.35, -70, 60], [.5, 80, 90], [.7, -60, 130], [.8, 70, 160]].forEach(([th, dx, dy], i) => seg(sx + 2, sy + 40 + dy*.6, sx + dx, sy + 70 + dy, sx + dx*.4, sy + 60 + dy*.8, 3, CL((root - th)/(1 - th)))); }
  const sh = E((k - 4.2)/2.4); if (sh > 0) { g.strokeStyle = '#8fbf4a'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx - 4, sy - 16); const top = L(sy - 16, SY - 60, sh), hook = (1 - CL((k - 6.4)/.8))*24;
    g.bezierCurveTo(sx - 20, L(sy - 16, top, .4), sx + 10, L(sy - 16, top, .7), sx + hook*.4, top); g.stroke();
    if (k > 6.5) { const lf = E((k - 6.5)/1.1); g.fillStyle = '#b5583a'; [[-1, -.5], [1, .5]].forEach(([s, a]) => { g.save(); g.translate(sx + hook*.4, top); g.rotate(s*.8 + a*.1); g.beginPath(); g.ellipse(s*22*lf, -6*lf, 26*lf, 8*lf, 0, 0, Math.PI*2); g.fill(); g.restore(); }); } } }
function drawBook(dt){ if (book.hidden) return; BK.t += dt; if (!BK.box) sizeBook(); const B = BK.box, g = g2, w = BK.w, h = BK.h;
  g.fillStyle = grad(g, 0, h, ['#f4e8cc', '#ead8b0']); g.fillRect(0, 0, w, h);
  g.save(); g.shadowColor = 'rgba(60,40,10,.35)'; g.shadowBlur = 24; g.fillStyle = '#fffaf0'; rr(g, B.x - 8, B.y - 8, 1000*B.s + 16, BK.VH*B.s + 16, 20); g.fill(); g.restore();
  g.save(); rr(g, B.x, B.y, 1000*B.s, BK.VH*B.s, 14); g.clip(); g.translate(B.x, B.y); g.scale(B.s, B.s);
  if (BK.zoom > 0 && BK.scene === 'college') { const z = 1 + E(BK.zoom)*1.6, fx = 790, fy = BK.VH - 200 - 30; const cx = Math.min(fx, 1000 - 500/z), cy = CL(fy, BK.VH/2/z, BK.VH - BK.VH/2/z); g.translate(500, BK.VH/2); g.scale(z, z); g.translate(-cx, -cy); }
  if (BK.scene === 'orchard') paintOrchard(g, BK.VH, BK.t); else if (BK.scene === 'college') paintCollege(g, BK.VH, BK.t); else if (BK.scene === 'under') paintUnder(g, BK.VH, BK.under);
  const vg = g.createRadialGradient(500, BK.VH/2, BK.VH*.35, 500, BK.VH/2, BK.VH*.85); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(60,35,10,.28)'); g.fillStyle = vg; g.fillRect(-500, -500, 2000, BK.VH + 1000);
  g.restore(); }
cv.addEventListener('click', e => { if (BK.scene !== 'orchard' || !BK.box) return; const r = cv.getBoundingClientRect(), vx = (e.clientX - r.left - BK.box.x)/BK.box.s, vy = (e.clientY - r.top - BK.box.y)/BK.box.s;
  ORCH_M.forEach((m, i) => { if (Math.hypot(vx - m.x, vy - m.y) < 80*m.s + 26) tapMango(i); }); });
function tapMango(i){ if (BK.taps.includes(i)) return; BK.taps.push(i); Sound.pop(); bookText('🥭 ' + tr(ORCH_M[i].lab) + '  (' + BK.taps.length + '/3)');
  if (BK.taps.length === 3 && btnWait.mangoes) { const f = btnWait.mangoes; delete btnWait.mangoes; f(); } }
document.addEventListener('keydown', e => { if (book.hidden || BK.scene !== 'orchard') return; if (/^[123]$/.test(e.key)) tapMango(+e.key - 1); });
function openBook(sc){ book.hidden = false; BK.scene = sc; BK.t = 0; sizeBook(); document.body.classList.add('mg-book-on'); }
function closeBook(){ book.hidden = true; BK.scene = null; document.body.classList.remove('mg-book-on'); }

/* ---------- the story ---------- */
const run = async fn => { const id = ++RUN; try { await fn(id); } catch (e) { if (e !== ABORT) console.error(e); } };
const visual = () => { const s = ST().s; MINE.set(s < 3 ? 0 : s === 3 ? 1 : s === 4 ? 2 : 3, s === 6 ? 1 : 0, s >= 7 ? 1 : 0, s >= 7 ? 1 : 0);
  fallen.visible = fallenGlow.visible = s === 0; hole.visible = s === 2 && PL.sub >= 1 && PL.sub <= 2; hole.scale.setScalar(1); mound.visible = s === 2 && PL.sub >= 1; seedM.visible = s === 2 && PL.sub === 2; patchGlow.visible = s === 2 || ((s === 3 || s === 4) && !W.on); };
const PL = {sub: 0};
const W = {on: false, away: false, t0: 0};
const AROUND = {last: null, acc: 0};
// 1. the discovery
async function discover(id){ lock(true); face(START.x, START.z); PA().pose = 'dig'; await wait(.7); chk(id); fallen.visible = fallenGlow.visible = false; setHandItem(PA(), 'mango'); PA().pose = 'idle'; Sound.pop();
  const hp = handPos(); const T0 = OLD[0].g.position; cine(() => awayCam(T0.x, T0.z, 4.0, 1.5), () => handPos().add(V(0, .22, 0)), 2.2);
  await wait(1.2); chk(id); say(tr('Sometimes, a whole world can begin with something as simple as a fruit.'), 4.5); await wait(4); chk(id);
  ST().s = 1; persist(); await fadeTo(1, '#fff6e0', 1.1); chk(id); await storyBook(id); }
// 2–3. the storybook: mango season, the college, the seed
async function storyBook(id){ openBook('orchard'); BK.taps = []; lock(true); CS = null; cap.hidden = true; await fadeTo(0, '#fff6e0', .9); chk(id);
  bookText(tr('Tap three different mangoes.')); bookBtns([]); await new Promise(r => { if (BK.taps.length >= 3) r(); else btnWait.mangoes = r; }); chk(id); await wait(.6); chk(id);
  bookBtns([]); await quote('religion', 'sadhguru', true); chk(id);
  await fadeTo(1, '#fff6e0', .7); chk(id); BK.scene = 'college'; BK.t = 0; BK.princ = 0; BK.fall = 0; BK.morph = 0; BK.zoom = 0; await fadeTo(0, '#fff6e0', .7); chk(id);
  bookText(tr('The beginning of mango season. A group of friends meets at the college to plan a mango trip.')); bookBtns([[tr('Continue') + ' ›', 'b1']]); await waitBtn('b1'); chk(id); bookBtns([]);
  await anim(id, .7, k => BK.princ = k);
  bookText(tr('The principal’s office is right above them, on the first floor…')); await wait(1.6); chk(id);
  await quote('principal', 'principal', true); chk(id);
  await quote('reply', 'sadhguru', true); chk(id);
  bookText(tr('A mango falls…')); await anim(id, 1.5, k => { BK.fall = k; BK.zoom = Math.min(1, k*1.35); }); Sound.tone(180, 90, .12, .08, 'sine');
  await wait(.5); chk(id); await anim(id, 1.3, k => BK.morph = k);
  bookText(tr('Every mango carries a seed.')); bookBtns([[tr('🌱 Take the seed'), 'b2']]); await waitBtn('b2'); chk(id);
  await fadeTo(1, '#fff6e0', .8); chk(id); closeBook(); ST().s = 2; PL.sub = 0; persist(); setHandItem(PA(), 'seed'); visual(); CS = null; lock(false); await fadeTo(0, '#fff6e0', .8);
  say(tr('Plant the seed in the soil patch in the middle of the garden.'), 6); }
// 4. planting
async function plantStep(id){ const s = PL.sub; lock(true); face(PATCH.x, PATCH.z); const p = P();
  cine(() => V(L(p.x, PATCH.x, .5) + 2.4, 1.9, L(p.z, PATCH.z, .5) + 2.4), () => V(PATCH.x, .2, PATCH.z), 1.8);
  if (s === 0) { setHandItem(PA(), 'hoe'); PA().pose = 'dig'; hole.visible = mound.visible = true; let ns = 0; await anim(id, 1.3, k => { hole.scale.setScalar(.2 + k*.8); mound.scale.setScalar(.2 + k*.8); if (k >= ns) { ns += .34; Sound.tone(140, 90, .08, .05, 'triangle'); } }); }
  else if (s === 1) { setHandItem(PA(), 'seed'); PA().pose = 'dig'; await wait(.6); chk(id); setHandItem(PA(), null); seedM.visible = true; Sound.pop(); await wait(.4); chk(id); }
  else if (s === 2) { PA().pose = 'dig'; await anim(id, 1.0, k => { hole.scale.setScalar(1 - k*.9); mound.scale.setScalar(1 - k*.7); }); seedM.visible = false; hole.visible = false; mound.position.set(PATCH.x, .03, PATCH.z); mound.scale.set(1.2, .5, 1.2); }
  else if (s === 3) { await waterAnim(id); chk(id); PA().pose = 'idle'; setHandItem(PA(), null);
    await fadeTo(1, '#1b120a', .8); chk(id); openBook('under'); BK.under = 0; await fadeTo(0, '#1b120a', .6); chk(id); bookText(tr('Below the soil, quietly, something begins.')); bookBtns([]);
    await anim(id, 8, k => BK.under = k*8); await wait(.8); chk(id);
    await fadeTo(1, '#fff6e0', .7); chk(id); closeBook(); mound.position.set(PATCH.x + .45, .05, PATCH.z + .2); mound.scale.setScalar(1); ST().s = 3; PL.sub = 0; persist(); visual(); await fadeTo(0, '#fff6e0', .7); chk(id);
    await anim(id, 1.1, k => MINE.set(Math.max(.01, k), 0, 0, 0));
    say(tr('A tiny mango plant! Young mango leaves are a coppery red.'), 6); await wait(2.4); chk(id); lock(false); return; }
  PA().pose = 'idle'; PL.sub = s + 1; if (s === 0) setHandItem(PA(), 'seed'); visual(); if (s === 1) seedM.visible = true; await wait(.3); lock(false); }
async function waterAnim(id){ setHandItem(PA(), 'can'); PA().pose = 'feed'; wPts.visible = true; const arr = wGeo.attributes.position.array;
  let ns = 0; await anim(id, 2.3, k => { const f = k*2.3/.045, h = handPos(), fw = V(Math.sin(PA().ry), 0, Math.cos(PA().ry)); h.addScaledVector(fw, .35);
    for (let i = 0; i < WN; i++) { const u = ((f*.06 + i/WN) % 1); arr[i*3] = L(h.x, PATCH.x, u) + Math.sin(i*7.1)*.05; arr[i*3 + 1] = L(h.y, .08, u) + Math.sin(u*Math.PI)*.25 - u*u*.1; arr[i*3 + 2] = L(h.z, PATCH.z, u) + Math.cos(i*3.3)*.05; }
    wGeo.attributes.position.needsUpdate = true; if (k >= ns) { ns += .08; Sound.tone(900 + Math.random()*500, 600, .05, .02, 'sine'); } });
  wPts.visible = false; }
// 5. watering and waiting
async function waterPlant(id){ lock(true); face(PATCH.x, PATCH.z); const p = P(); cine(() => V(L(p.x, PATCH.x, .5) + 2.6, 2.1, L(p.z, PATCH.z, .5) + 2.6), () => V(PATCH.x, .5, PATCH.z), 1.8);
  await waterAnim(id); chk(id); PA().pose = 'idle'; setHandItem(PA(), null); W.on = true; W.away = false; W.t0 = performance.now(); visual(); lock(false);
  say(tr('Nothing seems to happen yet. Take a walk around the garden, then come back.'), 7); }
async function grow(id){ const from = ST().s === 3 ? 1 : 2, to = from + 1; W.on = false; lock(true);
  cine(t => { const a = .6 + t*.22, r = 6.5 + (to - 2)*2.5; return V(PATCH.x + Math.sin(a)*r, 2.0 + (to - 2)*1.6, PATCH.z + Math.cos(a)*r); }, () => V(PATCH.x, 1 + (to - 2)*1.8, PATCH.z), 1.4);
  await wait(1); chk(id); seasons.classList.remove('go'); void seasons.offsetWidth; seasons.classList.add('go'); say(tr('Seasons pass…'), 4.5);
  let ns = 0; await anim(id, 4.6, k => { MINE.set(L(from, to, E(k)), 0, 0, 0); if (k >= ns) { ns += .25; Sound.tone(500 + k*360, 700 + k*360, .2, .025, 'sine'); } });
  ST().s = to === 2 ? 4 : 5; persist(); visual(); await wait(.6); chk(id);
  if (to === 2) { await quote('wait', 'sadhguru'); chk(id); lock(false); say(tr('Keep watering it. The tree is building its roots.'), 6); }
  else { lock(false); say(tr('Your mango tree has grown strong and green.'), 6); } }
// 6. flowering
async function flowering(id){ lock(true); face(PATCH.x, PATCH.z); cine(t => V(PATCH.x - 9.0 + Math.min(t, 8)*.25, 3.0 + Math.min(t, 8)*.08, PATCH.z + 2.2 - Math.min(t, 8)*.1), () => V(PATCH.x, 3.5, PATCH.z), 1.3);
  await wait(1.2); chk(id); await anim(id, 4.4, k => MINE.set(3, k, 0, 0));
  ST().s = 6; persist(); tag.textContent = tr('FLOWERING'); tag.hidden = false; tag.classList.remove('out'); Sound.bell(988, .05); await wait(2); chk(id); tag.classList.add('out');
  await quote('flowers', 'sadhguru'); chk(id); tag.hidden = true; lock(false); AROUND.last = null; AROUND.acc = 0; say(tr('Walk slowly around your tree…'), 6); }
// 7. fruit
let dropI = -1;
async function fruiting(id){ lock(true); face(PATCH.x, PATCH.z); const a0 = -Math.PI/2 - .3;
  cine(t => V(PATCH.x + Math.sin(a0 + t*.05)*6.8, 1.9, PATCH.z + Math.cos(a0 + t*.05)*6.8), () => V(PATCH.x, 2.5, PATCH.z), 1.4);
  await anim(id, 1.6, k => MINE.set(3, 1 - k, k*.25, 0));
  await quote('fruit', 'sadhguru'); chk(id);
  await anim(id, 5, k => MINE.set(3, 0, .25 + .75*E(k), E(k)));
  // one ripe mango lets go
  let best = 0, bd = 1e9; const pp = P(); MINE.rd.forEach((d, i) => { const w = MINE.fruitWorld(i), dd = Math.hypot(w.x - pp.x, w.z - pp.z); if (dd < bd) { bd = dd; best = i; } });
  dropI = best; const w0 = MINE.fruitWorld(best); MINE.rd[best].hid = true; MINE.pv = -1; MINE.set(3, 0, 1, 1); drop.visible = true; drop.position.copy(w0);
  const land = V(L(w0.x, pp.x, .55), .075, L(w0.z, pp.z, .55)); Sound.tone(300, 200, .1, .04, 'sine');
  cine(() => V(land.x + 2.6, 1.6, land.z + 2.6), () => V(land.x, Math.max(.4, drop.position.y*.6), land.z), 2.2);
  drop.position.copy(w0); await fallTo(id, w0, land);
  Sound.tone(160, 90, .1, .07, 'sine'); ST().s = 7; DROP.on = true; persist(); lock(false); say(tr('A ripe mango has fallen. Pick it up.'), 6); }
const DROP = {on: false};
async function pickDrop(id){ lock(true); face(drop.position.x, drop.position.z); PA().pose = 'dig'; await wait(.6); chk(id); drop.visible = false; DROP.on = false; setHandItem(PA(), 'mango'); PA().pose = 'idle'; Sound.pop();
  cine(() => awayCam(PATCH.x, PATCH.z, 4.0, 1.5), () => handPos().add(V(0, .22, 0)), 2.2);
  await wait(3.6); chk(id); lock(false); say(tr('Sit beneath your tree for a while.'), 6); }
// 8. the realization
async function finale(id){ const SP = {x: PATCH.x - 2.4, z: PATCH.z + .3}; lock(true); skipB.hidden = false; skipB.textContent = tr('Skip') + ' ⏭';
  await fadeTo(1, '#000', .6); chk(id); P().set(SP.x, 0, SP.z); PA().ry = PA().g.rotation.y = -Math.PI/2; sitOn(null); CS = null;
  cine(t => { const k = E(t/12); return V(SP.x - L(2.6, 11.5, k), L(1.3, 4.0, k), SP.z + L(.4, 4.2, k)); }, t => V(L(SP.x, PATCH.x, E(t/12)), L(.3, .9, E(t/12)), PATCH.z), 1.2); camP.set(SP.x - 2.6, 1.3, SP.z); camL.set(SP.x, .3, SP.z);
  await fadeTo(0, '#000', 1.4); chk(id); await wait(4.5); chk(id);
  await quote('life', 'sadhguru'); chk(id);
  camGlow.visible = true; const c0 = camP.clone();
  cine(t => { const k = E(t/10); return k < .5 ? c0.clone().lerp(V(PATCH.x - 1.6, 2.3, PATCH.z + 1.3), E(k*2)) : V(PATCH.x - 1.6 + (k - .5)*1.6, L(2.3, 6.2, E((k - .5)*2)), PATCH.z + 1.3 - (k - .5)*1.4); },
    t => { const k = E(t/10); return V(L(PATCH.x, PATCH.x - 2, k), L(2.4, 10, k), L(PATCH.z, PATCH.z - 1, k)); }, 1.1);
  await wait(3); chk(id); await quote('water', 'sadhguru'); chk(id);
  await quote('yoga', 'sadhguru'); chk(id);
  camGlow.visible = false; cine(() => V(SP.x - 4.2, 1.7, SP.z + 2.0), () => V(SP.x, .4, SP.z), 1.2); await wait(2.5); chk(id);
  // a mango drops, gently
  const w0 = V(PATCH.x - 1.4, 3.2, PATCH.z + .6), land = V(SP.x - .6, .075, SP.z + .5); drop.position.copy(w0); await fallTo(id, w0, land, .6);
  Sound.tone(150, 90, .12, .07, 'sine'); await wait(1.2); chk(id); await fadeTo(1, '#000', 1.8); chk(id); drop.visible = false; await ending(id); }
async function ending(id){ endc.innerHTML = '<div class="mg-et">LIFE IS LIKE A<br>MANGO TREE</div><div class="mg-es">' + esc(tr('Inspired by Sadhguru’s article')) + ' <a href="' + SRC + '" target="_blank" rel="noopener">“' + SRCT + '” ↗</a></div>' +
    '<div class="mg-ef">' + esc(tr('The orchard and college scenes are artistic interpretations. Isha Yatra is a fan-made game.')) + '</div><div class="mg-eb"><a class="mg-bbt ghost" href="' + SRC + '" target="_blank" rel="noopener">' + esc(tr('📖 Read the full article')) + '</a><button class="mg-bbt" data-mg="endok">' + esc(tr('Continue')) + '</button></div>';
  endc.hidden = false; skipB.hidden = true; Sound.bell(659, .08); await waitBtn('endok'); chk(id); endc.hidden = true; finish(); }
function finish(){ RUN++; ST().s = 8; ST().done = (ST().done || 0) + 1; persist(); closeBook(); qbox.hidden = true; tag.hidden = true; camGlow.visible = false; drop.visible = false; standUp(); setHandItem(PA(), null);
  visual(); lock(false); fadeTo(0, '#000', 1.2); toast(tr('Your mango tree will stay in the garden 🥭')); }
skipB.onclick = () => { if (qResolve) qResolve(); RUN++; const id = RUN; fadeTo(1, '#000', .5).then(() => { if (id === RUN) run(async id2 => { await ending(id2); }); }); };

/* ---------- buttons, actions, the places bar ---------- */
document.addEventListener('click', e => { const b = e.target.closest('[data-mg]'); if (!b) return; const a = b.dataset.mg;
  if (a === 'qnext') { qResolve && qResolve(); return; }
  if (a === 'leave') { RUN++; closeBook(); qbox.hidden = true; lock(false); fadeTo(0, '#000', .4); cap.hidden = true; if (ST().s === 1) say(tr('The story waits for you in the Mango Garden.'), 5); return; }
  if (btnWait[a]) { const f = btnWait[a]; delete btnWait[a]; f(); } });
ACTIONS.mgExamine = () => { run(discover) };
ACTIONS.mgStory = () => { run(async id => { await fadeTo(1, '#fff6e0', .6); chk(id); await storyBook(id); }); };
ACTIONS.mgPlant = () => { run(plantStep) };
ACTIONS.mgWater = () => { run(waterPlant) };
ACTIONS.mgFlower = () => { run(flowering) };
ACTIONS.mgFruit = () => { run(fruiting) };
ACTIONS.mgPick = () => { run(pickDrop) };
ACTIONS.mgSit = () => { run(finale) };
ACTIONS.mgEat = () => { MANGO.on = false; drop.visible = false; setHandItem(PA(), null); timedPose(PA(), 'eat', 2.4); toast(tr('A sweet mango from your own tree 🥭')); refreshUI(); };
let replayT = 0;
ACTIONS.mgReplay = () => { const now = performance.now(); if (now - replayT > 4000) { replayT = now; return toast(tr('Tap again to replay: your tree starts again from a seed.')); }
  Object.assign(ST(), {s: 0}); PL.sub = 0; W.on = false; MINE.rd.forEach(d => d.hid = false); MINE.pv = -1; persist(); visual(); toast(tr('The story begins again under the old trees 🥭')); refreshUI(); };
ACTIONS.mgRead = () => { RUN++; qbox.hidden = false; qbox.classList.add('quote', 'read');
  const ks = ['religion', 'principal', 'reply', 'wait', 'flowers', 'fruit', 'life', 'water', 'yoga'];
  qbox.innerHTML = '<div class="mg-rh">' + esc(tr('The mango passages')) + '</div><div class="mg-rl">' + ks.map(k => '<div class="mg-qq">“' + (k === 'yoga' ? Q[k] : esc(Q[k])) + '”' + (k === 'principal' ? '<span class="mg-who"> — ' + esc(tr('the principal')) + '</span>' : '') + '</div>').join('') + '</div><div class="mg-qs">' + srcLine('sadhguru') + '</div>' +
    (lang !== 'en' ? '<div class="mg-qn">' + esc(tr('Quoted in the original English.')) + '</div>' : '') + '<button class="mg-next" data-mg="rclose">' + esc(tr('Close')) + '</button>'; };
document.addEventListener('click', e => { if (e.target.closest('[data-mg=rclose]')) { qbox.hidden = true; qbox.classList.remove('read'); } });
const MANGO = {on: false, t: 60};
const near = (x, z, r) => { const p = P(); return Math.hypot(p.x - x, p.z - z) < r && p.x > -1000 && p.x < 1000; };
window.__mgUI = (primary, sec) => {
  if (!near(MG.x + 3, MG.z, NEAR) || CS || document.body.classList.contains('mg-cine')) return null;
  const s = ST().s, keep = primary ? [primary] : [], nm = tr('Mango Garden'); let pr = null, sc = [], info = tr('A quiet grove of old mango trees');
  const atPatch = near(PATCH.x, PATCH.z, 3.4);
  if (s === 0) { info = tr('A ripe mango lies beneath one of the old trees'); if (near(START.x, START.z, 2.6)) pr = B_('🥭 Examine the mango', 'mgExamine'); }
  else if (s === 1) pr = B_('📖 Continue the story', 'mgStory');
  else if (s === 2) { info = tr('Plant the seed in the soil patch'); if (atPatch) pr = B_([S('🪏 Dig a small hole'), S('🌰 Place the seed'), S('🤲 Cover it with soil'), S('💧 Water it')][PL.sub], 'mgPlant'); }
  else if (s === 3 || s === 4) { info = W.on ? tr('Take a walk, then come back') : tr('Water your mango plant'); if (atPatch && !W.on) pr = B_('💧 Water your mango plant', 'mgWater'); }
  else if (s === 5) { info = tr('Look closely at the branches'); if (near(PATCH.x, PATCH.z, 7)) pr = B_('🌼 Look closely at the branches', 'mgFlower'); }
  else if (s === 6) { info = tr('Walk slowly around your tree'); if (near(PATCH.x, PATCH.z, 7)) sc.push(B_('🥭 Look at the tree', 'mgFruit')); }
  else if (s === 7) { info = tr('Sit beneath your tree'); if (DROP.on && near(drop.position.x, drop.position.z, 2.4)) pr = B_('🥭 Pick up the mango', 'mgPick'); else if (!DROP.on && near(PATCH.x, PATCH.z, 6)) pr = B_('🙏 Sit beneath the tree', 'mgSit'); }
  else { info = tr('Your own mango tree'); if (MANGO.on && near(drop.position.x, drop.position.z, 2.4)) pr = B_('🥭 Enjoy a mango', 'mgEat'); if (near(PATCH.x, PATCH.z, 8)) { sc.push(B_('📜 The mango passages', 'mgRead'), B_('🔁 Replay the story', 'mgReplay')); } }
  if (!pr && !sc.length) return {primary, sec, name: nm, info};
  return {primary: pr || (sc.length ? sc.shift() : primary), sec: [...sc, ...keep, ...sec].slice(0, 6), name: nm, info}; };
const HAND = {mango: a => { const m = add(a.hand, new THREE.SphereGeometry(.07, 12, 9), new THREE.MeshLambertMaterial({color: 0xf0a52c}), 0, 0, .09, false); m.scale.set(.9, 1.25, .8); },
  seed: a => { add(a.hand, SEED_G, M(0xd9c3a0), 0, 0, .08, false); },
  can: a => { add(a.hand, new THREE.CylinderGeometry(.09, .1, .2, 12), M(0x4f8f6a), 0, -.08, .02, false); const sp = add(a.hand, new THREE.CylinderGeometry(.012, .02, .3, 6), M(0x4f8f6a), 0, -.02, .18, false); sp.rotation.x = 1.0; }};
window.__mgHand = (a, kind) => { if (!HAND[kind]) return false; HAND[kind](a); return true; };
let nearG = false, uiT = 0, hinted = false;
window.__mgTick = (dt, t) => {
  if (capT > 0 && (capT -= dt) <= 0) { cap.classList.add('out'); setTimeout(() => { if (capT <= 0) cap.hidden = true; }, 600); }
  if (!book.hidden) drawBook(Math.min(.1, dt));
  const p = P(), dG = Math.hypot(p.x - MG.x - 3, p.z - MG.z), n = dG < NEAR && p.x > -1000 && p.x < 1000;
  if (n !== nearG) { nearG = n; refreshUI(); if (n && !hinted) { hinted = true; try { if (!localStorage.getItem('iy-mango-seen')) { localStorage.setItem('iy-mango-seen', 1); if (!ST().s) say(tr('A ripe mango lies beneath one of the old trees…'), 6); } } catch (_) {} } }
  if (dG > 140) return;
  fallenGlow.material.opacity = .45 + .25*Math.sin(t*2.4); if (patchGlow.visible) patchGlow.material.opacity = .25 + .15*Math.sin(t*2);
  const sw = Math.sin(t*.7)*.012; OLD.forEach((tr_, i) => tr_.big.rotation.z = sw*(i % 2 ? 1 : -1)); MINE.big.rotation.z = sw;
  if (n && (uiT -= dt) <= 0) { uiT = .4; refreshUI(); }
  const s = ST().s;
  if (W.on && (s === 3 || s === 4)) { const d = Math.hypot(p.x - PATCH.x, p.z - PATCH.z); if (d > 9.5) W.away = true;
    if (W.away && d < 5 && (performance.now() - W.t0) > 6000/MGX.fast && !CS) run(grow); }
  if (s === 6 && !CS) { const d = Math.hypot(p.x - PATCH.x, p.z - PATCH.z); if (d < 7.5) { const a = Math.atan2(p.x - PATCH.x, p.z - PATCH.z); if (AROUND.last != null) { let da = a - AROUND.last; da = Math.atan2(Math.sin(da), Math.cos(da)); AROUND.acc += Math.abs(da); } AROUND.last = a;
      if (AROUND.acc > 2.3) { AROUND.acc = -99; run(fruiting); } } else AROUND.last = null; }
  if (s === 8 && !MANGO.on && (MANGO.t -= dt) <= 0) { MANGO.t = 150; MANGO.on = true; drop.visible = true; drop.position.set(PATCH.x + .9, .075, PATCH.z + 1.6); drop.rotation.set(0, .4, 1.4); }
};
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !endc.hidden) { const f = btnWait.endok; if (f) { delete btnWait.endok; f(); } } });
TABS.splice(4, 0, {label: 'Mango Garden', x: MG.x - 4.5, z: MG.z + 1, yaw: -Math.PI/2 - .25, pitch: .22, dist: 9}); renderTabs();
visual();
window.__mg = {btnWait, tapMango, MG, PATCH, START, ST, MINE, OLD, MGX, BK, Q, visual, run, PL, W, AROUND, DROP, drop, finish, quote, openBook, closeBook, sizeBook, drawBook, book, fallen};
})();

