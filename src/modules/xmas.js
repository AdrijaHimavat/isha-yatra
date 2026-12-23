/* ================= Christmas and New Year at the ashram (18 Dec → 6 Jan, by the player's own date) =================
   A decorated tree on the lawn, a few star lanterns beside the main path, lights on the stalls, light snowfall, Santa hats.
   Nothing is placed on or around the sacred places, and hats come off inside them. */
(() => { const T = __I18N_xmas__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const TREE = {x: LAWN.x, z: LAWN.z}, POLES = [36.5, 47], ZX = 3.3, BULB = [0xff4a3d, 0xffc83a, 0x4fd06a, 0x4aa8ff, 0xff7ac0];
const G = new THREE.Group(); G.visible = false; scene.add(G);
const calm = () => FEEL.calm && FEEL.calm();
const at = (geo, x, y, z) => geo.translate(x, y, z), many = (list, mat, cast = false) => add(G, NATURE.merge(list), mat, 0, 0, 0, cast);
const starShape = (r, k = .45) => { const s = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const a = Math.PI/2 + i*Math.PI/5, q = i % 2 ? r*k : r; s[i ? 'lineTo' : 'moveTo'](Math.cos(a)*q, Math.sin(a)*q); } return s; };
// a five-pointed star with a raised middle, seen well from both sides
const star3 = r => { const pts = starShape(r).getPoints().slice(0, 10), v = [], n = []; for (const s of [1, -1]) pts.forEach((p, i) => { const q = pts[(i + 1) % 10], t = [[0, 0, s*r*.32], [p.x, p.y, 0], [q.x, q.y, 0]]; if (s < 0) t.reverse(); t.forEach(c => v.push(...c)); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(v.filter((_, i) => i % 3 < 2), 2)); g.setIndex([...Array(v.length/3).keys()]); g.computeVertexNormals(); return g; };
const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
const bulbs = [], lanterns = []; let built = false, bulbM = null, haloM = null, cartG = null;
const bulb = (x, y, z) => bulbs.push([x, y, z]);
// a wire that sags between two points, with a bulb every so often
const wires = []; const wire = (a, b, sag, n) => { let p = null; for (let i = 0; i <= n; i++) { const t = i/n, q = new THREE.Vector3(a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t - sag*4*t*(1 - t), a[2] + (b[2] - a[2])*t); if (p) { const d = q.clone().sub(p), g = new THREE.CylinderGeometry(.008, .008, d.length(), 3); g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()))); wires.push(at(g, (p.x + q.x)/2, (p.y + q.y)/2, (p.z + q.z)/2)); } if (i && i < n) bulb(q.x, q.y - .05, q.z); p = q; } };

function build(){ built = true;
  /* the tree: five tiers with a wavy, snow-dusted edge */
  const green = [], snow = [], {x: X, z: Z} = TREE, tier = (y, h, r, k, dust) => { const nu = 44, nv = 5, p = [], uv = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = dust ? .9 + .13*j/nv : j/nv, a = i/nu*6.2832, wave = Math.sin(a*11 + k*1.7), q = r*Math.pow(v, 1.12)*(1 + .1*wave*v*v) + (dust ? .02 : 0); p.push(X + Math.cos(a)*q, y + h*(1 - v) - (.16 - .11*wave)*v*v*v + (dust ? .025 : 0), Z + Math.sin(a)*q); uv.push(i/nu*6, v); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j*(nu + 1) + i, b = a + nu + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const T = [[1.05, 1.9, 2.25], [2.05, 1.75, 1.9], [3.0, 1.6, 1.52], [3.9, 1.45, 1.13], [4.75, 1.3, .74]];
  T.forEach(([y, h, r], k) => { green.push(tier(y, h, r, k)); snow.push(tier(y, h, r, k, true)); });
  const two = c => new THREE.MeshLambertMaterial({color: c, side: THREE.DoubleSide});
  many(green, two(0x1f6b3a), true); many(snow, two(0xf4f8fb));
  add(G, new THREE.CylinderGeometry(.2, .28, 1.3, 10), M(0x6b4326), X, .65, Z); add(G, new THREE.CylinderGeometry(.62, .48, .5, 16), M(0xb8322a), X, .25, Z);
  const gold = M(0xe2a72e), ball = [[], [], []], marigold = [];
  T.forEach(([y, h, r], k) => { const n = 11 - k*2; for (let i = 0; i < n; i++) { const a = (i + .5*k)/n*6.2832; ball[(i + k) % 3].push(at(new THREE.SphereGeometry(.12, 10, 8), X + Math.cos(a)*r*1.0, y - .12, Z + Math.sin(a)*r*1.0)); }
    const m = Math.round(r*30); for (let i = 0; i < m; i++) { const a = i/m*6.2832, v = .62, q = r*Math.pow(v, 1.12) + .07; marigold.push(at(new THREE.SphereGeometry(.062, 6, 4), X + Math.cos(a)*q, y + h*(1 - v) - .1 + .07*Math.sin(a*6), Z + Math.sin(a)*q)); }
    const b = Math.round(r*11); for (let i = 0; i < b; i++) { const a = (i + .3*k)/b*6.2832, v = .84, q = r*Math.pow(v, 1.12) + .1; bulb(X + Math.cos(a)*q, y + h*(1 - v) - .06, Z + Math.sin(a)*q); } });
  many(ball[0], M(0xd8262c)); many(ball[1], gold); many(ball[2], M(0x2f7fd0)); many(marigold, M(0xf29b1d));
  const top = add(G, star3(.42), new THREE.MeshBasicMaterial({color: 0xffd65a}), X, 6.42, Z, false); lanterns.push({m: top, s: .6}); glowAt(G, X, 6.42, Z, 2.4, 0xffd27a);
  // presents
  const box = [[], [], [], []], rib = []; [[1.5, 1.3, .62, 0], [.4, 2.0, .5, 1], [-.9, 1.75, .7, 2], [-1.9, .8, .46, 3], [2.05, .2, .48, 1], [-.2, 2.45, .34, 3], [2.0, -.75, .56, 2], [1.0, 2.3, .3, 0]].forEach(([dx, dz, s, c], i) => { const h = s*(.7 + (i % 3)*.15), r = i*.7, put = g => at(g.rotateY(r), X + dx, 0, Z + dz);
    box[c].push(put(at(new THREE.BoxGeometry(s, h, s), 0, h/2, 0))); rib.push(put(at(new THREE.BoxGeometry(s*1.02, h*1.02, s*.16), 0, h/2, 0)), put(at(new THREE.BoxGeometry(s*.16, h*1.02, s*1.02), 0, h/2, 0)));
    for (const q of [-1, 1]) rib.push(put(at(new THREE.TorusGeometry(s*.13, s*.04, 6, 12).rotateY(q*.7), q*s*.13, h + s*.1, 0))); });
  [0xc8262e, 0x2a8a52, 0x7a3fa0, 0x2f7fd0].forEach((c, i) => many(box[i], M(c), true)); many(rib, gold);
  col(X, Z, 2.1);
  /* four striped poles with star lanterns beside the main path; nothing hangs across the view */
  const sc = document.createElement('canvas'); sc.width = sc.height = 32; const sg = sc.getContext('2d'); sg.fillStyle = '#fbf6f0'; sg.fillRect(0, 0, 32, 32); sg.fillStyle = '#d3252c'; for (const o of [-32, 0, 32]) { sg.beginPath(); sg.moveTo(o, 0); sg.lineTo(o + 16, 0); sg.lineTo(o + 48, 32); sg.lineTo(o + 32, 32); sg.fill(); }
  const stripe = new THREE.CanvasTexture(sc); stripe.wrapS = stripe.wrapT = THREE.RepeatWrapping; stripe.repeat.set(1, 9);
  const poles = [], hooks = [], cols = [0xffb02e, 0xff5a4a, 0xffe07a, 0xff7ac0]; let li = 0;
  for (const s of [-1, 1]) POLES.forEach((z, i) => { const x = s*ZX; poles.push(at(new THREE.CylinderGeometry(.075, .075, 3.1, 10), x, 1.55, z)); hooks.push(at(new THREE.TorusGeometry(.28, .075, 8, 14, Math.PI), x - s*.28, 3.1, z), at(new THREE.SphereGeometry(.075, 8, 6), x - s*.56, 3.1, z)); col(x, z, .16);
    const g = new THREE.Group(); g.position.set(x - s*.56, 2.98, z); G.add(g); const m = add(g, star3(.3), new THREE.MeshBasicMaterial({color: cols[li % 4]}), 0, -.34, 0, false); lanterns.push({m, g, s: li % 2 ? .5 : -.4, ph: li}); glowAt(g, 0, -.34, 0, .65, cols[li++ % 4]); });
  many(poles, new THREE.MeshLambertMaterial({map: stripe}), true); many(hooks, M(0xd3252c));
  /* stalls: lights and wreaths; the ones next to Linga Bhairavi and Nandi stay as they are */
  const leaf = [], berry = []; STALLS.forEach(st => { if (st.id === 'offer' || st.id === 'mom') return; const w = (x, y, z) => { const q = stallW(st, x, z); return [q.x, y, q.z]; };
    for (let i = 0; i < 4; i++) wire(w(-1.6 + i*.8, 2.66, 1.1), w(-.8 + i*.8, 2.66, 1.1), .14, 4);
    for (const s of [-1, 1]) { const p = w(s*1.62, 2.95, 1.05), t = new THREE.TorusGeometry(.24, .08, 7, 18).rotateY(st.ry); leaf.push(at(t, ...p)); for (let k = 0; k < 6; k++) { const a = k/6*6.2832, q = w(s*1.62 + Math.cos(a)*.24, 2.95 + Math.sin(a)*.24, 1.14); berry.push(at(new THREE.SphereGeometry(.045, 7, 5), ...q)); } } });
  many(leaf, M(0x1f6b3a)); many(berry, M(0xd8262c)); many(wires, M(0x24402c));
  /* the bullock cart wears a green garland with red baubles */
  cartG = new THREE.Group(); cart.g.add(cartG); const cl = [], cb = []; for (const z of [.7, -1.4]) for (let i = 0; i <= 16; i++) { const a = i/16*Math.PI; (i % 4 === 2 ? cb : cl).push(at(new THREE.SphereGeometry(i % 4 === 2 ? .11 : .12, 12, 8), Math.cos(a)*1.14, 1.6 + Math.sin(a)*1.6, z)); }
  add(cartG, NATURE.merge(cl), M(0x1f6b3a), 0, 0, 0, false); add(cartG, NATURE.merge(cb), M(0xd8262c), 0, 0, 0, false);
  /* all the little bulbs in one draw, with one soft halo each */
  bulbM = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 6, 5), new THREE.MeshBasicMaterial({color: 0xffffff}), bulbs.length); bulbM.frustumCulled = false; const mt = new THREE.Matrix4(), c = new THREE.Color(), pos = [], cc = [];
  bulbs.forEach((b, i) => { bulbM.setMatrixAt(i, mt.makeTranslation(b[0], b[1], b[2])); c.setHex(BULB[i % 5]); bulbM.setColorAt(i, c); pos.push(...b); cc.push(c.r, c.g, c.b); }); G.add(bulbM);
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); haloM = new THREE.Points(hg, new THREE.PointsMaterial({size: .5, map: soft, vertexColors: true, transparent: true, opacity: .25, depthWrite: false, blending: THREE.AdditiveBlending})); haloM.frustumCulled = false; G.add(haloM);
}

/* light snowfall that stays around the camera; it melts before it lands, so the ground keeps its colour */
const NS = 420, BX = 26, BY = 11, flakes = new Float32Array(NS*3), drift = [...Array(NS)].map(() => [rand(.45, .95), rand(0, 6.28), rand(.2, .5)]); for (let i = 0; i < NS; i++) { flakes[i*3] = rand(0, BX); flakes[i*3 + 1] = rand(0, BY); flakes[i*3 + 2] = rand(0, BX); }
const sG = new THREE.BufferGeometry(); sG.setAttribute('position', new THREE.BufferAttribute(flakes, 3)); const snow = new THREE.Points(sG, new THREE.PointsMaterial({size: .1, map: soft, color: 0xffffff, transparent: true, opacity: .95, depthWrite: false})); snow.frustumCulled = false; snow.visible = false; scene.add(snow);
const under = p => zone === 'dhyana' || p.x < -1000 || (p.x > BH.x - 10 && p.x < BH.x + 11 && Math.abs(p.z - BH.z) < 7) || (Math.abs(p.x - B.x) < 7 && Math.abs(p.z - B.z) < 7);
function snowTick(dt, t){ const c = camera.position, on = started && !under(player.a.g.position) && !calm(); snow.visible = on; if (!on) return;
  const n = REAL.q < 1 ? 160 : REAL.q < 2 ? 280 : NS; sG.setDrawRange(0, n); const m = (v, s) => ((v % s) + s) % s;
  for (let i = 0; i < n; i++) { const d = drift[i], k = i*3; flakes[k] = c.x - BX/2 + m(flakes[k] + Math.sin(t*d[2] + d[1])*d[2]*dt - c.x + BX/2, BX); flakes[k + 1] = c.y - 5 + m(flakes[k + 1] - d[0]*dt - c.y + 5, BY); flakes[k + 2] = c.z - BX/2 + m(flakes[k + 2] + Math.cos(t*d[2]*.8 + d[1])*d[2]*dt - c.z + BX/2, BX); }
  sG.attributes.position.needsUpdate = true; }

/* Santa hats: some of the pilgrims and the stall volunteers. A hat comes off inside a sacred place and goes back on outside */
const holy = p => p.x > -1000 && p.x < 1000 && (FEEL.quiet(p) || inKundArea(p) || Math.hypot(p.x - KBH.x, p.z - KBH.z) < 7 || Math.hypot(p.x - NAGA.x, p.z - NAGA.z) < 7 || Math.hypot(p.x - N.x, p.z - N.z) < 5.5 || Math.hypot(p.x - YH.x, p.z - YH.z) < 9);
const wearers = [];
function hats(on){ if (on && !wearers.length) { npcs.forEach((n, i) => { if (i % 5 < 2 && !n.a.kind.acc) wearers.push(n.a); }); STALLS.forEach(s => { if (s.id !== 'offer' && s.volunteer) wearers.push(s.volunteer); }); }
  for (const a of wearers) a.setAcc(on && !holy(a.g.position) ? 9 : 0);
  if (save.acc === 9 && player.a) { player.a.setAcc(holy(player.a.g.position) ? 0 : 9); } }

/* a short bell tune near the tree, once a visit ("Jingle Bells", J. Pierpont, 1857, public domain) */
let sung = false; function bells(){ const q = .24; let t = 0; for (const [f, d] of [[659, 1], [659, 1], [659, 2], [659, 1], [659, 1], [659, 2], [659, 1], [784, 1], [523, 1.5], [587, .5], [659, 4]]) { Sound.tone(f*2, f*2, .5 + d*.1, .035, 'sine', t); Sound.tone(f*4, f*4, .25, .012, 'sine', t); t += d*q; } }
const greet = () => { const d = __drops.localDate().slice(5); return d >= '12-28' || d < '02' ? tr('Happy New Year! 🎆') : tr('Merry Christmas! 🎄'); };

/* the start screen: a few flakes and a greeting */
function startScreen(on){ const st = $('#start'); let el = $('#xmSnow'); if (!on) { if (el) el.remove(); ['#xmHi', '#xmSn'].forEach(q => { const c = $(q); if (c) c.remove(); }); return; }
  if (!el && !calm()) { el = document.createElement('div'); el.id = 'xmSnow'; el.setAttribute('aria-hidden', 'true'); for (let i = 0; i < 26; i++) { const s = document.createElement('i'); s.style.left = rand(0, 100) + '%'; s.style.animationDuration = rand(7, 15) + 's'; s.style.animationDelay = -rand(0, 15) + 's'; const w = rand(3, 8); s.style.width = s.style.height = w + 'px'; el.appendChild(s); } st.appendChild(el); }
  let hi = $('#xmHi'); if (!hi) { hi = document.createElement('p'); hi.id = 'xmHi'; $('#startForm h1').after(hi); } hi.textContent = greet();
  let sn = $('#xmSn'); if (!sn) { sn = document.createElement('p'); sn.id = 'xmSn'; sn.dir = 'auto'; hi.after(sn); } const line = `🎅 ${tr('Santa is lost!')} ${tr('A cow ate his map.')}`; if (sn.textContent !== line) sn.textContent = line; }

let on = null, secT = 0, twT = 0; const tc = new THREE.Color();
function check(){ const now = XMAS(); if (now !== on) { on = now; if (on && !built) build(); G.visible = on; if (cartG) cartG.visible = on; if (!on) { snow.visible = false; hats(false); } renderAcc(); }
  if (!started) startScreen(on); else if ($('#xmSnow')) $('#xmSnow').remove(); }
window.__xmasTick = (dt, t) => { if ((secT -= dt) <= 0) { secT = .5; check(); if (on) hats(true); if (on && started && !sung) { const p = player.a.g.position; if (Math.hypot(p.x - TREE.x, p.z - TREE.z) < 7) { sung = true; bells(); toast(greet()); } } }
  if (!on) return; snowTick(dt, t); const still = calm();
  for (const l of lanterns) { l.m.rotation.y = still ? 0 : t*l.s; if (l.g) l.g.rotation.z = still ? 0 : Math.sin(t*1.1 + l.ph)*.07; }
  if ((twT -= dt) <= 0 && bulbM) { twT = .16; const a = haloM.geometry.attributes.color; for (let i = 0; i < bulbs.length; i++) { const k = still ? .9 : .5 + .5*Math.sin(t*2.6 + i*2.1); tc.setHex(BULB[i % 5]); a.setXYZ(i, tc.r*k, tc.g*k, tc.b*k); tc.multiplyScalar(.5 + .5*k); bulbM.setColorAt(i, tc); } a.needsUpdate = true; bulbM.instanceColor.needsUpdate = true; haloM.material.opacity = REAL.s.w ? .22 : .6; } };
check(); window.__xmas = {on: () => on, G, TREE, holy, wearers, bells, snow};
})();
