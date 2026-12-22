/* ================= Santa is lost: a small game for the Christmas days =================
   Four dropped presents, each with a note, lead to Santa. He follows you to Adiyogi, takes off his hat and sits quietly beside you.
   Nothing here gives coins, and Santa never goes into a sacred place: he waits outside. Runs only while the Christmas theme is on. */
(() => { const T = __I18N_santa__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const GIFTS = [[-5.4, 28.6, 0xc8262e], [26.4, 50.4, 0x2a8a52], [24.6, 27.4, 0x7a3fa0], [-27.6, 46.6, 0x2f7fd0]], HOME = {x: -14.4, z: 20.4}, DOOR = {x: 0, z: 52}, QUIET = 24;
const NOTES = [S('I followed a cow. She looked like she knew the way.'), S('The cow was not a reindeer. And she ate my map.'), S('I only asked for one cookie. They gave me a whole lunch.'), S('I walked for hours. Why does this tree look so familiar?')];
const TALK = [S('Is it much further? These boots are made for snow.'), S('Nobody here asked me for a present. How nice.'), S('Wow. For once I have no “ho ho ho”.')];
const st = () => save.sn || (save.sn = {s: 0, g: 0, t: 0}), calm = () => FEEL.calm && FEEL.calm(), P = () => player.a.g.position, near = (x, z, r) => { const p = P(); return Math.abs(p.x) < 1000 && Math.hypot(p.x - x, p.z - z) < r; };
const clock = s => Math.floor(s/60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'); let on = null, A = null, boxes = [], sack = null, chat = [], sitT = 0, sat = false, trail = [], talkI = 0, talkT = 0, spot = null, busy = 1, uiT = 0, jt = 0, start = 0;

/* ---------- Santa, his sack, the messages around his head, the presents ---------- */
const icon = e => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = 'rgba(255,255,255,.96)'; g.beginPath(); g.arc(48, 44, 38, 0, 7); g.fill(); g.beginPath(); g.moveTo(30, 74); g.lineTo(26, 94); g.lineTo(50, 80); g.fill(); g.font = '44px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(e, 48, 47); return new THREE.Sprite(new THREE.SpriteMaterial({map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false})); };
function makeSanta(){ const a = makeAvatar({gender: 'm', santa: true, skin: 0xe0a57e, body: 0xc4202a, sash: 0xf4f1ea, hair: 0xf6f4ee, acc: 9}); a.noPres = true;
  sack = new THREE.Group(); a.root.add(sack); sack.position.set(.12, .86, -.6); const bag = new THREE.SphereGeometry(.42, 22, 16), q = bag.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i)/.42, an = Math.atan2(q.getZ(i), q.getX(i)), k = 1 + .05*Math.sin(an*7)*(.5 + .5*y) - .45*Math.max(0, y)**2.4; q.setXYZ(i, q.getX(i)*k, q.getY(i)*1.08, q.getZ(i)*k*.86); } bag.computeVertexNormals();
  add(sack, bag, M(0x8a5a34), 0, 0, 0); add(sack, new THREE.TorusGeometry(.13, .03, 8, 18), M(0xe1b13c), 0, .4, 0, false).rotation.x = Math.PI/2; add(sack, new THREE.ConeGeometry(.17, .18, 14, 1, true), new THREE.MeshLambertMaterial({color: 0x9a683e, side: THREE.DoubleSide}), 0, .47, 0, false).rotation.x = Math.PI;
  chat = ['💬', '🎁', '📱', '❓', '✉️', '❗'].map((e, i) => { const s = icon(e); s.scale.setScalar(.46); a.g.add(s); return s; }); return a; }
function present(c, s = .62){ const g = new THREE.Group(), gold = M(0xe2a72e); add(g, new THREE.BoxGeometry(s, s*.8, s), M(c), 0, s*.4, 0); add(g, new THREE.BoxGeometry(s*1.06, s*.17, s*1.06), M(c), 0, s*.8, 0); for (const [x, z] of [[1.075, .17], [.17, 1.075]]) add(g, new THREE.BoxGeometry(s*x, s*.9, s*z), gold, 0, s*.448, 0, false); for (const q of [-1, 1]) { const t = add(g, new THREE.TorusGeometry(s*.15, s*.045, 7, 16), gold, q*s*.15, s*1.0, 0, false); t.rotation.y = q*.6; } return g; }
function build(){ boxes = GIFTS.map(([x, z, c]) => { const g = present(c); g.position.set(x, heightAt(x, z), z); g.visible = false; scene.add(g); glowAt(g, 0, .5, 0, 2.2, 0xffd27a); return g; }); A = makeSanta(); }
const put = (x, z, ry) => { A.g.position.set(x, heightAt(x, z), z); A.ry = A.g.rotation.y = ry; };

/* ---------- speech bubble and the pill at the top left ---------- */
const bub = document.createElement('p'); bub.id = 'snBub'; bub.dir = 'auto'; bub.hidden = true; bub.setAttribute('role', 'status'); document.body.appendChild(bub); let bubT = 0, bubAt = null; const v = new THREE.Vector3();
const say = (text, at, t = 5) => { bub.textContent = text; bubAt = at; bubT = t; bub.hidden = false; };
function bubble(dt){ if (bub.hidden) return; if ((bubT -= dt) <= 0) { bub.hidden = true; return; } v.copy(bubAt === A ? A.g.position : bubAt); v.y += bubAt === A ? 2.75 + (A.pose === 'sit' ? -.35 : 0) : 1.4; v.project(camera); const ok = v.z < 1; bub.style.visibility = ok ? '' : 'hidden'; if (!ok) return;
  const w = bub.offsetWidth, h = bub.offsetHeight, x = Math.max(12 + w/2, Math.min(innerWidth - 12 - w/2, (v.x*.5 + .5)*innerWidth)), y = Math.max(130 + h, Math.min(innerHeight - 190, (-v.y*.5 + .5)*innerHeight)); bub.style.transform = `translate(${Math.round(x - w/2)}px,${Math.round(y - h)}px)`; }
const pill = document.createElement('div'); pill.id = 'snTrack'; pill.className = 'glass'; pill.hidden = true; pill.innerHTML = '<button type="button" id="snGo"><b dir="auto"></b><span dir="auto"></span></button><button type="button" id="snX" aria-label="✕">✕</button>'; $('#hud').appendChild(pill);
const goal = () => { const q = st(); return q.s === 0 ? {x: GIFTS[q.g][0], z: GIFTS[q.g][1]} : q.s === 1 ? HOME : q.s === 2 ? DOOR : null; };
const active = () => on && started && !st().off && st().s < 3 && Math.abs(P().x) < 1000;
function draw(){ const a = active(); document.body.classList.toggle('sn-on', !!a); pill.hidden = !a; if (!a) return; const q = st(), g = goal(), p = P(), d = Math.round(Math.hypot(g.x - p.x, g.z - p.z));
  const head = '🎅 ' + (q.s < 2 ? tr('Santa is lost!') : tr('Miracle of Mind')) + (q.s === 0 ? ` \u2068${q.g}/4\u2069` : ''), body = sat ? tr('Santa takes off his hat and closes his eyes') + ' · ' + clock(Math.max(0, QUIET - sitT)) : (q.s === 0 ? tr('Follow his presents') : q.s === 1 ? tr('Look behind the Christmas tree') : tr('Walk with Santa to Adiyogi')) + (d > 4 ? ` · \u2068${d} m\u2069` : '');
  const b = pill.querySelector('b'), s = pill.querySelector('span'); if (b.textContent !== head) b.textContent = head; if (s.textContent !== body) s.textContent = body; $('#snX').setAttribute('aria-label', tr('Close')); }
$('#snGo').addEventListener('click', () => { const g = goal(); if (!g || player.riding || player.sitting) return; const p = P(), d = Math.hypot(g.x - p.x, g.z - p.z); if (d < 2.5) return; const k = (d - 1.6)/d; goTo(exitRoute(p.clone(), new THREE.Vector3(p.x + (g.x - p.x)*k, 0, p.z + (g.z - p.z)*k))); });
$('#snX').addEventListener('click', () => { st().off = 1; persist(); draw(); refreshUI(); });

/* ---------- the steps ---------- */
const jingle = up => { [784, 988, 1175, 1568].forEach((f, i) => { Sound.tone(f*(up ? 1 : .75), f*(up ? 1 : .75), .5, .035, 'sine', i*.11); Sound.tone(f*2.01, f*2.01, .25, .01, 'sine', i*.11); }); };
ACTIONS.snOpen = () => { const q = st(), i = q.g; if (q.s !== 0 || !near(GIFTS[i][0], GIFTS[i][1], 3)) return; delete q.off; const at = boxes[i].position.clone(); boxes[i].visible = false; jingle(true); if (!calm()) burst(at.x, at.y + .6, at.z, 14, 'petal'); say('🎅 ' + tr(NOTES[i]), at, 8); q.g++; if (q.g >= GIFTS.length) { q.g = GIFTS.length; q.s = 1; } persist(); show(); draw(); refreshUI(); };
ACTIONS.snMeet = () => { const q = st(); if (q.s !== 1) return; delete q.off; q.s = 2; talkI = 0; talkT = 7; trail = []; persist(); jingle(true); say(tr('Can you take me to Adiyogi? I want to try Miracle of Mind.'), A, 6); draw(); refreshUI(); };
ACTIONS.snSit = () => { ACTIONS.sitAdiyogi(); };
ACTIONS.snAgain = () => { save.sn = {s: 0, g: 0, t: 0}; release(); persist(); show(); draw(); refreshUI(); };
function release(){ if (spot) { spot.occ = null; spot = null; } sat = false; sitT = 0; Sound.hush('santa', false); }
function show(){ if (!A) return; const q = st(), s = on ? q.s : -1; boxes.forEach((b, i) => { b.visible = s === 0 && i === q.g; }); A.g.visible = s >= 1; if (s === 1 || s === 3) { put(HOME.x, HOME.z, .9); A.pose = 'idle'; } if (s === 2) { put(HOME.x, HOME.z, .9); if (started && !near(HOME.x, HOME.z, 14)) { const p = P(); put(p.x - 1.5, p.z + 1.5, 0); } } busy = s === 3 ? 0 : 1; }
const card = document.createElement('div'); card.id = 'snCard'; card.className = 'y-back center'; card.hidden = true; document.body.appendChild(card);
function finish(){ const q = st(); q.s = 3; q.best = Math.min(q.best || 1e9, q.t); const t = clock(q.t); persist(); jingle(true); busy = 0;
  card.innerHTML = `<div class="y-card" role="dialog" aria-modal="true" aria-labelledby="snCardT"><div class="sn-em" aria-hidden="true">🎅🧘</div><h3 id="snCardT">${esc(tr('You helped Santa in {t}', {t}))}</h3><p>“${esc(tr('The best present I ever got.'))}”</p><div class="sn-b"><button type="button" class="primary" data-sn="share">${esc(tr('Share'))}</button><a class="sn-a" href="https://isha.sadhguru.org/in/en/miracle-of-mind" target="_blank" rel="noopener">${esc(tr('Try the free meditation'))}</a><button type="button" class="sn-a" data-sn="close">${esc(tr('Close'))}</button></div></div>`;
  card.dataset.t = t; card.hidden = false; card.querySelector('.primary').focus({preventScroll: true}); draw(); refreshUI(); }
card.addEventListener('click', async e => { const b = e.target.closest('[data-sn]'); if (e.target === card || (b && b.dataset.sn === 'close')) { card.hidden = true; return; } if (!b) return;
  const text = tr('Santa got lost in Isha Yatra. I helped him in {t}. Can you?', {t: card.dataset.t}), url = location.origin + '/'; try { if (navigator.share) await navigator.share({title: 'Isha Yatra', text, url}); else { await navigator.clipboard.writeText(text + ' ' + url); toast(tr('Link copied')); } } catch (_) {} });
document.addEventListener('keydown', e => { if (e.key === 'Escape') card.hidden = true; });

window.__santaUI = (primary, sec) => { if (!on || player.riding || !A) return null; const q = st(), g = GIFTS[q.g], keep = primary ? [primary, ...sec] : sec;
  if (q.s === 0 && near(g[0], g[1], 3)) return {primary: B_('🎁 ' + tr('Open the present'), 'snOpen'), sec: keep.slice(0, 6)};
  if (q.s === 1 && near(HOME.x, HOME.z, 3.6)) return {primary: B_('🎅 ' + tr('Come with me'), 'snMeet'), sec: keep.slice(0, 6)};
  if (q.s === 2 && zone === 'adiyogi' && !player.sitting) return {primary: B_('🙏 ' + tr('Sit with Santa'), 'snSit'), sec: keep.filter(b => b.fn !== 'sitAdiyogi').slice(0, 6)};
  if (q.s === 3 && near(HOME.x, HOME.z, 3.6)) return {primary, sec: [B_('🎅 ' + tr('Play again'), 'snAgain'), ...sec].slice(0, 6)}; return null; };

/* Santa walks in the player's own footsteps, so he goes around things the same way */
function follow(dt){ const p = P(), a = A.g.position; if (Math.abs(p.x) > 1000 || player.riding || zone === 'dhyana') { A.pose = 'idle'; A.speed = 0; return; } if (Math.hypot(p.x - a.x, p.z - a.z) > 32) { put(p.x - 1.6*Math.sin(player.a.ry), p.z - 1.6*Math.cos(player.a.ry), player.a.ry); trail = []; }
  const l = trail[trail.length - 1]; if (!l || Math.hypot(p.x - l[0], p.z - l[1]) > .5) trail.push([p.x, p.z]); const d = Math.hypot(p.x - a.x, p.z - a.z); while (trail.length > 1 && Math.hypot(trail[0][0] - a.x, trail[0][1] - a.z) < .5) trail.shift();
  if (d < 2.1 || !trail.length || __xmas.holy(p)) { A.pose = 'idle'; A.speed = 0; A.ry = faceTo(a, p); if (__xmas.holy(p)) trail = [[p.x, p.z]]; return; }
  const [x, z] = trail[0], q = Math.hypot(x - a.x, z - a.z) || 1, sp = Math.min(q/dt, 2.4 + Math.max(0, d - 2)*1.5, 7.4); a.x += (x - a.x)/q*sp*dt; a.z += (z - a.z)/q*sp*dt; A.ry = Math.atan2(x - a.x, z - a.z); A.pose = 'walk'; A.speed = sp; }
function together(dt){ const p = P(), a = A.g.position, row = player.sitting && player.sitting.x !== undefined && adiSpots.includes(player.sitting);
  if (!row) { if (spot) release(); return false; }
  if (!spot) { spot = adiSpots.filter(s => !s.occ).sort((m, n) => Math.hypot(m.x - p.x, m.z - p.z) - Math.hypot(n.x - p.x, n.z - p.z))[0]; if (!spot) return false; spot.occ = A; }
  const d = Math.hypot(spot.x - a.x, spot.z - a.z); if (d > .12) { const sp = Math.min(d/dt, 2.6); a.x += (spot.x - a.x)/d*sp*dt; a.z += (spot.z - a.z)/d*sp*dt; A.ry = Math.atan2(spot.x - a.x, spot.z - a.z); A.pose = 'walk'; A.speed = sp; return true; }
  if (!sat) { sat = true; A.pose = 'sit'; A.speed = 0; A.ry = spot.ry; bub.hidden = true; Sound.hush('santa', true); Sound.bell(392, .16); }
  sitT += dt; if (sitT >= QUIET) { const s = spot; release(); s.occ = A; spot = s; Sound.bell(523, .14); say(tr('It is so quiet. This is what I was looking for.'), A, 6); st().s = 2.5; persist(); setTimeout(() => { if (st().s === 2.5) { if (spot) { spot.occ = null; spot = null; } finish(); } }, 4200); } return true; }
function tick(dt, t){ if ((uiT -= dt) <= 0) { uiT = .4; const now = XMAS(); if (now !== on) { on = now; if (on && !A) build(); if (!on) { release(); bub.hidden = true; } if (st().s === 2.5) st().s = 2; show(); refreshUI(); } draw(); if (on && started) { const k = (st().s === 0 && near(GIFTS[st().g][0], GIFTS[st().g][1], 3)) + ':' + (st().s % 2 === 1 && near(HOME.x, HOME.z, 3.6)); if (k !== tick.k) { tick.k = k; refreshUI(); } } }
  if (!on || !A) return; const q = st(), still = calm(), far = A.g.position.distanceTo(camera.position) > 70;
  if (started && !start) { start = 1; show(); if (q.s < 3 && !q.off) { q.s === 0 && toast('🎅 ' + tr('Santa is lost!') + ' ' + tr('Follow his presents')); } }
  bubble(dt); if (active() && !sat && q.s <= 2 && (q.g || q.s)) q.t += dt;
  if (q.s === 0) { const b = boxes[q.g]; if (!still) { b.rotation.y = Math.sin(t*.8)*.25; b.position.y = heightAt(b.position.x, b.position.z) + Math.abs(Math.sin(t*2.4))*.09; } if (active() && (jt -= dt) <= 0) { const p = P(), d = Math.hypot(b.position.x - p.x, b.position.z - p.z); jt = d < 6 ? 1.3 : 2.6; if (d < 24 && !(FEEL.quiet(p))) { const f = 1568 + (24 - d)*22, k = .004 + .02*(1 - d/24); Sound.tone(f, f, .22, k, 'sine'); Sound.tone(f*1.5, f*1.5, .16, k*.5, 'sine', .09); } } }
  if (!A.g.visible) return; if (far && q.s !== 2) return;
  if (q.s === 1 || q.s === 3) { const p = P(), d = Math.hypot(p.x - HOME.x, p.z - HOME.z); if (started && d < 9) { A.ry = faceTo(A.g.position, p); if (!A.said && d < 6) { A.said = 1; if (q.s === 1) say(tr('Ho ho… oh no. Two billion messages, and one very busy mind.'), A, 7); else timedPose(A, 'namaskar', 1.8); } } else A.said = 0; }
  if (q.s === 2 && started && !together(dt)) { follow(dt); if (A.pose === 'walk' && talkI < TALK.length && (talkT -= dt) <= 0) { talkT = 9; if (zone === 'adiyogi') talkI = TALK.length - 1; say(tr(TALK[talkI++]), A, 5); } }
  const hat = !sat && q.s !== 2.5 && !__xmas.holy(A.g.position); A.setAcc(hat ? 9 : 0); sack.visible = !sat && q.s !== 2.5 && q.s !== 3;
  // the messages circle his head; in the silence they leave one by one
  busy += ((q.s === 3 || q.s === 2.5 ? 0 : sat ? Math.max(0, 1 - sitT/(QUIET*.6)) : 1) - busy)*Math.min(1, dt*3); chat.forEach((s, i) => { const k = Math.max(0, Math.min(1, busy*chat.length - i)); s.visible = k > .02; if (!s.visible) return; const an = (still ? 0 : t*.9) + i/chat.length*6.283; s.position.set(Math.cos(an)*.98, (A.pose === 'sit' ? 1.35 : 1.75) + .42*Math.sin(an*2 + i) + (1 - k)*.9, Math.sin(an)*.98); s.material.opacity = k; s.scale.setScalar(.44*(still ? 1 : 1 + .1*Math.sin(t*7 + i*2))); });
  animAvatar(A, dt, t); }
window.__santaTick = tick; window.__santa = {st, GIFTS, HOME, get A(){ return A; }, get chat(){ return chat; }, get sat(){ return sat; }, set sitT(x){ sitT = x; }, show, finish, present, say, makeSanta};
})();
