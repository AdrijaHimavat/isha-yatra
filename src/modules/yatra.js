/* ================= The Yatra: a seven-day pilgrimage — days of tasks, a passport of places and moments,
   a map that opens as you walk, a waypoint, and a gentle inner light that grows. Sacred acts never give coins. ================= */
(() => { const T = __I18N_yatra__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

/* ---------- places: every one is found on foot first, then it is on your map ---------- */
const ZONE_OF = {'Adiyogi': 'adiyogi', 'Nandi': 'nandi', 'Dhyanalinga': 'dhyana', 'Bhairavi': 'bhairavi', 'Suryakund': 'surya', 'Chandrakund': 'chandra',
  'Upa Yoga Hall': 'yoga', 'Bhiksha Hall': 'bhiksha', 'Kalari Ground': 'kalari', 'Save Soil Farm': 'farm', 'Gaushala': 'gaushala', 'Naga Shrine': 'naga', 'Kalabhairava': 'kalabhairava'};
const ICON = {'Entrance': '🚪', 'Adiyogi': '🔱', 'Nandi': '🐂', 'Dhyanalinga': '🕉️', 'Bhairavi': '🔥', 'Suryakund': '☀️', 'Chandrakund': '🌙', 'Upa Yoga Hall': '🧘',
  'Bhiksha Hall': '🍛', 'Kalari Ground': '🥋', 'Save Soil Farm': '🌱', 'Gaushala': '🐄', 'Naga Shrine': '🐍', 'Kalabhairava': '🪔', 'Tree of Humanity': '🌳',
  'Mango Garden': '🥭', 'Akshaya Kitchen': '🍲', 'Velliangiri Yatra': '🚌', 'Social Hub': '📱', 'Vastra stall': '👗', 'Journal corner': '📓', 'My Sanctuary': '🏡', 'Velliangiri Hills': '⛰️'};
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const PLACES = [];
function buildPlaces(){
  PLACES.length = 0;
  TABS.forEach((t, i) => { if (t.cart || t.game || t.x == null) return;
    const pl = {id: slug(t.label), label: t.label, x: t.x, z: t.z, r: t.label === 'Adiyogi' ? 12 : 9, zone: ZONE_OF[t.label] || null, tab: i};
    if (t.label === 'Dhyanalinga') { pl.cx = D.x; pl.cz = D.z; }   // the marker leads into the dome
    PLACES.push(pl); });
  PLACES.push({id: 'vastra', label: 'Vastra stall', x: STALLS.find(s => s.id === 'vastra').front.x, z: STALLS.find(s => s.id === 'vastra').front.z, r: 4.5, zone: null, tab: -1});
  PLACES.push({id: 'journal-corner', label: 'Journal corner', x: -12.5, z: 31.5, r: 4.5, zone: null, tab: -1});
  PLACES.push({id: 'sanctuary', label: 'My Sanctuary', x: -15.5, z: 25.5, r: 4, zone: 'sanctuary', tab: -1});
  PLACES.push({id: 'velliangiri', label: 'Velliangiri Hills', x: null, z: null, r: 0, zone: 'velliangiri', tab: -1});
}
buildPlaces();
const placeBy = id => PLACES.find(p => p.id === id);
const placeOfTab = i => PLACES.find(p => p.tab === i);

/* ---------- the seven days ----------
   triggers: {act: 'name' | [names]}  an action button was used
             {sit: zone, sec}         seconds sitting in a zone (added up while the task is open)
             {near: 'guide'}          stand near the Yatra Guide
             {place: id}              reach a place
             {count: key, n}          a saved counter went up by n since the task opened
             {ev: name}               an event sent with window.__YE(name)                                     */
const DAYS = [
  {title: S('Day 1 · Arrival'), lead: S('You have come to the foot of the Velliangiri Mountains. Meet the guide, greet Nandi, and sit in silence.'), gift: ['acc', 1],
   tasks: [
    {id: 'guide', t: S('Meet the Yatra Guide'), on: {near: 'guide'}, wp: 'guide'},
    {id: 'nandi', t: S('Whisper a wish to Nandi'), on: {act: 'whisper'}, wp: 'nandi', stamp: 'm-wish'},
    {id: 'dhyana', t: S('Sit in silence in the Dhyanalinga'), on: {sit: 'dhyana', sec: 60}, wp: 'dhyanalinga', stamp: 'm-silence'},
    {id: 'adiyogi', t: S('Bow to Adiyogi'), on: {act: 'adiNamaskar'}, wp: 'adiyogi', stamp: 'm-adiyogi'},
    {id: 'journal', t: S('Open your journal at the Journal corner'), on: {act: ['jrOpen', 'saJournal']}, wp: 'journal-corner', optional: true}]},
  {title: S('Day 2 · Morning sadhana'), lead: S('A pilgrim’s day starts before sunrise. Be on time, move your body, and sit a little longer.'), gift: null,
   tasks: [
    {id: 'lfs', t: S('Make it on time in “Late for Sadhana?”'), on: {ev: 'lfsWin'}, wp: 'social-hub', stamp: 'm-ontime'},
    {id: 'yoga', t: S('Follow a practice in the Upa Yoga Hall'), on: {act: ['upaYoga', 'yogaNamaskar', 'neckRot', 'nadiShuddhi', 'nadaYoga']}, wp: 'upa-yoga-hall', stamp: 'm-yoga'},
    {id: 'dip', t: S('Take a dip in the kund'), on: {act: 'dip'}, wp: 'kund', stamp: 'm-dip'},
    {id: 'dhyana2', t: S('Sit in the Dhyanalinga a little longer'), on: {sit: 'dhyana', sec: 180}, wp: 'dhyanalinga'},
    {id: 'gp', t: S('Join Guru Pooja at 5:30 AM (your time)'), on: {act: 'dsJoin'}, wp: 'adiyogi', bonus: true, stamp: 'b-gurupooja'}]},
  {title: S('Day 3 · The Devi and the guardians'), lead: S('Offer a lamp to the Devi, flowers to the Naga, and light for Kalabhairava. Then eat with gratitude.'), gift: ['acc', 3],
   tasks: [
    {id: 'lamp', t: S('Light a lamp at Linga Bhairavi'), on: {act: 'lamp'}, wp: 'bhairavi', stamp: 'm-lamp'},
    {id: 'naga', t: S('Offer flowers at the Naga Shrine'), on: {act: 'nagaFlower'}, wp: 'naga-shrine', stamp: 'm-naga'},
    {id: 'kb', t: S('Light a lamp for Kalabhairava'), on: {act: 'kbLamp'}, wp: 'kalabhairava', stamp: 'm-kalabhairava'},
    {id: 'bhiksha', t: S('Sit for bhiksha at Bhiksha Hall'), on: {act: 'bhiksha'}, wp: 'bhiksha-hall', stamp: 'm-bhiksha'}]},
  {title: S('Day 4 · Seva'), lead: S('Today you give: serve food, cook for someone, work the soil, care for the cows.'), gift: null,
   tasks: [
    {id: 'seva', t: S('Serve food to a seated pilgrim'), on: {act: 'seva'}, wp: 'bhiksha-hall', stamp: 'm-seva'},
    {id: 'cook', t: S('Cook an order at Akshaya Kitchen and serve it'), on: {count: 'akServed', n: 1}, wp: 'akshaya-kitchen', stamp: 'm-cook'},
    {id: 'farm', t: S('Work the soil at the Save Soil farm'), on: {act: 'farm'}, wp: 'save-soil-farm', stamp: 'm-soil'},
    {id: 'cows', t: S('Feed the cows at the Gaushala'), on: {act: ['feedBanana', 'feedLeaves']}, wp: 'gaushala', stamp: 'm-cows'}]},
  {title: S('Day 5 · Stories and stillness'), lead: S('Move like a warrior, listen to the mango tree, read a kind word, and sit with Adiyogi as the day ends.'), gift: ['acc', 4],
   tasks: [
    {id: 'kalari', t: S('Practise Kalaripayattu'), on: {act: ['kalari', 'silambam']}, wp: 'kalari-ground', stamp: 'm-kalari'},
    {id: 'mango', t: S('Begin the Mango Tree story'), on: {act: ['mgStory', 'mgPlant', 'mgRead']}, wp: 'mango-garden', stamp: 'm-mango'},
    {id: 'leaf', t: S('Read a leaf on the Tree of Humanity'), on: {act: 'tohRead'}, wp: 'tree-of-humanity', stamp: 'm-leaf'},
    {id: 'adisit', t: S('Sit with Adiyogi'), on: {sit: 'adiyogi', sec: 120}, wp: 'adiyogi'},
    {id: 'pres', t: S('Sit together at Presence Time, 6:20 PM (your time)'), on: {act: 'presSit'}, wp: 'adiyogi', bonus: true, stamp: 'b-presence'}]},
  {title: S('Day 6 · Velliangiri'), lead: S('Take the bus to the foothills, rest in your tent on the way, and sit at the summit at sunrise.'), gift: null,
   tasks: [
    {id: 'bus', t: S('Take the bus to the Velliangiri foothills'), on: {place: 'velliangiri'}, wp: 'velliangiri-yatra', stamp: 'm-foothills'},
    {id: 'tent', t: S('Pitch your tent and rest'), on: {act: 'vyTent'}, wp: null, stamp: 'm-tent'},
    {id: 'summit', t: S('Sit in silence at the summit'), on: {act: 'vyMeditate'}, wp: null, stamp: 'm-summit'}]},
  {title: S('Day 7 · The Great Night'), lead: S('Come back to Isha. Offer flowers and a lamp, and sit with Adiyogi into the night.'), gift: ['acc', 5],
   tasks: [
    {id: 'home', t: S('Come back to Isha'), on: {act: 'vyHome'}, wp: null},
    {id: 'flowers', t: S('Offer flowers at Linga Bhairavi'), on: {act: 'flower'}, wp: 'bhairavi'},
    {id: 'lamp7', t: S('Light a lamp'), on: {act: ['lamp', 'kbLamp']}, wp: 'bhairavi'},
    {id: 'night', t: S('Sit with Adiyogi into the night'), on: {sit: 'adiyogi', sec: 180}, wp: 'adiyogi', stamp: 'm-night'}]}];

/* ---------- moments: stamps for sacred acts and live gatherings (no coins, nothing to compare) ---------- */
const MOMENTS = {
  'm-wish': ['🐂', S('A wish for Nandi')], 'm-silence': ['🕉️', S('First silence')], 'm-adiyogi': ['🔱', S('Namaskar to Adiyogi')],
  'm-ontime': ['⏰', S('On time for sadhana')], 'm-yoga': ['🧘', S('Upa Yoga')], 'm-dip': ['💧', S('A dip in the kund')],
  'm-lamp': ['🔥', S('A lamp for the Devi')], 'm-naga': ['🐍', S('Flowers for the Naga')], 'm-kalabhairava': ['🪔', S('Light for Kalabhairava')], 'm-bhiksha': ['🍛', S('Bhiksha')],
  'm-seva': ['🙏', S('Seva')], 'm-cook': ['🍲', S('Cooked with love')], 'm-soil': ['🌱', S('Hands in the soil')], 'm-cows': ['🐄', S('Fed the cows')],
  'm-kalari': ['🥋', S('Kalari')], 'm-mango': ['🥭', S('The mango tree')], 'm-leaf': ['🌳', S('A kind word')],
  'm-foothills': ['🚌', S('The foothills')], 'm-tent': ['⛺', S('A night on the mountain')], 'm-summit': ['⛰️', S('The summit')], 'm-night': ['🌙', S('The Great Night')],
  'b-gurupooja': ['🌅', S('Guru Pooja, live')], 'b-presence': ['🪷', S('Presence Time, together')]};

/* ---------- saved state (synced with the account like the rest of the save) ---------- */
function blank(){ return {v: 1, d: 0, t: {}, s: {}, f: {}, g: 0, sit: {}, base: {}, lv: 0, fin: 0}; }
function ensure(){
  if (save.yatra && save.yatra.v) return save.yatra;
  const y = blank(), seasoned = !!(save.name && ((save.coins || 0) > 0 || (save.lamps || 0) > 0 || (save.medSec || 0) > 60 || (save.meals || 0) > 0 || (save.dips || 0) > 0 || (Array.isArray(save.owned) && save.owned.length)));
  if (seasoned) { y.g = 1; PLACES.forEach(p => { y.f[p.id] = today(); }); }   // players from before the Yatra keep every place on their map
  y.f.entrance = y.f.entrance || today();
  save.yatra = y; persist(); return y;
}
// two devices: keep everything either one has done
window.__yatraMerge = (a, b) => {
  if (!a || !a.v) return b; if (!b || !b.v) return a;
  const m = Object.assign(blank(), b);
  for (const k of ['t', 's', 'f', 'sit', 'base']) m[k] = Object.assign({}, b[k] || {}, a[k] || {});
  m.d = Math.max(a.d || 0, b.d || 0); m.g = a.g || b.g; m.fin = Math.max(a.fin || 0, b.fin || 0); return m;
};
const Y = () => save.yatra;

/* ---------- inner light: grows with sacred moments and completed days ---------- */
const lightLevel = () => { const y = Y(); if (!y) return 0; const m = Object.keys(y.s).filter(k => k[0] === 'm').length, b = Object.keys(y.s).filter(k => k[0] === 'b').length;
  return Math.min(12, m*.45 + y.d*.8 + b*.5); };
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,236,190,1)'); gr.addColorStop(.35, 'rgba(255,196,110,.55)'); gr.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c); })();
const aura = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0}));
aura.position.y = 1.05; aura.renderOrder = 2;
const motes = [0, 1, 2, 3, 4, 5].map(i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0})); s.scale.setScalar(.16); s.userData.k = i; return s; });
let auraOn = null, pulse = 0;
function auraTick(dt, t){
  const g = player.a && player.a.g; if (!g) return;
  if (auraOn !== g) { if (auraOn) { auraOn.remove(aura); motes.forEach(m => auraOn.remove(m)); } g.add(aura); motes.forEach(m => g.add(m)); auraOn = g; }
  const L = lightLevel(); pulse = Math.max(0, pulse - dt*.5);
  const night = (() => { const h = localHour(); return h < 6 || h > 18.3 ? 1 : .55; })();
  const op = L <= 0 ? 0 : Math.min(.85, .22 + L*.055) * night + pulse*.6;
  aura.material.opacity = op*(.9 + .1*Math.sin(t*1.7)); aura.scale.setScalar(1.6 + L*.09 + pulse*1.4);
  motes.forEach((m, i) => { const on = L >= 2 + i*1.7; m.material.opacity = on ? Math.min(.9, op + .2) : 0; if (!on) return;
    const a = t*(.6 + i*.07) + i*1.05, r = .55 + .08*Math.sin(t + i); m.position.set(Math.cos(a)*r, 1 + .45*Math.sin(t*.9 + i*2), Math.sin(a)*r); });
}

/* ---------- events from the game ---------- */
const QUEUE = [];
window.__YE = (name, data) => { QUEUE.push(Object.assign({ev: name}, data || {})); };
function wrapActions(){
  for (const k of Object.keys(ACTIONS)) { const f = ACTIONS[k]; if (typeof f !== 'function' || f.__y) continue;
    const w = function(){ const r = f.apply(this, arguments); QUEUE.push({act: k}); return r; }; w.__y = 1; ACTIONS[k] = w; }
}
const COUNTERS = ['akServed', 'akCooked', 'lamps', 'flowers', 'dips', 'meals', 'fed'];

/* ---------- the engine ---------- */
const dayOf = () => DAYS[Math.min(DAYS.length - 1, Y().d)];
const openTasks = () => { const y = Y(); if (y.fin) return []; return dayOf().tasks.filter(k => !y.t[k.id]); };
const required = () => dayOf().tasks.filter(k => !k.optional && !k.bonus);
function guidePos(){ const g = window.__tour && __tour.guide; return g ? g.a ? g.a.g.position : g.g ? g.g.position : null : null; }
function matches(task, e){
  const on = task.on, inList = (v, x) => Array.isArray(v) ? v.includes(x) : v === x;
  if (on.act && e.act) return inList(on.act, e.act);
  if (on.ev && e.ev) return on.ev === e.ev;
  if (on.place && e.place) return on.place === e.place;
  return false;
}
function stampMoment(id){ const y = Y(); if (!id || y.s[id]) return; y.s[id] = today(); pulse = 1; const m = MOMENTS[id]; if (m) toastStamp(m[0], tr(m[1])); }
function complete(task){
  const y = Y(); if (y.t[task.id]) return; y.t[task.id] = Date.now();
  if (task.stamp) stampMoment(task.stamp); else Sound.bell(988, .05);
  if (task.on.sit) toast('🙏 ' + tr('Done. Get up whenever you like.'));
  persist(); render();
  if (!task.bonus && !task.optional && required().every(k => y.t[k.id])) setTimeout(dayDone, 1200);
}
function handle(e){
  if (!Y() || Y().fin) return;
  for (const task of openTasks()) if (matches(task, e)) complete(task);
  // bonus moments count on any day
  if (e.act === 'dsJoin') stampMoment('b-gurupooja');
  if (e.act === 'presSit') stampMoment('b-presence');
}
// a place is found when you are there; then it is on your map for good
let discT = 0;
function discover(){
  const now = performance.now(); if (now < discT) return; discT = now + 400;   // real time: slow devices check just as often
  const y = Y(), pp = player.a.g.position;
  for (const p of PLACES) { if (y.f[p.id]) continue;
    const here = (p.zone && zone === p.zone) || (p.x != null && Math.hypot(pp.x - p.x, pp.z - p.z) < p.r);
    if (!here) continue; y.f[p.id] = today(); persist();
    toast('📍 ' + tr('Found: {place}. It is on your map now.', {place: tr(p.label)})); Sound.bell(1320, .04); QUEUE.push({place: p.id}); render(); }
}
let sitLast = 0;
function poll(dt){
  const y = Y();
  // sitting time per zone, in real seconds (game time is capped per frame, so slow phones would count too slowly)
  const now = performance.now(), rdt = sitLast ? Math.min(1, (now - sitLast)/1000) : 0; sitLast = now;
  if (player.sitting && zone) { y.sit[zone] = (y.sit[zone] || 0) + rdt; }
  for (const task of openTasks()) {
    if (task.on.sit) { if (y.base[task.id] == null) y.base[task.id] = y.sit[task.on.sit] || 0; if ((y.sit[task.on.sit] || 0) - y.base[task.id] >= task.on.sec) complete(task); }
    if (task.on.near === 'guide') { const g = guidePos(), pp = player.a.g.position; if (!g || Math.hypot(g.x - pp.x, g.z - pp.z) < 3.6) complete(task); }
    if (task.on.count) { const v = save[task.on.count] || 0; if (y.base[task.id] == null) { y.base[task.id] = v; } else if (v - y.base[task.id] >= task.on.n) complete(task); }
    if (task.on.place && y.f[task.on.place] && zone === placeBy(task.on.place).zone) complete(task);
  }
}
// when a sitting task opens it counts from what you had already sat there (kept in the save, so a reload keeps your progress)
function primeSits(){ const y = Y(); if (y.fin) return; for (const task of dayOf().tasks) if (task.on.sit && y.base[task.id] == null) y.base[task.id] = y.sit[task.on.sit] || 0; }
function dayDone(){
  const y = Y(), d = DAYS[y.d]; if (!d) return;
  let gift = '';
  if (d.gift) { const [k, i] = d.gift; save.owned = Array.isArray(save.owned) ? save.owned : []; if (!save.owned.includes(k + i)) { save.owned.push(k + i); gift = ACCS[i]; } }
  const stamps = d.tasks.filter(k => k.stamp && y.s[k.stamp]).map(k => MOMENTS[k.stamp][0]).join(' ');
  y.d++; pulse = 1.6; if (y.d >= DAYS.length) y.fin = Date.now();
  persist(); primeSits();
  showCard(y.fin ? 'fin' : 'day', {title: tr(d.title), stamps, gift, next: y.fin ? null : tr(DAYS[y.d].title)});
  render(); refreshUI();
}

/* ---------- waypoint ---------- */
function wpTarget(task){
  if (!task || !task.wp) return null;
  if (task.wp === 'guide') { const g = guidePos(); return g ? {x: g.x, z: g.z, label: tr('Yatra Guide')} : null; }
  if (task.wp === 'kund') { const k = save.gender === 'm' ? placeBy('suryakund') : placeBy('chandrakund'); return k ? {x: k.x, z: k.z, label: tr(k.label), zone: k.zone} : null; }
  const p = placeBy(task.wp); return p && p.x != null ? {x: p.cx != null ? p.cx : p.x, z: p.cz != null ? p.cz : p.z, label: tr(p.label), zone: task.on.sit || p.zone} : null;
}
// you have arrived when you are in the place's zone (inside the dome, at Adiyogi, in the kund area), or close by
const arrived = (tg, dist) => tg.zone ? zone === tg.zone : dist < 6;
const wpEl = document.createElement('div'); wpEl.id = 'yWp'; wpEl.hidden = true; wpEl.innerHTML = '<span class="y-wp-arrow">➤</span><span class="y-wp-dot"></span><b></b>';
document.querySelector('#hud').appendChild(wpEl);
const wpV = new THREE.Vector3();
function wpTick(){
  const task = openTasks().find(k => !k.optional && !k.bonus), tg = started && Y() && !Y().fin && player.a.g.position.x > -1000 && player.a.g.position.x < 1000 ? wpTarget(task) : null;
  if (!tg || document.body.classList.contains('lfs-on')) { wpEl.hidden = true; return; }
  const pp = player.a.g.position, dist = Math.hypot(tg.x - pp.x, tg.z - pp.z);
  if (arrived(tg, dist) || (!tg.zone && dist < 6)) { wpEl.hidden = true; return; }
  wpV.set(tg.x, heightAt(tg.x, tg.z) + 3.2, tg.z).project(camera);
  const W = innerWidth, H = innerHeight, behind = wpV.z > 1;
  let x = (wpV.x*.5 + .5)*W, y = (-wpV.y*.5 + .5)*H;
  if (behind) { x = W - x; y = H - y; }
  const m = 56, off = behind || x < m || x > W - m || y < 110 || y > H - 170;
  if (off) { const cx = W/2, cy = H/2, dx = x - cx, dy = y - cy, k = Math.min((W/2 - m)/Math.abs(dx || 1), (H/2 - 140)/Math.abs(dy || 1)); x = cx + dx*k; y = cy + dy*k; }
  wpEl.hidden = false; wpEl.classList.toggle('off', off);
  wpEl.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  wpEl.querySelector('.y-wp-arrow').style.transform = `rotate(${Math.atan2(y - H/2, x - W/2)}rad)`;
  const lab = `${tg.label} · ${Math.round(dist)} m`; const b = wpEl.querySelector('b'); if (b.textContent !== lab) b.textContent = lab;
}
// "Show me the way": walk there with the player's own feet (autopilot), stopping a few steps short
function walkTo(tg){ if (!tg) return; const pp = player.a.g.position, v = new THREE.Vector3(tg.x, 0, tg.z), d = Math.hypot(v.x - pp.x, v.z - pp.z);
  if (d < 3) return; const k = (d - 2.5)/d; v.set(pp.x + (v.x - pp.x)*k, 0, pp.z + (v.z - pp.z)*k); goTo(exitRoute(pp.clone(), v)); }

/* ---------- tracker pill (top left) ---------- */
const trk = document.createElement('button'); trk.id = 'yTrack'; trk.type = 'button'; trk.className = 'glass'; trk.hidden = true;
document.querySelector('#hud').appendChild(trk);
trk.addEventListener('click', () => openBook('today'));
function sitLeft(task){ const y = Y(); if (!task || !task.on.sit) return ''; const done = (y.sit[task.on.sit] || 0) - (y.base[task.id] || 0), left = Math.max(0, task.on.sec - done);
  return ' · ' + Math.floor(left/60) + ':' + String(Math.floor(left % 60)).padStart(2, '0'); }
const SIT_ACT = {dhyana: 'sitDhyana', adiyogi: 'sitAdiyogi'};
const btnFor = act => [...document.querySelectorAll('#primary[data-act], #secondary [data-act]')].find(b => !b.hidden && (Array.isArray(act) ? act.includes(b.dataset.act) : b.dataset.act === act));
// what to do right now for this task, and which on-screen button does it
function nextStep(task){
  if (!task) return {};
  if (task.on.sit) {
    if (player.sitting && zone === task.on.sit) return {hint: tr('Breathe…')};
    if (zone === task.on.sit || (task.on.sit === 'adiyogi' && zone === 'adiyogi')) { const b = btnFor(SIT_ACT[task.on.sit] || 'sitHere') || btnFor('sitHere');
      return {hint: b ? tr('Tap “{btn}” to sit', {btn: b.textContent.trim()}) : tr('Sit down to begin'), btn: b}; }
    return {};
  }
  if (task.on.act) { const b = btnFor(task.on.act); if (b) return {hint: tr('Tap “{btn}”', {btn: b.textContent.trim()}), btn: b}; }
  return {};
}
let trkKey = '';
function renderTrack(){
  const y = Y(); if (!y || !started) { trk.hidden = true; return; }
  let html;
  if (y.fin) html = `<span class="y-tk-d">🪔 ${esc(tr('Yatra complete'))}</span><span class="y-tk-t">${esc(tr('Open your Yatra book'))}</span>`;
  else { const d = dayOf(), req = required(), task = openTasks().find(k => !k.optional && !k.bonus), st = nextStep(task);
    document.querySelectorAll('.y-glow').forEach(b => { if (b !== st.btn) b.classList.remove('y-glow'); }); if (st.btn) st.btn.classList.add('y-glow');
    html = `<span class="y-tk-d">${esc(tr(d.title))} <i>${req.map(k => y.t[k.id] ? '●' : '○').join('')}</i></span><span class="y-tk-t">${task ? esc(tr(task.t)) + sitLeft(task) : ''}</span>${st.hint ? `<span class="y-tk-h">👉 ${esc(st.hint)}</span>` : ''}`; }
  if (html !== trkKey) { trkKey = html; trk.innerHTML = html; }
  trk.hidden = false;
}

/* ---------- the Yatra book: Today · Passport · Map ---------- */
const book = document.createElement('div'); book.id = 'yBook'; book.className = 'y-back'; book.hidden = true;
book.innerHTML = `<div class="y-sheet" role="dialog" aria-modal="true" aria-labelledby="yBookT"><div class="y-head"><b id="yBookT">📖 ${esc(tr('Yatra book'))}</b><button type="button" class="y-x" data-y="close" aria-label="${esc(tr('Close'))}">✕</button></div>
  <div class="y-tabs" role="tablist"><button type="button" data-ytab="today">${esc(tr('Today'))}</button><button type="button" data-ytab="passport">${esc(tr('Passport'))}</button><button type="button" data-ytab="map">${esc(tr('Map'))}</button></div>
  <div class="y-body" id="yBody"></div></div>`;
document.body.appendChild(book);
let bookTab = 'today';
const XTABS = [], XGATHER = [];
function addTab(o){ if (XTABS.some(x => x.id === o.id)) return; const b = document.createElement('button'); b.type = 'button'; b.dataset.ytab = o.id; b.textContent = tr(o.label); o.btn = b; XTABS.push(o); book.querySelector('.y-tabs').appendChild(b); }
function openBook(tab){ bookTab = tab || bookTab; book.hidden = false; renderBook(); setTimeout(() => { const b = book.querySelector('.y-x'); b && b.focus({preventScroll: true}); }, 30); }
function closeBook(){ book.hidden = true; }
book.addEventListener('click', e => {
  if (e.target === book) return closeBook();
  const tb = e.target.closest('[data-ytab]'); if (tb) { bookTab = tb.dataset.ytab; return renderBook(); }
  const a = e.target.closest('[data-y]'); if (!a) return; const v = a.dataset.y;
  if (v === 'close') return closeBook();
  if (v === 'way') { const task = DAYS[Y().d] && DAYS[Y().d].tasks.find(k => k.id === a.dataset.id); closeBook();
    const sitAct = task && task.on.sit && SIT_ACT[task.on.sit]; if (sitAct && ACTIONS[sitAct]) { ACTIONS[sitAct](); return; }
    walkTo(wpTarget(task)); return; }
  if (v === 'go') { const p = placeBy(a.dataset.id); closeBook(); if (!p) return;
    if (!Y().f[p.id]) { walkTo({x: p.x, z: p.z}); toast(tr('Walk there once and it opens on your map.')); return; }
    if (p.tab >= 0) { const b = document.querySelector(`#tabs [data-tab="${p.tab}"]`); if (b) b.click(); }
    else if (p.x != null) { standUp(); player.path = null; player.a.g.position.set(p.x, heightAt(p.x, p.z), p.z); }
    return; }
  if (v === 'guide') { closeBook(); if (window.__tour && __tour.compStart) __tour.compStart(); return; }
  const xt = XTABS.find(o => o.id === bookTab); if (xt && xt.click) xt.click(a, v);
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !book.hidden) { e.stopPropagation(); closeBook(); } }, true);
function untilTxt(h, m){ const now = new Date(), t = new Date(now); t.setHours(h, m, 0, 0); if (t <= now) t.setDate(t.getDate() + 1); const mins = Math.round((t - now)/60000);
  return mins < 60 ? tr('in {n} min', {n: mins}) : tr('in {n} h', {n: Math.floor(mins/60)}); }
function renderBook(){
  book.querySelectorAll('[data-ytab]').forEach(b => { b.classList.toggle('on', b.dataset.ytab === bookTab); b.setAttribute('aria-selected', b.dataset.ytab === bookTab); });
  const y = Y(), body = book.querySelector('#yBody');
  XTABS.forEach(o => { o.btn.textContent = tr(o.label); });
  const xt = XTABS.find(o => o.id === bookTab); if (xt) { xt.render(body); return; }
  if (bookTab === 'today') {
    const L = lightLevel();
    const light = `<div class="y-light"><span class="y-lamp" style="--l:${(L/12).toFixed(2)}"></span><div><b>${esc(tr('Your inner light'))}</b><small>${esc(tr(L < 1 ? 'A small flame. It grows with every sacred moment.' : L < 5 ? 'Your light is growing.' : L < 9 ? 'Your light is bright and steady.' : 'Your light shines for everyone around you.'))}</small></div></div>`;
    if (y.fin) { body.innerHTML = `<div class="y-day"><h3>🪔 ${esc(tr('Your Yatra is complete'))}</h3><p>${esc(tr('Seven days, every place and every moment are in your book. Come back any day: the ashram is always here.'))}</p></div>${light}`; return; }
    const d = dayOf();
    const rows = d.tasks.map(k => { const done = !!y.t[k.id], tag = k.bonus ? `<em class="y-bonus">${esc(tr('bonus'))}</em>` : k.optional ? `<em>${esc(tr('optional'))}</em>` : '';
      const way = !done && k.wp ? `<button type="button" class="y-btn ghost" data-y="way" data-id="${k.id}">🧭 ${esc(tr('Show me the way'))}</button>` : '';
      return `<li class="${done ? 'done' : ''}"><span class="y-chk">${done ? '✓' : ''}</span><div><span>${esc(tr(k.t))}${k.on.sit && !done ? `<small>${sitLeft(k)}</small>` : ''}</span>${tag}</div>${way}</li>`; }).join('');
    const msw = (typeof mswText === 'function' && mswText()) ? `<p class="y-note">🔱 ${esc(mswText())}</p>` : '';
    body.innerHTML = `<div class="y-day"><h3>${esc(tr(d.title))}</h3><p>${esc(tr(d.lead))}</p></div><ul class="y-tasks">${rows}</ul>
      <div class="y-live"><b>${esc(tr('Gatherings'))}</b><span>🌅 ${esc(tr('Guru Pooja'))} · 5:30 AM · ${esc(untilTxt(5, 30))}</span><span>🪷 ${esc(tr('Presence Time'))} · 6:20 PM · ${esc(untilTxt(18, 20))}</span>${XGATHER.map(f => { try { return f() || ''; } catch (_) { return ''; } }).join('')}</div>
      ${msw}${light}<button type="button" class="y-btn" data-y="guide">🙏 ${esc(tr('Walk with the guide'))}</button>`;
  } else if (bookTab === 'passport') {
    const found = PLACES.filter(p => y.f[p.id]).length;
    const places = PLACES.map(p => { const f = y.f[p.id]; return `<div class="y-stamp ${f ? 'on' : ''}" title="${esc(tr(p.label))}"><span>${f ? ICON[p.label] || '📍' : '?'}</span><small>${esc(tr(p.label))}</small>${f ? `<i>${esc(f.slice(5))}</i>` : ''}</div>`; }).join('');
    const ms = Object.keys(MOMENTS).map(k => { const f = y.s[k], m = MOMENTS[k]; return `<div class="y-stamp m ${f ? 'on' : ''}"><span>${f ? m[0] : '·'}</span><small>${esc(f ? tr(m[1]) : '…')}</small>${f ? `<i>${esc(f.slice(5))}</i>` : ''}</div>`; }).join('');
    body.innerHTML = `<h4>${esc(tr('Places'))} <small>${found}/${PLACES.length}</small></h4><div class="y-grid">${places}</div><h4>${esc(tr('Moments'))} <small>${Object.keys(y.s).length}/${Object.keys(MOMENTS).length}</small></h4><div class="y-grid">${ms}</div>`;
  } else {
    // a simple drawn map of the grounds; found places can be visited from here
    const X = x => 20 + (x + 50)/150*300, Z = z => 20 + (z + 60)/170*360, pp = player.a.g.position;
    const dots = PLACES.filter(p => p.x != null).map(p => { const f = y.f[p.id];
      return `<g class="y-m ${f ? 'on' : ''}" data-y="go" data-id="${p.id}" role="button" tabindex="0" aria-label="${esc(tr(p.label))}"><circle cx="${X(p.x).toFixed(1)}" cy="${Z(p.z).toFixed(1)}" r="${f ? 9 : 6}"/><text x="${X(p.x).toFixed(1)}" y="${(Z(p.z) + 4).toFixed(1)}" text-anchor="middle">${f ? ICON[p.label] || '📍' : '?'}</text>${f ? `<text class="y-ml" x="${X(p.x).toFixed(1)}" y="${(Z(p.z) + 19).toFixed(1)}" text-anchor="middle">${esc(tr(p.label))}</text>` : ''}</g>`; }).join('');
    const me = pp.x > -1000 && pp.x < 1000 ? `<circle class="y-me" cx="${X(pp.x).toFixed(1)}" cy="${Z(pp.z).toFixed(1)}" r="6"/>` : '';
    body.innerHTML = `<p class="y-note">${esc(tr('Places you have walked to are on your map. Tap one to go there.'))}</p>
      <svg class="y-map" viewBox="0 0 340 400" aria-label="${esc(tr('Map'))}"><rect x="6" y="6" width="328" height="388" rx="22" class="y-map-bg"/><path class="y-road" d="M${X(0)} ${Z(26)} L${X(0)} ${Z(96)} M${X(0)} ${Z(26)} L${X(0)} ${Z(-34)} M${X(-32)} ${Z(14)} L${X(32)} ${Z(-22)} M${X(0)} ${Z(26)} L${X(36)} ${Z(24)} L${X(74)} ${Z(63)} L${X(84)} ${Z(90)}"/>${dots}${me}</svg>
      <div class="y-portals"><button type="button" class="y-btn ghost" data-y="go" data-id="velliangiri-yatra">🚌 ${esc(tr('Velliangiri Yatra'))}</button><button type="button" class="y-btn ghost" data-y="go" data-id="sanctuary">🏡 ${esc(tr('My Sanctuary'))}</button></div>`;
  }
}

/* ---------- day cards ---------- */
const card = document.createElement('div'); card.id = 'yCard'; card.className = 'y-back center'; card.hidden = true; document.body.appendChild(card);
function showCard(kind, o){
  const gift = o.gift ? `<p class="y-gift">🎁 ${esc(tr('A gift for you: {item}. Wear it from the Vastra stall.', {item: tr(o.gift)}))}</p>` : '';
  card.innerHTML = kind === 'fin'
    ? `<div class="y-card"><div class="y-rise"></div><h3>🪔 ${esc(tr('Your Yatra is complete'))}</h3><p>${esc(tr('Seven days at the foot of the Velliangiri Mountains. Your passport is full of places and moments, and your light is bright.'))}</p><p class="y-stamps">${o.stamps}</p>${gift}<p class="y-fine">${esc(tr('Isha Yatra is a fan-made game. To visit for real, see isha.sadhguru.org'))}</p><button type="button" class="y-btn" data-y="ok">🙏 ${esc(tr('Namaskaram'))}</button></div>`
    : `<div class="y-card"><div class="y-rise"></div><h3>✨ ${esc(tr('{day} complete', {day: o.title}))}</h3><p class="y-stamps">${o.stamps}</p><p>${esc(tr('Your inner light grows a little brighter.'))}</p>${gift}<button type="button" class="y-btn" data-y="ok">${esc(tr('Begin {day}', {day: o.next}))} →</button></div>`;
  card.hidden = false; Sound.bell(784, .08); setTimeout(() => Sound.bell(1175, .05), 260);
  setTimeout(() => { const b = card.querySelector('.y-btn'); b && b.focus({preventScroll: true}); }, 60);
}
card.addEventListener('click', e => { if (e.target.closest('[data-y="ok"]') || e.target === card) { card.hidden = true; if (!Y().fin) openBook('today'); } });
function toastStamp(icon, name){ toast(icon + ' ' + tr('A new moment in your passport: {name}', {name})); }

/* ---------- the places menu: places not yet found are walked to, not jumped to ---------- */
const tabsEl = document.querySelector('#tabs');
tabsEl.addEventListener('click', e => {
  const b = e.target.closest('[data-tab]'); if (!b || !Y()) return; const p = placeOfTab(+b.dataset.tab); if (!p || Y().f[p.id]) return;
  e.stopPropagation(); e.preventDefault(); walkTo({x: p.x, z: p.z}); toast('🧭 ' + tr('{place} is not on your map yet. Walking there…', {place: tr(p.label)}));
}, true);
const _renderTabs = renderTabs;
renderTabs = function(){ _renderTabs.apply(this, arguments); markTiles(); };
function markTiles(){ const y = Y(); if (!y) return;
  tabsEl.querySelectorAll('[data-tab]').forEach(b => { const p = placeOfTab(+b.dataset.tab); b.classList.toggle('y-lock', !!p && !y.f[p.id]); });
  const bar = tabsEl.querySelector('.pm-bar'); if (bar && !bar.querySelector('.y-bookbtn')) { const x = document.createElement('button'); x.type = 'button'; x.className = 'pm-cat y-bookbtn'; x.innerHTML = `<span aria-hidden="true">📖</span> ${esc(tr('Yatra'))}`;
    x.addEventListener('click', ev => { ev.stopPropagation(); openBook('today'); }); bar.insertBefore(x, bar.firstChild); } }

/* ---------- render + tick ---------- */
function render(){ renderTrack(); if (!book.hidden) renderBook(); markTiles(); }
let ready = false, slow = 0, wrapT = 0;
window.__yatraTick = (dt, t) => {
  if (!started) return;
  if (!ready) { ready = true; ensure(); primeSits(); wrapActions(); document.body.classList.add('yatra'); render(); }
  if ((wrapT -= dt) <= 0) { wrapT = 2; wrapActions(); }
  while (QUEUE.length) handle(QUEUE.shift());
  discover(); poll(dt); auraTick(dt, t); wpTick();
  const now = performance.now(); if (now > slow) { slow = now + 400; renderTrack(); }
};
// other pilgrims carry their light too (sent with their position; a number only)
window.__yatraL = () => Math.round(lightLevel());
window.__yatraAura = (g, L) => {
  let s = g.getObjectByName('yAura');
  if (!L) { if (s) s.visible = false; return; }
  if (!s) { s = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false})); s.name = 'yAura'; s.position.y = 1.05; s.renderOrder = 2; g.add(s); }
  s.visible = true; s.material.opacity = Math.min(.7, .2 + L*.045); s.scale.setScalar(1.6 + L*.09);
};
/* ---------- the start button: "Begin your Yatra" for a newcomer, "Continue · Day N" for a returning pilgrim ---------- */
function startLabel(){ const el = document.querySelector('#startGoT'); if (!el) return; const y = save.yatra;
  el.textContent = save.name && y && y.v ? (y.fin || XMAS() ? tr('Continue') : tr('Continue · Day {n}', {n: Math.min(7, (y.d || 0) + 1)})) : save.name ? tr('Continue') : tr('Begin your Yatra'); }
{ const _al = applyLang; applyLang = function(){ _al.apply(this, arguments); startLabel(); }; }
startLabel();
// the start screen shows what you can wear now; locked looks are bought later at the Vastra stall
function hideLocked(){
  document.querySelectorAll('#start #genderSeg [data-v="gf"], #start #genderSeg [data-v="gm"]').forEach(b => { b.hidden = !owns('div', b.dataset.v.slice(-1)); });
  document.querySelectorAll('#start #clothSeg button').forEach(b => { b.hidden = b.textContent.includes('🔒'); });
}
hideLocked();
try { const mo = new MutationObserver(hideLocked); ['#genderSeg', '#clothSeg'].forEach(q => { const el = document.querySelector('#start ' + q); if (el) mo.observe(el, {childList: true, subtree: true}); }); } catch (_) {}
window.__yatra = {DAYS, PLACES, MOMENTS, Y, openBook, closeBook, lightLevel, complete, dayDone, render, emit: e => QUEUE.push(e),
  addTab, addGather: f => { XGATHER.push(f); }, addMoment: (id, icon, name) => { if (!MOMENTS[id]) MOMENTS[id] = [icon, name]; }, stamp: stampMoment};
})();
