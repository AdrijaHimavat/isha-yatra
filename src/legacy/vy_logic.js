/* ---------- v33: Velliangiri Yatra (adventure) + coin economy ---------- */
(() => { const T = __I18N__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
// grandfather what people wear now, before the new locks
if (!save.grand2) { const o = Array.isArray(save.owned) ? save.owned.slice() : [];
  if (PRICE.cloth[save.cloth] && !o.includes('cloth' + save.cloth)) o.push('cloth' + save.cloth);
  if (save.acc && PRICE.acc[save.acc] && !o.includes('acc' + save.acc)) o.push('acc' + save.acc);
  if (save.divine && !o.includes('div' + save.gender)) o.push('div' + save.gender);
  save.owned = o; save.grand2 = 1; persist(); syncSeg(); }

const VY = (() => {
  const VX = 1500, VZ = 0, HILLS = 7, SEG = 200, LEN = HILLS*SEG;
  const RISE = [16, 22, 28, 12, 30, 24, 36];
  const E_ = x => x < 0 ? 0 : x > 1 ? 1 : x*x*(3 - 2*x);
  const landS = k => k*SEG + .9*SEG;            // centre of the landing at the end of hill k (0..6)
  const CAMP = 3, RESTS = [1, 3, 5], SUMMIT = 6, BASE_S = 14;
  // ---------- the trail: one sample per metre ----------
  const S = []; { let x = VX, z = VZ, h = 0, base = 0;
    for (let i = 0; i <= LEN; i++) {
      const hill = Math.min(HILLS - 1, Math.floor(i/SEG)), u = (i - hill*SEG)/SEG;
      if (i && i % SEG === 0) base += RISE[hill - 1];
      const y = base + RISE[hill]*E_(Math.min(1, u/.78));
      let w = 2.4; const lu = Math.abs(u - .9); if (lu < .1) w = 2.4 + 6.6*E_((.1 - lu)/.06);
      if (i < 34) w = Math.max(w, 9 - Math.max(0, i - 24)*.66);
      if (i > LEN - 22) w = Math.max(w, 9);
      S.push({x, z, y, h, tx: Math.sin(h), tz: Math.cos(h), w, hill, u});
      h += .0085*Math.sin(i/41 + 1.3) + .0055*Math.sin(i/83 + .4) + .002;
      x += Math.sin(h); z += Math.cos(h);
    } }
  // grid lookup of samples
  const CELL = 6, grid = new Map(), key = (x, z) => Math.floor(x/CELL) + ',' + Math.floor(z/CELL);
  S.forEach((p, i) => { const k = key(p.x, p.z); (grid.get(k) || grid.set(k, []).get(k)).push(i); });
  function nearest(x, z){
    const cx = Math.floor(x/CELL), cz = Math.floor(z/CELL); let bi = -1, bd = 1e9;
    for (let r = 1; r <= 8 && bi < 0; r += 3) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const L = grid.get((cx + a) + ',' + (cz + b)); if (!L) continue;
      for (const i of L) { const p = S[i], d = (p.x - x)**2 + (p.z - z)**2; if (d < bd) { bd = d; bi = i; } } }
    if (bi < 0) return null;
    const p = S[bi], dx = x - p.x, dz = z - p.z, along = dx*p.tx + dz*p.tz, side = dx*p.tz - dz*p.tx;   // side > 0 = right of the trail
    return {i: bi, p, sf: Math.max(0, Math.min(LEN, bi + along)), d: side};
  }
  const noise = (i, d) => (Math.sin(i*.11 + d*.23)*1.4 + Math.sin(i*.037 - d*.11)*2.2);
  function crossY(i, d){ const p = S[Math.max(0, Math.min(LEN, Math.round(i)))], a = Math.abs(d);
    if (a <= p.w) return p.y;
    const e = a - p.w, soft = p.w > 3 ? .45 : 1, n = noise(i, d)*Math.min(1, Math.max(0, e - 5)/6), g = Math.min(e, 5), f = Math.max(0, e - 5);
    return d < 0 ? p.y + g*.16 + f*(.55 + .2*Math.sin(i*.02))*soft + n : p.y - g*.1 - f*.32*soft + n*.5; }
  function yAt(x, z){ const q = nearest(x, z); if (!q) return 0; const i0 = Math.floor(q.sf), f = q.sf - i0, a = S[i0], b = S[Math.min(LEN, i0 + 1)];
    if (Math.abs(q.d) <= q.p.w) return a.y + (b.y - a.y)*f; return crossY(q.sf, q.d); }
  const at = (s, d = 0) => { const p = S[Math.max(0, Math.min(LEN, Math.round(s)))]; return {x: p.x + p.tz*d, z: p.z - p.tx*d, y: crossY(s, d), h: p.h}; };
  return {VX, VZ, HILLS, SEG, LEN, RISE, S, nearest, crossY, yAt, at, landS, CAMP, RESTS, SUMMIT, BASE_S};
})();
window.__vyH = (x, z) => VY.yAt(x, z);
window.__vyResolve = p => { const q = VY.nearest(p.x, p.z); if (!q) return;
  const w = q.p.w + 4.6; if (Math.abs(q.d) > w) { const k = Math.sign(q.d)*w; p.x = q.p.x + q.p.tz*k; p.z = q.p.z - q.p.tx*k; }
  if (q.sf <= 0 && q.i === 0) { const b = VY.at(2); p.x = b.x; p.z = b.z; } };

/* ---------- the mountain's landscape ---------- */
(() => {
  const {S, LEN, crossY} = VY;
  const PATH = [0x8a7a68, 0x8b6b4a, 0x7d7468, 0x8f7552, 0x6f5d48, 0x9a7a52, 0x857c72];   // stone steps, bamboo, rocky ridge, camp meadow, misty forest, grassland, summit rocks
  const BANK = [0x5f8a3a, 0x4f8a35, 0x7a7a5c, 0x6f9a40, 0x3f6a3a, 0x8a9a4a, 0x7f7f72];
  const col = c => new THREE.Color(c);
  const pos = [], clr = [], idx = []; let rows = 0, ncol = 0;
  for (let i = 0; i <= LEN; i += 2) {
    const p = S[i], w = p.w, o3 = Math.max(40, w + 32), o2 = Math.max(26, w + 20), o1 = Math.max(16, w + 11), offs = [-o3, -o2, -o1, -(w + 7), -(w + 5), -(w + 3.2), -(w + 1.5), -(w + .7), -w, -w*.5, 0, w*.5, w, w + .7, w + 1.5, w + 3.2, w + 5, w + 7, o1, o2, o3];
    ncol = offs.length;
    for (const o of offs) { const y = crossY(i, o), x = p.x + p.tz*o, z = p.z - p.tx*o; pos.push(x, Math.abs(o) <= w ? y + .02 : y, z);
      const onPath = Math.abs(o) <= w + .01, base = col(onPath ? PATH[p.hill] : BANK[p.hill]); if (!onPath && Math.abs(o) <= w + 5.1) base.lerp(col(0x7fae4a), .35);
      const v = onPath ? (.92 + .08*Math.sin(i*1.7 + o)) : (.82 + .18*Math.sin(i*.31 + o*.7)) * (Math.abs(o) > 20 ? .82 : 1);
      clr.push(base.r*v, base.g*v, base.b*v); }
    rows++;
  }
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < ncol - 1; c++) { const a = r*ncol + c, b = a + 1, d = a + ncol, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(clr, 3)); g.setIndex(idx); g.computeVertexNormals();
  const ground = new THREE.Mesh(g, new THREE.MeshLambertMaterial({vertexColors: true})); ground.receiveShadow = true; scene.add(ground); camBlockers.push(ground);
  // trees, bamboo and rocks (instanced)
  const dummy = new THREE.Object3D(), place_ = (im, list) => { list.forEach((m, k) => { dummy.position.set(m[0], m[1], m[2]); dummy.rotation.set(0, m[4] || 0, 0); dummy.scale.set(m[3], m[3]*(m[5] || 1), m[3]); dummy.updateMatrix(); im.setMatrixAt(k, dummy.matrix); }); im.castShadow = true; scene.add(im); };
  let seed = 3; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
  const trees = [], pines = [], bamboo = [], rocks = [];
  for (let i = 0; i < 1400; i++) { const sI = rnd()*LEN, side = rnd() < .5 ? -1 : 1, o = side*(S[Math.round(sI)].w + 6.5 + rnd()*31), a = VY.at(sI, o), hill = S[Math.round(sI)].hill, sc = .7 + rnd()*.8;
    if (hill === 1 && rnd() < .75) bamboo.push([a.x, a.y, a.z, sc, rnd()*6]);
    else if (hill === 4 || hill === 6) (rnd() < .6 ? pines : rocks).push([a.x, a.y, a.z, sc*(hill === 6 ? .8 : 1), rnd()*6]);
    else if (hill === 2) (rnd() < .55 ? rocks : trees).push([a.x, a.y, a.z, sc, rnd()*6]);
    else if (hill === 3 || hill === 5) (rnd() < .3 ? trees : rocks).push([a.x, a.y, a.z, sc*.8, rnd()*6]);
    else trees.push([a.x, a.y, a.z, sc, rnd()*6]); }
  const trunk = new THREE.CylinderGeometry(.12, .2, 3, 6); trunk.translate(0, 1.5, 0);
  const crown = new THREE.IcosahedronGeometry(1.5, 0); crown.translate(0, 3.6, 0);
  const pine = new THREE.ConeGeometry(1.2, 4.2, 7); pine.translate(0, 2.6, 0);
  const bam = new THREE.CylinderGeometry(.06, .07, 6, 5); bam.translate(0, 3, 0);
  const rock = new THREE.DodecahedronGeometry(.8, 0); rock.translate(0, .3, 0);
  [[trunk, 0x6b4a2e, trees], [crown, 0x3f7a35, trees], [trunk, 0x5a3e28, pines], [pine, 0x2f5a35, pines], [bam, 0x8aa84a, bamboo], [rock, 0x8a857c, rocks]].forEach(([geo, c, L]) => {
    if (!L.length) return; place_(new THREE.InstancedMesh(geo, M(c), L.length), L); });
  // bamboo clumps: three stems per spot
  const bam2 = new THREE.InstancedMesh(bam, M(0x7a9a40), bamboo.length*2); place_(bam2, bamboo.flatMap(b => [[b[0] + .4, b[1], b[2] + .2, b[3]*.9, b[4]], [b[0] - .3, b[1], b[2] - .3, b[3]*.8, b[4]]]));
  // distant ridges for a skyline
  const ridgeM = new THREE.MeshLambertMaterial({color: 0x6f86a0});
  // ridges only where no part of the trail is near (they used to stand on the path and block the view)
  const far = (x, z, rad) => { for (let i = 0; i <= LEN; i += 8) { const p = S[i]; if (Math.hypot(p.x - x, p.z - z) < rad + 70) return false; } return true; };
  let placed = 0; for (let k = 0; k < 400 && placed < 30; k++) { const i = Math.floor(rnd()*LEN), p = S[i], side = rnd() < .5 ? -1 : 1, off = 160 + rnd()*160, rad = 45 + rnd()*45;
    const x = p.x + p.tz*off*side, z = p.z - p.tx*off*side; if (!far(x, z, rad)) continue;
    const m = new THREE.Mesh(new THREE.ConeGeometry(rad, 80 + rnd()*90, 6), ridgeM); m.position.set(x, p.y + 10 + rnd()*20, z); scene.add(m); placed++; }
})();

/* ---------- places on the mountain ---------- */
const VYP = (() => {
  const {at, landS, LEN, CAMP, RESTS, SUMMIT, BASE_S} = VY, G = [];
  const grp = (s, d, faceTrail = true) => { const a = at(s, d), g = new THREE.Group(); g.position.set(a.x, a.y, a.z); g.rotation.y = faceTrail ? a.h + (d > 0 ? -Math.PI/2 : Math.PI/2) : a.h; scene.add(g); return g; };
  const wood = M(0x7a5532), stone = M(0x9a9286), roofM = M(0x8a3b22);
  // base camp: the bus, a shop, a volunteer, a gate
  const base = at(BASE_S);
  const bus = (() => { const g = new THREE.Group(); scene.add(g);
    add(g, new THREE.BoxGeometry(2.5, 1.2, 7.2), M(0xf2c14e), 0, .9, 0); add(g, new THREE.BoxGeometry(2.52, .9, 7.22), M(0xf4efe6), 0, 1.95, 0);
    add(g, new THREE.BoxGeometry(2.56, .55, 6.2), M(0x2c4a6a), 0, 2.0, -.2, false); add(g, new THREE.BoxGeometry(2.55, .12, 7.25), M(0xc0392b), 0, 1.45, 0, false);
    [[-1.2, -2.4], [1.2, -2.4], [-1.2, 2.4], [1.2, 2.4]].forEach(([x, z]) => { const w = add(g, new THREE.CylinderGeometry(.45, .45, .3, 14), M(0x1c1c1c), x, .45, z); w.rotation.z = Math.PI/2; });
    add(g, new THREE.BoxGeometry(2.2, .5, .06), M(0xfff6e0), 0, 2.15, 3.62, false); return g; })();
  { const a = at(BASE_S - 6, 6.2); bus.position.set(a.x, a.y, a.z); bus.rotation.y = a.h; }
  const shop = grp(BASE_S + 2, -6.3);
  add(shop, new THREE.BoxGeometry(2.6, .9, .9), wood, 0, .45, 0); [[-1.2, -.4], [1.2, -.4], [-1.2, .4], [1.2, .4]].forEach(([x, z]) => add(shop, new THREE.CylinderGeometry(.05, .05, 2.3, 6), wood, x, 1.15, z));
  add(shop, new THREE.BoxGeometry(3, .1, 1.5), M(0x2f7d3a), 0, 2.35, 0);
  for (let i = 0; i < 6; i++) add(shop, new THREE.CylinderGeometry(.07, .07, .3, 8), M(0x6fb7e6), -1 + i*.18, 1.05, -.15, false);
  for (let i = 0; i < 4; i++) add(shop, new THREE.BoxGeometry(.22, .06, .3), M([0xe5862c, 0xc0392b, 0x2f7d3a, 0xf2c14e][i]), .3 + i*.26, .95, .1, false);
  boardSign(shop, 'Base camp shop', '#2f6b2a', 0, 2.8, .2, 0, 2.6, .5);
  const vol = makeAvatar({gender: 'm', style: 0, skin: SKINS[2], body: 0xf4efe6, sash: 0x2f7d3a, pant: 0xefe9dc, beard: true});
  { const a = at(BASE_S + 2, -7.4); vol.g.position.set(a.x, a.y, a.z); vol.ry = vol.g.rotation.y = a.h + Math.PI/2; }
  const gate = grp(34, 0, false); [-3.2, 3.2].forEach(x => add(gate, new THREE.BoxGeometry(.5, 4.2, .5), stone, x, 2.1, 0)); add(gate, new THREE.BoxGeometry(7.4, .6, .7), roofM, 0, 4.4, 0);
  boardSign(gate, 'Velliangiri · The Seven Hills', '#6b2a1a', 0, 5.1, 0, 0, 4.6, .7);
  // hill markers
  for (let k = 1; k < 7; k++) { const g = grp(k*VY.SEG + 6, -3.4); add(g, new THREE.BoxGeometry(.9, 1.2, .25), stone, 0, .6, 0); boardSign(g, 'Hill ' + (k + 1), '#5a4a3a', 0, 1.5, .14, 0, 1.4, .4); }
  // rest houses (hills 2, 4, 6): a small mandapam with a volunteer, water pots and a bin
  const rests = RESTS.map(k => { const s = landS(k), g = grp(s, -6.2);
    [[-1.8, -1.4], [1.8, -1.4], [-1.8, 1.4], [1.8, 1.4]].forEach(([x, z]) => add(g, new THREE.BoxGeometry(.3, 2.6, .3), stone, x, 1.3, z));
    const r = add(g, new THREE.ConeGeometry(3.4, 1.3, 4), roofM, 0, 3.2, 0); r.rotation.y = Math.PI/4;
    add(g, new THREE.BoxGeometry(3.4, .25, 2.6), stone, 0, .12, 0);
    for (let i = 0; i < 3; i++) add(g, new THREE.SphereGeometry(.22, 10, 8), M(0xb5653a), -1 + i*.4, .45, -1.0);
    const bin = add(g, new THREE.CylinderGeometry(.3, .3, .8, 12), M(0x2f6fb0), 1.4, .5, -.9);
    boardSign(g, k === CAMP ? 'Camp · Rest house' : 'Rest house', '#6b4a2a', 0, 3.0, 1.45, 0, 2.2, .45);
    const v = makeAvatar({gender: k === 3 ? 'f' : 'm', style: 0, skin: SKINS[1 + (k % 2)], body: 0xf4efe6, sash: 0xf2922e, pant: 0xefe9dc, beard: false});
    const a = at(s, -7.2); v.g.position.set(a.x, a.y, a.z); v.ry = v.g.rotation.y = a.h + Math.PI/2;
    return {k, s, v}; });
  // camp: fire ring and a spot for the tent
  const campS = landS(CAMP) + 4, fire = grp(campS, 4.5);
  for (let i = 0; i < 9; i++) { const a = i/9*Math.PI*2; add(fire, new THREE.DodecahedronGeometry(.18, 0), stone, Math.cos(a)*.55, .1, Math.sin(a)*.55); }
  const fl = makeFlame(fire, 0, .25, 0, 2.2); glowAt(fire, 0, .8, 0, 4, 0xff9a40);
  const tent = grp(campS + 3, 5.6); tent.visible = false;
  { const tg = new THREE.ConeGeometry(1.6, 1.8, 4); const m = add(tent, tg, M(0xe5862c), 0, .9, 0); m.rotation.y = Math.PI/4; m.scale.set(1, 1, 1.4); }
  // springs (hills 2 and 5) and fruit trees
  const springs = [[1, .5], [4, .45]].map(([k, u]) => { const s = k*VY.SEG + u*VY.SEG, g = grp(s, -3.4);
    add(g, new THREE.DodecahedronGeometry(1.1, 0), M(0x7d776e), 0, .6, -.4); const w = add(g, new THREE.CircleGeometry(.9, 18), new THREE.MeshLambertMaterial({color: 0x5fa8d8, transparent: true, opacity: .85}), .2, .05, .5, false); w.rotation.x = -Math.PI/2;
    add(g, new THREE.BoxGeometry(.12, .9, .06), new THREE.MeshLambertMaterial({color: 0x8fd0f0, transparent: true, opacity: .7}), 0, .6, .15, false);
    return {s, d: -3.0}; });
  const fruits = [[0, .55, 3.3], [2, .3, -3.3], [2, .7, 3.3], [4, .7, 3.3], [5, .4, -3.3], [5, .75, 3.3]].map(([k, u, d]) => { const s = k*VY.SEG + u*VY.SEG, g = grp(s, d);
    add(g, new THREE.CylinderGeometry(.12, .16, 2.2, 7), M(0x6b8a3a), 0, 1.1, 0); for (let i = 0; i < 5; i++) { const l = add(g, new THREE.BoxGeometry(.25, .04, 1.3), M(0x4f9a35), 0, 2.2, 0, false); l.rotation.set(.6, i/5*Math.PI*2, 0); l.translateZ(.55); }
    const bunch = add(g, new THREE.SphereGeometry(.22, 8, 6), M(0xf2d23c), .15, 1.6, .1, false); bunch.scale.set(1, 1.4, 1);
    return {s, d: d > 0 ? 2.1 : -2.1, picks: 0, bunch}; });
  // photo spots with a view (hills 3 and 6)
  const photos = [2, 5].map(k => { const s = landS(k) - 6, g = grp(s, 6.6); [-1, 0, 1].forEach(x => add(g, new THREE.CylinderGeometry(.05, .05, 1, 6), wood, x, .5, 0)); add(g, new THREE.BoxGeometry(2.2, .08, .08), wood, 0, 1, 0);
    boardSign(g, '📸 View point', '#2c4a6a', 0, 1.6, 0, 0, 1.8, .4); return {k, s, d: 5.5}; });
  // summit: rocks, the shrine cave with a lamp, flags, a place to sit
  const sumS = LEN - 8, cave = grp(sumS, -7.2);
  add(cave, new THREE.DodecahedronGeometry(3.4, 0), M(0x6e6a64), 0, 2.2, -1.6);
  const arch = add(cave, new THREE.CircleGeometry(1.1, 20, 0, Math.PI), M(0x15120f), 0, .3, .9, false);
  add(cave, new THREE.BoxGeometry(2.4, .2, 1), stone, 0, .1, 1.4); makeFlame(cave, -.6, .35, 1.4, 1.3, M(0xd9a441)); makeFlame(cave, .6, .35, 1.4, 1.3, M(0xd9a441)); glowAt(cave, 0, .9, 1.2, 3, 0xffa050);
  for (let i = 0; i < 9; i++) add(cave, new THREE.PlaneGeometry(.35, .25), new THREE.MeshLambertMaterial({color: [0xc0392b, 0xf2c14e, 0xf4efe6][i % 3], side: THREE.DoubleSide}), -2 + i*.5, 3.6 - Math.abs(i - 4)*.12, 1.2, false);
  boardSign(cave, 'Velliangiri · the seventh hill', '#3a2a1a', 0, 4.4, 1.0, 0, 3.4, .55);
  return {bus, shop, rests, campS, tent, springs, fruits, photos, sumS, base: BASE_S, vol};
})();

/* ---------- the bus stop at the ashram ---------- */
const BUSSTOP = {x: 8.6, z: 27};
(() => { const g = new THREE.Group(); g.position.set(BUSSTOP.x + 2.2, 0, BUSSTOP.z); g.rotation.y = 0; scene.add(g);
  add(g, new THREE.BoxGeometry(2.5, 1.2, 7.2), M(0xf2c14e), 0, .9, 0); add(g, new THREE.BoxGeometry(2.52, .9, 7.22), M(0xf4efe6), 0, 1.95, 0);
  add(g, new THREE.BoxGeometry(2.56, .55, 6.2), M(0x2c4a6a), 0, 2.0, -.2, false); add(g, new THREE.BoxGeometry(2.55, .12, 7.25), M(0xc0392b), 0, 1.45, 0, false);
  [[-1.2, -2.4], [1.2, -2.4], [-1.2, 2.4], [1.2, 2.4]].forEach(([x, z]) => { const w = add(g, new THREE.CylinderGeometry(.45, .45, .3, 14), M(0x1c1c1c), x, .45, z); w.rotation.z = Math.PI/2; });
  col(BUSSTOP.x + 2.2, BUSSTOP.z - 2.4, 1.5); col(BUSSTOP.x + 2.2, BUSSTOP.z, 1.5); col(BUSSTOP.x + 2.2, BUSSTOP.z + 2.4, 1.5);
  const p = new THREE.Group(); p.position.set(BUSSTOP.x - .4, 0, BUSSTOP.z - 3.6); scene.add(p);
  add(p, new THREE.CylinderGeometry(.06, .06, 2.4, 8), M(0x555555), 0, 1.2, 0); boardSign(p, '🚌 Velliangiri Yatra', '#6b2a1a', 0, 2.5, 0, Math.PI/2, 2.6, .5);
})();

/* ---------- state ---------- */
const VYS = (() => { const d = {hill: 0, food: 100, water: 100, items: [], cap: 6, gear: {}, trash: 0, trip: 0, slept: false, taken: [], badges: [], starter: false, tiger: false, monkey: false, photos: [], summit: false, picks: {}, tripN: 0};
  const v = save.vy && typeof save.vy === 'object' ? save.vy : {}; save.vy = Object.assign(d, v);
  ['items', 'taken', 'badges', 'photos'].forEach(k => { if (!Array.isArray(save.vy[k])) save.vy[k] = []; }); if (typeof save.vy.gear !== 'object' || !save.vy.gear) save.vy.gear = {};
  return save.vy; })();
const vyOn = () => player.a.g.position.x > 1000;
const ITEM = {water: {icon: '💧', name: 'Water bottle', food: 0, water: 40}, food: {icon: '🍱', name: 'Food packet', food: 35, water: 0}, banana: {icon: '🍌', name: 'Bananas', food: 20, water: 5}};
const SHOP = [['water', 6], ['food', 8], ['banana', 3]], GEAR = {stick: ['🦯', 'Walking stick', 40], torch: ['🔦', 'Head torch', 60], pack: ['🎒', 'Bigger backpack', 80]};
const BADGE = {summit: ['🏔️', 'Summit'], brave: ['🐯', 'Brave pilgrim'], clean: ['🧹', 'Clean Velliangiri'], generous: ['🍛', 'Generous heart'], treasure: ['💰', 'Treasure of the seventh hill']};
const cap = () => VYS.gear.pack ? 9 : 6;
function badge(k){ if (VYS.badges.includes(k)) return; VYS.badges.push(k); persist(); toast(tr('New badge: {b}', {b: BADGE[k][0] + ' ' + tr(BADGE[k][1])})); Sound.bell(880, .14); }

/* ---------- pickups: coins, gems and trash ---------- */
const PICK = (() => { const L = []; let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
  const gemGeo = new THREE.OctahedronGeometry(.18), gemMat = new THREE.MeshBasicMaterial({color: 0x3fd08a});
  const bottle = new THREE.CylinderGeometry(.06, .07, .3, 8), bottleM = new THREE.MeshLambertMaterial({color: 0x9fd8f0, transparent: true, opacity: .85});
  const wrap = new THREE.BoxGeometry(.22, .02, .14), wrapM = [M(0xd23a3a), M(0xf2c14e), M(0x3a7ad2)];
  for (let s = 44; s < VY.LEN - 24; s += 17) { const d = (Math.floor(s/17) % 2 ? 1 : -1)*1.1; const a = VY.at(s, d), m = new THREE.Mesh(coinGeo, coinMat); m.scale.setScalar(2.2); m.rotation.x = Math.PI/2; m.position.set(a.x, a.y + .55, a.z); scene.add(m); L.push({t: 'coin', v: 1, m, x: a.x, z: a.z, y: a.y + .55}); }
  for (let k = 0; k < 7; k++) { const s = k*VY.SEG + 60 + rnd()*40, a = VY.at(s, rnd()*2 - 1), m = new THREE.Mesh(gemGeo, gemMat); m.position.set(a.x, a.y + .6, a.z); scene.add(m); L.push({t: 'coin', v: 5, m, x: a.x, z: a.z, y: a.y + .6}); }
  for (let k = 0; k < 26; k++) { const s = 40 + rnd()*(VY.LEN - 70), w = VY.S[Math.round(s)].w, d = (rnd() < .5 ? -1 : 1)*(w - .35), a = VY.at(s, d);
    const m = rnd() < .5 ? new THREE.Mesh(bottle, bottleM) : new THREE.Mesh(wrap, pick(wrapM)); m.position.set(a.x, a.y + .08, a.z); m.rotation.set(Math.PI/2*(m.geometry === bottle ? 1 : 0), rnd()*6, 0); scene.add(m); L.push({t: 'trash', m, x: a.x, z: a.z, y: a.y + .08}); }
  L.forEach((p, i) => { p.id = i; p.m.visible = !VYS.taken.includes(i); });
  return L; })();

/* ---------- the clock, sky and fog on the mountain ---------- */
const E_ = x => x < 0 ? 0 : x > 1 ? 1 : x*x*(3 - 2*x);
const NL = new THREE.PointLight(0xffd29a, 0, 11, 1.4); scene.add(NL);
const STARS = (() => { const n = 1400, pos = new Float32Array(n*3); let sd = 7; const r_ = () => (sd = (sd*16807) % 2147483647)/2147483647;
  for (let i = 0; i < n; i++) { const u = r_()*2*Math.PI, v = Math.acos(1 - r_()*.95), R_ = 420; pos[i*3] = Math.sin(v)*Math.cos(u)*R_; pos[i*3 + 1] = Math.cos(v)*R_; pos[i*3 + 2] = Math.sin(v)*Math.sin(u)*R_; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({color: 0xfff6e0, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false});
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = -1; p.visible = false; scene.add(p); return p; })();
const sAt = () => { const q = VY.nearest(player.a.g.position.x, player.a.g.position.z); return q ? q.sf : 0; };
function vyHour(s){ const camp = VY.landS(VY.CAMP);
  if (!VYS.slept) return s <= camp ? 15 + s/camp*4.6 : Math.min(22.5, 19.6 + (s - camp)/(VY.LEN - camp)*2);
  return 5 + Math.max(0, s - camp)/(VY.LEN - camp)*1.4; }
const dark = () => { const h = window.__vyHour; return h != null && (h >= 19.2 || h < 5.4); };
window.__vySpeed = () => { if (!vyOn()) return 1; if (window.__vyLock) return 0; const q = VY.nearest(player.a.g.position.x, player.a.g.position.z); let k = q && q.p.w < 3 ? .85 : 1;
  if (q && Math.abs(q.d) > q.p.w) k *= .8; const h = window.__vyHour; if (h != null && h > 20 && h < 24 && !VYS.gear.torch) k *= .9; if (VYS.gear.stick) k *= 1.08; if (RUN.on) k *= 1.6; return k; };
const RUN = {on: false};

/* ---------- HUD ---------- */
const hud = document.createElement('div'); hud.id = 'vyHud'; hud.hidden = true;
hud.innerHTML = `<div class="vy-top"><span class="vy-hill" id="vyHill"></span><span class="vy-c">🪙<b id="vyTrip">0</b></span><span class="vy-c">🗑️<b id="vyTrash">0</b></span></div><span class="vy-bar"><i>🍎</i><span><b id="vyFood"></b></span></span><span class="vy-bar w"><i>💧</i><span><b id="vyWater"></b></span></span><button type="button" id="vyPackBtn">🎒 <span id="vyPackN"></span></button><div id="vyWarn" hidden></div>`;
const runBtn = document.createElement('button'); runBtn.type = 'button'; runBtn.id = 'vyRun'; runBtn.innerHTML = '🏃'; runBtn.setAttribute('aria-label', 'Run'); document.body.appendChild(runBtn);
runBtn.addEventListener('click', e => { e.stopPropagation(); RUN.on = !RUN.on; runBtn.classList.toggle('on', RUN.on); toast(RUN.on ? '🏃 ' + tr('Running! Faster, but you get hungry and thirsty quicker') : '🚶 ' + tr('Walking')); });
const cap_ = document.createElement('div'); cap_.id = 'vyCap'; cap_.hidden = true; document.body.appendChild(cap_);
document.body.appendChild(hud);
const pack = document.createElement('div'); pack.id = 'vyPack'; pack.hidden = true; document.body.appendChild(pack);
const tig = document.createElement('div'); tig.id = 'vyTiger'; tig.hidden = true;
tig.innerHTML = `<div class="vt-title" data-k="t"></div><div class="vt-ring"><i id="vtShrink"></i><b id="vtTarget"></b></div><div class="vt-dots" id="vtDots"></div><button type="button" id="vtBtn"></button><div class="vt-hint" id="vtHint"></div>`;
document.body.appendChild(tig);
const sleepOv = document.createElement('div'); sleepOv.id = 'vySleep'; sleepOv.hidden = true; document.body.appendChild(sleepOv);
function hudRender(){
  const q = VY.nearest(player.a.g.position.x, player.a.g.position.z), hill = q ? q.p.hill + 1 : 1;
  $('#vyHill').textContent = '⛰️' + hill + '/7'; $('#vyTrip').textContent = VYS.trip; $('#vyTrash').textContent = VYS.trash;
  const f = $('#vyFood'), w = $('#vyWater'); f.style.width = VYS.food + '%'; w.style.width = VYS.water + '%';
  f.parentNode.classList.toggle('low', VYS.food < 20); w.parentNode.classList.toggle('low', VYS.water < 20);
  $('#vyPackN').textContent = VYS.items.length + '/' + cap();
}
function packRender(){
  const n = k => VYS.items.filter(x => x === k).length;
  pack.innerHTML = `<div class="dn-card"><h2>🎒 ${tr('Backpack')}</h2>
    <div class="vp-items">${Object.keys(ITEM).map(k => `<button type="button" data-use="${k}" ${n(k) ? '' : 'disabled'}>${ITEM[k].icon} ${tr(ITEM[k].name)} <b>×${n(k)}</b></button>`).join('')}</div>
    <p class="fine">${tr('Tap an item to eat or drink it.')} · ${VYS.items.length}/${cap()}</p>
    <h3>${tr('Gear')}</h3><div class="vp-items">${Object.keys(GEAR).map(k => `<span class="vp-gear${VYS.gear[k] ? ' on' : ''}">${GEAR[k][0]} ${tr(GEAR[k][1])}${VYS.gear[k] ? ' ✓' : ''}</span>`).join('')}</div>
    <h3>${tr('Badges')}</h3><div class="vp-items">${VYS.badges.length ? VYS.badges.map(b => `<span class="vp-gear on">${BADGE[b][0]} ${tr(BADGE[b][1])}</span>`).join('') : `<span class="fine">${tr('None yet. Reach the summit, keep the mountain clean, be brave!')}</span>`}</div>
    <button type="button" class="linkbtn" data-close="1">${tr('Close')}</button> <button type="button" class="linkbtn" data-intro="1">ℹ️ ${tr('How it works')}</button></div>`;
}
$('#vyPackBtn').addEventListener('click', e => { e.stopPropagation(); packRender(); pack.hidden = false; });
pack.addEventListener('click', e => { if (e.target.dataset.intro) { pack.hidden = true; return introShow(null); } if (e.target === pack || e.target.dataset.close) { pack.hidden = true; return; }
  const b = e.target.closest('[data-use]'); if (b) { use(b.dataset.use); packRender(); } });
function use(k){ const i = VYS.items.indexOf(k); if (i < 0) return; VYS.items.splice(i, 1); const it = ITEM[k];
  VYS.food = Math.min(100, VYS.food + it.food); VYS.water = Math.min(100, VYS.water + it.water); persist(); hudRender(); Sound.pop();
  timedPose(player.a, k === 'water' ? 'sip' : 'eat', 1.2); toast(it.icon + ' ' + tr(k === 'water' ? 'Ahh, fresh water' : 'Tasty! Energy back')); }
function give(k){ if (VYS.items.length >= cap()) { toast(tr('Your backpack is full 🎒')); return false; } VYS.items.push(k); persist(); hudRender(); return true; }

/* ---------- shop panel (base camp) ---------- */
const shopBox = document.createElement('div'); shopBox.id = 'vyShop'; shopBox.hidden = true; document.body.appendChild(shopBox);
function shopRender(){
  shopBox.innerHTML = `<div class="dn-card"><div class="dr-head"><h2>🛒 ${tr('Base camp shop')}</h2><span class="dr-coins">🪙 ${purse()}</span></div><p class="vy-msg" id="vyShopMsg"></p>
    <div class="vp-items">${SHOP.map(([k, p]) => `<button type="button" data-buy="${k}">${ITEM[k].icon} ${tr(ITEM[k].name)} <b>${p} 🪙</b></button>`).join('')}</div>
    <h3>${tr('Gear')}</h3><div class="vp-items">${Object.keys(GEAR).map(k => `<button type="button" data-gear="${k}" ${VYS.gear[k] ? 'disabled' : ''}>${GEAR[k][0]} ${tr(GEAR[k][1])} <b>${VYS.gear[k] ? '✓' : GEAR[k][2] + ' 🪙'}</b></button>`).join('')}</div>
    <p class="fine">${tr('Walking stick: you get hungry and thirsty more slowly. Head torch: walk safely at night. Bigger backpack: 9 slots.')}</p>
    <button type="button" class="linkbtn" data-close="1">${tr('Close')}</button></div>`;
}
shopBox.addEventListener('click', e => { if (e.target === shopBox || e.target.dataset.close) { shopBox.hidden = true; return; }
  const b = e.target.closest('[data-buy],[data-gear]'); if (!b) return;
  let msg = '';
  if (b.dataset.buy) { const [k, p] = SHOP.find(x => x[0] === b.dataset.buy);
    if (VYS.items.length >= cap()) msg = tr('Your backpack is full 🎒'); else if (!pay(p)) msg = tr('Not enough coins. Pick up coins on the trail or work on the farm 🌱'); else { give(k); msg = ITEM[k].icon + ' ' + tr(ITEM[k].name) + ' ✓'; } }
  else { const k = b.dataset.gear; if (!VYS.gear[k]) { if (!pay(GEAR[k][2])) msg = tr('Not enough coins. Pick up coins on the trail or work on the farm 🌱'); else { VYS.gear[k] = 1; persist(); msg = GEAR[k][0] + ' ' + tr(GEAR[k][1]) + ' ✓'; hudRender(); } } }
  shopRender(); const m = $('#vyShopMsg'); m.textContent = msg; m.classList.toggle('bad', !msg.includes('✓')); });
// coins: what you picked up on the mountain is spent first, then your wallet
const purse = () => (save.coins || 0) + (VYS.trip || 0);
function pay(p){ if (purse() < p) return false; const t = Math.min(VYS.trip, p); VYS.trip -= t; save.coins = (save.coins || 0) - (p - t); persist(); Sound.coin(); hudRender(); refreshUI(); return true; }

/* ---------- intro card ---------- */
const intro = document.createElement('div'); intro.id = 'vyIntro'; intro.hidden = true; document.body.appendChild(intro);
function introShow(then){
  intro.innerHTML = `<div class="dn-card"><h2>⛰️ ${tr('Velliangiri Yatra')}</h2>
    <p>${tr('A walking pilgrimage up the seven hills of the Velliangiri mountains, near the Isha Yoga Center. Take the bus to the foothills and climb to the seventh hill.')}</p>
    <ul class="vy-how">
      <li>🎒 ${tr('Your backpack carries water and food. Watch the 🍎 and 💧 bars: if one runs out, you faint.')}</li>
      <li>🍌 ${tr('Find wild bananas and mountain springs on the way. Buy more at the base camp shop.')}</li>
      <li>🪙 ${tr('Collect coins and pick up trash: hand the trash in at a rest house for coins.')}</li>
      <li>⛺ ${tr('Night falls at the camp on hill 4: pitch your tent and sleep until dawn.')}</li>
      <li>🐯 ${tr('If a tiger blocks the path, stay calm: raise your torch and clap at the right moment to send it away.')}</li>
      <li>🙏 ${tr('At the top, sit in silence by the shrine at sunrise.')}</li>
      <li>💾 ${tr('Progress is saved at every rest house. About 10 minutes to the top.')}</li>
    </ul>
    <p class="fine">${tr('Spend your coins on clothes, garlands and the divine look at the Vastra stall.')}</p>
    <button type="button" class="primary" id="vyIntroGo">${then ? '🚌 ' + tr('Let’s go!') : tr('Close')}</button></div>`;
  intro.hidden = false; intro._then = then; }
intro.addEventListener('click', e => { if (e.target === intro || e.target.id === 'vyIntroGo') { intro.hidden = true; const f = intro._then; intro._then = null; if (f && e.target.id === 'vyIntroGo') f(); } });
ACTIONS.vyIntro = () => introShow(null);

/* ---------- travel: bus there and back ---------- */
let lastHill = -1;
function goMountain(resume){
  fade(() => {
    standUp(); player.path = null; if (player.riding) ACTIONS.getOff();
    const s = resume ? VY.landS(VYS.hill) - 3 : VY.BASE_S + 3, a = VY.at(s, 0);
    player.a.g.position.set(a.x, a.y, a.z); player.a.ry = player.a.g.rotation.y = a.h; cam.yaw = a.h + Math.PI;
    cam.pitch = .12; cam.dist = Math.max(cam.dist, 7.6); document.body.classList.add('vy'); hud.hidden = false; lastHill = -1; hudRender(); refreshUI();
    if (!VYS.starter) { VYS.starter = true; VYS.items.push('water', 'water', 'food', 'food'); persist(); setTimeout(() => toast(tr('A volunteer gives you a starter kit: 2 water bottles and 2 food packets 🎒')), 900); }
  });
}
ACTIONS.vyBus = () => { if (!VYS.introSeen) { VYS.introSeen = 1; persist(); return introShow(() => ACTIONS.vyBus()); }
  toast(tr('🚌 Off to the Velliangiri foothills!')); Sound.bell(660, .1);
  if (VYS.summit || !VYS.hill) newTrip(); goMountain(false);
};
function newTrip(){ GF.forEach(f => f.m.visible = true); if (typeof chestSync === 'function') setTimeout(chestSync, 0); Object.assign(VYS, {ev: {}, gf: [], chest: false, chestSeen: 0, hill: 0, food: Math.max(VYS.food, 80), water: Math.max(VYS.water, 80), trash: 0, trip: 0, slept: false, taken: [], tiger: false, monkey: false, photos: [], summit: false, picks: {}}); VYS.tripN++; PICK.forEach(p => p.m.visible = true); persist(); }
ACTIONS.vyContinue = () => goMountain(true);
ACTIONS.vyHome = () => {
  const coins = VYS.trip; fade(() => {
    standUp(); const P = player.a.g.position; P.set(BUSSTOP.x - 1.2, 0, BUSSTOP.z + 1); player.a.ry = player.a.g.rotation.y = Math.PI; cam.yaw = 0;
    document.body.classList.remove('vy'); hud.hidden = true; pack.hidden = true; shopBox.hidden = true;
    cam.pitch = .26; window.__vyHour = null; sky.position.set(0, 0, 0); applyDayNight(); scene.fog.near = 75; scene.fog.far = 400;
    if (coins > 0) { addCoins(coins); coinBurst(P.x, 1.6, P.z, coins); }
    toast(VYS.summit ? tr('Welcome back from the seventh hill 🙏 +{n} coins', {n: coins}) : tr('Back at the ashram. Your progress is saved at hill {h} · +{n} coins', {h: VYS.hill + 1, n: coins}));
    VYS.trip = 0; if (VYS.summit) { VYS.hill = 0; VYS.summit = false; } persist(); refreshUI();
  });
};
ACTIONS.vyShop = () => { shopRender(); shopBox.hidden = false; };
ACTIONS.vyAnna = () => { if ((save.coins || 0) < 20) return toast(tr('Annadanam needs 20 coins')); save.coins -= 20; persist(); Sound.bell(660, .12);
  toast(tr('🍛 Your offering feeds pilgrims today. Thank you!')); badge('generous'); refreshUI(); };

/* ---------- actions on the mountain ---------- */
let near = null, med = null, faintT = 0;
ACTIONS.vyRest = () => { if (near && near.type === 'rest') { player.path = null; sitOn(null); toast(tr('You rest in the shade. Food and water stay steady while you sit 🙏')); } };
ACTIONS.vyBuyWater = () => { if (VYS.items.length >= cap()) return toast(tr('Your backpack is full 🎒')); if (!pay(6)) return toast(tr('Not enough coins. Pick up coins on the trail or work on the farm 🌱')); give('water'); toast('💧 ' + tr('Water bottle') + ' ✓'); };
ACTIONS.vyBin = () => { if (!VYS.trash) return toast(tr('Pick up trash on the trail, then bring it here')); const n = VYS.trash, c = n*2; VYS.trip += c; VYS.trash = 0;
  VYS.cleaned = (VYS.cleaned || 0) + n; let msg = tr('Thank you for keeping the mountain clean! +{c} coins', {c});
  if (VYS.cleaned >= 20 && !VYS.badges.includes('clean')) { VYS.trip += 20; badge('clean'); msg += ' · +20'; }
  persist(); hudRender(); Sound.coin(); toast('🧹 ' + msg); refreshUI(); };
ACTIONS.vySpring = () => { VYS.water = Math.min(100, VYS.water + 60); persist(); hudRender(); timedPose(player.a, 'sip', 1.2); Sound.pop(); toast('💧 ' + tr('Cool spring water')); };
ACTIONS.vyFill = () => { if (give('water')) { Sound.pop(); toast('💧 ' + tr('Bottle filled')); } };
ACTIONS.vyFruit = () => { const f = near && near.ref; if (!f) return; const k = 'f' + VYS.tripN + ':' + VYP.fruits.indexOf(f); VYS.picks[k] = (VYS.picks[k] || 0) + 1;
  if (VYS.picks[k] > 2) return toast(tr('No more ripe bananas on this tree')); if (!give('banana')) { VYS.food = Math.min(100, VYS.food + 20); hudRender(); toast('🍌 ' + tr('You eat them right away')); } else toast('🍌 ' + tr('Bananas in your backpack')); timedPose(player.a, 'joy', .8); persist(); refreshUI(); };
ACTIONS.vyPhoto = () => { const p = near && near.ref; if (!p || VYS.photos.includes(p.k)) return; VYS.photos.push(p.k); VYS.trip += 5; persist(); hudRender();
  const fl = document.createElement('div'); fl.className = 'vy-flash'; document.body.appendChild(fl); setTimeout(() => fl.remove(), 500); Sound.coin(); toast('📸 ' + tr('What a view! +5 coins')); refreshUI(); };
ACTIONS.vyTent = () => {
  if (!dark()) return toast(tr('It is not night yet. Keep walking while there is light ☀️'));
  fade(() => { VYP.tent.visible = true; standUp(); sleepOv.hidden = false; sleepOv.innerHTML = `<div>⛺ 😴</div><p>${tr('Sleeping under the stars…')}</p>`;
    setTimeout(() => { sleepOv.hidden = true; VYS.slept = true; VYS.food = Math.max(5, VYS.food - 8); VYS.water = Math.max(5, VYS.water - 8); persist(); hudRender(); refreshUI(); toast(tr('Good morning! The sun will rise soon 🌄')); Sound.bell(784, .12); }, 2600); });
};
ACTIONS.vyMeditate = () => { if (VYS.summit) return toast(tr('You have already sat at the summit this trip 🙏')); player.path = null; sitOn(null); med = {t: 0}; toast(tr('Sit in silence for 30 seconds 🙏')); };

/* ---------- the action buttons ---------- */
window.__vyUI = (z, primary, sec, name, info) => {
  const pp = player.a.g.position;
  if (!vyOn()) {
    if (Math.hypot(pp.x - BUSSTOP.x, pp.z - BUSSTOP.z) < 4.5 && !player.riding) {
      const o = {primary: B_('🚌 Velliangiri Yatra · free', 'vyBus'), sec: [], name: tr('Bus stop'), info: tr('A bus to the foothills of the Velliangiri mountains: walk the seven hills, carry water and food, keep the mountain clean.')};
      if (VYS.hill > 0 && !VYS.summit) o.sec.push(B_('🚌 Continue from hill {n}', 'vyBusResume', {n: VYS.hill + 1})); o.sec.push(B_('ℹ️ What is this?', 'vyIntro'));
      return o; }
    if (z === 'bhiksha' && !player.sitting) return {primary, sec: sec.concat([B_('🍛 Annadanam · 20 🪙', 'vyAnna')]), name, info};
    return null; }
  if (player.sitting && !med) return null;
  const o = {primary: B_('Namaskar', 'namaskar'), sec: [B_('Sit', 'sitHere')], name: tr('Velliangiri Hills'), info: tr('Hill {n}/7', {n: (VY.nearest(pp.x, pp.z) || {p: {hill: 0}}).p.hill + 1})};
  const n = near;
  if (!n) return o;
  if (n.type === 'base') { o.name = tr('Base camp'); o.info = tr('Buy water and food, then start the climb. Keep the mountain clean!');
    o.primary = B_('🛒 Shop', 'vyShop'); o.sec = [B_('ℹ️ What is this?', 'vyIntro'), B_('🚌 Back to Isha', 'vyHome')]; if (VYS.hill > 0 && !VYS.summit) o.sec.unshift(B_('🚙 Jeep to hill {n}', 'vyContinue', {n: VYS.hill + 1})); }
  if (n.type === 'rest') { o.name = n.ref.k === VY.CAMP ? tr('Camp · Rest house') : tr('Rest house'); o.info = tr('Rest, buy water, hand in the trash you collected. Progress saved here.');
    o.primary = B_('🧘 Sit & rest', 'vyRest'); o.sec = [B_('💧 Buy water · 6 🪙', 'vyBuyWater'), B_('🗑️ Hand in trash ({n})', 'vyBin', {n: VYS.trash}), B_('🚌 Back to Isha', 'vyHome')]; }
  if (n.type === 'camp') { o.name = tr('Camp'); o.info = dark() ? tr('Night has fallen. Pitch your tent and sleep until dawn.') : tr('A meadow for the night. Rest here when it gets dark.');
    o.primary = B_('⛺ Pitch your tent & sleep', 'vyTent'); }
  if (n.type === 'spring') { o.name = tr('Mountain spring'); o.info = tr('Clear water from the rocks'); o.primary = B_('💧 Drink', 'vySpring'); o.sec = [B_('🍶 Fill a bottle', 'vyFill')]; }
  if (n.type === 'fruit') { o.name = tr('Wild banana plant'); o.info = tr('Ripe bananas: food for the climb'); o.primary = B_('🍌 Pick bananas', 'vyFruit'); }
  if (n.type === 'photo') { o.name = tr('View point'); o.info = tr('The valley and the hills below'); o.primary = B_('📸 Take a photo', 'vyPhoto'); }
  if (n.type === 'chai') { o.name = tr('Chai stall'); o.info = tr('Hot tea for tired legs'); o.primary = B_('☕ Chai · 4 🪙', 'vyChai'); }
  if (n.type === 'summit') { o.name = tr('The seventh hill'); o.info = tr('The summit. Sit in silence by the shrine at sunrise.');
    o.primary = med ? B_('Stand up', 'stand') : B_('🙏 Sit in silence', 'vyMeditate'); o.sec = VYS.summit ? [B_('🚌 Back to Isha', 'vyHome')] : [];
    if (n.ref && n.ref.s === 'chest' && !med) { o.sec = [o.primary, ...o.sec]; o.primary = B_('💰 Open the treasure', 'vyChest'); } }
  return o;
};
ACTIONS.vyBusResume = () => goMountain(true);

/* ---------- tiger: scare it away (it is never hurt) ---------- */
const TIG = (() => { const g = new THREE.Group(); g.visible = false; scene.add(g); const fur = M(0xe0862c), blk = M(0x1a120c), wht = M(0xf4efe6);
  const body = ell(g, fur, 0, .75, 0, .42, .4, 1.0, 14); [-.5, -.2, .1, .4].forEach(z => add(g, new THREE.BoxGeometry(.86, .08, .07), blk, 0, .95, z, false));
  ell(g, wht, 0, .55, .1, .3, .2, .8, 10);
  const head = new THREE.Group(); head.position.set(0, 1.05, 1.0); g.add(head); ell(head, fur, 0, 0, 0, .34, .3, .32, 14); ell(head, wht, 0, -.08, .22, .2, .14, .14, 10);
  [-.14, .14].forEach(x => { add(head, new THREE.SphereGeometry(.05, 8, 6), M(0xf2c14e), x, .07, .27, false); add(head, new THREE.SphereGeometry(.025, 6, 5), blk, x, .07, .31, false); ell(head, fur, x*1.6, .27, -.05, .09, .1, .05, 8); });
  add(head, new THREE.SphereGeometry(.05, 8, 6), M(0x2a1a14), 0, -.02, .35, false);
  const legs = [[-.25, .55], [.25, .55], [-.25, -.55], [.25, -.55]].map(([x, z]) => add(g, new THREE.CylinderGeometry(.09, .08, .6, 8), fur, x, .3, z));
  const tail = add(g, new THREE.CylinderGeometry(.04, .06, .9, 6), fur, 0, .95, -1.3); tail.rotation.x = -1.0;
  return {g, head, legs, tail, st: null}; })();
function tigerStart(){
  const s = sAt(), a = VY.at(s + 12, 0); TIG.g.position.set(a.x, a.y, a.z); TIG.g.rotation.y = a.h + Math.PI; TIG.g.visible = true;
  TIG.st = {d: 12, ok: 0, miss: 0, t: 0, s0: s, done: false}; player.path = null; standUp();
  { const h = VY.at(s, 0).h; player.a.ry = player.a.g.rotation.y = h; cam.yaw = h + Math.PI; }
  tig.hidden = false; tig.querySelector('[data-k=t]').textContent = tr('A tiger on the trail! Stay calm and scare it away 🔥');
  $('#vtBtn').textContent = '🔥 ' + tr('Raise the torch & clap!'); $('#vtHint').textContent = tr('Tap when the ring meets the circle'); tigDots();
  Sound.tone && Sound.tone(110, 70, .9, .25); };
function tigDots(){ const st = TIG.st; $('#vtDots').innerHTML = [0, 1, 2].map(i => `<i class="${i < st.ok ? 'ok' : ''}"></i>`).join('') + ' ' + [0, 1, 2].map(i => `<i class="${i < st.miss ? 'miss' : 'm'}"></i>`).join(''); }
$('#vtBtn').addEventListener('click', e => { e.stopPropagation(); const st = TIG.st; if (!st || st.done) return;
  const ph = (st.t % 1.3)/1.3, sc = 1.9 - ph*1.4, good = sc > .82 && sc < 1.18;
  timedPose(player.a, 'armsUp', .5); Sound.bell(good ? 520 : 220, .12);
  if (good) { st.ok++; st.d = Math.min(14, st.d + 2.2); } else st.miss++;
  tigDots(); if (st.ok >= 3) tigerEnd(true); else if (st.miss >= 3) tigerEnd(false); });
function tigerEnd(win){
  const st = TIG.st; st.done = true; st.win = win; st.leave = 0; tig.hidden = true; VYS.tiger = true;
  if (win) { VYS.trip += 25; badge('brave'); toast(tr('The tiger turns away into the forest. Brave pilgrim! +25 coins 🐯')); }
  else { const i = VYS.items.findIndex(x => x !== 'water'); if (i >= 0) VYS.items.splice(i, 1); VYS.trip = Math.max(0, VYS.trip - 10); toast(tr('You step back and the tiger takes some food, then leaves. Stay calm next time 🐯')); }
  persist(); hudRender(); }
function tigerTick(dt, t){ const st = TIG.st; if (!st) return; st.t += dt;
  const P = player.a.g.position, dirx = Math.sin(TIG.g.rotation.y), dirz = Math.cos(TIG.g.rotation.y);
  if (!st.done) { st.d = Math.max(2.4, st.d - dt*1.1); if (st.d <= 2.4) tigerEnd(false);
    const ph = (st.t % 1.3)/1.3, sc = 1.9 - ph*1.4; $('#vtShrink').style.transform = `translate(-50%,-50%) scale(${sc})`;
    const a = VY.at(st.s0 + st.d + .5, 0); TIG.g.position.set(a.x, a.y, a.z); }
  else { st.leave += dt; TIG.g.rotation.y += dt*1.5*(st.leave < 1 ? 1 : 0); TIG.g.position.x += dirx*dt*4; TIG.g.position.z += dirz*dt*4; if (st.leave > 3) { TIG.g.visible = false; TIG.st = null; } }
  const k = Math.sin(t*9)*.25; TIG.legs.forEach((l, i) => l.rotation.x = i % 2 ? k : -k); TIG.tail.rotation.z = Math.sin(t*3)*.4; }

/* ---------- monkey: shoo it before it grabs your food ---------- */
const MK = (() => { const g = new THREE.Group(); g.visible = false; scene.add(g); const fur = M(0x7a5a3a), face = M(0xd9a38a);
  ell(g, fur, 0, .32, 0, .16, .2, .2, 12); ell(g, fur, 0, .58, .06, .13, .13, .13, 12); ell(g, face, 0, .57, .16, .08, .07, .05, 10);
  const tl = add(g, new THREE.CylinderGeometry(.02, .03, .6, 6), fur, 0, .4, -.25); tl.rotation.x = -.8; return {g, st: null}; })();
function monkeyStart(){ const s = sAt(), a = VY.at(s + 6, 2.2); MK.g.position.set(a.x, a.y, a.z); MK.g.visible = true; MK.st = {t: 0, s}; VYS.monkey = true; persist(); toast('🐒 ' + tr('A monkey is eyeing your backpack! Tap "Shoo!"')); refreshUI(); }
ACTIONS.vyShoo = () => { if (!MK.st) return; MK.st.shoo = true; timedPose(player.a, 'armsUp', .6); Sound.whoosh(); toast('🐒 ' + tr('Shoo! The monkey runs off')); refreshUI(); };
function monkeyTick(dt){ const st = MK.st; if (!st) return; st.t += dt; const P = player.a.g.position, m = MK.g.position;
  if (st.shoo || st.took) { m.x += (m.x - P.x)*dt*1.5; m.z += (m.z - P.z)*dt*1.5; m.y += dt*1.5; if (st.t > (st.end = st.end || st.t + 2) ) { MK.g.visible = false; MK.st = null; refreshUI(); } return; }
  const dx = P.x - m.x, dz = P.z - m.z, d = Math.hypot(dx, dz); if (d > .8) { m.x += dx/d*dt*3; m.z += dz/d*dt*3; m.y = VY.yAt(m.x, m.z) + Math.abs(Math.sin(st.t*12))*.15; }
  if (st.t > 3.2) { st.took = true; const i = VYS.items.findIndex(x => x !== 'water'); if (i >= 0) { const it = VYS.items.splice(i, 1)[0]; toast('🐒 ' + tr('The monkey grabbed your {i} and ran!', {i: ITEM[it].icon})); } persist(); hudRender(); refreshUI(); } }
const _ui = window.__vyUI; window.__vyUI = (...a) => { const o = _ui(...a); if (vyOn() && MK.st && !MK.st.shoo && !MK.st.took) return Object.assign(o || {}, {primary: B_('🐒 Shoo!', 'vyShoo'), sec: [], name: tr('Monkey!'), info: tr('Quick, before it grabs your food')}); return o; };

const EVENTS = [{k: 'm1', s: 135, type: 'monkey'}, {k: 'm2', s: 455, type: 'monkey'}, {k: 't1', s: 540, type: 'tiger'}, {k: 't2', s: 905, type: 'tiger'}, {k: 'm3', s: 1125, type: 'monkey'}];
/* ---------- faint & rescue ---------- */
function faint(){
  fade(() => { const k = Math.max(0, ...VY.RESTS.filter(r => r <= VYS.hill)), s = VYS.hill > 0 ? VY.landS(k) - 2 : VY.BASE_S + 3, a = VY.at(s, 0);
    standUp(); player.a.g.position.set(a.x, a.y, a.z); player.a.ry = player.a.g.rotation.y = a.h; cam.yaw = a.h + Math.PI; VYS.trip = Math.floor(VYS.trip/2); VYS.food = Math.max(VYS.food, 60); VYS.water = Math.max(VYS.water, 60); faintT = 0; persist(); hudRender();
    toast(tr('You fainted… Volunteers carried you to safety and gave you food and water. Half of this trip’s coins were lost 🙏')); });
}


/* ---------- more life on the trail ---------- */
const VYX = (() => {
  const {S, LEN, at, crossY} = VY; let seed = 21; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
  const dummy = new THREE.Object3D();
  // stone steps on the steep stretches
  const steps = []; for (let i = 40; i < LEN - 25; i += 2.6) { const a = S[Math.round(i)], b = S[Math.min(LEN, Math.round(i) + 3)]; if ((b.y - a.y)/3 > .11 && a.w < 3) steps.push(i); }
  const stepM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .09, .55), M(0x9a9286), steps.length);
  steps.forEach((i, k) => { const p = S[Math.round(i)]; dummy.position.set(p.x, p.y + .03, p.z); dummy.rotation.set(0, p.h, 0); dummy.scale.set(p.w*2 - .2, 1, 1); dummy.updateMatrix(); stepM.setMatrixAt(k, dummy.matrix); });
  stepM.receiveShadow = true; scene.add(stepM);
  // wild flowers along the edges
  const fl = [[0xd23a3a], [0xf2c14e], [0xf4efe6], [0x9a5ad2], [0xf29b1d]].map(([c]) => ({c, L: []}));
  for (let k = 0; k < 900; k++) { const i = 30 + rnd()*(LEN - 40), w = S[Math.round(i)].w, d = (rnd() < .5 ? -1 : 1)*(w + .4 + rnd()*5), a = at(i, d); fl[k % 5].L.push(a); }
  fl.forEach(f => { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 6, 4), new THREE.MeshLambertMaterial({color: f.c}), f.L.length);
    f.L.forEach((a, k) => { dummy.position.set(a.x, a.y + .12, a.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); im.setMatrixAt(k, dummy.matrix); }); scene.add(im); });
  // prayer flags strung across the path
  const flagC = [0x2f6fd0, 0xf4efe6, 0xd23a3a, 0x2f9a4a, 0xf2c14e];
  for (let k = 0; k < 14; k++) { const i = 60 + k*(LEN - 120)/13 + rnd()*20, p = S[Math.round(i)], w = p.w + .7, A = at(i, -w), B = at(i, w), top = Math.max(A.y, B.y) + 3.1;
    [A, B].forEach(q => add(scene, new THREE.CylinderGeometry(.05, .06, top - q.y + .2, 6), M(0x6b4a2e), q.x, (q.y + top)/2, q.z));
    const n = 11; for (let j = 0; j < n; j++) { const t = (j + .5)/n, x = A.x + (B.x - A.x)*t, z = A.z + (B.z - A.z)*t, y = top - Math.sin(t*Math.PI)*.55 - .2;
      const f = add(scene, new THREE.PlaneGeometry(.32, .26), new THREE.MeshLambertMaterial({color: flagC[j % 5], side: THREE.DoubleSide}), x, y, z, false); f.rotation.y = p.h; } }
  // streams with little wooden bridges (hills 2 and 6)
  const waterM = new THREE.MeshLambertMaterial({color: 0x5fa8d8, transparent: true, opacity: .85});
  [290, 1090].forEach(i => { const p = S[Math.round(i)];
    for (const side of [-1, 1]) for (let o = 1; o < 18; o += 1.5) { const a = at(i, side*(p.w + o)), m = add(scene, new THREE.PlaneGeometry(1.7, 2.2), waterM, a.x, Math.min(a.y, p.y) + .03, a.z, false); m.rotation.set(-Math.PI/2, 0, p.h); }
    for (let j = -2; j <= 2; j++) { const q = at(i + j*.5, 0); const b = add(scene, new THREE.BoxGeometry(p.w*2 + .6, .1, .4), M(0x8a5a32), q.x, p.y + .08, q.z); b.rotation.y = p.h; }
    [-1, 1].forEach(side => { const q = at(i, side*(p.w + .2)); const r = add(scene, new THREE.BoxGeometry(.08, .08, 2.6), M(0x6b4a2e), q.x, p.y + .75, q.z); r.rotation.y = p.h;
      [-1.1, 1.1].forEach(dz => { const z = at(i + dz, side*(p.w + .2)); add(scene, new THREE.CylinderGeometry(.05, .05, .8, 6), M(0x6b4a2e), z.x, p.y + .4, z.z); }); }); });
  // a waterfall beside the second spring
  const wtex = (() => { const c = document.createElement('canvas'); c.width = 32; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#7fc0e8'; g.fillRect(0, 0, 32, 128);
    for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(255,255,255,${.3 + Math.random()*.5})`; g.fillRect(Math.random()*32, Math.random()*128, 2, 10 + Math.random()*20); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); return t; })();
  const fallS = 4*VY.SEG + .45*VY.SEG - 4, fa = at(fallS, -4.6), fall = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 7), new THREE.MeshBasicMaterial({map: wtex, transparent: true, opacity: .9}));
  fall.position.set(fa.x, fa.y + 3.2, fa.z); fall.rotation.y = S[Math.round(fallS)].h + Math.PI/2; scene.add(fall);
  // a chai stall on hill 2
  const chaiS = VY.SEG + 95, ch = (() => { const a = at(chaiS, 4.2), g = new THREE.Group(); g.position.set(a.x, a.y, a.z); g.rotation.y = a.h - Math.PI/2; scene.add(g);
    add(g, new THREE.BoxGeometry(1.8, .85, .8), M(0x7a5532), 0, .42, 0); add(g, new THREE.BoxGeometry(2.2, .08, 1.3), M(0xc0392b), 0, 2.1, 0);
    [[-.85, -.35], [.85, -.35], [-.85, .35], [.85, .35]].forEach(([x, z]) => add(g, new THREE.CylinderGeometry(.04, .04, 2.1, 6), M(0x6b4a2e), x, 1.05, z));
    add(g, new THREE.CylinderGeometry(.18, .2, .3, 12), M(0xb08a3a), -.4, 1.0, 0); for (let k = 0; k < 4; k++) add(g, new THREE.CylinderGeometry(.05, .04, .1, 8), M(0xf4efe6), .2 + k*.14, .9, .1, false);
    boardSign(g, '☕ Chai', '#7a3b12', 0, 2.5, .3, 0, 1.2, .38);
    const v = makeAvatar({gender: 'm', style: 0, skin: SKINS[3], body: 0xf2e6cc, sash: 0x7a3b12, pant: 0xefe9dc, beard: true}); const b = at(chaiS, 5.4); v.g.position.set(b.x, b.y, b.z); v.ry = v.g.rotation.y = a.h - Math.PI/2;
    return {s: chaiS, v}; })();
  // pilgrims walking up and down
  const OUT = [[0xf4efe6, 0xf2922e], [0xf2922e, 0xc0392b], [0x1f6f8b, 0xd9a441], [0xf4efe6, 0x2f7d3a], [0xb22e66, 0xf6c445], [0xd9a441, 0x7a1f3d]];
  const walkers = []; for (let k = 0; k < 12; k++) { const [body, sash] = OUT[k % OUT.length], a = makeAvatar({gender: k % 3 ? 'm' : 'f', style: k % 2, skin: SKINS[k % 4], body, sash, pant: 0xefe9dc, beard: k % 4 === 1});
    walkers.push({a, s: 50 + k*(LEN - 120)/11, dir: k % 2 ? 1 : -1, d: (k % 2 ? 1 : -1)*1.3, sp: .9 + (k % 3)*.25, greet: 0}); }
  // butterflies by day, fireflies at night (they gather around you)
  const bfM = [0xf2c14e, 0xffffff, 0xf29b1d, 0x7ac0f0].map(c => new THREE.MeshBasicMaterial({color: c, side: THREE.DoubleSide}));
  const bugs = []; for (let k = 0; k < 10; k++) { const g = new THREE.Group(); const w1 = add(g, new THREE.PlaneGeometry(.14, .1), bfM[k % 4], -.07, 0, 0, false), w2 = add(g, new THREE.PlaneGeometry(.14, .1), bfM[k % 4], .07, 0, 0, false); scene.add(g); bugs.push({g, w1, w2, ph: rnd()*6, r: 2 + rnd()*4, h: .6 + rnd()*1.4, sp: .4 + rnd()*.5}); }
  const ffGeo = new THREE.SphereGeometry(.04, 6, 4), ffM = new THREE.MeshBasicMaterial({color: 0xd9ff7a}); const flies = [];
  for (let k = 0; k < 36; k++) { const m = new THREE.Mesh(ffGeo, ffM); scene.add(m); flies.push({m, ph: rnd()*6, r: 1.5 + rnd()*7, h: .4 + rnd()*2.4, sp: .2 + rnd()*.4}); }
  return {walkers, bugs, flies, wtex, chai: ch};
})();
// the backpack you actually carry
function packMesh(){ const g = new THREE.Group(); g.name = 'vypack'; const or = M(0xe8642c), dk = M(0x3a2a22), bl = M(0x2f6fd0);
  add(g, new THREE.BoxGeometry(.56, .8, .3), or, 0, .08, 0); add(g, new THREE.BoxGeometry(.5, .14, .3), M(0xf2c14e), 0, .5, 0, false); add(g, new THREE.BoxGeometry(.4, .22, .08), M(0xc2501e), 0, -.12, -.17, false);
  add(g, new THREE.BoxGeometry(.54, .07, .3), dk, 0, .14, 0, false); add(g, new THREE.BoxGeometry(.54, .07, .3), dk, 0, -.2, 0, false);
  const roll = add(g, new THREE.CylinderGeometry(.14, .14, .82, 12), bl, 0, .7, .02, false); roll.rotation.z = Math.PI/2;
  [-.25, .25].forEach(x => add(g, new THREE.BoxGeometry(.04, .32, .04), dk, x, .7, .02, false));
  add(g, new THREE.CylinderGeometry(.06, .06, .24, 10), M(0x8fd0f0), .32, -.05, 0, false);
  const cb = add(g, new THREE.TorusGeometry(.05, .012, 6, 12), M(0xf2c14e), -.29, .05, .05, false); cb.rotation.y = Math.PI/2;
  [-.16, .16].forEach(x => { add(g, new THREE.BoxGeometry(.07, .62, .05), dk, x, .05, .16, false); const top = add(g, new THREE.BoxGeometry(.07, .05, .5), dk, x, .38, .38, false); add(g, new THREE.BoxGeometry(.07, .5, .05), dk, x, .1, .62, false); });
  return g; }
function stickMesh(){ const g = new THREE.Group(); g.name = 'vystick'; add(g, new THREE.CylinderGeometry(.025, .02, 1.35, 7), M(0x8a5a32), 0, .67, 0, false); add(g, new THREE.SphereGeometry(.04, 8, 6), M(0x5a3a22), 0, 1.36, 0, false); g.position.set(.42, 0, .18); g.rotation.z = -.12; return g; }
function packSync(){ const r = player.a.root; let pk = r.getObjectByName('vypack'), sk = player.a.g.getObjectByName('vystick'); const on = vyOn();
  if (on && !pk) { pk = packMesh(); pk.position.set(0, 1.0, -.4); r.add(pk); } if (pk) pk.visible = on;
  if (on && VYS.gear.stick && !sk) { sk = stickMesh(); player.a.g.add(sk); } if (sk) sk.visible = on && !!VYS.gear.stick && !player.sitting; }
ACTIONS.vyChai = () => { if (!pay(4)) return toast(tr('Not enough coins. Pick up coins on the trail or work on the farm 🌱'));
  VYS.water = Math.min(100, VYS.water + 15); VYS.food = Math.min(100, VYS.food + 10); persist(); hudRender(); timedPose(player.a, 'sip', 1.4); toast('☕ ' + tr('Hot chai on the mountain! +water +food')); };
function lifeTick(dt, t, P, s){
  const nightNow = dark();
  for (const w of VYX.walkers) { w.s += w.dir*w.sp*dt; if (w.s > VY.LEN - 30 || w.s < 40) w.dir *= -1;
    const a = VY.at(w.s, w.d*w.dir), A = w.a; A.g.position.set(a.x, a.y, a.z); A.ry = A.g.rotation.y = a.h + (w.dir > 0 ? 0 : Math.PI); A.pose = 'walk'; A.speed = w.sp;
    if (Math.abs(w.s - s) < 30) animAvatar(A, dt, t); A.g.visible = Math.abs(w.s - s) < 120;
    if (Math.hypot(a.x - P.x, a.z - P.z) < 2.2 && t - w.greet > 40) { w.greet = t; toast('🙏 ' + pick(['Shambho!', 'Om Namah Shivaya', tr('Keep going, the top is worth it!'), tr('Drink water often!')])); } }
  const day = !nightNow;
  VYX.bugs.forEach((b, k) => { b.g.visible = day; if (!day) return; b.ph += dt*b.sp; const a = b.ph + k; b.g.position.set(P.x + Math.cos(a)*b.r, P.y + b.h + Math.sin(a*3)*.2, P.z + Math.sin(a*1.3)*b.r); b.g.rotation.y = -a; const f = Math.sin(t*22 + k)*1.1; b.w1.rotation.y = f; b.w2.rotation.y = -f; });
  VYX.flies.forEach((f, k) => { f.m.visible = nightNow; if (!nightNow) return; f.ph += dt*f.sp; const a = f.ph + k*.7; f.m.position.set(P.x + Math.cos(a)*f.r, P.y + f.h + Math.sin(a*2.3)*.4, P.z + Math.sin(a*1.7)*f.r); f.m.scale.setScalar(.6 + .6*Math.abs(Math.sin(t*3 + k))); });
  VYX.wtex.offset.y -= dt*1.2; animAvatar(VYX.chai.v, dt, t);
}


/* ---------- fruit lying in the grass ---------- */
ITEM.fruit = {icon: '🥭', name: 'Wild fruit', food: 12, water: 6};
const GF = (() => { const L = []; let seed = 55; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
  const kinds = [[0xf2a43a, 1.3], [0x7ab84a, 1], [0x7a3a9a, .8]], ringM = new THREE.MeshBasicMaterial({color: 0xfff2a0, transparent: true, opacity: .45, side: THREE.DoubleSide});
  for (let k = 0; k < 42; k++) { const i = 50 + rnd()*(VY.LEN - 80), w = VY.S[Math.round(i)].w, d = (rnd() < .5 ? -1 : 1)*(w + 1.4 + rnd()*3.4), a = VY.at(i, d), [c, sy] = kinds[k % 3];
    const g = new THREE.Group(); g.position.set(a.x, a.y, a.z); scene.add(g);
    if (k % 3 === 2) [[0, 0], [.07, .03], [-.05, .05]].forEach(([x, z]) => add(g, new THREE.SphereGeometry(.06, 8, 6), M(c), x, .08, z, false));
    else { const f = add(g, new THREE.SphereGeometry(.1, 10, 8), M(c), 0, .11, 0, false); f.scale.set(1, sy, 1); }
    const r = add(g, new THREE.RingGeometry(.2, .26, 18), ringM, 0, .03, 0, false); r.rotation.x = -Math.PI/2;
    L.push({id: k, g, m: g, x: a.x, z: a.z, ring: r}); }
  if (!Array.isArray(VYS.gf)) VYS.gf = []; L.forEach(f => f.m.visible = !VYS.gf.includes(f.id)); return L; })();
function gfTick(dt, t, P){ for (const f of GF) { if (!f.m.visible) continue; f.ring.scale.setScalar(1 + .25*Math.sin(t*3 + f.id));
  if (Math.abs(f.x - P.x) < 1.1 && Math.abs(f.z - P.z) < 1.1) { f.m.visible = false; VYS.gf.push(f.id);
    if (VYS.items.length < cap()) { VYS.items.push('fruit'); toast('🥭 ' + tr('Wild fruit! Into your backpack')); } else { VYS.food = Math.min(100, VYS.food + 10); toast('🥭 ' + tr('Wild fruit! You eat it right away')); }
    Sound.pop(); persist(); hudRender(); } } }

/* ---------- small warnings when food or water runs low ---------- */
const WARN = {food: 0, water: 0, t: 0};
function warnTick(dt){ const w = $('#vyWarn'); $('#vyHud .vy-bar:not(.w)').classList.toggle('low', VYS.food < 25); $('#vyHud .vy-bar.w').classList.toggle('low', VYS.water < 25); if (WARN.t > 0 && (WARN.t -= dt) <= 0) w.hidden = true;
  for (const k of ['water', 'food']) { const v = VYS[k], lvl = v < 10 ? 2 : v < 25 ? 1 : 0;
    if (lvl > WARN[k]) { WARN[k] = lvl; w.hidden = false; w.className = lvl === 2 ? 'bad' : ''; WARN.t = 5;
      w.textContent = k === 'water' ? '💧 ' + tr('Water is running low, drink something') : '🍎 ' + tr('Food is running low, eat something');
      Sound.tone && Sound.tone(lvl === 2 ? 660 : 880, lvl === 2 ? 440 : 880, .18, .08); }
    else if (v > 35) WARN[k] = 0; } }

/* ---------- a lying pose, and the camera for little scenes ---------- */
POSES.lie = {leg: 0, splay: .12, armX: 0, armOut: .45, rootY: .16, tilt: -1.45, head: -.1, eyes: 1};
POSES.faint = Object.assign({}, POSES.lie, {eyes: 0, armOut: .7, splay: .2, head: .25});
let camScene = null;  // (camera, t) => void
window.__vyCam = c => { if (camScene) camScene(c); };

/* ---------- the tent: lie down and look at the stars ---------- */
const SLEEP = {st: null};
const shoot = (() => { const m = new THREE.Mesh(new THREE.BoxGeometry(9, .25, .25), new THREE.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0, fog: false})); m.visible = false; scene.add(m); return m; })();
ACTIONS.vyTent = () => {
  if (!dark()) return toast(tr('It is not night yet. Keep walking while there is light ☀️'));
  fade(() => { VYP.tent.visible = true; standUp(); RUN.on = false; runBtn.classList.remove('on');
    const a = VY.at(VYP.campS + 3, 3.2); player.a.g.position.set(a.x, a.y, a.z); player.a.ry = player.a.g.rotation.y = a.h + Math.PI/2; player.a.pose = 'lie'; player.a.timed = null;
    window.__vyLock = 1; document.body.classList.add('vy-lock'); SLEEP.st = {t: 0, h0: window.__vyHour};
    cap_.hidden = false; cap_.textContent = '⛺ ' + tr('You lie down by the tent and look up at the stars…'); });
};
function sleepTick(dt){ const st = SLEEP.st; if (!st) return; st.t += dt; const P = player.a.g.position;
  if (st.t > 4.6 && st.t < 7.6) { const k = E_((st.t - 4.6)/2.8); window.__vyHour = (st.h0 + (29 - st.h0)*k) % 24; if (st.t - (st.dn || 0) > .12) { st.dn = st.t; applyDayNight(); } cap_.textContent = '😴 ' + tr('Zzz… the night passes'); }
  if (st.t > 2.4 && st.t < 3.6) { const k = (st.t - 2.4)/1.2; shoot.visible = true; shoot.material.opacity = Math.sin(k*Math.PI); shoot.position.set(P.x - 60 + k*120, P.y + 140, P.z + 90 - k*40); shoot.rotation.set(0, .3, -.35); } else shoot.visible = false;
  if (st.t > 7.8) { SLEEP.st = null; camScene = null; window.__vyLock = 0; document.body.classList.remove('vy-lock'); cap_.hidden = true; player.a.pose = 'idle';
    VYS.slept = true; VYS.food = Math.max(5, VYS.food - 8); VYS.water = Math.max(5, VYS.water - 8); persist(); hudRender(); refreshUI(); applyDayNight(); toast(tr('Good morning! The sun will rise soon 🌄')); Sound.bell(784, .12); } }
camScene = null;
const sleepCam = c => { const st = SLEEP.st; if (!st) return; const P = player.a.g.position, h = player.a.ry, k = E_(st.t/1.4);
  const fx = Math.sin(h), fz = Math.cos(h); c.position.set(P.x - fz*.2, P.y + .5 + (1 - k)*2.5, P.z + fx*.2 - (1 - k)*3);
  c.lookAt(P.x + fx*3 + Math.sin(st.t*.15)*4, P.y + 30*k + 1, P.z + fz*3 + 25*k); };

/* ---------- fainting: volunteers with a stretcher carry you down ---------- */
const RES = {st: null};
const CREW = (() => { const mk = (g, s) => makeAvatar({gender: g, style: 0, skin: SKINS[s], body: 0xf4efe6, sash: 0x2f9a4a, pant: 0xefe9dc, beard: g === 'm'});
  const v = [mk('m', 2), mk('m', 1), mk('f', 3)]; v.forEach(a => a.g.visible = false);
  const st = new THREE.Group(); scene.add(st); st.visible = false; [-.32, .32].forEach(x => add(st, new THREE.CylinderGeometry(.03, .03, 2.3, 6), M(0x8a6a4a), x, 0, 0).rotation.x = Math.PI/2);
  add(st, new THREE.BoxGeometry(.6, .03, 1.7), M(0x2f7d5a), 0, 0, 0, false);
  const sign = new THREE.Group(); [Math.PI/2, -Math.PI/2].forEach((r, j) => { const m = boardSign(sign, '🏥 First Aid · Isha Volunteers', '#2f7d3a', j ? -.03 : .03, 1.5, 0, r, 1.4, .46); m.material = m.material.clone(); m.material.side = THREE.FrontSide; }); v[2].g.add(sign); sign.position.set(0, 0, .45);
  return {v, st}; })();
function faintStart(){ RUN.on = false; runBtn.classList.remove('on'); player.path = null; standUp(); player.a.pose = 'faint'; player.a.timed = null;
  window.__vyLock = 1; document.body.classList.add('vy-lock', 'vy-faint');
  const s = sAt(), why = VYS.water <= 0 ? tr('no water left') : tr('no food left');
  RES.st = {t: 0, s, why}; cap_.hidden = false; cap_.textContent = '😵 ' + tr('You collapsed: {w}…', {w: why}); Sound.tone && Sound.tone(300, 120, .8, .15);
  CREW.v.forEach((a, i) => { const p = VY.at(s + 16 + i*1.2, (i - 1)*.8); a.g.position.set(p.x, p.y, p.z); a.g.visible = true; a.pose = 'walk'; a.speed = 3; }); }
function resTick(dt, t){ const st = RES.st; if (!st) return; st.t += dt; const P = player.a.g.position;
  if (st.t > 1.6 && st.t < 4.6) { cap_.textContent = '🏥 ' + tr('Volunteers are coming with a stretcher!');
    CREW.v.forEach((a, i) => { const k = E_((st.t - 1.6)/2.8), p = VY.at(st.s + (16 + i*1.2)*(1 - k) + (i < 2 ? (i ? -1.1 : 1.1) : .3)*k, (i - 1)*.8*(1 - k) + (i === 2 ? -1.6 : 0)*k);
      a.g.position.set(p.x, p.y, p.z); a.ry = a.g.rotation.y = p.h + Math.PI; a.pose = k < 1 ? 'walk' : 'idle'; animAvatar(a, dt, t); }); }
  if (st.t >= 4.6 && !st.lift) { st.lift = 1; CREW.st.visible = true; player.a.noGround = true; cap_.textContent = '🤲 ' + tr('They lift you gently onto the stretcher'); }
  if (st.t >= 4.6) { const k = Math.max(0, st.t - 5.2), sNow = st.s - k*1.6, c = VY.at(sNow, 0), h = c.h + Math.PI;
    CREW.st.position.set(c.x, c.y + .75, c.z); CREW.st.rotation.y = h; P.set(c.x - Math.sin(c.h)*.85, c.y + .62, c.z - Math.cos(c.h)*.85); player.a.ry = player.a.g.rotation.y = h; player.a.pose = 'faint';
    [[0, 1.2], [1, -1.2]].forEach(([i, dz]) => { const p = VY.at(sNow - dz, 0), a = CREW.v[i]; a.g.position.set(p.x, p.y, p.z); a.ry = a.g.rotation.y = h; a.pose = k > 0 ? 'walk' : 'idle'; a.speed = 1.6; animAvatar(a, dt, t); });
    { const p = VY.at(sNow + .3, -1.6), a = CREW.v[2]; a.g.position.set(p.x, p.y, p.z); a.ry = a.g.rotation.y = h; a.pose = k > 0 ? 'walk' : 'idle'; animAvatar(a, dt, t); }
    if (k > 0) cap_.textContent = '🏥 ' + tr('Carried down the trail to the rest house…'); }
  if (st.t > 8.8 && !st.done) { st.done = 1; fade(() => {
    const kk = Math.max(0, ...VY.RESTS.filter(r => r <= VYS.hill)), s = VYS.hill > 0 ? VY.landS(kk) - 2 : VY.BASE_S + 3, a = VY.at(s, 0);
    CREW.v.forEach(a => a.g.visible = false); CREW.st.visible = false; player.a.noGround = false; player.a.pose = 'idle';
    player.a.g.position.set(a.x, a.y, a.z); player.a.ry = player.a.g.rotation.y = a.h; cam.yaw = a.h + Math.PI;
    VYS.trip = Math.floor(VYS.trip/2); VYS.food = Math.max(VYS.food, 60); VYS.water = Math.max(VYS.water, 60); faintT = 0; persist(); hudRender();
    camScene = null; RES.st = null; window.__vyLock = 0; document.body.classList.remove('vy-lock', 'vy-faint'); cap_.hidden = true;
    sleepOv.hidden = false; sleepOv.classList.add('story'); sleepOv.innerHTML = `<div>🏥</div><p>${tr('You collapsed from {w}. Volunteers carried you on a stretcher to the rest house and gave you food and water.', {w: st.why})}</p><p class="fine">${tr('Half of this trip’s coins went to your care. Drink and eat more often! 🙏')}</p><button type="button" class="primary" id="vyStoryOk">${tr('Keep going')}</button>`;
    $('#vyStoryOk').onclick = () => { sleepOv.hidden = true; sleepOv.classList.remove('story'); }; }); } }
const resCam = c => { const st = RES.st; if (!st) return; const P = player.a.g.position, q = VY.nearest(P.x, P.z); if (!q) return; const k = E_(st.t/1.4), side = VY.S[Math.round(q.sf)].w + 4.2 + 2*k;
  const a = VY.at(q.sf - 1.5, side); c.position.set(a.x, Math.max(a.y, P.y) + 1.5 + 1.6*k, a.z); c.lookAt(P.x, P.y + .5, P.z); };
window.__vyCam = c => { if (SLEEP.st) sleepCam(c); else if (RES.st) resCam(c); };
window.__vyFaint = faintStart;


/* ---------- the treasure of the seventh hill ---------- */
const CH = (() => { const s0 = VYP.sumS - 3, a = VY.at(s0, VY.S[Math.round(s0)].w + 2.6), g = new THREE.Group(); g.position.set(a.x, a.y, a.z); g.rotation.y = a.h - Math.PI/2; scene.add(g);
  const wood = M(0x7a4a22), gold = M(0xf2c14e), dark = M(0x4a2c14);
  add(g, new THREE.BoxGeometry(1.1, .55, .7), wood, 0, .28, 0); [-.4, 0, .4].forEach(x => add(g, new THREE.BoxGeometry(.08, .57, .72), gold, x, .28, 0, false));
  add(g, new THREE.BoxGeometry(1.12, .06, .72), gold, 0, .02, 0, false);
  const lid = new THREE.Group(); lid.position.set(0, .56, -.35); g.add(lid);
  const top = add(lid, new THREE.CylinderGeometry(.35, .35, 1.1, 14, 1, false, 0, Math.PI), wood, 0, 0, .35); top.rotation.z = Math.PI/2; top.rotation.y = 0; top.scale.set(1, 1, .9);
  [-.4, 0, .4].forEach(x => { const b = add(lid, new THREE.CylinderGeometry(.36, .36, .08, 14, 1, false, 0, Math.PI), gold, x, 0, .35, false); b.rotation.z = Math.PI/2; });
  add(g, new THREE.BoxGeometry(.18, .22, .06), gold, 0, .48, .37, false); add(g, new THREE.BoxGeometry(.06, .08, .02), dark, 0, .45, .41, false);
  const inner = add(g, new THREE.BoxGeometry(.95, .08, .55), new THREE.MeshBasicMaterial({color: 0xffd54a}), 0, .5, 0, false); inner.visible = false;
  for (let i = 0; i < 4; i++) add(g, new THREE.DodecahedronGeometry(.28 + i*.05, 0), M(0x6e6a64), -1 + (i % 2)*2.2, .15, -.5 - (i > 1 ? .4 : 0));
  const light = new THREE.PointLight(0xffc860, 1.2, 7, 1.5); light.position.set(0, 1.2, .3); g.add(light);
  const spark = []; for (let i = 0; i < 10; i++) { const m = add(g, new THREE.OctahedronGeometry(.05, 0), new THREE.MeshBasicMaterial({color: 0xfff2a0}), 0, .8, 0, false); spark.push(m); }
  const coins = []; const cg = new THREE.CylinderGeometry(.09, .09, .02, 12), cm = new THREE.MeshLambertMaterial({color: 0xffc83a, emissive: 0x553300});
  for (let i = 0; i < 30; i++) { const m = new THREE.Mesh(cg, cm); m.visible = false; g.add(m); coins.push({m, v: new THREE.Vector3()}); }
  return {g, lid, inner, light, spark, coins, x: a.x, z: a.z, st: null}; })();
function chestSync(){ const o = !!VYS.chest; CH.lid.rotation.x = o ? -1.9 : 0; CH.inner.visible = o; CH.light.intensity = o ? .3 : 1.2; CH.spark.forEach(m => m.visible = !o); }
chestSync();
const chestNear = () => { const P = player.a.g.position; return Math.hypot(P.x - CH.x, P.z - CH.z) < 3.2; };
ACTIONS.vyChest = () => { if (VYS.chest || CH.st) return; player.path = null; standUp(); const P = player.a.g.position; player.a.ry = Math.atan2(CH.x - P.x, CH.z - P.z);
  CH.st = {t: 0}; Sound.bell(784, .14); toast('✨ ' + tr('The treasure of the seventh hill is opening…')); refreshUI(); };
function chestTick(dt, t){
  if (!CH.st && !VYS.chest) CH.spark.forEach((m, i) => { const a = t*1.3 + i*.63, r = .55 + .15*Math.sin(t*2 + i); m.position.set(Math.cos(a)*r, .7 + .35*Math.sin(t*1.7 + i*1.9), Math.sin(a)*r*.7); m.rotation.y = t*3; });
  const st = CH.st; if (!st) return; st.t += dt;
  CH.lid.rotation.x = -1.9*E_(st.t/.8); CH.light.intensity = 1.2 + 3*Math.sin(Math.min(1, st.t/2.4)*Math.PI);
  if (st.t > .5) CH.inner.visible = true;
  if (st.t > .6 && !st.burst) { st.burst = 1; CH.spark.forEach(m => m.visible = false); CH.coins.forEach(c => { c.m.visible = true; c.m.position.set((Math.random() - .5)*.6, .6, (Math.random() - .5)*.3); c.v.set((Math.random() - .5)*2.4, 3 + Math.random()*2.5, (Math.random() - .3)*2.2); });
    for (let i = 0; i < 6; i++) setTimeout(() => Sound.coin(), i*110); }
  if (st.burst) CH.coins.forEach(c => { if (!c.m.visible) return; c.v.y -= 9*dt; c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += dt*9; c.m.rotation.z += dt*7; if (c.m.position.y < .05) { c.m.position.y = .05; c.v.set(0, 0, 0); } });
  if (st.t > 2.4 && !st.paid) { st.paid = 1; VYS.chest = true; VYS.trip += 150; badge('treasure'); persist(); hudRender(); toast('💰 ' + tr('Treasure! +150 coins for reaching the top')); Sound.bell(1046, .14); }
  if (st.t > 6) { CH.coins.forEach(c => c.m.visible = false); CH.st = null; chestSync(); refreshUI(); } }

/* ---------- every frame ---------- */
let uiT = 0, dnT = 0, prevY = null;
window.__vyTick = (dt, t) => {
  PICK.forEach(p => { if (p.m.visible) p.m.rotation.z += dt*3; });
  if (!vyOn()) { packSync(); const pp = player.a.g.position, nb = Math.hypot(pp.x - BUSSTOP.x, pp.z - BUSSTOP.z) < 4.5; if (nb !== VY._nb) { VY._nb = nb; refreshUI(); } return; }
  const P = player.a.g.position, q = VY.nearest(P.x, P.z); if (!q) return; const s = q.sf; packSync(); lifeTick(dt, t, P, s);
  if (player.a.pose === 'walk' && !ptrs.size) { const want = q.p.h + Math.PI + (player.a.ry - q.p.h > Math.PI/2 && player.a.ry - q.p.h < 3*Math.PI/2 ? Math.PI : 0); let dy = want - cam.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); cam.yaw += dy*Math.min(1, dt*1.1); }
  sky.position.copy(camera.position);
  // clock and light
  if (!SLEEP.st) window.__vyHour = vyHour(s);
  if ((dnT -= dt) <= 0) { dnT = .4; applyDayNight(); const h = window.__vyHour, nn = h >= 12 ? E_(( h - 18.6)/1.6) : 1 - E_((h - 4.8)/.8), tor = VYS.gear.torch ? 1 : 0;
    renderClock(); scene.fog.near = 40 - nn*(tor ? 15 : 25); scene.fog.far = 300 - nn*(tor ? 100 : 180); NL.intensity = nn*(tor ? 1.7 : .9); NL.distance = tor ? 20 : 11; }
  NL.position.set(P.x, P.y + 2.2, P.z);
  { const h = window.__vyHour, nn = h >= 12 ? E_((h - 18.8)/1.4) : 1 - E_((h - 4.9)/.7); STARS.visible = nn > .02; STARS.position.copy(camera.position);
    STARS.material.opacity = nn*(SLEEP.st ? 1 : .8)*(.85 + .15*Math.sin(t*2.3)); STARS.material.size = SLEEP.st ? 3.2 : 2.2; }
  // progress and checkpoints
  const hill = q.p.hill; if (hill !== lastHill) { lastHill = hill; hudRender(); if (hill > 0) toast('⛰️ ' + tr('Hill {n} of 7', {n: hill + 1})); }
  for (const k of [...VY.RESTS, VY.SUMMIT]) if (s > VY.landS(k) - 8 && VYS.hill < k) { VYS.hill = k; persist(); toast('💾 ' + tr('Progress saved')); }
  // food and water
  const moving = player.a.pose === 'walk', climb = prevY !== null && P.y > prevY + .0005; prevY = P.y;
  const resting = player.sitting && near && (near.type === 'rest' || near.type === 'summit' || near.type === 'camp');
  if (!resting && !TIG.st && !window.__vyLock) { const k = (moving ? 1 : .25)*(climb ? 1.3 : 1)*(VYS.gear.stick ? .8 : 1)*(RUN.on && moving ? 2.2 : 1);
    VYS.water = Math.max(0, VYS.water - dt*k*100/420); VYS.food = Math.max(0, VYS.food - dt*k*100/560); }
  if ((uiT -= dt) <= 0) { uiT = .5; hudRender(); if (Math.random() < .1) persist(); }
  warnTick(dt);
  if ((VYS.food <= 0 || VYS.water <= 0) && !RES.st) { if (faintT === 0) toast('⚠️ ' + tr('You feel weak! Eat or drink something now 🎒')); faintT += dt; if (faintT > 20) faintStart(); } else faintT = 0;
  // pickups
  for (const p of PICK) if (p.m.visible && Math.abs(p.x - P.x) < 1.3 && Math.abs(p.z - P.z) < 1.3) {
    p.m.visible = false; VYS.taken.push(p.id);
    if (p.t === 'coin') { VYS.trip += p.v; Sound.coin(); if (p.v > 1) toast('💎 +' + p.v); }
    else { VYS.trash++; Sound.pop(); if (VYS.trash === 1) toast('🗑️ ' + tr('Trash picked up! Hand it in at a rest house for coins')); }
    hudRender(); }
  // what is near
  let n = null; const dd = (x, z) => Math.hypot(x - P.x, z - P.z);
  if (s < VY.BASE_S + 14) n = {type: 'base'};
  for (const r of VYP.rests) { const a = VY.at(r.s, -4.2); if (dd(a.x, a.z) < 4.2) n = {type: 'rest', ref: r}; }
  { const a = VY.at(VYP.campS + 2, 3.5); if (dd(a.x, a.z) < 4.5 && !VYS.slept) n = {type: 'camp'}; }
  for (const sp of VYP.springs) { const a = VY.at(sp.s, sp.d); if (dd(a.x, a.z) < 2.2) n = {type: 'spring', ref: sp}; }
  for (const f of VYP.fruits) { const a = VY.at(f.s, f.d); if (dd(a.x, a.z) < 2.0) n = {type: 'fruit', ref: f}; }
  for (const ph of VYP.photos) { const a = VY.at(ph.s, ph.d - 1); if (dd(a.x, a.z) < 3.2 && !VYS.photos.includes(ph.k)) n = {type: 'photo', ref: ph}; }
  { const a = VY.at(VYX.chai.s, 3.2); if (dd(a.x, a.z) < 2.6) n = {type: 'chai', ref: {s: VYX.chai.s}}; }
  if (s > VYP.sumS - 9) { n = {type: 'summit', ref: {s: chestNear() && !VYS.chest && !CH.st ? 'chest' : 'top'}}; if (!VYS.chestSeen && !VYS.chest) { VYS.chestSeen = 1; toast('✨ ' + tr('Something is shining by the rocks… a treasure!')); } }
  const nk = n ? n.type + (n.ref ? n.ref.s : '') : '';
  if (nk !== (near ? near.type + (near.ref ? near.ref.s : '') : '')) { near = n; refreshUI(); } else near = n;
  // events
  if (typeof VYS.ev !== 'object' || !VYS.ev) VYS.ev = {};
  if (!TIG.st && !MK.st && !RES.st && !SLEEP.st) for (const e of EVENTS) if (!VYS.ev[e.k] && s > e.s && s < e.s + 40) { VYS.ev[e.k] = 1; persist(); RUN.on = false; runBtn.classList.remove('on'); e.type === 'tiger' ? tigerStart() : monkeyStart(); break; }
  tigerTick(dt, t); monkeyTick(dt); gfTick(dt, t, P); chestTick(dt, t); sleepTick(dt); resTick(dt, t);
  // summit meditation
  if (med) { if (!player.sitting) { med = null; refreshUI(); } else { med.t += dt; if (med.t >= 30) { med = null; VYS.summit = true; VYS.trip += 80; badge('summit'); persist(); hudRender(); Sound.bell(523, .16);
    toast(tr('🙏 You sat in silence on the seventh hill. +80 coins')); refreshUI(); } } }
  VYP.rests.forEach(r => animAvatar(r.v, dt, t)); animAvatar(VYP.vol, dt, t);
};
window.__vy = {VY, VYS, VYP, PICK, TIG, MK, GF, RUN, RES, SLEEP, CH, faintStart, near: () => near, goMountain, faint, tigerStart, monkeyStart, sAt, medSkip: () => { if (med) med.t = 29.9; }};
