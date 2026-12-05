/* ================= My Inner Sanctuary: a private, customisable space (free, no unlocks) ================= */
(() => { const T = __I18N_sanctuary__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k;
const SX = -2000, SZ = 0, GATE = {x: -15.5, z: 25.5};
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const E_ = x => x < 0 ? 0 : x > 1 ? 1 : x*x*(3 - 2*x);
const SAV = () => (save.sanct = save.sanct || {style: 'cottage', items: {lamp: 1, plant: 1, books: 1, mat: 1, art: 1, urli: 1}, v: {}, seen: 0});
SAV(); if (!save.sanct.items) save.sanct.items = {}; if (!save.sanct.v) save.sanct.v = {};
const saIn = () => player.a.g.position.x < -1000;
window.__saIn = saIn;

const STYLES = [
  ['cottage', '🏔️', S('Himalayan cottage'), S('Warm wood, a big window onto snowy peaks')],
  ['forest', '🌳', S('Forest meditation hut'), S('Bamboo, open sides, tall trees all around')],
  ['courtyard', '🏛️', S('Indian courtyard'), S('Sandstone pillars, open sky, a tulsi in the centre')],
  ['river', '🌊', S('Riverside sanctuary'), S('A wooden deck beside a flowing river')],
  ['cave', '⛰️', S('Mountain cave'), S('Cool rock, a lamp, a view over the valley')],
  ['stone', '◻️', S('Minimalist stone room'), S('Smooth stone, one tall window, nothing extra')],
  ['lotus', '🪷', S('Lotus garden'), S('A lotus pond, stones and open sky')]];
const ITEMS = [
  ['lamp', '🪔', S('Oil lamps'), null], ['plant', '🌿', S('Plants'), [S('Tulsi'), S('Fern'), S('Bonsai')]], ['books', '📚', S('Books'), null],
  ['mat', '🟫', S('Floor mat'), [S('Saffron'), S('Indigo'), S('Green')]], ['table', '🪑', S('Low wooden table'), null], ['art', '🖼️', S('Artwork'), [S('Lotus'), S('Mandala'), S('Mountains')]],
  ['water', '⛲', S('Water bowl'), null], ['urli', '🌸', S('Flower urli'), null], ['incense', '🕯️', S('Incense'), null], ['chime', '🎐', S('Wind chime'), null], ['candles', '✨', S('Candles'), null]];
const CUSH = [S('Saffron'), S('Indigo'), S('Green')], CUSHC = [0xe08a1e, 0x3d3f8f, 0x4f7a4a];

/* ---------- the private world: ground, distant hills, a backdrop painting through the window ---------- */
const W0 = new THREE.Group(); W0.position.set(SX, 0, SZ); scene.add(W0);
const add2 = (p, geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(softBox(geo, mat), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
const MC = {}; const Mc = (c, o) => MC[c + (o ? JSON.stringify(o) : '')] || (MC[c + (o ? JSON.stringify(o) : '')] = new THREE.MeshLambertMaterial(Object.assign({color: pastel(c)}, o || {})));
const groundM = new THREE.MeshLambertMaterial({color: 0x7e9a5a}); const gnd = add2(W0, new THREE.CircleGeometry(160, 40), groundM, 0, -.02, 0, false); gnd.rotation.x = -Math.PI/2;
const SNOW = []; for (let i = 0; i < 26; i++) { const a = i/26*Math.PI*2, r = 95 + (i % 3)*18, h = 30 + (i*37 % 40), w = 28 + (i % 4)*6; const c = add2(W0, new THREE.ConeGeometry(w, h, 6), Mc([0x5f7a63, 0x6d8a6a, 0x74859a][i % 3]), Math.cos(a)*r, h/2 - 2, Math.sin(a)*r, false); c.rotation.y = i;
  const cap = add2(W0, new THREE.ConeGeometry(w*.32, h*.32, 6), Mc(0xf4f6fa), Math.cos(a)*r, h - 2 - h*.16 + .2, Math.sin(a)*r, false); cap.rotation.y = i; cap.visible = false; SNOW.push(cap); }
const backdrop = {material: {map: null}}; const VIEWS = {snow: 'snow', valley: 'valley', green: 'green'};

/* ---------- builders for the seven styles ---------- */
const ROOM = new THREE.Group(); W0.add(ROOM); let CUT = [], BOUND = {hx: 6, hz: 5}, COLS = [], ANCH = {};
const BASE_ANCH = {seat: [0, -1.4], stand: [-2.7, -2.6], shelf: [3.1, -3.9], door: [0, 4.3], lamp: [1.2, -2.3], lamp2: [-1.2, -2.3], plant: [-4.6, -3.8], plant2: [4.7, 2.8], books: [3.1, -3.9], mat: [0, -1.4],
  table: [0, -2.9], art: [0, -4.85], water: [-4.4, 1.8], urli: [0, -2.9], incense: [-.9, -3.1], chime: [-4.9, -4.4], candles: [2.2, -1.2]};
function wallBox(w, h, d, x, z, ry, mat, nx, nz){ const m = add2(ROOM, new THREE.BoxGeometry(w, h, d), mat, x, h/2, z); m.rotation.y = ry || 0; CUT.push({m, x, z, nx, nz}); return m; }
// a wall with a window opening (made of 4 pieces); the backdrop shows through
function windowWall(len, h, z, mat, ww, wh, wy){ const side = (len - ww)/2; const g = new THREE.Group(); ROOM.add(g);
  const parts = [[side, h, -len/2 + side/2, h/2], [side, h, len/2 - side/2, h/2], [ww, wy - wh/2, 0, (wy - wh/2)/2], [ww, h - wy - wh/2, 0, h - (h - wy - wh/2)/2]];
  parts.forEach(([w, hh, x, y]) => add2(g, new THREE.BoxGeometry(w, hh, .3), mat, x, y, z));
  const fr = Mc(0x5a3a22); [[ww + .2, .12, 0, wy + wh/2], [ww + .2, .12, 0, wy - wh/2]].forEach(([w, hh, x, y]) => add2(g, new THREE.BoxGeometry(w, hh, .4), fr, x, y, z));
  add2(g, new THREE.BoxGeometry(.1, wh, .4), fr, 0, wy, z); CUT.push({m: g, x: 0, z, nx: 0, nz: -1}); return g; }
function clearRoom(){ while (ROOM.children.length) { const c = ROOM.children.pop(); c.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); } CUT = []; COLS = []; for (let i = flames.length - 1; i >= 0; i--) { let inS = false; flames[i].traverseAncestors(a => { if (a === scene) inS = true; }); if (!inS) flames.splice(i, 1); } }
function trees(n, r0, r1, seed){ let s = seed; const rnd = () => (s = (s*16807) % 2147483647)/2147483647; for (let i = 0; i < n; i++) { const a = rnd()*Math.PI*2, r = r0 + rnd()*(r1 - r0), x = Math.cos(a)*r, z = Math.sin(a)*r;
  add2(ROOM, new THREE.CylinderGeometry(.18, .26, 4, 6), Mc(0x6b4a2e), x, 2, z); const f = add2(ROOM, new THREE.ConeGeometry(1.6 + rnd(), 4.5 + rnd()*2, 7), Mc([0x3f6b3a, 0x4f7a44, 0x5a8a4a][i % 3]), x, 5.6, z); f.rotation.y = rnd()*3; } }
let water = null;
const BUILD = {
  cottage(){ backdrop.material.map = VIEWS.snow; groundM.color.set(0xd8dde4); const wood = Mc(0x8a5a32), dk = Mc(0x6b4426);
    add2(ROOM, new THREE.BoxGeometry(12, .12, 10), Mc(0xa06a3c), 0, .06, 0, false); for (let i = -5; i <= 5; i++) add2(ROOM, new THREE.BoxGeometry(.04, .13, 10), dk, i, .065, 0, false);
    windowWall(12, 3.4, -5, wood, 5.2, 2.2, 1.9); wallBox(.3, 3.4, 10, -6, 0, 0, wood, -1, 0); wallBox(.3, 3.4, 10, 6, 0, 0, wood, 1, 0); wallBox(12, 3.4, .3, 0, 5, 0, wood, 0, 1);
    [-3.5, 0, 3.5].forEach(z => add2(ROOM, new THREE.BoxGeometry(12, .25, .25), dk, 0, 3.4, z, false));
    const fp = add2(ROOM, new THREE.BoxGeometry(1.8, 1.4, .8), Mc(0x8d8a84), -5.4, .7, 1.8); fp.rotation.y = Math.PI/2; add2(ROOM, new THREE.BoxGeometry(.2, .7, 1), Mc(0x2a201a), -4.98, .45, 1.8, false); makeFlame(ROOM, -4.95, .25, 1.8, 1.6, Mc(0x5a3a22));
    COLS.push({x: -5.3, z: 1.8, r: 1}); BOUND = {hx: 5.4, hz: 4.4}; ANCH = Object.assign({}, BASE_ANCH, {water: [4.4, 1.8]}); },
  forest(){ backdrop.material.map = VIEWS.green; groundM.color.set(0x6f8f4f); const bam = Mc(0xc9b27a);
    add2(ROOM, new THREE.CylinderGeometry(5.6, 5.8, .25, 10), Mc(0xb89a62), 0, .12, 0, false);
    for (let i = 0; i < 8; i++) { const a = i/8*Math.PI*2 + Math.PI/8; add2(ROOM, new THREE.CylinderGeometry(.09, .1, 3.2, 6), bam, Math.cos(a)*5.2, 1.6, Math.sin(a)*5.2); }
    const roof = add2(ROOM, new THREE.ConeGeometry(6.6, 2.2, 10, 1, true), Mc(0x9a7a3e, {side: THREE.DoubleSide}), 0, 4.2, 0, false); roof.rotation.y = Math.PI/10; CUT.push({m: roof, x: 0, z: 0, nx: 0, nz: 0, under: 6.8});
    trees(26, 9, 22, 11); BOUND = {r: 5}; ANCH = Object.assign({}, BASE_ANCH, {shelf: [3.1, -3.4], books: [3.1, -3.4], plant: [-3.8, -3.2], plant2: [3.9, 2.4], art: null, chime: [-3.6, -3.6], door: [0, 4.5]}); },
  courtyard(){ backdrop.material.map = VIEWS.valley; groundM.color.set(0x8a9a6a); const sand = Mc(0xd9b98c), sand2 = Mc(0xc9a575);
    add2(ROOM, new THREE.BoxGeometry(12, .15, 10), Mc(0xe0c79c), 0, .07, 0, false); for (let x = -5; x <= 5; x += 2) for (let z = -4; z <= 4; z += 2) add2(ROOM, new THREE.BoxGeometry(1.94, .16, 1.94), (x + z) % 4 ? sand : sand2, x, .07, z, false);
    [[-6, 0, 0, 10, -1, 0], [6, 0, 0, 10, 1, 0], [0, -5, 12, 0, 0, -1]].forEach(([x, z, w, d, nx, nz]) => wallBox(w || .4, 1.1, d || .4, x, z, 0, sand2, nx, nz));
    for (const [x, z] of [[-5.6, -4.6], [-5.6, 0], [-5.6, 4.6], [5.6, -4.6], [5.6, 0], [5.6, 4.6], [-2, -4.6], [2, -4.6]]) { add2(ROOM, new THREE.CylinderGeometry(.22, .26, 3.4, 10), sand, x, 1.7, z); add2(ROOM, new THREE.BoxGeometry(.6, .2, .6), sand2, x, 3.45, z); }
    const tp = add2(ROOM, new THREE.BoxGeometry(1.1, .8, 1.1), Mc(0xb8643a), 0, .4, 1.4); add2(ROOM, new THREE.SphereGeometry(.45, 8, 6), Mc(0x4f8a3a), 0, 1.15, 1.4); COLS.push({x: 0, z: 1.4, r: .8});
    BOUND = {hx: 5.3, hz: 4.3}; ANCH = Object.assign({}, BASE_ANCH, {seat: [0, -1.6], mat: [0, -1.6]}); },
  river(){ backdrop.material.map = VIEWS.valley; groundM.color.set(0x6f9a55); const deck = Mc(0x9a6a3c);
    add2(ROOM, new THREE.BoxGeometry(11, .2, 8), deck, 0, .25, 0, false); for (let x = -5; x <= 5; x += .55) add2(ROOM, new THREE.BoxGeometry(.04, .21, 8), Mc(0x7a5230), x, .26, 0, false);
    [[-5.4, -3.8], [5.4, -3.8], [-5.4, 3.8], [5.4, 3.8]].forEach(([x, z]) => add2(ROOM, new THREE.CylinderGeometry(.12, .12, 1.2, 6), Mc(0x6b4426), x, .6, z));
    const wc = document.createElement('canvas'); wc.width = 64; wc.height = 256; const g = wc.getContext('2d'); g.fillStyle = '#4f93c4'; g.fillRect(0, 0, 64, 256); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,255,255,${.1 + Math.random()*.25})`; g.fillRect(Math.random()*64, Math.random()*256, 6 + Math.random()*14, 2); }
    const wt = new THREE.CanvasTexture(wc); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(6, 1); wt.rotation = Math.PI/2;
    water = add2(ROOM, new THREE.PlaneGeometry(60, 9), new THREE.MeshLambertMaterial({map: wt, transparent: true, opacity: .92}), 0, .05, -9, false); water.rotation.x = -Math.PI/2;
    for (let i = 0; i < 9; i++) add2(ROOM, new THREE.DodecahedronGeometry(.4 + (i % 3)*.25, 0), Mc(0x8d8a84), -8 + i*2, .15, -4.6 - (i % 2)*.6);
    trees(14, 12, 24, 23); BOUND = {hx: 5.2, hz: 3.6}; ANCH = Object.assign({}, BASE_ANCH, {shelf: [3.6, -3.2], books: [3.6, -3.2], stand: [-2.7, -2.2], art: null, door: [0, 3.5], plant: [-4.6, -3.2], plant2: [4.6, 2.6], water: [-4.2, 2.2], chime: [5.2, -3.6]}); },
  cave(){ backdrop.material.map = VIEWS.valley; groundM.color.set(0x6b6a60); const rock = Mc(0x6e6a64), rock2 = Mc(0x5d5a55);
    add2(ROOM, new THREE.CircleGeometry(6.2, 16), Mc(0x7d776e), 0, .03, 0, false).rotation.x = -Math.PI/2;
    for (let i = 0; i < 22; i++) { const a = i/22*Math.PI*2; if (Math.abs(Math.atan2(Math.sin(a + Math.PI/2), Math.cos(a + Math.PI/2))) < .55) continue; const r = 6.8 + (i % 3)*.5, m = add2(ROOM, new THREE.DodecahedronGeometry(1.8 + (i % 4)*.5, 0), i % 2 ? rock : rock2, Math.cos(a)*r, 1.4 + (i % 3)*.8, Math.sin(a)*r); m.rotation.set(i, i*2, 0); CUT.push({m, x: m.position.x, z: m.position.z, nx: Math.cos(a), nz: Math.sin(a), soft: 1}); }
    const roofM = add2(ROOM, new THREE.SphereGeometry(7.8, 14, 8, 0, Math.PI*2, 0, Math.PI/2.4), Mc(0x5d5a55, {side: THREE.BackSide}), 0, 1.4, 0, false); CUT.push({m: roofM, x: 0, z: 0, nx: 0, nz: 0, roof: 1});
    BOUND = {r: 5.2}; ANCH = Object.assign({}, BASE_ANCH, {seat: [0, -.8], mat: [0, -.8], door: [0, 4.4], art: null, shelf: [3.4, -3.2], books: [3.4, -3.2], chime: null, plant: [-3.6, -3.4], plant2: [3.8, 2.2]}); },
  stone(){ backdrop.material.map = VIEWS.snow; groundM.color.set(0xcfd2d6); const st = Mc(0xe8e4dc), st2 = Mc(0xd8d3c9);
    add2(ROOM, new THREE.BoxGeometry(12, .12, 10), Mc(0xdcd7cd), 0, .06, 0, false); for (let x = -6; x < 6; x += 3) add2(ROOM, new THREE.BoxGeometry(.03, .13, 10), Mc(0xc9c3b8), x + 3, .065, 0, false);
    windowWall(12, 4.2, -5, st, 1.4, 3.2, 2.1); wallBox(.3, 4.2, 10, -6, 0, 0, st2, -1, 0); wallBox(.3, 4.2, 10, 6, 0, 0, st2, 1, 0); wallBox(12, 4.2, .3, 0, 5, 0, st, 0, 1);
    BOUND = {hx: 5.4, hz: 4.4}; ANCH = Object.assign({}, BASE_ANCH, {art: [-3.4, -4.85]}); },
  lotus(){ backdrop.material.map = VIEWS.green; groundM.color.set(0x7aa05a);
    const pond = add2(ROOM, new THREE.CircleGeometry(3.2, 28), new THREE.MeshLambertMaterial({color: 0x3f86a8}), 0, .04, -2.6, false); pond.rotation.x = -Math.PI/2; COLS.push({x: 0, z: -2.6, r: 3.4});
    const rim = add2(ROOM, new THREE.TorusGeometry(3.3, .22, 6, 32), Mc(0xb9ae9a), 0, .08, -2.6, false); rim.rotation.x = Math.PI/2;
    for (let i = 0; i < 9; i++) { const a = i*2.4, r = .8 + (i % 3)*.8, x = Math.cos(a)*r, z = -2.6 + Math.sin(a)*r; const pad = add2(ROOM, new THREE.CircleGeometry(.38, 12), Mc(0x4f8a3a, {side: THREE.DoubleSide}), x, .07, z, false); pad.rotation.x = -Math.PI/2;
      if (i % 2 === 0) for (let p = 0; p < 6; p++) { const pt = add2(ROOM, new THREE.ConeGeometry(.08, .32, 4), Mc(0xf3a6c0), x + Math.cos(p)*.1, .18, z + Math.sin(p)*.1, false); pt.rotation.z = Math.cos(p)*.5; pt.rotation.x = Math.sin(p)*.5; } }
    for (let i = 0; i < 16; i++) { const a = i/16*Math.PI*2; add2(ROOM, new THREE.CylinderGeometry(.45, .5, .08, 8), Mc(0xc9c2b2), Math.cos(a)*4.6, .04, -2.6 + Math.sin(a)*4.6, false); }
    trees(12, 10, 20, 37); BOUND = {r: 6.2, cz: -1}; ANCH = Object.assign({}, BASE_ANCH, {seat: [0, 2.2], mat: [0, 2.2], stand: [-2.6, 2.6], shelf: [3.2, 2.9], books: [3.2, 2.9], table: [1.4, 2.4], urli: [-1.3, 1.5], lamp: [1.2, 1.4], lamp2: [-1.2, 3.0], incense: [.9, 3.2], candles: [2.0, 1.4], art: null, door: [0, 5.6], water: null, plant: [-4.6, 2.6], plant2: [4.8, .4], chime: null}); }
};

/* ---------- decorations and the fixed objects ---------- */
const DEC = new THREE.Group(); W0.add(DEC);
const LAMPL = new THREE.PointLight(0xffc27a, 0, 9, 1.6); W0.add(LAMPL);
function artTex(kind){ const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f6ead2'; g.fillRect(0, 0, 256, 256);
  if (kind === 1) { g.strokeStyle = '#b8643a'; g.lineWidth = 3; for (let r = 20; r < 120; r += 16) { g.beginPath(); for (let i = 0; i <= 64; i++) { const a = i/64*Math.PI*2, rr = r + 6*Math.sin(a*8); g.lineTo(128 + Math.cos(a)*rr, 128 + Math.sin(a)*rr); } g.stroke(); } }
  else if (kind === 2) { g.fillStyle = '#9fb4d0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#6d7f9e'; g.beginPath(); g.moveTo(0, 200); [[40, 110], [90, 160], [140, 70], [200, 150], [256, 110], [256, 256], [0, 256]].forEach(([x, y]) => g.lineTo(x, y)); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(125, 90); g.lineTo(140, 70); g.lineTo(156, 92); g.fill(); }
  else { g.fillStyle = '#e88aa6'; for (let i = 0; i < 8; i++) { g.save(); g.translate(128, 150); g.rotate(-Math.PI/2 + (i - 3.5)*.32); g.beginPath(); g.ellipse(0, -45, 16, 48, 0, 0, Math.PI*2); g.fill(); g.restore(); } g.fillStyle = '#5a8a4a'; g.fillRect(60, 196, 136, 10); }
  g.strokeStyle = '#8a5a32'; g.lineWidth = 14; g.strokeRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); }
const ARTS = [artTex(0), artTex(1), artTex(2)];
const FIX = {}; let smoke = [], chimes = [];
function at(k){ const a = ANCH[k]; return a ? {x: a[0], z: a[1]} : null; }
function buildDecor(){ while (DEC.children.length) DEC.remove(DEC.children[0]); smoke = []; chimes = [];
  for (let i = flames.length - 1; i >= 0; i--) { let inS = false; flames[i].traverseAncestors(a => { if (a === scene) inS = true; }); if (!inS) flames.splice(i, 1); }
  const I = save.sanct.items, V = save.sanct.v, put = (k, fn) => { const p = at(k); if (!p) return; const g = new THREE.Group(); g.position.set(p.x, floorY(), p.z); DEC.add(g); fn(g); return g; };
  const brass = Mc(0xd9a441), wood = Mc(0x8a5a32), dk = Mc(0x5a3a22);
  // fixed: cushion, journal stand, wisdom shelf, door
  FIX.seat = put('seat', g => { add2(g, new THREE.CylinderGeometry(.42, .46, .16, 18), Mc(CUSHC[V.cushion || 0]), 0, .08, 0); add2(g, new THREE.CylinderGeometry(.3, .34, .08, 18), Mc(CUSHC[V.cushion || 0]), 0, .2, 0); });
  FIX.stand = put('stand', g => { add2(g, new THREE.CylinderGeometry(.05, .07, .95, 6), dk, 0, .47, 0); const t = add2(g, new THREE.BoxGeometry(.6, .05, .42), wood, 0, .97, 0); t.rotation.x = -.35;
    [-.15, .15].forEach((x, i) => { const p = add2(g, new THREE.BoxGeometry(.27, .02, .36), Mc(0xf6ead2), x, 1.0, 0, false); p.rotation.x = -.35; p.rotation.z = i ? -.06 : .06; }); g.rotation.y = .5; });
  FIX.shelf = put('shelf', g => { add2(g, new THREE.BoxGeometry(1.6, 1.6, .4), wood, 0, .8, 0); [.35, .85, 1.3].forEach(y => add2(g, new THREE.BoxGeometry(1.5, .04, .42), dk, 0, y, .02, false));
    const sc = document.createElement('canvas'); sc.width = 256; sc.height = 64; const q = sc.getContext('2d'); q.fillStyle = '#3a2a1a'; q.fillRect(0, 0, 256, 64); q.fillStyle = '#f2c14e'; q.font = '28px Marcellus, serif'; q.textAlign = 'center'; q.fillText('✨ ' + tr('Wisdom shelf'), 128, 42);
    const lbl = add2(g, new THREE.PlaneGeometry(1.2, .3), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(sc)}), 0, 1.75, .21, false); });
  FIX.door = put('door', g => { add2(g, new THREE.BoxGeometry(1.4, .06, .8), Mc(0x9a4a3a), 0, .03, 0, false); add2(g, new THREE.TorusGeometry(.7, .06, 6, 20, Math.PI), brass, 0, .02, .3, false).rotation.x = -Math.PI/2; });
  if (I.books) put('books', g => { for (let i = 0; i < 7; i++) add2(g, new THREE.BoxGeometry(.09, .32 + (i % 3)*.05, .24), Mc([0x9b2d3b, 0x2f5e8a, 0xd9a441, 0x4f7a4a][i % 4]), -.55 + i*.12, .55 + (.32 + (i % 3)*.05)/2 - .16, .02, false); for (let i = 0; i < 5; i++) add2(g, new THREE.BoxGeometry(.09, .28, .22), Mc([0x6b4426, 0xb8643a, 0x3d3f8f][i % 3]), .1 + i*.12, 1.04, .02, false); });
  const lampAt = k => put(k, g => { add2(g, new THREE.CylinderGeometry(.05, .12, .55, 8), brass, 0, .28, 0); add2(g, new THREE.CylinderGeometry(.14, .06, .08, 10), brass, 0, .6, 0); makeFlame(g, 0, .66, 0, 1.1, brass); });
  if (I.lamp) { lampAt('lamp'); lampAt('lamp2'); }
  if (I.plant) { const v = V.plant || 0; ['plant', 'plant2'].forEach(k => put(k, g => { add2(g, new THREE.CylinderGeometry(.32, .24, .5, 10), Mc(0xb8643a), 0, .25, 0);
    if (v === 0) add2(g, new THREE.SphereGeometry(.36, 8, 6), Mc(0x4f8a3a), 0, .78, 0); else if (v === 1) for (let i = 0; i < 7; i++) { const l = add2(g, new THREE.ConeGeometry(.09, .9, 4), Mc(0x3f7a3a), Math.cos(i)*.12, .85, Math.sin(i)*.12, false); l.rotation.z = Math.cos(i)*.5; l.rotation.x = Math.sin(i)*.5; }
    else { add2(g, new THREE.CylinderGeometry(.04, .07, .5, 6), Mc(0x6b4a2e), 0, .7, 0); [[0, 1.0, 0, .32], [.22, .9, .05, .22], [-.2, .92, -.05, .24]].forEach(([x, y, z, r]) => { const f = add2(g, new THREE.SphereGeometry(r, 7, 5), Mc(0x3f6b3a), x, y, z); f.scale.y = .6; }); } })); }
  if (I.mat) put('mat', g => add2(g, new THREE.BoxGeometry(1.7, .025, 1.2), Mc([0xc0581e, 0x2f3270, 0x3f6b3a][V.mat || 0]), 0, .012, 0, false));
  if (I.table) put('table', g => { add2(g, new THREE.BoxGeometry(1.1, .06, .55), wood, 0, .34, 0); [[-.48, -.22], [.48, -.22], [-.48, .22], [.48, .22]].forEach(([x, z]) => add2(g, new THREE.BoxGeometry(.06, .32, .06), dk, x, .16, z)); });
  if (I.art && ANCH.art) put('art', g => { add2(g, new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshLambertMaterial({map: ARTS[V.art || 0]}), 0, 1.9, .18, false); });
  if (I.water && ANCH.water) put('water', g => { add2(g, new THREE.CylinderGeometry(.55, .4, .35, 18), Mc(0xb8643a), 0, .18, 0); const w = add2(g, new THREE.CircleGeometry(.5, 18), new THREE.MeshLambertMaterial({color: 0x6fb3d8}), 0, .34, 0, false); w.rotation.x = -Math.PI/2;
    for (let i = 0; i < 3; i++) { const f = add2(g, new THREE.SphereGeometry(.06, 6, 5), Mc([0xf3a6c0, 0xf2c14e, 0xffffff][i]), Math.cos(i*2)*.25, .37, Math.sin(i*2)*.25, false); f.scale.y = .5; } });
  if (I.urli) put('urli', g => { const y = ANCH.table && I.table && ANCH.urli && ANCH.table[0] === ANCH.urli[0] && ANCH.table[1] === ANCH.urli[1] ? .37 : 0; add2(g, new THREE.CylinderGeometry(.34, .2, .12, 16), brass, 0, y + .06, 0);
    for (let i = 0; i < 9; i++) { const f = add2(g, new THREE.SphereGeometry(.06, 6, 5), Mc([0xf2922e, 0xffd23f, 0xe0473a][i % 3]), Math.cos(i*.7)*(.08 + (i % 3)*.07), y + .14, Math.sin(i*.7)*(.08 + (i % 3)*.07), false); f.scale.y = .6; } });
  if (I.incense) put('incense', g => { add2(g, new THREE.CylinderGeometry(.08, .1, .06, 10), brass, 0, .03, 0); add2(g, new THREE.CylinderGeometry(.008, .008, .4, 4), Mc(0x6b3a22), 0, .25, 0, false);
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), new THREE.MeshBasicMaterial({color: 0xeeeeee, transparent: true, opacity: .25, depthWrite: false})); s.position.set(0, .45 + i*.12, 0); s.userData.ph = i/6; g.add(s); smoke.push(s); } });
  if (I.chime && ANCH.chime) put('chime', g => { add2(g, new THREE.CylinderGeometry(.02, .02, 2.6, 4), dk, 0, 1.3, 0); add2(g, new THREE.CylinderGeometry(.14, .14, .03, 10), wood, 0, 2.5, 0);
    for (let i = 0; i < 5; i++) { const t = add2(g, new THREE.CylinderGeometry(.015, .015, .3 + i*.05, 6), Mc(0xc9c9c9), Math.cos(i*1.25)*.1, 2.2 - i*.02, Math.sin(i*1.25)*.1, false); chimes.push(t); } });
  if (I.candles) put('candles', g => { for (let i = 0; i < 3; i++) { add2(g, new THREE.CylinderGeometry(.05, .05, .14 + i*.06, 10), Mc(0xf6ead2), i*.14 - .14, (.14 + i*.06)/2, (i % 2)*.1); makeFlame(g, i*.14 - .14, .14 + i*.06 + .02, (i % 2)*.1, .5, brass); } });
  const lp = at('lamp') || at('seat'); LAMPL.position.set(lp.x, 1.2, lp.z);
}
function floorY(){ return save.sanct.style === 'river' ? .35 : save.sanct.style === 'courtyard' ? .15 : .12; }
function build(){ clearRoom(); water = null; (BUILD[save.sanct.style] || BUILD.cottage)(); SNOW.forEach(c => c.visible = backdrop.material.map === 'snow'); buildDecor(); ROOM.traverse(o => { if (o.isMesh) o.receiveShadow = true; }); }
build();

/* ---------- moving inside: bounds, floor, colliders ---------- */
window.__saResolve = p => { const lx = p.x - SX, lz = p.z - SZ, B = BOUND;
  let x = lx, z = lz; if (B.r) { const cz = B.cz || 0, d = Math.hypot(x, z - cz); if (d > B.r) { x *= B.r/d; z = cz + (z - cz)*B.r/d; } } else { x = Math.max(-B.hx, Math.min(B.hx, x)); z = Math.max(-B.hz, Math.min(B.hz, z)); }
  for (const c of COLS.concat([at('shelf'), at('stand')].filter(Boolean).map(a => ({x: a.x, z: a.z, r: .55})))) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = c.r + .35; if (d < m && d > 1e-6) { x = c.x + dx/d*m; z = c.z + dz/d*m; } }
  p.x = SX + x; p.z = SZ + z; };
window.__saH = () => floorY();

/* ---------- walls fade when they stand between the camera and you ---------- */
const _cv = new THREE.Vector3();
function cutaway(){ const c = camera.position, lx = c.x - SX, lz = c.z - SZ, P = player.a.g.position, px = P.x - SX, pz = P.z - SZ;
  for (const w of CUT) { let hide = false;
    if (w.under) hide = Math.hypot(lx, lz) < w.under + 2 && c.y < 6.2;
    else if (w.roof) hide = Math.hypot(lx, lz) > 6.5 || c.y > 5;
    else if (w.soft) hide = Math.hypot(lx - w.x, lz - w.z) < 3.6 || ((lx - px)*w.nx + (lz - pz)*w.nz > 2 && (lx*w.nx + lz*w.nz) > (w.x*w.nx + w.z*w.nz) - 1.5);
    else hide = (lx - w.x)*w.nx + (lz - w.z)*w.nz > -.2;
    w.m.visible = !hide; } }

/* ---------- entering and leaving ---------- */
const ent = new THREE.Group(); ent.position.set(GATE.x, 0, GATE.z); ent.rotation.y = Math.PI/2; scene.add(ent);
(() => { const wood = Mc(0x7a4a22), brass = Mc(0xd9a441); [-.9, .9].forEach(x => add2(ent, new THREE.BoxGeometry(.22, 2.6, .22), wood, x, 1.3, 0)); add2(ent, new THREE.BoxGeometry(2.4, .24, .34), wood, 0, 2.7, 0);
  add2(ent, new THREE.TorusGeometry(.82, .07, 6, 20, Math.PI), brass, 0, 2.05, 0, false); add2(ent, new THREE.BoxGeometry(1.5, .05, 1), Mc(0x9a4a3a), 0, .03, .9, false);
  for (let i = 0; i < 2; i++) { const p = add2(ent, new THREE.CylinderGeometry(.22, .17, .35, 8), Mc(0xb8643a), i ? 1.25 : -1.25, .18, .25); add2(ent, new THREE.SphereGeometry(.26, 7, 5), Mc(0x4f8a3a), i ? 1.25 : -1.25, .55, .25); }
  boardSign(ent, '🏡 My Sanctuary', '#5a3a22', 0, 3.25, .02, 0, 2.2, .45); })();
let returnTo = null, nearGate = false, nearObj = null;
function fadeTo(fn){ const f = document.getElementById('tourFade'); if (typeof fade === 'function') return fade(fn); fn(); }
function enter(){ if (!save.sanct.seen) return intro(); fadeTo(() => { try { standUp(); } catch (_) {} player.path = null; if (player.riding) ACTIONS.getOff();
    const d = at('door'); player.a.g.position.set(SX + d.x, floorY(), SZ + d.z - 1.2); player.a.ry = player.a.g.rotation.y = Math.PI; cam.yaw = 0; cam.pitch = .42; cam.dist = 7.5;
    document.body.classList.add('sa'); try { Sound.hush('sanctuary', true); } catch (_) {} refreshUI(); }); }
function leave(){ fadeTo(() => { try { standUp(); } catch (_) {} silenceEnd(true); player.a.g.position.set(GATE.x + 1.8, 0, GATE.z); player.a.ry = player.a.g.rotation.y = Math.PI/2; cam.yaw = Math.PI/2;
    document.body.classList.remove('sa'); try { Sound.hush('sanctuary', false); } catch (_) {} refreshUI(); }); }
ACTIONS.saEnter = enter; ACTIONS.saLeave = leave; ACTIONS.saArrange = () => openPanel('style');
ACTIONS.saJournal = () => window.__jr && __jr.open(); ACTIONS.saShelf = () => shelf(); ACTIONS.saSit = () => silenceStart();

/* ---------- the panel (style · decorate · about) ---------- */
const pan = document.createElement('div'); pan.id = 'saPan'; pan.hidden = true; pan.setAttribute('role', 'dialog'); document.body.appendChild(pan);
let tab = 'style';
function openPanel(t, html){ tab = t || tab; pan.hidden = false; pan.dir = RTL.has(lang) ? 'rtl' : 'ltr'; render(html); }
function render(html){ const s = save.sanct;
  const body = html || (tab === 'style' ? `<div class="sa-styles">${STYLES.map(([k, ic, n, d]) => `<button type="button" class="sa-style${s.style === k ? ' on' : ''}" data-style="${k}"><span>${ic}</span><b>${esc(tr(n))}</b><small>${esc(tr(d))}</small></button>`).join('')}</div>`
    : tab === 'decor' ? `<div class="sa-items">${ITEMS.map(([k, ic, n, vars]) => { const okHere = !['art', 'water', 'chime'].includes(k) || ANCH[k]; return `<div class="sa-item${s.items[k] ? ' on' : ''}${okHere ? '' : ' na'}"><button type="button" class="sa-tog" data-item="${k}"${okHere ? '' : ' disabled'}><span>${ic}</span><b>${esc(tr(n))}</b><i></i></button>${vars && s.items[k] ? `<div class="sa-vars">${vars.map((v, i) => `<button type="button" class="${(s.v[k] || 0) === i ? 'on' : ''}" data-var="${k}:${i}">${esc(tr(v))}</button>`).join('')}</div>` : ''}${okHere ? '' : `<small>${esc(tr('Not in this style'))}</small>`}</div>`; }).join('')}
      <div class="sa-item on"><div class="sa-tog sa-fixed"><span>🪷</span><b>${esc(tr('Meditation cushion'))}</b></div><div class="sa-vars">${CUSH.map((v, i) => `<button type="button" class="${(s.v.cushion || 0) === i ? 'on' : ''}" data-var="cushion:${i}">${esc(tr(v))}</button>`).join('')}</div></div></div>`
    : `<div class="sa-about"><p>${esc(tr('This is your own quiet space. Everything here is free, and nobody else can see it.'))}</p><p>${esc(tr('Visitors: only by your invitation. Invitations will open when multiplayer returns.'))}</p><p class="sa-note">${esc(tr('A virtual space for rest and reflection. It is not a consecrated space and does not replace real practice.'))}</p></div>`);
  pan.innerHTML = `<div class="sa-box"><header><b>🏡 ${esc(tr('My Sanctuary'))}</b><button type="button" class="sa-x" data-act="close" aria-label="${esc(tr('Close'))}">✕</button></header>${html ? '' : `<nav>${[['style', S('Style')], ['decor', S('Decorate')], ['about', S('About')]].map(([k, l]) => `<button type="button" class="${tab === k ? 'on' : ''}" data-tab="${k}">${esc(tr(l))}</button>`).join('')}</nav>`}<div class="sa-body">${body}</div></div>`; }
pan.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) { if (e.target === pan) pan.hidden = true; return; } e.stopPropagation(); const D = b.dataset;
  if (D.act === 'close') { pan.hidden = true; return; } if (D.act === 'introOk') { save.sanct.seen = 1; persist(); pan.hidden = true; enter(); return; }
  if (D.tab) return openPanel(D.tab);
  if (D.style) { save.sanct.style = D.style; persist(); build(); const d = at('seat'); player.a.g.position.set(SX + d.x, floorY(), SZ + d.z + 2); refreshUI(); return render(); }
  if (D.item) { save.sanct.items[D.item] = save.sanct.items[D.item] ? 0 : 1; persist(); buildDecor(); return render(); }
  if (D.var) { const [k, i] = D.var.split(':'); save.sanct.v[k] = +i; persist(); buildDecor(); return render(); } });
function intro(){ openPanel('about', `<div class="sa-about"><div class="sa-big">🏡</div><h3>${esc(tr('Your Inner Sanctuary'))}</h3><p>${esc(tr('A private space that is only yours. Choose a style, decorate it, write in your journal, read saved words, or simply sit in silence.'))}</p>
  <p class="sa-note">${esc(tr('Everything here is free. It is a virtual space for rest and reflection, not a consecrated space or a substitute for real practice.'))}</p><button type="button" class="sa-go" data-act="introOk">${esc(tr('Enter'))}</button></div>`); }
function shelf(){ const J = window.__jr, Q = J && J.quotes ? J.quotes : [], fav = J ? J.JD().favQ : [], L = fav.map(u => Q.find(q => q.u === u)).filter(Boolean);
  openPanel('shelf', `<div class="sa-shelf"><h3>✨ ${esc(tr('Wisdom shelf'))}</h3>${L.length ? L.map(q => `<blockquote lang="en" dir="ltr">“${esc(q.t)}”<cite>— Sadhguru · <a href="${esc(q.u)}" target="_blank" rel="noopener">${esc(q.d)}</a></cite></blockquote>`).join('') : `<p>${esc(tr('Quotes you save with ☆ in your journal’s Daily inspiration will rest here.'))}</p>`}
    <button type="button" class="sa-go" data-act="close" onclick="window.__jr && __jr.openSub && __jr.openSub('inspire')">✨ ${esc(tr('Open daily inspiration'))}</button></div>`); }

/* ---------- sitting in silence, with an optional gentle timer ---------- */
const SIL = {on: false, t: 0, dur: 0}; const silBar = document.createElement('div'); silBar.id = 'saSil'; silBar.hidden = true; document.body.appendChild(silBar);
function silenceStart(){ const d = at('seat'); player.path = null; try { standUp(); } catch (_) {} player.a.g.position.set(SX + d.x, floorY() + .18, SZ + d.z); player.a.ry = player.a.g.rotation.y = Math.PI; cam.yaw = 0;
  try { sitOn(null); } catch (_) {} player.a.g.position.set(SX + d.x, floorY() + .18, SZ + d.z); SIL.on = true; SIL.t = 0; SIL.dur = 0; silUI(); try { Sound.bell(523, .1); } catch (_) {} }
function silUI(){ silBar.hidden = !SIL.on; if (!SIL.on) return; const left = SIL.dur ? Math.max(0, SIL.dur - SIL.t) : SIL.t, m = Math.floor(left/60), s = Math.floor(left % 60);
  silBar.innerHTML = `<span>🪷 ${m}:${String(s).padStart(2, '0')}</span>${[0, 5, 10, 20].map(n => `<button type="button" class="${SIL.dur === n*60 ? 'on' : ''}" data-min="${n}">${n ? n + ' ' + esc(tr('min')) : esc(tr('Open'))}</button>`).join('')}`; }
silBar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); SIL.dur = +b.dataset.min*60; SIL.t = 0; silUI(); });
function silenceEnd(quiet){ if (!SIL.on) return; SIL.on = false; silBar.hidden = true; if (!quiet) try { Sound.bell(523, .1); setTimeout(() => Sound.bell(523, .07), 2200); } catch (_) {} }

/* ---------- generated ambience for each style ---------- */
const AMB = {g: null, n: null, f: null, tm: 0, on: false};
function ambOn(){ const ctx = Sound.ctx; if (!ctx || AMB.on) return; AMB.on = true; const g = AMB.g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination);
  const n = ctx.sampleRate*3, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = (l + .02*(Math.random()*2 - 1))/1.02; d[i] = l*3.5; }
  const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; const f = AMB.f = ctx.createBiquadFilter(); f.Q.value = .5; const ng = AMB.n = ctx.createGain(); s.connect(f); f.connect(ng); ng.connect(g); s.start(); AMB.src = s;
  const tick = () => { if (!AMB.on) return; const c2 = Sound.ctx, st = save.sanct.style, h = localHour(), day = h > 5.5 && h < 18.5, t0 = c2.currentTime + .05;
    const bird = (base, reps) => { for (let r = 0; r < reps; r++) { const o = c2.createOscillator(), e = c2.createGain(), t = t0 + r*.12; o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base*1.3, t + .07); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.012, t + .015); e.gain.exponentialRampToValueAtTime(.0004, t + .1); o.connect(e); e.connect(AMB.g); o.start(t); o.stop(t + .12); } };
    if (day && ['forest', 'courtyard', 'lotus', 'river'].includes(st)) bird(2300 + Math.random()*1500, 2 + Math.floor(Math.random()*3));
    else if (!day && ['forest', 'lotus', 'river', 'courtyard'].includes(st)) { const o = c2.createOscillator(), e = c2.createGain(); o.frequency.value = 4300; e.gain.value = 0; for (let p = 0; p < 7; p++) { e.gain.setValueAtTime(.004, t0 + p*.045); e.gain.setValueAtTime(0, t0 + p*.045 + .022); } o.connect(e); e.connect(AMB.g); o.start(t0); o.stop(t0 + .4); }
    else if (st === 'cave') { const o = c2.createOscillator(), e = c2.createGain(); o.frequency.setValueAtTime(1400 + Math.random()*500, t0); o.frequency.exponentialRampToValueAtTime(500, t0 + .08); e.gain.setValueAtTime(.02, t0); e.gain.exponentialRampToValueAtTime(.0003, t0 + .5); o.connect(e); e.connect(AMB.g); o.start(t0); o.stop(t0 + .55); }
    else if (st === 'cottage') { const o = c2.createBufferSource(), bb = c2.createBuffer(1, 800, c2.sampleRate), dd = bb.getChannelData(0); for (let i = 0; i < 800; i++) dd[i] = (Math.random()*2 - 1)*Math.exp(-i/120); o.buffer = bb; const e = c2.createGain(); e.gain.value = .05; o.connect(e); e.connect(AMB.g); o.start(t0); }
    AMB.tm = setTimeout(tick, (st === 'cottage' ? 500 : 1400) + Math.random()*(st === 'cottage' ? 1600 : 3800)); };
  AMB.tm = setTimeout(tick, 1200); }
function ambSet(){ const ctx = Sound.ctx; if (!ctx) return; ambOn(); if (!AMB.g) return; const inside = saIn() && !Sound.silence && !(Sound.hushes && Sound.hushes.has && Sound.hushes.has('journal')), st = save.sanct.style, t = ctx.currentTime;
  const v = inside ? ((save.lv && typeof save.lv.amb === 'number') ? save.lv.amb : .6) : 0; AMB.g.gain.setTargetAtTime(v*v, t, .8);
  const P = {cottage: ['lowpass', 300, .05], forest: ['bandpass', 700, .03], courtyard: ['lowpass', 500, .02], river: ['bandpass', 1200, .09], cave: ['lowpass', 220, .04], stone: ['lowpass', 200, .015], lotus: ['bandpass', 900, .035]}[st];
  AMB.f.type = P[0]; AMB.f.frequency.setTargetAtTime(P[1], t, .5); AMB.n.gain.setTargetAtTime(P[2], t, .8); }

/* ---------- buttons, tick, privacy ---------- */
window.__saUI = (primary, sec) => {
  if (!saIn()) { if (!nearGate) return null; return {primary: B_('🏡 Enter my sanctuary', 'saEnter'), sec: primary ? [primary, ...(sec || [])] : sec, name: tr('My Sanctuary'), info: tr('A private space that is only yours')}; }
  const o = {sec: [B_('✨ Arrange', 'saArrange')], name: tr('My Sanctuary'), info: tr(STYLES.find(s => s[0] === save.sanct.style)[2])};
  if (SIL.on) o.primary = B_('Stand up', 'stand');
  else if (nearObj === 'stand') o.primary = B_('📖 Open my journal', 'saJournal');
  else if (nearObj === 'shelf') o.primary = B_('✨ Wisdom shelf', 'saShelf');
  else if (nearObj === 'seat') o.primary = B_('🪷 Sit in silence', 'saSit');
  else if (nearObj === 'door') o.primary = B_('🚪 Back to the ashram', 'saLeave');
  else o.primary = B_('🪷 Sit in silence', 'saSit');
  if (nearObj !== 'door') o.sec.push(B_('🚪 Back to the ashram', 'saLeave'));
  return o; };
let t0 = 0;
window.__saTick = (dt, t) => { const P = player.a.g.position;
  if (!saIn()) { const n = Math.hypot(P.x - GATE.x, P.z - GATE.z) < 2.6; if (n !== nearGate) { nearGate = n; refreshUI(); } if (AMB.on && (t0 += dt) > .5) { t0 = 0; ambSet(); } if (document.body.classList.contains('sa')) document.body.classList.remove('sa'); return; }
  if (!document.body.classList.contains('sa')) { document.body.classList.add('sa'); try { Sound.hush('sanctuary', true); } catch (_) {} }
  const lx = P.x - SX, lz = P.z - SZ; let best = null, bd = 1.5; for (const k of ['stand', 'shelf', 'seat', 'door']) { const a = at(k); if (!a) continue; const d = Math.hypot(lx - a.x, lz - a.z); if (d < bd) { bd = d; best = k; } }
  if (best !== nearObj) { nearObj = best; refreshUI(); }
  if (SIL.on) { if (!player.sitting) silenceEnd(true); else { SIL.t += dt; if (SIL.dur && SIL.t >= SIL.dur) { silenceEnd(); refreshUI(); } else if ((SIL.u = (SIL.u || 0) + dt) > .5) { SIL.u = 0; silUI(); } } }
  cutaway(); if (water) water.material.map.offset.x -= dt*.05;
  smoke.forEach(s => { const k = (t*.25 + s.userData.ph) % 1; s.position.y = .45 + k*.9; s.position.x = Math.sin(k*6)*.06; s.material.opacity = .28*(1 - k); s.scale.setScalar(1 + k*2); });
  chimes.forEach((c, i) => c.rotation.z = Math.sin(t*1.6 + i)*.08);
  const h = localHour(), night = h > 18.3 || h < 5.8; LAMPL.intensity = save.sanct.items.lamp || save.sanct.items.candles ? (night ? 1.6 : .5) : 0;
  if (window.__tour && __tour.guide) __tour.guide.g.visible = false;
  if (typeof Net !== 'undefined') for (const r of Net.remotes.values()) if (r.a) r.a.g.visible = false;
  if ((t0 += dt) > .5) { t0 = 0; ambSet(); } };
// what others receive while you are inside: you appear "away" at the gate, hidden on newer clients
window.__saAway = pres => { if (!saIn()) return; pres.x = GATE.x; pres.z = GATE.z; pres.q = 1; };

/* ---------- 🏡 in the top bar ---------- */
(() => { const host = document.getElementById('tr2'); if (!host) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'saChip'; b.className = 'chip glass mini'; b.textContent = '🏡';
  b.setAttribute('aria-label', tr('My Sanctuary')); b.title = tr('My Sanctuary'); b.addEventListener('click', e => { e.stopPropagation(); if (saIn()) openPanel('style'); else if (player.a.g.position.x > 1000) toast(tr('Your sanctuary opens from the ashram 🏡')); else enter(); }); host.appendChild(b); })();
window.__sa = {enter, leave, build, buildDecor, openPanel, shelf, silenceStart, SIL, STYLES, ITEMS, GATE, SX, at: k => at(k), cut: () => CUT, near: () => nearObj};
})();

