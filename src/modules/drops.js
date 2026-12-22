/* ================= Drops: thirty days, something new every day (Thu 10 Dec 2026 → Fri 8 Jan 2027).
   Each day opens by itself at midnight in the player's own time zone, so the code for a whole week ships at once and waits.
   Week 1: the 30-day calendar, talking to pilgrims, the Kalabhairava arati, Late for Sadhana level 2 (in arcade.js),
   photo mode, seven named pilgrims with small errands, a different Velliangiri on every trip, and the dawn kolam. ================= */
(() => { const T = __I18N_drops__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const near2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/* ---------- the calendar: one drop per day ---------- */
const START = Date.UTC(2026, 11, 10), DAYMS = 864e5, N_DAYS = 30;
const isoOf = ms => { const d = new Date(ms); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); };
const LIST = [
  {id: 'talk', icon: '🧍', t: S('Talk to pilgrims'), d: S('Tap any pilgrim: they turn, bow and say a few words that fit the place and the hour.')},
  {id: 'arati', icon: '🪔', t: S('Kalabhairava arati'), d: S('Three times a day, at 6:30 AM, 12 PM and 6 PM your time, a lamp is offered to Kalabhairava. Join it for a new moment in your passport.')},
  {id: 'lfs2', icon: '🎮', t: S('Late for Sadhana · Level 2'), d: S('A rainy morning: puddles, slippery stones and an umbrella. Play it from the Play menu or the Social Hub.')},
  {id: 'photo', icon: '📸', t: S('Photo mode'), d: S('Hide the buttons, turn the camera, pick a filter and save a picture of your Yatra. Tap 📸 at the top.')},
  {id: 'pilgrims', icon: '⭐', t: S('Seven pilgrims'), d: S('Seven pilgrims with a ⭐ over their heads need a small hand. Help them for a few coins.')},
  {id: 'vyev', icon: '⛰️', t: S('A different Velliangiri'), d: S('Every trip up the mountain is different now: a lost pilgrim, sudden rain, a thirsty traveller, fireflies at night.')},
  {id: 'kolam', icon: '🌸', t: S('Dawn kolam'), d: S('Draw a kolam of rice flour near the entrance. It is loveliest at dawn, between 5 and 9 AM.')},
];
const DROPS = Array.from({length: N_DAYS}, (_, i) => Object.assign({i, date: isoOf(START + i*DAYMS)}, LIST[i] || {id: 'day' + (i + 1), soon: true}));
const BY = {}; DROPS.forEach(d => { BY[d.id] = d; });

// the player's own date; a test date can be given on previews and locally (?dropDate=2026-12-14) or by tests (window.__dropDate)
const QD = (() => { try { const h = location.hostname, q = new URLSearchParams(location.search).get('dropDate');
  return (h === 'localhost' || h === '127.0.0.1' || h.includes('-git-')) && /^\d{4}-\d\d-\d\d$/.test(q || '') ? q : null; } catch (_) { return null; } })();
function localDate(){
  if (window.__dropDate) return window.__dropDate; if (QD) return QD;
  try { const p = new Intl.DateTimeFormat('en-US', {timeZone: myTz(), year: 'numeric', month: '2-digit', day: '2-digit'}).formatToParts(new Date()), g = k => p.find(x => x.type === k).value;
    return g('year') + '-' + g('month') + '-' + g('day'); }
  catch (_) { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
}
// refreshed on real time (at most once a second), so a slow device or a paused view never shows a stale day
let DAY = localDate(), dayAt = performance.now();
const today = () => { const n = performance.now(); if (n - dayAt > 1000) { dayAt = n; DAY = localDate(); } return DAY; };
const isOpen = id => { const d = BY[id]; return !!d && !d.soon && today() >= d.date; };
window.__dropOpen = isOpen;   // other modules (the arcade levels) ask whether their day has come
const dayIdx = () => Math.floor((Date.parse(today() + 'T00:00:00Z') - START)/DAYMS);   // 0 on the first day
const openDrops = () => { const t = today(); return DROPS.filter(d => !d.soon && t >= d.date); };
function D(){ if (!save.drops || typeof save.drops !== 'object') save.drops = {}; const d = save.drops; if (!d.seen || typeof d.seen !== 'object') d.seen = {}; if (!d.q || typeof d.q !== 'object') d.q = {}; return d; }
const dateLabel = (iso, o) => { try { return new Date(iso + 'T12:00:00Z').toLocaleDateString(lang, Object.assign({timeZone: 'UTC'}, o || {day: 'numeric', month: 'short'})); } catch (_) { return iso.slice(5); } };
const nf = n => { try { return new Intl.NumberFormat(lang).format(n); } catch (_) { return n; } };   // the player's own digits, like the dates beside them
const inTxt = mins => mins < 60 ? tr('in {n} min', {n: Math.max(1, mins)}) : tr('in {n} h', {n: Math.floor(mins/60)});
function stamp(id){ const Y = window.__yatra; if (!Y || !Y.stamp || !Y.Y()) return; const had = !!Y.Y().s[id]; Y.stamp(id); if (!had) { persist(); Y.render(); } }

/* ---------- screen helpers ---------- */
const V3 = new THREE.Vector3();
function scr(p, y){ V3.set(p.x, p.y + y, p.z).project(camera); return V3.z > 1 || V3.z < -1 ? null : {x: (V3.x + 1)/2*innerWidth, y: (1 - V3.y)/2*innerHeight}; }
const onScreen = p => { const s = scr(p, 1); return !!s && s.x > 0 && s.x < innerWidth && s.y > 0 && s.y < innerHeight; };
function segDist(px, py, a, b){ const dx = b.x - a.x, dy = b.y - a.y, L = dx*dx + dy*dy || 1, t = clamp(((px - a.x)*dx + (py - a.y)*dy)/L, 0, 1); return Math.hypot(px - a.x - dx*t, py - a.y - dy*t); }

/* ---------- speech bubble over a pilgrim's head ---------- */
const bub = document.createElement('div'); bub.className = 'dr-bub'; bub.hidden = true; bub.setAttribute('role', 'status'); bub.setAttribute('aria-live', 'polite'); document.body.appendChild(bub);
let bubOn = null;
function say(o, text, dur){ bub.innerHTML = `<b>${esc(o.name)}${o.from ? ` <small>· ${esc(tr(o.from))}</small>` : ''}</b><span>${esc(text)}</span>`; bub.hidden = false; bubOn = {o, t: dur || Math.min(8, 3.2 + text.length*.045)}; placeBub(); }
function placeBub(){ if (!bubOn) return; const p = bubOn.o.a.g.position, s = scr(p, 2.3);
  if (!s || s.x < -80 || s.x > innerWidth + 80 || s.y < 0) { bub.style.opacity = 0; return; }
  // keep the whole bubble on screen; its tail still points at the speaker
  const hw = (bub.offsetWidth || 180)/2 + 8, cx = clamp(s.x, hw, Math.max(hw, innerWidth - hw));
  bub.style.setProperty('--tx', Math.round(clamp(s.x - cx, -hw + 22, hw - 22)) + 'px');
  bub.style.opacity = 1; bub.style.transform = `translate(${Math.round(cx)}px,${Math.round(Math.max(70, s.y))}px) translate(-50%,-100%)`; }
function bubTick(dt){ if (!bubOn) return; bubOn.t -= dt; const far = near2(bubOn.o.a.g.position, player.a.g.position) > 12;
  if (bubOn.t <= 0 || far || document.body.classList.contains('dr-photo')) { bubOn = null; bub.hidden = true; return; } placeBub(); }

/* ---------- Day 1: talk to pilgrims ---------- */
const LINES = {
  any: [S('Namaskaram! Is this your first time here?'), S('I came for one day. This is my fifth.'), S('Walk slowly here. Nobody is in a hurry.'),
    S('Have you sat in the Dhyanalinga yet? Even a few minutes is enough.'), S('The food at Bhiksha Hall is simple, and so good.'), S('I left my phone in my room today. I feel lighter.'),
    S('Did you see the peacocks? They were near the garden this morning.'), S('My grandmother told me about this place. Now I am here.'), S('Ride the bullock cart once. The driver knows every stop.'),
    S('I help in the kitchen in the mornings. Come and cook with us!'), S('Where are you from? People come here from everywhere.')],
  morning: [S('Good morning! Were you at Guru Pooja?'), S('The morning air here feels brand new.'), S('I am going to Upa Yoga. Want to come?')],
  noon: [S('It is warm today. Drink some water!'), S('Lunch was lovely. Have you eaten?')],
  evening: [S('Presence Time is at 6:20. Will you sit with us?'), S('The lamps look beautiful at dusk.')],
  night: [S('It is so quiet at night. I love it.'), S('Look at the stars over the mountains.')],
  adiyogi: [S('Adiyogi looks different at every hour of the day.'), S('I come here every evening, just to sit.')],
  nandi: [S('Did you whisper your wish to Nandi?')],
  dgate: [S('Go in quietly. The silence inside is something else.')],
  bhairavi: [S('The Devi temple is my favourite place here.')],
  bhiksha: [S('Wash your hands first, then sit on a leaf.'), S('Everyone eats together here. I like that.')],
  farm: [S('We are planting today. Want to help?'), S('Healthy soil, healthy food!')],
  gaushala: [S('I think the cows know the volunteers by name.')],
  kitchen: [S('The kitchen smells wonderful today.')],
  kund: [S('The water is cool. A dip wakes you right up!')],
  kalari: [S('Kalari looks like a dance until you try it.')],
  yoga: [S('The yoga hall is cool and calm inside.')],
  naga: [S('People offer flowers here. I brought jasmine.')],
  kalabhairava: [S('An arati is offered here three times a day.')],
  mango: [S('Have you heard the story of the mango tree?')],
  hub: [S('Have you shared a reel in the Social Hub?')],
  tree: [S('I read three leaves on the tree. So many kind words.')],
};
const SPOTS = [['kitchen', 21.5, 11.6, 8], ['hub', 56, 2, 10], ['mango', 84, 90, 15], ['tree', 64, 84, 13], ['dgate', 0, -20, 7]];
function placeKey(p){ for (const [k, x, z, r] of SPOTS) if (Math.hypot(p.x - x, p.z - z) < r) return k; const z = zoneOf(p); return z === 'surya' || z === 'chandra' ? 'kund' : z; }
function hourKey(){ const h = localHour(); return h >= 4.5 && h < 10.5 ? 'morning' : h >= 10.5 && h < 16 ? 'noon' : h >= 16 && h < 20 ? 'evening' : 'night'; }
function lineFor(o){
  let pl = LINES[placeKey(o.a.g.position)] || []; if (pl === LINES.kalabhairava && !isOpen('arati')) pl = [];
  const r = Math.random(), pool = pl.length && r < .55 ? pl : r < .78 ? LINES[hourKey()] : LINES.any;
  let s, k = 0; do { s = pool[Math.floor(Math.random()*pool.length)]; } while (s === o.__last && ++k < 6); o.__last = s; return tr(s);
}
const talkers = () => npcs.concat(PIL);
function pickTalker(cx, cy){
  let best = null, bd = 1e9; const pp = player.a.g.position;
  for (const o of talkers()) { const a = o.a, p = a.g.position; if (!a.g.visible || near2(p, pp) > 30) continue;
    const f = scr(p, .1), h = scr(p, 1.75); if (!f || !h) continue; const d = segDist(cx, cy, f, h), tol = Math.max(18, Math.abs(f.y - h.y)*.3);
    if (d < tol && d < bd) { bd = d; best = o; } }
  return best;
}
let pend = null;
function talkTo(o){
  const pp = player.a.g.position, p = o.a.g.position;
  if (inDome(p) || inDome(pp)) { toast('🤫 ' + tr('Silence is kept inside the Dhyanalinga')); return; }
  if (PRES.on) { toast('🪷 ' + tr('{name} is sitting with eyes closed. Talk after Presence Time 🙏', {name: o.name})); return; }
  if (!o.quest && o.state === 'task' && o.task && o.task.type === 'sit') { toast('🙏 ' + tr('{name} is meditating. Let them be.', {name: o.name})); return; }
  const d = near2(p, pp);
  if (d > 3) { const k = 1.4/d; walkTo({x: p.x + (pp.x - p.x)*k, z: p.z + (pp.z - p.z)*k}); pend = {o, t: 14}; return; }
  converse(o);
}
function converse(o){
  pend = null; const a = o.a, pp = player.a.g.position, p = a.g.position;
  player.a.ry = faceTo(pp, p);
  if (o.quest) return questTalk(o);
  o.greetT = Math.max(o.greetT || 0, 4.6); o.greetCd = Math.max(o.greetCd || 0, 20);
  if (a.pose === 'sit' || a.pose === 'eat') timedPose(a, 'sitNamaskar', 1.2);
  else { a.ry = faceTo(p, pp); a.speed = 0; timedPose(a, 'namaskar', 1.3); }
  say(o, lineFor(o)); Sound.pop();
  const s = D(); s.talks = (s.talks || 0) + 1;
}
function pendTick(dt){ if (!pend) return; pend.t -= dt; if (pend.t <= 0) { pend = null; return; }
  if (!player.path || !player.path.length) { const d = near2(pend.o.a.g.position, player.a.g.position); if (d < 3.6) converse(pend.o); else pend = null; } }

/* ---------- Day 2: the Kalabhairava arati, 6:30 AM, 12 PM and 6 PM in the player's own time (tour/kb.json) ---------- */
const ARATI = [390, 720, 1080], AR_LEN = 8;
const AR = {built: false, pr: null, plate: null, devs: [], on: false, bell: 0, joinT: 0, joined: false, warn: ''};
const aratiNow = () => { const m = localHour()*60; return ARATI.some(s => m >= s && m < s + AR_LEN); };
const aratiNext = () => { const m = localHour()*60; return Math.round(Math.min(...ARATI.map(s => ((s - m) % 1440 + 1440) % 1440))); };
function arBuild(){
  if (AR.built) return; AR.built = true; const brass = M(0xd9a441);
  const pr = makeAvatar({gender: 'm', style: 0, skin: SKINS[Math.min(SKINS.length - 1, 4)], body: 0xf4efe6, sash: 0xc0392b, pant: 0xefe9dc, beard: true});
  pr.g.position.set(KBH.x + 1.15, .36, KBH.z); pr.noGround = true; pr.noPres = true; pr.ry = pr.g.rotation.y = -Math.PI/2; pr.pose = 'feed'; scene.add(pr.g);
  const plate = new THREE.Group(); add(plate, new THREE.CylinderGeometry(.17, .13, .035, 18), brass, 0, 0, 0, false);
  makeFlame(plate, 0, .02, 0, 1.25, brass); makeFlame(plate, .09, .02, .06, .8, brass); makeFlame(plate, -.09, .02, .06, .8, brass); glowAt(plate, 0, .16, 0, 1.5, 0xffb050); scene.add(plate);
  AR.devs = [[3.8, -1.5, 'f'], [3.8, 1.5, 'm'], [4.8, -.7, 'm'], [4.8, .8, 'f']].map(([dx, dz, gk], i) => {
    const pal = CLOTHES[gk][(i*3 + 2) % CLOTHES[gk].length], a = makeAvatar({gender: gk, style: 0, skin: SKINS[(i*2 + 1) % SKINS.length], body: pal.body, sash: pal.sash, pant: 0xefe9dc, beard: gk === 'm' && i === 2});
    a.g.position.set(KBH.x + dx, heightAt(KBH.x + dx, KBH.z + dz), KBH.z + dz); a.ry = a.g.rotation.y = -Math.PI/2; a.pose = 'namaskar'; a.noPres = true; scene.add(a.g); return a; });
  AR.pr = pr; AR.plate = plate; arShow(false);
}
function arShow(v){ if (!AR.built) return; AR.pr.g.visible = v; AR.plate.visible = v; AR.devs.forEach(a => { a.g.visible = v; }); }
function arTick(dt, t){
  if (!isOpen('arati')) return;
  const on = aratiNow(), pp = player.a.g.position, inAsh = Math.abs(pp.x) < 400, m = localHour()*60;
  for (const s0 of ARATI) { const k = DAY + ':' + s0; if (m >= s0 - 5 && m < s0 - 4 && AR.warn !== k) { AR.warn = k; if (inAsh) toast('🪔 ' + tr('The Kalabhairava arati begins in 5 minutes')); } }
  if (on !== AR.on) { AR.on = on; AR.joined = false; if (on) { arBuild(); AR.joinT = 0; if (inAsh && started) toast('🪔 ' + tr('The arati for Kalabhairava has begun')); } arShow(on); refreshUI(); }
  if (!on) return;
  const d = Math.hypot(pp.x - KBH.x, pp.z - KBH.z);
  if (d < 70) { animAvatar(AR.pr, dt, t); AR.devs.forEach(a => animAvatar(a, dt, t)); }
  const th = t*2.2; AR.plate.position.set(KBH.x + .8, 1.95 + Math.sin(th)*.42, KBH.z + Math.cos(th)*.42);
  if (d < 32 && (AR.bell -= dt) <= 0) { AR.bell = .55 + Math.random()*.12; Sound.bell(1250 + Math.random()*90, .05*(1 - d/32)); }
  if (zone === 'kalabhairava') { AR.joinT += dt; if (AR.joinT > 20) stamp('b-arati'); }
  if (AR.joined && d > 7) { AR.joined = false; refreshUI(); }
}
ACTIONS.drArati = () => { const s = {x: KBH.x + 2.75, z: KBH.z + (Math.random()*.8 - .4), ry: -Math.PI/2};
  goTo(routeFor(s), () => { place(player.a, s); player.a.pose = 'namaskar'; AR.joined = true; refreshUI(); toast('🪔 ' + tr('You stand with folded hands as the flame circles')); }); };

/* ---------- Day 4: photo mode ---------- */
const FILTERS = [['none', S('Natural'), ''], ['dawn', S('Dawn'), 'sepia(.2) saturate(1.22) brightness(1.06)'], ['film', S('Film'), 'contrast(1.15) saturate(.75) sepia(.1)'], ['ink', S('Ink'), 'grayscale(1) contrast(1.45) sepia(.22) brightness(1.06)']];
const PH = {on: false, f: 'none', hide: false, pose: 0};
const PH_POSES = ['idle', 'namaskar', 'joy', 'armsUp', 'sit'];
const phChip = document.createElement('button'); phChip.type = 'button'; phChip.id = 'drPhChip'; phChip.className = 'chip glass mini'; phChip.textContent = '📸'; phChip.hidden = true;
{ const tr2 = document.querySelector('#tr2'); if (tr2) tr2.appendChild(phChip); }
const ph = document.createElement('div'); ph.id = 'drPh'; ph.hidden = true; document.body.appendChild(ph);
function phRender(){
  ph.innerHTML = `<div class="dr-ph-top"><button type="button" class="dr-ph-x" data-ph="x" aria-label="${esc(tr('Close'))}">✕</button><span>${esc(tr('Drag to turn · pinch or scroll to zoom'))}</span><button type="button" class="dr-ph-b ${PH.hide ? 'on' : ''}" data-ph="me">${PH.hide ? '🙈' : '🙂'} ${esc(tr(PH.hide ? 'Show me' : 'Hide me'))}</button></div>
    <div class="dr-ph-bot"><div class="dr-ph-f" role="radiogroup" aria-label="${esc(tr('Filter'))}">${FILTERS.map(([k, n]) => `<button type="button" role="radio" aria-checked="${PH.f === k}" class="${PH.f === k ? 'on' : ''}" data-ph="f" data-f="${k}">${esc(tr(n))}</button>`).join('')}</div>
    <div class="dr-ph-row"><button type="button" class="dr-ph-b" data-ph="pose">🙏 ${esc(tr('Pose'))}</button><button type="button" class="dr-shut" data-ph="snap" aria-label="${esc(tr('Take a photo'))}"></button><span class="dr-ph-sp"></span></div></div>`;
}
function phEnter(){ if (PH.on || !started) return; PH.on = true; standUp(); player.path = null; document.body.classList.add('dr-photo'); phRender(); ph.hidden = false; phApply(); }   // no toast here: tips stay hidden while the photo is being framed
function phExit(){ if (!PH.on) return; PH.on = false; PH.hide = false; document.body.classList.remove('dr-photo'); ph.hidden = true; renderer.domElement.style.filter = ''; player.a.g.visible = true; if (player.label) player.label.visible = true;
  if (player.a.pose !== 'walk') player.a.pose = 'idle'; PH.pose = 0; refreshUI(); }
// photo mode: every floating name tag steps aside (they are the 320×72 canvas sprites made by makeLabel) and comes back after
const PHL = new Map(); let phlT = 0;
const isLabel = o => o.isSprite && o.material && o.material.map && o.material.map.image && o.material.map.image.width === 320 && o.material.map.image.height === 72;
function phLabels(dt){
  window.__phOn = PH.on;
  if (!PH.on) { if (PHL.size) { PHL.forEach((v, s) => { s.visible = v; }); PHL.clear(); } return; }
  if ((phlT -= dt) <= 0) { phlT = 1; scene.traverse(o => { if (isLabel(o) && !PHL.has(o)) PHL.set(o, o.visible); }); }
  PHL.forEach((v, s) => { s.visible = false; });
}
function phApply(){ renderer.domElement.style.filter = PH.on ? (FILTERS.find(f => f[0] === PH.f) || FILTERS[0])[2] : ''; player.a.g.visible = !PH.hide; if (player.label) player.label.visible = !PH.on; }
ph.addEventListener('click', e => { const b = e.target.closest('[data-ph]'); if (!b) return; const v = b.dataset.ph; Sound.init();
  if (v === 'x') return phExit();
  if (v === 'f') { PH.f = b.dataset.f; phRender(); phApply(); return; }
  if (v === 'me') { PH.hide = !PH.hide; phRender(); phApply(); return; }
  if (v === 'pose') { PH.pose = (PH.pose + 1) % PH_POSES.length; player.sitting = null; player.a.timed = null; player.a.pose = PH_POSES[PH.pose]; return; }
  if (v === 'snap') snap(); });
phChip.addEventListener('click', () => { Sound.init(); PH.on ? phExit() : phEnter(); });
function filterPixels(g, W, H, f){
  if (f === 'none') return; const im = g.getImageData(0, 0, W, H), d = im.data;
  for (let i = 0; i < d.length; i += 4) { let r = d[i], gg = d[i + 1], b = d[i + 2];
    if (f === 'dawn') { r = r*1.07 + 16; gg = gg*1.01 + 5; b = b*.86; }
    else if (f === 'film') { const l = .3*r + .59*gg + .11*b, n = (Math.random() - .5)*16; r = (l + (r - l)*.72 - 128)*1.15 + 134 + n; gg = (l + (gg - l)*.72 - 128)*1.15 + 128 + n; b = (l + (b - l)*.72 - 128)*1.15 + 120 + n; }
    else if (f === 'ink') { const l = (.3*r + .59*gg + .11*b - 128)*1.5 + 140; r = l + 10; gg = l*.97 + 5; b = l*.86; }
    d[i] = r; d[i + 1] = gg; d[i + 2] = b; }
  g.putImageData(im, 0, 0);
  if (f !== 'ink') { const v = g.createRadialGradient(W/2, H/2, W*.35, W/2, H/2, W*.85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,10,0,.38)'); g.fillStyle = v; g.fillRect(0, 0, W, H); }
}
function snap(){
  renderer.render(scene, camera);
  const src = renderer.domElement, W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const sw0 = src.width, sh0 = src.height, ar = W/H; let sw = sw0, sh = sw0/ar; if (sh > sh0) { sh = sh0; sw = sh0*ar; }
  g.drawImage(src, (sw0 - sw)/2, (sh0 - sh)/2, sw, sh, 0, 0, W, H);
  try { filterPixels(g, W, H, PH.f); } catch (_) {}
  const band = g.createLinearGradient(0, H - 150, 0, H); band.addColorStop(0, 'rgba(0,0,0,0)'); band.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = band; g.fillRect(0, H - 150, W, 150);
  g.direction = RTL.has(lang) ? 'rtl' : 'ltr'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#fff4e0'; g.font = '46px Marcellus, Mukta, Georgia, serif'; g.textAlign = 'left'; g.fillText('Isha Yatra', 44, H - 58);
  g.font = '25px Mukta, sans-serif'; g.fillStyle = 'rgba(255,244,224,.85)'; g.textAlign = 'right';
  g.fillText(tr('A fan-made game, not affiliated with Isha Foundation'), W - 40, H - 62, 700); g.fillText((save.name || '') + ' · ' + dateLabel(DAY, {day: 'numeric', month: 'long', year: 'numeric'}), W - 40, H - 28, 700);
  flash(); Sound.tone(2200, 900, .07, .05, 'triangle');
  photoBlob = null; c.toBlob(b => { photoBlob = b; }, 'image/jpeg', .92);
  window.__photoName = 'isha-yatra-photo.jpg';
  $('#photoImg').src = c.toDataURL('image/jpeg', .9); $('#photoSave').hidden = !downloadsNS; $('#photoHint').hidden = !!downloadsNS; $('#photoBox').hidden = false;
  const s = D(); s.photos = (s.photos || 0) + 1; persist();
  const gr = PIL.find(o => o.d.photo); if (gr && qst(gr.d.id).s === 1 && near2(gr.a.g.position, player.a.g.position) < 12 && onScreen(gr.a.g.position)) setTimeout(() => finish(gr), 900);
}

/* ---------- Day 5: seven pilgrims with small errands (seva, so a few coins) ---------- */
const PILS = [
  {id: 'lakshmi', name: 'Lakshmi', from: S('India'), g: 'f', skin: 3, cl: 1, home: {x: 22.6, z: 31.6},
    ask: S('My slipper! I took them off near Nandi and now one is gone. Could you look for it?'), wait: S('It is a little blue slipper, somewhere near Nandi.'), thanks: S('You found it! Thank you, my child. Bless you 🙏'),
    item: {x: 5.0, z: -2.2, kind: 'slipper', got: S('You found a little blue slipper 🩴')}, goal: S('Find Lakshmi’s slipper near Nandi'), coins: 6},
  {id: 'marco', name: 'Marco', from: S('Italy'), g: 'm', skin: 0, cl: 4, home: {x: 3.4, z: 20.5},
    ask: S('Ciao! I heard there is a great Tree of Humanity here. Would you walk me there?'), wait: S('Lead the way, I will follow you!'), thanks: S('Bellissimo! So many leaves, so many kind words. Grazie!'),
    escort: {x: 64, z: 84, r: 13}, goal: S('Walk Marco to the Tree of Humanity'), coins: 6},
  {id: 'meiling', name: 'Mei Ling', from: S('Malaysia'), g: 'f', skin: 1, cl: 3, home: {x: 23.4, z: 18.6},
    ask: S('We need banana leaves for lunch! There is a stack at the Save Soil Farm. Could you bring some?'), wait: S('The leaves are at the Save Soil Farm.'), thanks: S('Perfect leaves! Lunch will be served on these. Thank you!'),
    item: {x: 15.8, z: -43, kind: 'leaves', got: S('You picked up a stack of banana leaves 🍃')}, goal: S('Bring banana leaves from the farm to Mei Ling'), coins: 7},
  {id: 'sofia', name: 'Sofia', from: S('Spain'), g: 'f', skin: 1, cl: 5, home: {x: 24.6, z: 47.6},
    ask: S('Hola! I love the cows here. Shall we feed them together? You go first!'), wait: S('Feed one of the cows. I will watch!'), thanks: S('Did you see her eyes? So gentle. Gracias, friend!'),
    fed: true, goal: S('Feed a cow at the Gaushala with Sofia'), coins: 5},
  {id: 'pema', name: 'Pema', from: S('Nepal'), g: 'm', skin: 2, cl: 2, home: {x: 76.4, z: 84.4},
    ask: S('I lost my little notebook somewhere in the Mango Garden. All my notes are in it!'), wait: S('A small red notebook, somewhere under the mango trees.'), thanks: S('My notebook! Thank you so much. Dhanyabad!'),
    item: {x: 80.4, z: 96, kind: 'book', got: S('You found a small red notebook 📕')}, goal: S('Find Pema’s notebook in the Mango Garden'), coins: 6},
  {id: 'jack', name: 'Jack', from: S('Australia'), g: 'm', skin: 0, cl: 0, home: {x: -2.6, z: 20.6},
    ask: S('G’day! I have walked all morning and I am so thirsty. Could you bring me a cup of water from Bhiksha Hall?'), wait: S('There is drinking water at Bhiksha Hall.'), thanks: S('Ahh, that is better. Cheers, mate!'),
    item: {x: 24.6, z: 26.6, kind: 'water', r: 3.4, got: S('You filled a cup of water 💧')}, goal: S('Bring Jack a cup of water from Bhiksha Hall'), coins: 7},
  {id: 'grace', name: 'Grace', from: S('USA'), g: 'f', skin: 5, cl: 6, home: {x: 4.6, z: 60},
    ask: S('Hi! Would you take a photo of us with Adiyogi behind? Use photo mode, the 📸 at the top.'), wait: S('Open photo mode with 📸 at the top, and get us both in the picture!'), thanks: S('I love it! I will keep this one forever. Thank you!'),
    photo: true, goal: S('Take a photo with Grace in front of Adiyogi'), coins: 6},
];
const PIL = [];
function qst(id){ const q = D().q; let s = q[id]; if (!s || s.d !== DAY) s = q[id] = {d: DAY, s: 0}; return s; }
function itemMesh(kind){
  const g = new THREE.Group();
  if (kind === 'slipper') { const m = add(g, new THREE.BoxGeometry(.13, .035, .3), M(0x3b7dd8), 0, .02, 0, false); add(g, new THREE.TorusGeometry(.05, .012, 6, 12, Math.PI), M(0x2a5fa8), 0, .04, .03, false).rotation.y = Math.PI/2; m.rotation.y = .4; }
  else if (kind === 'leaves') { for (let i = 0; i < 5; i++) { const l = add(g, new THREE.BoxGeometry(.75, .02, .32), M(i % 2 ? 0x3f8f2f : 0x4fa83a), 0, .02 + i*.025, 0, false); l.rotation.y = i*.18; } }
  else if (kind === 'book') { add(g, new THREE.BoxGeometry(.2, .04, .27), M(0xb3242c), 0, .025, 0, false); add(g, new THREE.BoxGeometry(.18, .045, .25), M(0xf3ead8), .012, .025, 0, false); }
  else { add(g, new THREE.CylinderGeometry(.2, .16, .34, 14), M(0xa4552e), 0, .17, 0, false); add(g, new THREE.CylinderGeometry(.14, .19, .08, 14), M(0x8a4524), 0, .36, 0, false); }
  const glow = glowAt(g, 0, .25, 0, 1.1, 0xffe08a); g.userData.glow = glow; return g;
}
function pilBuild(){
  if (PIL.length) return;
  PILS.forEach(d => {
    const pal = CLOTHES[d.g][d.cl % CLOTHES[d.g].length], a = makeAvatar({gender: d.g, style: d.g === 'f' ? 0 : 1, skin: SKINS[d.skin % SKINS.length], body: pal.body, sash: pal.sash, pant: 0xefe9dc, beard: d.id === 'pema'});
    const p = new THREE.Vector3(d.home.x, 0, d.home.z); resolve(p, .4); p.y = heightAt(p.x, p.z); a.g.position.copy(p); a.ry = a.g.rotation.y = faceTo(p, {x: 0, z: 24}); a.pose = 'idle'; scene.add(a.g);
    const lbl = makeLabel('⭐ ' + d.name), lbl0 = makeLabel(d.name); lbl.position.y = lbl0.position.y = 2.35; a.g.add(lbl); a.g.add(lbl0);
    const o = {d, a, name: d.name, from: d.from, quest: true, lbl, lbl0, follow: false, greetT: 0};
    if (d.item) { o.it = itemMesh(d.item.kind); o.it.position.set(d.item.x, heightAt(d.item.x, d.item.z), d.item.z); o.it.visible = false; scene.add(o.it); }
    PIL.push(o);
  });
}
function follow(o, dt){
  const a = o.a, p = a.g.position, pp = player.a.g.position, ry = player.a.ry;
  const tx = pp.x - Math.sin(ry)*1.7 + Math.cos(ry)*.8, tz = pp.z - Math.cos(ry)*1.7 - Math.sin(ry)*.8;
  if (near2(p, pp) > 32) { p.set(tx, heightAt(tx, tz), tz); resolve(p, .35); return; }
  if (inDome(pp)) { if (a.pose === 'walk') a.pose = 'idle'; return; }
  const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
  if (d > .45) { const sp = Math.min(d > 4 ? 5.4 : 3.2, d/dt); p.x += dx/d*sp*dt; p.z += dz/d*sp*dt; resolve(p, .35); a.ry = Math.atan2(dx, dz); a.pose = 'walk'; a.speed = sp; }
  else if (a.pose === 'walk') { a.pose = 'idle'; a.speed = 0; a.ry = faceTo(p, pp); }
}
function questTalk(o){
  const st = qst(o.d.id), a = o.a, pp = player.a.g.position; a.ry = faceTo(a.g.position, pp); if (!o.follow) timedPose(a, 'namaskar', 1.1);
  if (st.s === 2) { say(o, tr('Thank you again! See you tomorrow 🙏')); return; }
  if (st.s === 0) { st.s = 1; if (o.d.fed) st.b = save.fed || 0; if (o.d.escort) o.follow = true; persist(); say(o, tr(o.d.ask), 7); Sound.bell(988, .05); questChip(); return; }
  if (o.d.item && st.it) return finish(o);
  say(o, tr(o.d.wait));
}
function finish(o){
  const st = qst(o.d.id); if (st.s === 2) return; st.s = 2; o.follow = false; persist();
  say(o, tr(o.d.thanks), 6); o.a.ry = faceTo(o.a.g.position, player.a.g.position); timedPose(o.a, 'joy', 1.5);
  addCoins(o.d.coins); toast('⭐ ' + tr('You helped {name} · +{n} coins', {name: o.d.name, n: o.d.coins})); questChip();
}
function pilTick(dt, t){
  if (!isOpen('pilgrims')) return; pilBuild();
  const pp = player.a.g.position;
  for (const o of PIL) {
    const a = o.a, p = a.g.position, st = qst(o.d.id), dp = near2(p, pp);
    if (st.s === 1 && o.d.escort && !o.follow) o.follow = true;     // after a reload the escort picks up again
    o.lbl.visible = st.s !== 2; o.lbl0.visible = st.s === 2;
    if (o.follow && st.s === 1) follow(o, dt);
    else if (a.pose === 'idle' && !a.timed && dp < 6) a.ry = faceTo(p, pp);
    if (dp < 70) animAvatar(a, dt, t);
    if (o.it) { const want = st.s === 1 && !st.it; o.it.visible = want;
      if (want) { o.it.userData.glow.material.opacity = .55 + .35*Math.sin(t*3); if (near2(o.it.position, pp) < (o.d.item.r || 1.6)) { st.it = 1; persist(); toast(tr(o.d.item.got)); Sound.pop(); questChip(); } } }
    if (o.d.escort && st.s === 1 && near2(p, o.d.escort) < o.d.escort.r && near2(pp, o.d.escort) < o.d.escort.r + 4) finish(o);
    if (o.d.fed && st.s === 1 && (save.fed || 0) > (st.b || 0) && zone === 'gaushala') { a.ry = faceTo(p, pp); finish(o); }
  }
}
const nearPil = r => { const pp = player.a.g.position; let b = null, bd = r; for (const o of PIL) { const d = near2(o.a.g.position, pp); if (d < bd) { bd = d; b = o; } } return b; };
ACTIONS.drPil = () => { const o = nearPil(3.4); if (o) talkTo(o); };
// the errand you are on, as a small chip under the Yatra tracker; tap it to be walked there
const qc = document.createElement('button'); qc.type = 'button'; qc.id = 'drQ'; qc.className = 'glass'; qc.hidden = true;
{ const hud = document.querySelector('#hud'); (hud || document.body).appendChild(qc); }
function questChip(){
  const act = PIL.filter(o => qst(o.d.id).s === 1); if (!act.length || !started) { qc.hidden = true; qc.__o = null; return; }
  const o = act[act.length - 1], st = qst(o.d.id), step = o.d.item && st.it ? tr('Bring it back to {name}', {name: o.d.name}) : tr(o.d.goal);
  const html = `⭐ <span>${esc(step)}</span>${act.length > 1 ? ` <i>+${act.length - 1}</i>` : ''}`; if (qc.__h !== html) { qc.__h = html; qc.innerHTML = html; } qc.hidden = false; qc.__o = o;
}
qc.addEventListener('click', () => { const o = qc.__o; if (!o) return; const st = qst(o.d.id);
  const tgt = o.d.item && !st.it ? o.d.item : o.d.escort ? o.d.escort : o.d.fed ? {x: 30, z: 50} : o.a.g.position; walkTo({x: tgt.x, z: tgt.z}); });
function qcPlace(){ const trk = document.querySelector('#yTrack'); let top = 62; if (trk && !trk.hidden) { const r = trk.getBoundingClientRect(); if (r.height) top = r.bottom + 6; } qc.style.top = Math.round(top) + 'px'; }

/* ---------- Day 6: a different Velliangiri on every trip ---------- */
const VE = {n: -1, ev: [], rain: 0, rainGot: false, rainSeen: false, shelter: false, rainM: null, ff: null};
function rng(seed){ let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0)/4294967296; }; }
const VNAMES = ['Arjun', 'Divya', 'Ravi', 'Ananya', 'Kiran', 'Meena', 'Suresh', 'Kavya'];
const OLD_EV = [135, 455, 540, 905, 1125];    // monkeys and tigers already wait at these points
function veClear(){ VE.ev.forEach(e => { if (e.o) scene.remove(e.o.a.g); }); VE.ev = []; VE.rain = 0; VE.rainGot = false; VE.rainSeen = false; VE.shelter = false; }
function vePlan(){
  const V = window.__vy; if (!V) return; const n = V.VYS.tripN || 0; if (VE.n === n) return; VE.n = n; veClear();
  const r = rng(n*7919 + 17), VY = V.VY, kinds = ['lost', 'rain', 'thirsty'].map(k => [k, r()]).sort((a, b) => a[1] - b[1]).map(x => x[0]).slice(0, r() < .35 ? 3 : 2), used = [];
  VE.ev = kinds.map((k, i) => {
    let s = 0; for (let tries = 0; tries < 20; tries++) { const hill = Math.floor(r()*5); s = VY.landS(hill) + VY.SEG*(.2 + r()*.55);
      if (s > VY.BASE_S + 30 && OLD_EV.every(e => Math.abs(e - s) > 35) && used.every(u => Math.abs(u - s) > 60)) break; }
    used.push(s); return {k, s, st: 0, name: VNAMES[(n*3 + i) % VNAMES.length]};
  });
}
function veAvatar(e){
  if (e.o) return; const V = window.__vy, gk = /a$/.test(e.name) ? 'f' : 'm', pal = CLOTHES[gk][(e.s|0) % CLOTHES[gk].length];
  const a = makeAvatar({gender: gk, style: 0, skin: SKINS[(e.s|0) % SKINS.length], body: pal.body, sash: pal.sash, pant: 0xefe9dc, beard: false});
  const q = V.VY.at(e.s, e.k === 'thirsty' ? -2.4 : 2.4); a.g.position.set(q.x, q.y, q.z); a.ry = a.g.rotation.y = q.h + (e.k === 'thirsty' ? Math.PI/2 : -Math.PI/2);
  a.pose = e.k === 'thirsty' ? 'sit' : 'idle'; scene.add(a.g); e.o = {a, name: e.name, quest: false, greetT: 0};
}
function nextRestS(s){ const VY = window.__vy.VY; const k = VY.RESTS.find(k => VY.landS(k) > s + 12); return VY.landS(k != null ? k : VY.SUMMIT); }
function tripCoins(n){ const V = window.__vy; V.VYS.trip = (V.VYS.trip || 0) + n; persist(); const el = document.querySelector('#vyTrip'); if (el) el.textContent = V.VYS.trip; Sound.coin(); }
function rainBuild(){
  if (VE.rainM) return; const N = 700, pos = new Float32Array(N*6), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({color: 0xb9d3ea, transparent: true, opacity: .55, depthWrite: false})); m.frustumCulled = false; m.userData.seed = Array.from({length: N}, () => [Math.random(), Math.random(), Math.random()]); scene.add(m); VE.rainM = m;
}
function rainTick(dt, t){
  const m = VE.rainM; if (!m) return; m.visible = VE.rain > 0; if (!m.visible) return;
  const pos = m.geometry.attributes.position.array, c = camera.position, sd = m.userData.seed;
  for (let i = 0; i < sd.length; i++) { const [a, b, h] = sd[i], x = c.x + (a - .5)*36, z = c.z + (b - .5)*36, y = c.y + 12 - ((h*24 + t*16) % 24);
    pos[i*6] = x; pos[i*6 + 1] = y; pos[i*6 + 2] = z; pos[i*6 + 3] = x + .05; pos[i*6 + 4] = y - .7; pos[i*6 + 5] = z; }
  m.geometry.attributes.position.needsUpdate = true;
}
function ffTick(dt, t, on){
  if (!VE.ff && on) { const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(235,255,150,1)'); gr.addColorStop(1, 'rgba(180,255,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
    VE.ff = Array.from({length: 36}, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: tex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false})); s.scale.setScalar(.22); s.userData = {a: Math.random()*6.28, r: 2 + Math.random()*10, h: .4 + Math.random()*2.2, k: i}; scene.add(s); return s; }); }
  if (!VE.ff) return; const pp = player.a.g.position;
  VE.ff.forEach(s => { s.visible = on; if (!on) return; const u = s.userData, a = u.a + t*.12*(u.k % 2 ? 1 : -1);
    s.position.set(pp.x + Math.cos(a)*u.r, pp.y + u.h + Math.sin(t*.9 + u.k)*.35, pp.z + Math.sin(a)*u.r); s.material.opacity = .35 + .65*Math.max(0, Math.sin(t*1.7 + u.k*1.3)); });
}
function veTick(dt, t){
  const on = isOpen('vyev') && player.a.g.position.x > 1000 && window.__vy;
  if (!on) { if (VE.rainM) VE.rainM.visible = false; if (VE.ff) ffTick(dt, t, false); return; }
  vePlan(); const V = window.__vy, s = V.sAt(), pp = player.a.g.position;
  for (const e of VE.ev) {
    if (e.k === 'rain') { if (e.st === 0 && s > e.s) { e.st = 1; VE.rain = 75; rainBuild(); toast('🌧️ ' + tr('Sudden rain on the mountain! Shelter at a rest house, or collect rainwater')); } continue; }
    if (Math.abs(s - e.s) < 90 || e.st === 1) veAvatar(e); if (!e.o) continue;
    const a = e.o.a, dp = near2(a.g.position, pp);
    if (e.k === 'lost' && e.st === 1) { follow(e.o, dt); if (s >= e.goal - 3 && dp < 12) { e.st = 2; a.pose = 'idle'; say(e.o, tr('There is my group! Thank you for walking with me 🙏'), 5); tripCoins(10); toast('🧭 ' + tr('You helped {name} find their group · +{n} coins', {name: e.name, n: 10})); refreshUI(); } }
    if (dp < 60) animAvatar(a, dt, t);
  }
  if (VE.rain > 0) { VE.rain -= dt; if (!VE.shelter && V.VY.RESTS.some(k => Math.abs(s - V.VY.landS(k)) < 9)) { VE.shelter = true; toast('☔ ' + tr('Dry under the rest house roof. The rain will pass.')); } if (VE.rain <= 0) { toast('🌤️ ' + tr('The rain has passed. The trail smells fresh.')); refreshUI(); } }
  rainTick(dt, t);
  const h = window.__vyHour; ffTick(dt, t, h != null && (h >= 18.9 || h < 5));
}
const vyEv = k => VE.ev.find(e => e.k === k);
ACTIONS.drVyLost = () => { const e = vyEv('lost'); if (!e || e.st || !e.o) return; e.st = 1; e.goal = nextRestS(e.s); e.o.a.pose = 'idle';
  say(e.o, tr('Thank you! I lost my group. They will wait at the next rest house.'), 5); refreshUI(); };
ACTIONS.drVyGive = () => { const e = vyEv('thirsty'), V = window.__vy; if (!e || e.st || !e.o || !V) return; const i = V.VYS.items.indexOf('water');
  if (i < 0) { toast('💧 ' + tr('You have no water to share. Find a spring or a rest house.')); return; }
  V.VYS.items.splice(i, 1); e.st = 1; timedPose(e.o.a, 'sip', 2.2); say(e.o, tr('Water! You are so kind. Shambho! 🙏'), 5); tripCoins(12); toast('💧 ' + tr('You shared your water with {name} · +{n} coins', {name: e.name, n: 12}));
  const pk = document.querySelector('#vyPackN'); if (pk) pk.textContent = V.VYS.items.length + '/' + (V.VYS.gear.pack ? 9 : 6); refreshUI(); };
ACTIONS.drVyRain = () => { const V = window.__vy; if (!V || VE.rain <= 0 || VE.rainGot) return; if (V.VYS.items.length >= (V.VYS.gear.pack ? 9 : 6)) { toast(tr('Your backpack is full 🎒')); return; }
  V.VYS.items.push('water'); VE.rainGot = true; persist(); toast('💧 ' + tr('You filled a bottle with rainwater')); Sound.pop();
  const pk = document.querySelector('#vyPackN'); if (pk) pk.textContent = V.VYS.items.length + '/' + (V.VYS.gear.pack ? 9 : 6); refreshUI(); };

/* ---------- Day 7: the dawn kolam near the entrance ---------- */
const KO = {x: -4.9, z: 30.5, mesh: null, cv: null, tex: null, strokes: [], tpl: 0, col: '#fffaf0', undo: []};
const KO_KEY = 'isha-yatra-kolam', KC = 600, GRID = 7;
const KO_COLS = ['#fffaf0', '#ffb347', '#ff8fb1', '#9bd77a'];
const TPL = [
  {n: S('Lotus'), f: g => { for (let i = 0; i < 8; i++) { const a = i*Math.PI/4; g.beginPath(); g.ellipse(300 + Math.cos(a)*118, 300 + Math.sin(a)*118, 92, 40, a, 0, Math.PI*2); g.stroke(); } g.beginPath(); g.arc(300, 300, 54, 0, Math.PI*2); g.stroke(); }},
  {n: S('Star'), f: g => { [0, Math.PI/4].forEach(o => { g.beginPath(); for (let i = 0; i < 4; i++) { const a = o + i*Math.PI/2; g.lineTo(300 + Math.cos(a)*225, 300 + Math.sin(a)*225); } g.closePath(); g.stroke(); });
    g.beginPath(); g.arc(300, 300, 128, 0, Math.PI*2); g.stroke(); g.beginPath(); g.arc(300, 300, 44, 0, Math.PI*2); g.stroke(); }},
  {n: S('Loops'), f: g => { const s = KC/(GRID + 1); for (let i = 1; i <= GRID; i++) for (let j = 1; j <= GRID; j++) if ((i + j) % 2 === 0 && Math.abs(i - 4) + Math.abs(j - 4) <= 3) { g.beginPath(); g.arc(i*s, j*s, s*.46, 0, Math.PI*2); g.stroke(); }
    g.beginPath(); g.moveTo(300, 300 - s*3.6); g.lineTo(300 + s*3.6, 300); g.lineTo(300, 300 + s*3.6); g.lineTo(300 - s*3.6, 300); g.closePath(); g.stroke(); }},
  {n: S('Free hand'), f: null},
];
function koLoad(){ try { const v = JSON.parse(localStorage.getItem(KO_KEY) || 'null'); if (v && Array.isArray(v.s)) return v.s; } catch (_) {} return []; }
function koSaveLocal(){ try { localStorage.setItem(KO_KEY, JSON.stringify({v: 1, s: KO.strokes.map(s => ({c: s.c, p: s.p.map(Math.round)}))})); } catch (_) {} }
function drawStrokes(g, strokes, k){
  g.lineCap = g.lineJoin = 'round';
  for (const s of strokes) { if (s.p.length < 2) continue; const path = () => { g.beginPath(); g.moveTo(s.p[0]*k, s.p[1]*k); for (let i = 2; i < s.p.length; i += 2) g.lineTo(s.p[i]*k, s.p[i + 1]*k); };
    g.strokeStyle = s.c === KO_COLS[0] ? 'rgba(255,250,240,.45)' : s.c + '77'; g.lineWidth = 15*k; path(); g.stroke(); g.strokeStyle = s.c; g.lineWidth = 7.5*k; path(); g.stroke(); }
}
function drawDots(g, k, a){ const s = KC/(GRID + 1); g.fillStyle = `rgba(255,250,240,${a})`; for (let i = 1; i <= GRID; i++) for (let j = 1; j <= GRID; j++) { g.beginPath(); g.arc(i*s*k, j*s*k, 5.5*k, 0, Math.PI*2); g.fill(); } }
function koBuild(){
  if (KO.mesh) return; const c = document.createElement('canvas'); c.width = c.height = 512; KO.cv = c; KO.tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.7), new THREE.MeshBasicMaterial({map: KO.tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}));
  m.rotation.x = -Math.PI/2; m.position.set(KO.x, heightAt(KO.x, KO.z) + .03, KO.z); m.renderOrder = 4; scene.add(m); KO.mesh = m; KO.strokes = koLoad(); koGround();
}
function koGround(){
  const g = KO.cv.getContext('2d'), k = 512/KC; g.clearRect(0, 0, 512, 512);
  const gr = g.createRadialGradient(256, 256, 120, 256, 256, 256); gr.addColorStop(0, 'rgba(96,64,40,.62)'); gr.addColorStop(1, 'rgba(96,64,40,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  drawDots(g, k, KO.strokes.length ? .55 : .8); drawStrokes(g, KO.strokes, k); KO.tex.needsUpdate = true;
}
const kv = document.createElement('div'); kv.id = 'drKo'; kv.className = 'y-back center'; kv.hidden = true; document.body.appendChild(kv);
let koBg = null, koDraw = null;
function koOpen(){
  koBuild(); const dawn = localHour() >= 5 && localHour() < 9;
  kv.innerHTML = `<div class="y-card dr-ko" role="dialog" aria-modal="true" aria-labelledby="drKoT"><button type="button" class="y-x" data-k="x" aria-label="${esc(tr('Close'))}">✕</button>
    <h3 id="drKoT">🌸 ${esc(tr(dawn ? 'Draw the dawn kolam' : 'Draw a kolam'))}</h3><p class="dr-ko-tip">${esc(tr('Join the dots with rice flour. Trace a pattern or draw your own.'))}</p>
    <canvas width="${KC}" height="${KC}" aria-label="${esc(tr('Kolam'))}"></canvas>
    <div class="dr-ko-row"><button type="button" class="dr-ko-a" data-k="prev" aria-label="${esc(tr('Previous pattern'))}">‹</button><span class="dr-ko-name"></span><button type="button" class="dr-ko-a" data-k="next" aria-label="${esc(tr('Next pattern'))}">›</button>
      <span class="dr-ko-cols">${KO_COLS.map(c => `<button type="button" data-k="c" data-c="${c}" style="--c:${c}" aria-label="${esc(tr('Colour'))}"></button>`).join('')}</span></div>
    <div class="dr-ko-row"><button type="button" class="y-btn ghost" data-k="undo">↩ ${esc(tr('Undo'))}</button><button type="button" class="y-btn ghost" data-k="clear">${esc(tr('Clear'))}</button><button type="button" class="y-btn" data-k="done">✓ ${esc(tr('Done'))}</button></div></div>`;
  kv.hidden = false; KO.undo = []; koDraw = KO.strokes.map(s => ({c: s.c, p: s.p.slice()}));
  const cv = kv.querySelector('canvas'); koBg = document.createElement('canvas'); koBg.width = koBg.height = KC; { const g = koBg.getContext('2d'); g.fillStyle = '#6a4a31'; g.fillRect(0, 0, KC, KC);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '40,24,12' : '150,110,78'},${Math.random()*.18})`; g.fillRect(Math.random()*KC, Math.random()*KC, 2 + Math.random()*3, 2 + Math.random()*3); } }
  let cur = null; const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left)/r.width*KC, (e.clientY - r.top)/r.height*KC]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); cur = {c: KO.col, p: at(e)}; koDraw.push(cur); koPaint(); });
  cv.addEventListener('pointermove', e => { if (!cur) return; const [x, y] = at(e), n = cur.p.length; if (Math.hypot(x - cur.p[n - 2], y - cur.p[n - 1]) < 3) return; cur.p.push(x, y); if (koDraw.reduce((n, s) => n + s.p.length, 0) > 9000) cur = null; koPaint(); });
  const end = () => { cur = null; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  koPaint(); player.a.ry = faceTo(player.a.g.position, KO); player.a.pose = 'feed';
  setTimeout(() => { const b = kv.querySelector('.y-x'); b && b.focus({preventScroll: true}); }, 40);
}
function koPaint(){
  const cv = kv.querySelector('canvas'); if (!cv) return; const g = cv.getContext('2d'); g.drawImage(koBg, 0, 0);
  const t = TPL[KO.tpl]; if (t.f) { g.save(); g.strokeStyle = 'rgba(255,250,240,.2)'; g.lineWidth = 12; g.setLineDash([2, 14]); g.lineCap = 'round'; t.f(g); g.restore(); }
  drawDots(g, 1, .9); drawStrokes(g, koDraw, 1);
  kv.querySelector('.dr-ko-name').textContent = tr(t.n); kv.querySelectorAll('[data-k="c"]').forEach(b => b.classList.toggle('on', b.dataset.c === KO.col));
}
function koClose(){ kv.hidden = true; if (player.a.pose === 'feed') player.a.pose = 'idle'; }
kv.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) { if (e.target === kv) koClose(); return; } const v = b.dataset.k;
  if (v === 'x') return koClose();
  if (v === 'prev' || v === 'next') { KO.tpl = (KO.tpl + (v === 'next' ? 1 : TPL.length - 1)) % TPL.length; return koPaint(); }
  if (v === 'c') { KO.col = b.dataset.c; return koPaint(); }
  if (v === 'undo') { koDraw.pop(); return koPaint(); }
  if (v === 'clear') { koDraw = []; return koPaint(); }
  if (v === 'done') { KO.strokes = koDraw.filter(s => s.p.length > 2); koSaveLocal(); koGround(); koClose();
    const s = D(), dawn = localHour() >= 5 && localHour() < 9; s.kolam = (s.kolam || 0) + 1; if (dawn) s.dawnKolam = DAY; persist();
    Sound.bell(880, .06); toast(dawn ? '🌅 ' + tr('A dawn kolam at the entrance. Beautiful!') : '🌸 ' + tr('Your kolam is drawn at the entrance')); } });
ACTIONS.drKolam = () => { const s = {x: KO.x, z: KO.z + 1.75, ry: Math.PI}; goTo(routeFor(s), () => { place(player.a, s); koOpen(); }); };

/* ---------- the day card: what is new today ---------- */
const card = document.createElement('div'); card.id = 'drCard'; card.className = 'y-back center'; card.hidden = true; document.body.appendChild(card);
function showCard(d, more){
  const n = d.i + 1;
  card.innerHTML = `<div class="y-card dr-card" role="dialog" aria-modal="true" aria-labelledby="drCardT"><div class="dr-gift" aria-hidden="true">🎁</div><small class="dr-n">${esc(tr('Day {n} of 30', {n: nf(n)}))} · ${esc(dateLabel(d.date))}</small>
    <h3 id="drCardT">${d.icon} ${esc(tr(d.t))}</h3><p>${esc(tr(d.d))}</p>${more ? `<p class="y-fine">${esc(tr('{n} more new things are waiting in your 30-day calendar', {n: nf(more)}))}</p>` : ''}
    <div class="dr-btns"><button type="button" class="y-btn ghost" data-dc="cal">📖 ${esc(tr('30 days'))}</button><button type="button" class="y-btn" data-dc="go" data-id="${d.id}">${esc(tr('Show me'))} →</button></div></div>`;
  card.hidden = false; Sound.bell(784, .06); setTimeout(() => Sound.bell(1175, .045), 220);
  D().seen[d.id] = DAY; persist(); markNew();
  setTimeout(() => { const b = card.querySelector('[data-dc="go"]'); b && b.focus({preventScroll: true}); }, 60);
}
card.addEventListener('click', e => { const b = e.target.closest('[data-dc]');
  if (!b) { if (e.target === card) card.hidden = true; return; }
  card.hidden = true; if (b.dataset.dc === 'cal') return openCal(); goDrop(b.dataset.id); });
function goDrop(id){
  const Y = window.__yatra; if (Y) Y.closeBook();
  if (id === 'photo') return phEnter();
  if (id === 'talk') { const pp = player.a.g.position; let b = null, bd = 40; npcs.forEach(n => { const d = near2(n.a.g.position, pp); if (d < bd && !inDome(n.a.g.position)) { bd = d; b = n; } }); toast('🧍 ' + tr('Tap any pilgrim to talk')); if (b) talkTo(b); return; }
  if (id === 'arati') { walkTo({x: KBH.x + 6, z: KBH.z + 1}); toast('🪔 ' + (AR.on ? tr('The arati for Kalabhairava has begun') : tr('Next arati {t}', {t: inTxt(aratiNext())}))); return; }
  if (id === 'lfs2') { if (window.__lfs && __lfs.open) { __lfs.open(2); } return; }
  if (id === 'pilgrims') { pilBuild(); const o = nearPil(1e9); if (o) { walkTo({x: o.a.g.position.x + 1.2, z: o.a.g.position.z + 1.2}); toast('⭐ ' + tr('{name} needs a small hand', {name: o.d.name})); } return; }
  if (id === 'vyev') { const i = TABS.findIndex(t => t.label === 'Velliangiri Yatra'); if (i >= 0) walkTo({x: TABS[i].x, z: TABS[i].z}); toast('🚌 ' + tr('Take the bus to the Velliangiri foothills')); return; }
  if (id === 'kolam') { walkTo({x: KO.x, z: KO.z + 1.9}); toast('🌸 ' + tr('The kolam spot is near the entrance')); return; }
}
let cardDone = false;
function cardTick(){
  if (cardDone || !started || XMAS()) return; const s = D();   // no card at the door during the Christmas days: the Santa game is on
  if (s.day === DAY) { cardDone = true; return; }
  if (document.querySelector('#yCard:not([hidden]), #photoBox:not([hidden]), #yBook:not([hidden])') || PH.on) return;
  const open = openDrops(); cardDone = true; s.day = DAY; persist(); if (!open.length) return;
  const unseen = open.filter(d => !s.seen[d.id]), d = unseen.length ? unseen[unseen.length - 1] : null; if (!d) return;
  showCard(d, unseen.length - 1);
}

/* ---------- the 30-day calendar, a tab in the Yatra book ---------- */
let calSel = -1;
function renderCal(body){
  const i0 = dayIdx(), open = openDrops(), s = D();
  if (calSel < 0 || calSel >= N_DAYS || DROPS[calSel].soon || DAY < DROPS[calSel].date) calSel = open.length ? open[open.length - 1].i : -1;
  const sel = calSel >= 0 ? DROPS[calSel] : null;
  const head = i0 < 0 ? `<h3>🎁 ${esc(tr('30 days, something new every day'))}</h3><p>${esc(tr('Starts {date}. A new surprise opens every day at midnight, your time.', {date: dateLabel(DROPS[0].date, {weekday: 'long', day: 'numeric', month: 'long'})}))}</p>`
    : i0 >= N_DAYS ? `<h3>🎁 ${esc(tr('All 30 days are open'))}</h3>` : `<h3>🎁 ${esc(tr('Day {n} of 30', {n: nf(i0 + 1)}))}</h3><p>${esc(tr('A new surprise opens every day at midnight, your time.'))}</p>`;
  const det = sel ? `<div class="dr-det"><span class="dr-det-i">${sel.icon}</span><div><small>${esc(dateLabel(sel.date, {weekday: 'short', day: 'numeric', month: 'short'}))}</small><b>${esc(tr(sel.t))}</b><p>${esc(tr(sel.d))}</p>
    <button type="button" class="y-btn ghost" data-y="drgo" data-id="${sel.id}">${esc(tr('Show me'))} →</button></div></div>` : '';
  const cells = DROPS.map(d => { const op = !d.soon && DAY >= d.date, today = d.date === DAY, nw = op && !s.seen[d.id];
    return `<button type="button" class="dr-cell ${op ? 'open' : 'lock'} ${today ? 'today' : ''} ${d.i === calSel ? 'sel' : ''} ${nw ? 'new' : ''}" data-y="drc" data-i="${d.i}" ${op ? '' : 'aria-disabled="true"'} aria-label="${esc(dateLabel(d.date) + (op ? ' · ' + tr(d.t) : ''))}">
      <small>${esc(dateLabel(d.date))}</small><span>${op ? d.icon : '🔒'}</span></button>`; }).join('');
  body.innerHTML = `<div class="y-day dr-head">${head}</div>${det}<div class="dr-grid">${cells}</div><p class="y-note">${esc(tr('Future days stay a surprise until they open.'))}</p>`;
  if (sel && !s.seen[sel.id]) { s.seen[sel.id] = DAY; persist(); markNew(); }
}
function calClick(a, v){
  if (v === 'drc') { const d = DROPS[+a.dataset.i]; if (!d || d.soon || DAY < d.date) { toast('🔒 ' + tr('Opens {date}', {date: dateLabel(d.date, {weekday: 'long', day: 'numeric', month: 'long'})})); return; } calSel = d.i; window.__yatra.render(); return; }
  if (v === 'drgo') goDrop(a.dataset.id);
}
function openCal(){ const Y = window.__yatra; if (Y) Y.openBook('drops'); }
function markNew(){ const s = D(), any = openDrops().some(d => !s.seen[d.id]); document.querySelectorAll('.y-bookbtn, [data-ytab="drops"]').forEach(b => b.classList.toggle('dr-new', any)); }

/* ---------- hooks into the Yatra book ---------- */
let hooked = false;
function hook(){
  const Y = window.__yatra; if (hooked || !Y || !Y.addTab) return; hooked = true;
  Y.addTab({id: 'drops', label: S('🎁 30 days'), render: renderCal, click: calClick});
  Y.addGather(() => isOpen('arati') ? `<span>🪔 ${esc(tr('Kalabhairava arati'))} · 6:30 AM · 12 PM · 6 PM · ${esc(AR.on ? tr('now') : inTxt(aratiNext()))}</span>` : '');
}

/* ---------- taps: a tap on a pilgrim talks to them; photo mode keeps taps for the camera ---------- */
{ const _tap = tapWalk; tapWalk = function(cx, cy){
  if (PH.on) return;
  if (started && isOpen('talk') && !player.riding && player.a.g.position.x > -1000 && player.a.g.position.x < 1000) { const o = pickTalker(cx, cy); if (o) { Sound.init(); talkTo(o); return; } }
  if (started && player.a.g.position.x > 1000 && isOpen('vyev')) { for (const e of VE.ev) if (e.o && e.o.a.g.visible) { const f = scr(e.o.a.g.position, .1), h = scr(e.o.a.g.position, 1.7); if (f && h && segDist(cx, cy, f, h) < 24) { if (e.st) say(e.o, tr(e.k === 'lost' ? 'I will follow you!' : 'Thank you, friend 🙏')); else refreshUI(); return; } } }
  return _tap.apply(this, arguments);
}; }

/* ---------- the action button ---------- */
window.__drUI = (primary, sec) => {
  if (!started) return null; const pp = player.a.g.position, keep = primary && primary.fn ? [primary].concat(sec) : sec;
  if (pp.x > 1000) { if (!isOpen('vyev') || (primary && /Shoo|Tiger|tiger/.test(primary.fn || ''))) return null;
    for (const e of VE.ev) { if (!e.o || e.st) continue; const d = near2(e.o.a.g.position, pp); if (d > 4.5) continue;
      if (e.k === 'lost') return {primary: B_('🧭 Walk with {name}', 'drVyLost', {name: e.name}), sec: keep};
      if (e.k === 'thirsty') return {primary: B_('💧 Give water to {name}', 'drVyGive', {name: e.name}), sec: keep}; }
    if (VE.rain > 0 && !VE.rainGot) return {primary: B_('🌧️ Collect rainwater', 'drVyRain'), sec: keep};
    return null; }
  if (pp.x < -1000 || player.riding || PH.on) return null;
  if (isOpen('arati') && AR.on && !AR.joined && Math.hypot(pp.x - KBH.x, pp.z - KBH.z) < 14) return {primary: B_('🪔 Join the arati', 'drArati'), sec: keep};
  if (isOpen('pilgrims')) { const o = nearPil(3.2); if (o && !o.follow) return {primary: B_('⭐ Talk to {name}', 'drPil', {name: o.d.name}), sec: keep}; }
  if (isOpen('kolam') && !player.sitting && near2(pp, KO) < 3.4) { const h = localHour(); return {primary: B_(h >= 5 && h < 9 ? '🌸 Draw the dawn kolam' : '🌸 Draw a kolam', 'drKolam'), sec: keep}; }
  return null;
};

/* ---------- every frame ---------- */
let secT = 0, lastDay = DAY;
window.__dropsTick = (dt, t) => {
  if (!started) return;
  if ((secT -= dt) <= 0) { secT = 1; today(); hook(); if (DAY !== lastDay) { lastDay = DAY; cardDone = false; refreshUI(); }
    phChip.hidden = !isOpen('photo'); if (isOpen('arati')) { const Y = window.__yatra; if (Y && Y.addMoment) Y.addMoment('b-arati', '🪔', S('Kalabhairava arati')); }
    if (isOpen('kolam')) koBuild(); markNew(); questChip(); qcPlace(); cardTick(); }
  pendTick(dt); bubTick(dt); arTick(dt, t); pilTick(dt, t); veTick(dt, t); phLabels(dt);
};
addEventListener('keydown', e => { if (e.key !== 'Escape') return;
  if (!kv.hidden) { e.stopPropagation(); koClose(); } else if (!card.hidden) { e.stopPropagation(); card.hidden = true; } else if (PH.on && document.querySelector('#photoBox[hidden]')) { e.stopPropagation(); phExit(); } }, true);

window.__drops = {DROPS, isOpen, localDate, dayIdx, talkTo, pickTalker, lineFor, AR, aratiNow, PH, phEnter, phExit, snap, PIL, qst, finish, VE, vePlan, KO, koOpen, showCard, openCal, goDrop,
  // every spot this module puts things on, checked against colliders, pools and the dome (tests)
  spots: () => [['kolam', KO.x, KO.z], ['kolamStand', KO.x, KO.z + 1.75], ['aratiJoin', KBH.x + 2.75, KBH.z], ['aratiPriest', KBH.x + 1.15, KBH.z],
      ...[[3.8, -1.5], [3.8, 1.5], [4.8, -.7], [4.8, .8]].map(([dx, dz], i) => ['aratiDev' + i, KBH.x + dx, KBH.z + dz]),
      ...PILS.map(d => ['home:' + d.id, d.home.x, d.home.z]), ...PILS.filter(d => d.item).map(d => ['item:' + d.id, d.item.x, d.item.z])]
    .map(([n, x, z]) => { const v = new THREE.Vector3(x, 0, z); resolve(v, .4); return {n, x, z, rx: +v.x.toFixed(2), rz: +v.z.toFixed(2), hit: colliders.filter(c => Math.hypot(c.x - x, c.z - z) < c.r + .4).map(c => [+c.x.toFixed(2), +c.z.toFixed(2), +c.r.toFixed(2)]), moved: +Math.hypot(v.x - x, v.z - z).toFixed(2), pool: inPool(v), dome: inDome(v), zone: zoneOf(v)}; }),
  setDate: d => { window.__dropDate = d; DAY = localDate(); dayAt = performance.now(); cardDone = false; secT = 0; }};
})();
