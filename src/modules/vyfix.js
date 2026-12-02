/* ================= v54: the Velliangiri bus you can get off, and a mountain camera that stays out of hills and trees ================= */
(() => { const T = __I18N_vyfix__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

/* ---------- 1. boarding card + a short bus ride with "Get off" ---------- */
const board = document.createElement('div'); board.id = 'vyBoard'; board.className = 'vyb-back'; board.hidden = true; document.body.appendChild(board);
const ride = document.createElement('div'); ride.id = 'vyRide'; ride.className = 'vyr'; ride.hidden = true;
ride.innerHTML = '<canvas id="vyRideCv"></canvas><div class="vyr-ui"><div class="vyr-t" id="vyRideT"></div><div class="vyr-bar"><i id="vyRideBar"></i></div><button type="button" class="vyr-off" id="vyRideOff"></button></div>';
document.body.appendChild(ride);
const rcv = ride.querySelector('canvas'), rg = rcv.getContext('2d');
const origBus = ACTIONS.vyBus, origResume = ACTIONS.vyBusResume, origHome = ACTIONS.vyHome;
const RIDE = {on: false, dir: 0, t: 0, dur: 4.6, then: null, hum: 0, last: 0, fast: 1};
function boardShow(resume){
  const n = (VYS.hill || 0) + 1, cont = VYS.hill > 0 && !VYS.summit;
  board.innerHTML = `<div class="vyb-card" role="dialog" aria-modal="true" aria-labelledby="vybH"><button type="button" class="vyb-x" data-vyb="no" aria-label="${esc(tr('Close'))}">✕</button>
    <h2 id="vybH">🚌 ${esc(tr('Velliangiri Yatra'))}</h2>
    <p>${esc(resume ? tr('The bus takes you to the rest house where you stopped, on hill {n}.', {n}) : cont ? tr('The bus takes you to the base camp. Your progress is saved at hill {n}.', {n}) : tr('A bus to the foothills of the Velliangiri mountains. Walk the seven hills with water and food in your backpack.'))}</p>
    <p class="vyb-fine">${esc(tr('You can get off the bus while it drives, and come back from the mountain any time.'))}</p>
    <div class="vyb-btns"><button type="button" class="primary" data-vyb="go">🚌 ${esc(tr('Board the bus'))}</button><button type="button" data-vyb="no">${esc(tr('Not now'))}</button></div>
    <button type="button" class="vyb-link" data-vyb="info">ℹ️ ${esc(tr('What is this?'))}</button></div>`;
  board._resume = !!resume; board.hidden = false; setTimeout(() => { const b = board.querySelector('[data-vyb=go]'); b && b.focus({preventScroll: true}); }, 40); }
board.addEventListener('click', e => { const b = e.target.closest('[data-vyb]'); if (!b && e.target !== board) return; const a = b ? b.dataset.vyb : 'no';
  if (a === 'no') { board.hidden = true; return; }
  if (a === 'info') { board.hidden = true; return ACTIONS.vyIntro(); }
  if (a === 'go') { board.hidden = true; const resume = board._resume; VYS.introSeen = 1; persist(); rideStart(1, () => resume ? origResume() : origBus()); } });
function rideStart(dir, then){ RIDE.on = true; RIDE.dir = dir; RIDE.t = 0; RIDE.then = then; RIDE.last = performance.now(); RIDE.hum = 0;
  document.getElementById('vyRideT').textContent = dir > 0 ? tr('On the way to the Velliangiri foothills…') : tr('On the way back to the ashram…');
  const off = document.getElementById('vyRideOff'); off.textContent = dir > 0 ? '🚪 ' + tr('Get off') : '⛰️ ' + tr('Stay on the mountain');
  sizeRide(); ride.hidden = false; ride.classList.remove('out'); window.__vyLock = 1; try { Sound.hush && Sound.hush('bus', true); } catch (_) {} setTimeout(() => off.focus({preventScroll: true}), 60); }
function rideEnd(cancel){ if (!RIDE.on) return; RIDE.on = false; window.__vyLock = 0; try { Sound.hush && Sound.hush('bus', false); } catch (_) {}
  if (cancel) { ride.classList.add('out'); setTimeout(() => { ride.hidden = true; }, 350); toast(RIDE.dir > 0 ? tr('You got off the bus. It waits here whenever you are ready 🚌') : tr('You stay on the mountain ⛰️')); refreshUI(); return; }
  const f = RIDE.then; RIDE.then = null; f && f(); setTimeout(() => { ride.hidden = true; }, 470); }
document.getElementById('vyRideOff').addEventListener('click', () => rideEnd(true));
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (RIDE.on) { e.preventDefault(); rideEnd(true); } else if (!board.hidden) board.hidden = true; });
ACTIONS.vyBus = () => boardShow(false);
ACTIONS.vyBusResume = () => boardShow(true);
ACTIONS.vyHome = () => rideStart(-1, () => origHome());
function sizeRide(){ const d = Math.min(2, devicePixelRatio || 1); rcv.width = innerWidth*d; rcv.height = innerHeight*d; rcv.style.width = innerWidth + 'px'; rcv.style.height = innerHeight + 'px'; rg.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', () => { if (!ride.hidden) sizeRide(); });
const TREES = Array.from({length: 18}, (_, i) => [Math.random(), .6 + Math.random()*.7, i % 3]);
function drawRide(t){ const w = innerWidth, h = innerHeight, g = rg, gy = h*.66, sp = RIDE.dir;
  let q = g.createLinearGradient(0, 0, 0, gy); q.addColorStop(0, '#8ec5e6'); q.addColorStop(1, '#f4e8c4'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,248,220,.9)'; g.beginPath(); g.arc(w*.8, h*.18, Math.min(w, h)*.06, 0, Math.PI*2); g.fill();
  const hills = (base, amp, k, speed, col) => { g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 20; x += 16) { const X = x + t*speed*sp; g.lineTo(x, base - Math.sin(X*k)*amp - Math.sin(X*k*2.7 + 1)*amp*.35); } g.lineTo(w, h); g.fillStyle = col; g.fill(); };
  hills(gy - h*.16, h*.06, .004, 14, '#8aa7b8'); hills(gy - h*.07, h*.05, .007, 40, '#6f9a52'); hills(gy, h*.02, .012, 90, '#5f8a3a');
  TREES.forEach(([u, s, k]) => { const x = ((u*(w + 200) - t*150*sp) % (w + 200) + w + 200) % (w + 200) - 100, y = gy + 6, r = 26*s;
    g.fillStyle = '#5a4030'; g.fillRect(x - 3, y - r*1.6, 6, r*1.6); g.fillStyle = ['#3f6b34', '#4a7a3c', '#355f2e'][k]; g.beginPath(); g.arc(x, y - r*1.8, r, 0, Math.PI*2); g.fill(); });
  g.fillStyle = '#6b6058'; g.fillRect(0, gy + 10, w, h*.12); g.fillStyle = '#d8d0bc'; const W2 = w + 160; for (let x = 0; x < W2; x += 80) g.fillRect(((x - t*320*sp) % W2 + W2) % W2 - 80, gy + 10 + h*.055, 40, 4);
  g.fillStyle = '#7fae4a'; g.fillRect(0, gy + 10 + h*.12, w, h);
  // the bus (side view), gently bouncing
  const bw = Math.min(w*.62, 420), bh = bw*.36, bx = (w - bw)/2, by = gy + 10 + h*.06 - bh - bw*.07 + Math.sin(t*14)*1.5;
  g.save(); if (sp < 0) { g.translate(w, 0); g.scale(-1, 1); }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(bx + bw/2, by + bh + bw*.07, bw*.48, bw*.03, 0, 0, Math.PI*2); g.fill();
  const rr = (x, y, W, H, R) => { g.beginPath(); g.moveTo(x + R, y); g.arcTo(x + W, y, x + W, y + H, R); g.arcTo(x + W, y + H, x, y + H, R); g.arcTo(x, y + H, x, y, R); g.arcTo(x, y, x + W, y, R); g.closePath(); };
  g.fillStyle = '#f2c14e'; rr(bx, by + bh*.42, bw, bh*.58, bw*.03); g.fill(); g.fillStyle = '#f4efe6'; rr(bx, by, bw, bh*.5, bw*.04); g.fill();
  g.fillStyle = '#c0392b'; g.fillRect(bx, by + bh*.46, bw, bh*.07);
  g.fillStyle = '#2c4a6a'; for (let i = 0; i < 6; i++) { rr(bx + bw*.06 + i*bw*.145, by + bh*.1, bw*.11, bh*.27, 4); g.fill(); }
  g.fillStyle = '#3b6d8f'; rr(bx + bw*.9, by + bh*.08, bw*.08, bh*.3, 4); g.fill();
  [[.2], [.78]].forEach(([u]) => { const cx = bx + bw*u, cy = by + bh, r = bw*.075; g.fillStyle = '#1c1c1c'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI*2); g.fill(); g.strokeStyle = '#9a9a9a'; g.lineWidth = 3;
    for (let k = 0; k < 3; k++) { const a = t*12 + k*2.1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a)*r*.7, cy + Math.sin(a)*r*.7); g.stroke(); } });
  g.restore();
  const vg = g.createRadialGradient(w/2, h/2, Math.min(w, h)*.3, w/2, h/2, Math.max(w, h)*.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,20,10,.35)'); g.fillStyle = vg; g.fillRect(0, 0, w, h); }

/* ---------- 2. a mountain camera that stays out of the hillside and the trees ---------- */
const {S: SS, LEN, crossY, nearest} = VY;
const offsFor = w => { const o3 = Math.max(40, w + 32), o2 = Math.max(26, w + 20), o1 = Math.max(16, w + 11); return [-o3, -o2, -o1, -(w + 7), -(w + 5), -(w + 3.2), -(w + 1.5), -(w + .7), -w, -w*.5, 0, w*.5, w, w + .7, w + 1.5, w + 3.2, w + 5, w + 7, o1, o2, o3]; };
function rowY(i, d){ const p = SS[i], offs = offsFor(p.w); if (d <= offs[0]) return crossY(i, offs[0]); if (d >= offs[offs.length - 1]) return crossY(i, offs[offs.length - 1]);
  for (let c = 0; c < offs.length - 1; c++) if (d <= offs[c + 1]) { const a = offs[c], b = offs[c + 1], f = (d - a)/(b - a); return crossY(i, a)*(1 - f) + crossY(i, b)*f; } return crossY(i, d); }
// the height of the ground mesh itself (rows every 2 samples, the same columns as the mesh)
function meshY(x, z){ const q = nearest(x, z); if (!q) return -1e9; const r0 = Math.max(0, Math.min(LEN - 2, Math.floor(q.sf/2)*2)), r1 = Math.min(LEN, r0 + 2), f = (q.sf - r0)/2;
  return rowY(r0, q.d)*(1 - f) + rowY(r1, q.d)*f; }
// trees, pines, bamboo and rocks along the trail, in a 4 m grid
const OB = new Map(), CELL = 4, okey = (x, z) => Math.floor(x/CELL) + ',' + Math.floor(z/CELL);
const addOb = o => { const k = okey(o.x, o.z); (OB.get(k) || OB.set(k, []).get(k)).push(o); };
(() => { const L = window.__vyObs; if (!L) return;
  L.trees.forEach(m => { const sc = m[3]; addOb({x: m[0], z: m[2], r: .3*sc, y0: m[1] - .2, y1: m[1] + 3*sc, cyl: 1}); addOb({x: m[0], z: m[2], r: 1.55*sc, cy: m[1] + 3.6*sc}); });
  L.pines.forEach(m => { const sc = m[3]; addOb({x: m[0], z: m[2], r: 1.15*sc, y0: m[1] - .2, y1: m[1] + 4.6*sc, cyl: 1}); });
  L.bamboo.forEach(m => { const sc = m[3]; addOb({x: m[0], z: m[2], r: .75, y0: m[1] - .2, y1: m[1] + 6*sc, cyl: 1}); });
  L.rocks.forEach(m => { const sc = m[3]; addOb({x: m[0], z: m[2], r: .85*sc, cy: m[1] + .3*sc}); }); })();
const H = new THREE.Vector3(), Cv = new THREE.Vector3();
// the first obstacle the line from the head to the camera runs into (as a distance from the head), or Infinity
function firstHit(hx, hy, hz, cx, cy, cz){ const dx = cx - hx, dy = cy - hy, dz = cz - hz, len = Math.hypot(dx, dy, dz), l2 = dx*dx + dz*dz || 1e-6; let best = Infinity;
  const x0 = Math.floor((Math.min(hx, cx) - 2.5)/CELL), x1 = Math.floor((Math.max(hx, cx) + 2.5)/CELL), z0 = Math.floor((Math.min(hz, cz) - 2.5)/CELL), z1 = Math.floor((Math.max(hz, cz) + 2.5)/CELL);
  for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) { const list = OB.get(a + ',' + b); if (!list) continue;
    for (const o of list) {
      if (Math.hypot(o.x - hx, o.z - hz) < o.r + .5) continue;   // the player is standing in it: ignore
      if (o.cyl) { const t = Math.max(0, Math.min(1, ((o.x - hx)*dx + (o.z - hz)*dz)/l2)), px = hx + dx*t - o.x, pz = hz + dz*t - o.z, d2 = Math.hypot(px, pz), R = o.r + .3;
        if (d2 >= R) continue; const back = Math.sqrt(R*R - d2*d2)/Math.sqrt(l2), te = Math.max(0, t - back), y = hy + dy*te; if (y < o.y0 || y > o.y1 + .3) continue; best = Math.min(best, te*len); }
      else { const ox = o.x - hx, oy = o.cy - hy, oz = o.z - hz, t = Math.max(0, Math.min(1, (ox*dx + oy*dy + oz*dz)/(len*len))), px = dx*t - ox, py = dy*t - oy, pz = dz*t - oz, d3 = Math.hypot(px, py, pz), R = o.r + .3;
        if (d3 >= R) continue; const te = Math.max(0, t - Math.sqrt(R*R - d3*d3)/len); best = Math.min(best, te*len); } } }
  return best; }
const VC = {k: 1, up: 0, last: performance.now()};
window.__vyCamFix = c => {
  const now = performance.now(), dt = Math.min(.2, (now - VC.last)/1000); VC.last = now;
  const P = player.a.g.position; H.set(P.x, P.y + 1.3, P.z); Cv.copy(c.position);
  const len = H.distanceTo(Cv); if (len < .5) return;
  // trees and rocks in the way: come in front of them
  const hit = firstHit(H.x, H.y, H.z, Cv.x, Cv.y, Cv.z), kd = isFinite(hit) ? Math.max(1.6, hit - .35)/len : 1;
  VC.k = kd < VC.k ? kd : VC.k + (kd - VC.k)*Math.min(1, dt*2.2); const k = Math.min(1, VC.k);
  Cv.lerpVectors(H, Cv, k);
  // the hillside in the way, or under the camera: rise above it
  let need = meshY(Cv.x, Cv.z) + .8;
  for (let i = 1; i <= 8; i++) { const t = i/9, x = H.x + (Cv.x - H.x)*t, z = H.z + (Cv.z - H.z)*t, m = meshY(x, z) + .4; const req = H.y + (m - H.y)/t; if (req > need) need = req; }
  const upD = Math.max(0, Math.min(H.y + 6, need) - Cv.y); VC.up = upD > VC.up ? upD : VC.up + (upD - VC.up)*Math.min(1, dt*2); Cv.y += VC.up;
  if (k < .999 || VC.up > .001) { c.position.copy(Cv); c.lookAt(H.x, H.y, H.z); }
};
let rideLast = performance.now();
window.__vyfixTick = () => { const now = performance.now(), dt = Math.min(.25, (now - rideLast)/1000); rideLast = now;
  if (!RIDE.on) return; RIDE.t += dt*RIDE.fast; drawRide(RIDE.t); document.getElementById('vyRideBar').style.width = Math.min(100, RIDE.t/RIDE.dur*100) + '%';
  if ((RIDE.hum -= dt) <= 0) { RIDE.hum = .45; Sound.tone(62 + Math.random()*6, 70, .5, .028, 'sawtooth'); }
  if (RIDE.t >= RIDE.dur) rideEnd(false); };
window.__vyfix = {VY, RIDE, meshY, firstHit, OB, VC, boardShow, rideStart, rideEnd, board, ride};
})();

