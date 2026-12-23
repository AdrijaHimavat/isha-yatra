/* ================= Akshaya Kitchen: cook at Bhiksha Hall (tap to chop, hold to simmer, circle to grind) ================= */
(() => { const T = __I18N_kitchen__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k;
const K = {x: 21.5, z: 11.6}, NEAR = 4.4, RUSH_MS = 180000;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
/* ---------- dishes (names from Isha's kitchen; simple, generic steps) ---------- */
const DECOY = ['🍬', S('Candy')];
const DISHES = {
  juice:   {name: 'Lemon Mint Juice', icon: '🍹', col: 0xf2e35a, par: 9,  steps: [['chop', 6, '🍋', S('Chop the lemons')], ['grind', 1, '🌿', S('Crush the mint')], ['stir', 1, '🍯', S('Stir in the honey')]]},
  tea:     {name: 'Ginger Tea', icon: '🍵', col: 0xc8873a, par: 8,  steps: [['grind', 2, '🫚', S('Crush the ginger')], ['simmer', 3, '🫖', S('Simmer the tea')]]},
  salad:   {name: 'Green Gram Sprout Salad', icon: '🥗', col: 0x7fbf4a, par: 9, steps: [['chop', 8, '🥒', S('Chop the cucumber')], ['add', 2, [['🍋', S('Lemon')], ['🥥', S('Coconut')]], S('Add lemon and coconut')]]},
  kanji:   {name: 'Ragi Kanji', icon: '🥣', col: 0x8a5a44, par: 9, steps: [['simmer', 3, '🥣', S('Cook the ragi')], ['stir', 3, '🥄', S('Stir until smooth')]]},
  aviyal:  {name: 'Aviyal', icon: '🥘', col: 0xe8d9a0, par: 12, steps: [['chop', 10, '🥕', S('Chop the vegetables')], ['grind', 2, '🥥', S('Grind the coconut')], ['simmer', 3, '🍲', S('Simmer together')]]},
  chutney: {name: 'Groundnut Chutney', icon: '🥜', col: 0xc79a5c, par: 8, steps: [['grind', 3, '🥜', S('Grind the groundnuts')], ['timing', 1, '🌰', S('Temper the mustard seeds')]]},
  dosa:    {name: 'Ragi Dosa', icon: '🫓', col: 0x7a5040, par: 6, steps: [['pour', 1, '🫓', S('Pour the batter')], ['timing', 1, '🍳', S('Flip at the right moment')]]},
  halwa:   {name: 'Banana Halwa', icon: '🍮', col: 0xe3a13a, par: 9, steps: [['chop', 6, '🍌', S('Slice the bananas')], ['simmer', 4, '🧈', S('Cook gently with ghee')]]},
  sukku:   {name: 'Sukku Coffee', icon: '☕', col: 0x8a5a2e, par: 8, steps: [['grind', 2, '🌿', S('Crush the coriander seeds')], ['simmer', 3, '☕', S('Simmer with dry ginger')]]},
  neermor: {name: 'Neer Mor', icon: '🥛', col: 0xf4f1e6, par: 7, steps: [['chop', 5, '🫚', S('Chop the ginger')], ['stir', 2, '🥛', S('Whisk the buttermilk')]]},
  dates:   {name: 'Date Balls', icon: '🟤', col: 0x7a4a2e, par: 9, steps: [['chop', 6, '🟤', S('Chop the dates')], ['grind', 2, '🥜', S('Crush the nuts')], ['stir', 2, '🟤', S('Roll into little balls')]]},
  sambar:  {name: 'Sambar', icon: '🍲', col: 0xd9792b, par: 12, steps: [['chop', 6, '🥕', S('Chop the vegetables')], ['simmer', 3, '🍲', S('Simmer the dal')], ['add', 2, [['🌿', S('Curry leaves')], ['🟤', S('Tamarind')]], S('Add curry leaves and tamarind')]]},
};
const KEYS = Object.keys(DISHES);
const HINT = {chop: S('Tap to chop!'), simmer: S('Hold to heat — keep it in the green'), grind: S('Draw circles to grind'), stir: S('Draw circles to stir'), add: S('Tap the right ingredients'), timing: S('Tap when the marker is in the green'), pour: S('Hold to pour')};
const KEYHINT = {chop: 'Space', simmer: S('hold Space'), grind: '← ↑ → ↓', stir: '← ↑ → ↓', add: '1 2 3', timing: 'Space', pour: S('hold Space')};

/* ---------- the station: an outdoor kitchen beside the hall ---------- */
const G = new THREE.Group(); G.position.set(K.x, 0, K.z); scene.add(G);   // in front of Bhiksha Hall; the open side (+z) faces the path to the hall
const wood = M(0x8a5a32), granite = M(0x3c3a3f), stoneM = M(0x9a948a), copper = new THREE.MeshStandardMaterial({color: 0xc06a3a, metalness: .7, roughness: .35});
add(G, new THREE.BoxGeometry(6.4, .9, 1.1), M(0xd8c9ab), 0, .45, 0); add(G, new THREE.BoxGeometry(6.6, .08, 1.2), granite, 0, .94, 0);
// a thatched canopy on four posts
[[-3.1, .85], [3.1, .85], [-3.1, -1.5], [3.1, -1.5]].forEach(([x, z]) => add(G, new THREE.CylinderGeometry(.08, .1, 2.9, 8), wood, x, 1.45, z));
{ const r = add(G, new THREE.BoxGeometry(7.2, .14, 3.0), M(0xc9a35a), 0, 2.95, -.3); r.rotation.x = -.12; }
add(G, new THREE.BoxGeometry(7.4, .1, 4.6), M(0xcdb58c), 0, .05, .4, false);   // a stone floor
// stove with three vessels (left), board with vegetables (middle), stone mortar (right)
for (let i = 0; i < 3; i++) { const x = -2.4 + i*.85; add(G, new THREE.CylinderGeometry(.3, .3, .1, 14), M(0x2a2a2a), x, 1.0, .05);
  const v = add(G, new THREE.CylinderGeometry(.26, .2, .3, 16), i === 1 ? copper : STEEL, x, 1.2, .05); if (i === 2) v.scale.set(1, .6, 1); }
add(G, new THREE.BoxGeometry(1.0, .05, .6), M(0xb07a44), .1, 1.0, .1);
[['🥕', 0xe8742c], ['🍋', 0xf2e35a], ['🥒', 0x5aa83a]].forEach(([_, c], i) => add(G, new THREE.SphereGeometry(.08, 8, 6), M(c), -.15 + i*.22, 1.08, .05 + (i % 2)*.12, false));
add(G, new THREE.CylinderGeometry(.32, .26, .3, 14), stoneM, 1.6, 1.12, .05); add(G, new THREE.CylinderGeometry(.24, .24, .05, 14), M(0x6f6a62), 1.6, 1.28, .05, false);
{ const p = add(G, new THREE.CylinderGeometry(.05, .07, .5, 8), stoneM, 1.72, 1.45, .05, false); p.rotation.z = -.5; }
// shelf with copper pots behind
add(G, new THREE.BoxGeometry(6.2, .06, .4), wood, 0, 1.9, -1.35); for (let i = 0; i < 6; i++) add(G, new THREE.SphereGeometry(.16, 10, 8), i % 2 ? copper : brass, -2.5 + i, 2.06, -1.35, false);
boardSign(G, '🍲 Akshaya Kitchen', '#8a3b12', 0, 3.35, 1.05, 0, 3.4, .62);
col(K.x - 2.2, K.z, .9); col(K.x, K.z, .9); col(K.x + 2.2, K.z, .9);
// the cook
const cook = makeAvatar({gender: 'f', style: 0, skin: SKINS[2], body: 0xf4efe6, sash: 0xd9792b, pant: 0xefe9dc});
cook.g.position.set(K.x + .6, 0, K.z - 1.05); cook.ry = cook.g.rotation.y = 0;
// a short path from the hall's path, and a signpost where it leaves the main path
trail(K.x, 21.4, K.x, K.z + 2.5, 2.0, cartRoadMat);
{ const sg = new THREE.Group(); sg.position.set(6.2, 0, 19.6); sg.rotation.y = Math.PI; scene.add(sg); boardSign(sg, '🍛 Bhiksha Hall · 🍲 Akshaya Kitchen →', '#8a3b12', 0, 2.1, 0, 0, 3.6, .55); col(6.2, 19.6, .3); }
// steam
const steam = []; for (let i = 0; i < 6; i++) { const s = glowAt(scene, 0, 0, 0, .5, 0xffffff); s.material.opacity = 0; steam.push({s, ph: i/6}); }

/* ---------- state ---------- */
const AK = {near: false, mode: null, dish: null, si: 0, step: null, ord: null, rush: null, plate: null, fast: 1};
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (_) { return null; } };

/* ---------- overlay ---------- */
const pan = document.createElement('div'); pan.id = 'akPan'; pan.hidden = true; document.body.appendChild(pan);
pan.innerHTML = `<div class="ak-card" role="dialog" aria-modal="true" aria-labelledby="akTitle">
  <div class="ak-top"><div class="ak-ttl"><span class="ak-ico" id="akIco">🍲</span><div><b id="akTitle"></b><small id="akSub"></small></div></div>
    <div class="ak-rush" id="akRushBar" hidden><span id="akTime">3:00</span><span id="akScore">0</span></div><button type="button" class="ak-x" data-act="close" aria-label="Close">✕</button></div>
  <div class="ak-steps" id="akSteps"></div>
  <div class="ak-stage"><canvas id="akCv" width="720" height="560" aria-describedby="akHint"></canvas><div class="ak-bowls" id="akBowls" hidden></div></div>
  <div class="ak-hint"><span id="akHint"></span><kbd id="akKey"></kbd></div>
  <div class="ak-prog"><i id="akBar"></i></div>
  <div class="ak-queue" id="akQueue" hidden></div>
  <div class="ak-end" id="akEnd" hidden></div>
  <p class="ak-credit">${esc(tr('Dishes inspired by Isha’s kitchen'))}</p></div>`;
const $a = q => pan.querySelector(q), cv = $a('#akCv'), cx = cv.getContext('2d');
function open(){ pan.hidden = false; document.body.classList.add('ak-on'); try { Sound.hush && Sound.hush('kitchen', true); } catch (_) {} }
function close(){ if (AK.rush && AK.rush.on && !AK.rush.done) { if (!AK.rush.quitArm) { AK.rush.quitArm = 1; flash(tr('Tap ✕ again to stop the rush')); setTimeout(() => AK.rush && (AK.rush.quitArm = 0), 2500); return; } AK.rush.on = false; finishRush(true); }
  pan.hidden = true; document.body.classList.remove('ak-on'); AK.step = null; if (AK.mode === 'rush') { AK.mode = null; AK.rush = null; } try { Sound.hush && Sound.hush('kitchen', false); } catch (_) {} refreshUI(); }
let flashT = 0, flashTxt = '';
const flash = s => { flashTxt = s; flashT = 1.4; };
const over = on => pan.querySelector('.ak-card').classList.toggle('over', !!on);
function startDish(key){ over(false); AK.dish = key; AK.si = 0; AK.dt0 = performance.now(); $a('#akEnd').hidden = true; beginStep(); renderHead(); }
function beginStep(){ const st = DISHES[AK.dish].steps[AK.si]; const [type, need, ing, label] = st;
  AK.step = {type, need, ing, label, prog: 0, heat: .2, hot: 0, ang: null, acc: 0, m: 0, md: 1, got: [], shake: 0, pieces: [], knife: 0, held: false};
  if (type === 'add') { const opts = [...ing, DECOY].sort(() => Math.random() - .5); AK.step.opts = opts;
    const b = $a('#akBowls'); b.hidden = false; b.innerHTML = opts.map(([e, n], i) => `<button type="button" data-bowl="${i}"><span>${e}</span>${esc(tr(n))}</button>`).join(''); }
  else $a('#akBowls').hidden = true;
  $a('#akHint').textContent = tr(HINT[type]); $a('#akKey').textContent = tr(KEYHINT[type]); renderSteps(); }
function renderHead(){ const d = DISHES[AK.dish]; $a('#akIco').textContent = d.icon; $a('#akTitle').textContent = d.name;
  $a('#akSub').textContent = AK.mode === 'order' && AK.ord ? tr('Order for {name}', {name: AK.ord.name}) : AK.mode === 'rush' ? tr('Kitchen Rush · as many meals as you can') : '';
  $a('#akRushBar').hidden = AK.mode !== 'rush'; $a('#akQueue').hidden = AK.mode !== 'rush'; if (AK.mode === 'rush') renderQueue(); }
function renderSteps(){ const d = DISHES[AK.dish]; $a('#akSteps').innerHTML = d.steps.map((s, i) => `<span class="${i < AK.si ? 'done' : i === AK.si ? 'cur' : ''}">${i < AK.si ? '✓' : i + 1}. ${esc(tr(s[3]))}</span>`).join(''); }
function renderQueue(){ const q = AK.rush.queue; $a('#akQueue').innerHTML = `<span class="lbl">${esc(tr('Next'))}</span>` + q.slice(1, 3).map(k => `<span class="tk">${DISHES[k].icon} ${esc(DISHES[k].name)}</span>`).join(''); }
function stepDone(){ Sound.bell(880 + AK.si*110, .06); AK.si++; const d = DISHES[AK.dish];
  if (AK.si >= d.steps.length) return dishDone(); flash('✓'); beginStep(); }
function dishDone(){ const d = DISHES[AK.dish], secs = (performance.now() - AK.dt0)/1000/AK.fast; AK.step = null; $a('#akBowls').hidden = true;
  Sound.coin && Sound.coin(); const quick = secs <= d.par; AK.quick = quick; save.akCooked = save.akCooked || {}; save.akCooked[AK.dish] = (save.akCooked[AK.dish] || 0) + 1; persist();
  if (AK.mode === 'practice') { over(true); renderSteps(); $a('#akEnd').hidden = false; const k = AK.dish;
    $a('#akEnd').innerHTML = `<div class="ak-ready"><span>${d.icon}</span><b>${esc(tr('Well done! 🍃'))}</b><p>${esc(tr('Practice dishes are for learning, so they give no coins. Cook orders and rushes to earn coins.'))}</p><div class="ak-row"><button type="button" class="ak-go" data-practice="${k}">${esc(tr('Cook it again'))}</button><button type="button" class="ak-ghost" data-recipe="${k}">📖 ${esc(tr('Recipe'))}</button></div></div>`; return; }
  if (AK.mode === 'rush') { const R = AK.rush; R.meals++; R.coins = (R.coins || 0) + 3 + (quick ? 1 : 0); R.score += 100 + (secs <= d.par ? 20 : 0); if (secs <= d.par) flash(tr('Quick hands! +20')); else flash(tr('Served! 🍃'));
    serveLeaf(AK.dish); R.queue.shift(); R.queue.push(pickDish()); $a('#akScore').textContent = R.score; startDish(R.queue[0]); return; }
  // order: carry the plate to the person
  over(true); AK.plate = AK.dish; setHandItem(player.a, 'plate'); paintPlate(d.col); renderSteps(); $a('#akEnd').hidden = false;
  $a('#akEnd').innerHTML = `<div class="ak-ready"><span>${d.icon}</span><b>${esc(tr('Ready! 🍃'))}</b><p>${esc(tr('Carry it to {name} and tap Serve.', {name: AK.ord ? AK.ord.name : ''}))}</p><button type="button" class="ak-go" data-act="carry">${esc(tr('Carry the plate'))}</button><p class="ak-note">🪙 ${esc(tr('Serving earns {n} coins', {n: quick ? 12 : 8}))} · <button type="button" class="ak-link" data-recipe="${AK.dish}">📖 ${esc(tr('See the recipe'))}</button></p></div>`; }
const pickDish = () => KEYS[Math.floor(Math.random()*KEYS.length)];

/* ---------- input ---------- */
const P = {down: false, x: 0, y: 0};
const local = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left)/r.width*720, y: (e.clientY - r.top)/r.height*560}; };
function tapAct(){ const s = AK.step; if (!s) return;
  if (s.type === 'chop') { s.prog++; s.knife = .14; s.pieces.push({x: 300 + Math.random()*120, y: 300, vy: -120 - Math.random()*80, vx: (Math.random() - .5)*160, r: Math.random()*6}); Sound.tone(220 + Math.random()*40, 120, .06, .08, 'square'); if (s.prog >= s.need) stepDone(); }
  else if (s.type === 'timing') { const inWin = Math.abs(s.m - .5) < .13; if (inWin) { s.prog = 1; Sound.tone(500, 900, .15, .08, 'triangle'); stepDone(); } else { s.shake = .3; flash(tr('Almost! Try again')); Sound.tone(260, 200, .12, .06, 'sawtooth'); } } }
function rotAct(dA){ const s = AK.step; if (!s || (s.type !== 'grind' && s.type !== 'stir')) return; s.acc += Math.abs(dA); s.prog = s.acc/(Math.PI*2);
  if (Math.random() < .2) Sound.tone(90 + Math.random()*30, 70, .05, .05, 'sawtooth'); if (s.prog >= s.need) stepDone(); }
cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); const p = local(e); P.down = true; P.x = p.x; P.y = p.y; const s = AK.step; if (!s) return;
  if (s.type === 'chop' || s.type === 'timing') tapAct(); if (s.type === 'grind' || s.type === 'stir') s.ang = Math.atan2(p.y - 300, p.x - 360); });
cv.addEventListener('pointermove', e => { if (!P.down) return; const p = local(e); P.x = p.x; P.y = p.y; const s = AK.step; if (!s || (s.type !== 'grind' && s.type !== 'stir')) return;
  const dx = p.x - 360, dy = p.y - 300; if (Math.hypot(dx, dy) < 30) return; const a = Math.atan2(dy, dx); if (s.ang != null) { let d = a - s.ang; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < 1.2) rotAct(d); } s.ang = a; });
const up = () => { P.down = false; if (AK.step) AK.step.ang = null; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
let keyHold = false, lastArrow = -1;
document.addEventListener('keydown', e => { if (pan.hidden) return; const s = AK.step;
  if (e.key === 'Escape') { e.preventDefault(); close(); return; }
  if (!s) return; e.stopPropagation();
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) { if (s.type === 'chop' || s.type === 'timing') tapAct(); } keyHold = true; }
  const arrows = {ArrowRight: 0, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 3}; if (e.key in arrows) { e.preventDefault(); const k = arrows[e.key]; if (lastArrow >= 0 && k === (lastArrow + 1) % 4) rotAct(Math.PI/2); lastArrow = k; }
  if (s.type === 'add' && /^[1-3]$/.test(e.key)) { const b = pan.querySelector(`[data-bowl="${+e.key - 1}"]`); if (b) b.click(); } }, true);
document.addEventListener('keyup', e => { if (e.code === 'Space') keyHold = false; }, true);
pan.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.act === 'close') return close();
  if (D.act === 'carry') { pan.hidden = true; document.body.classList.remove('ak-on'); refreshUI(); toast('🍽️ ' + tr('Carry the plate to {name}', {name: AK.ord ? AK.ord.name : ''})); return; }
  if (D.act === 'again') return startRush();
  if (D.act === 'board') return showBoard('today');
  if (D.act === 'signin') { close(); if (typeof openAcct === 'function') openAcct(); return; }
  if (D.scope) return showBoard(D.scope);
  if (D.book) return showBook(D.book);
  if (D.recipe) return showBook(null, D.recipe);
  if (D.practice) { AK.mode = 'practice'; AK.ord = null; return startDish(D.practice); }
  if (D.bowl != null && AK.step && AK.step.type === 'add') { const s = AK.step, o = s.opts[+D.bowl]; if (o[0] === DECOY[0]) { s.shake = .35; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 400); flash(tr('Not this one 🙂')); Sound.tone(260, 200, .12, .06, 'sawtooth'); return; }
    if (!s.got.includes(o[0])) { s.got.push(o[0]); b.classList.add('yes'); b.disabled = true; s.prog = s.got.length; Sound.pop(); if (s.prog >= s.need) setTimeout(stepDone, 250); } } });

/* ---------- drawing ---------- */
function drawEmoji(e, x, y, size, rot = 0){ cx.save(); cx.translate(x, y); cx.rotate(rot); cx.font = `${size}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(e, 0, 0); cx.restore(); }
function pot(x, y, w, col){ cx.fillStyle = '#9aa3ab'; cx.beginPath(); cx.ellipse(x, y, w, w*.32, 0, 0, Math.PI*2); cx.fill(); cx.fillStyle = col; cx.beginPath(); cx.ellipse(x, y, w*.86, w*.26, 0, 0, Math.PI*2); cx.fill();
  cx.fillStyle = '#7d868e'; cx.fillRect(x - w, y, w*2, w*.7); cx.beginPath(); cx.ellipse(x, y + w*.7, w, w*.3, 0, 0, Math.PI); cx.fill(); }
const hex = c => '#' + c.toString(16).padStart(6, '0');
function draw(dt, t){
  const s = AK.step; cx.clearRect(0, 0, 720, 560);
  const g = cx.createLinearGradient(0, 0, 0, 560); g.addColorStop(0, '#fff4df'); g.addColorStop(1, '#f2d9b0'); cx.fillStyle = g; cx.fillRect(0, 0, 720, 560);
  cx.fillStyle = '#c9a477'; cx.fillRect(0, 430, 720, 130);
  const shake = s && s.shake > 0 ? Math.sin(t*60)*8*s.shake : 0; cx.save(); cx.translate(shake, 0);
  if (!s) { const d = AK.dish && DISHES[AK.dish]; if (d) { cx.fillStyle = '#fff'; cx.beginPath(); cx.ellipse(360, 330, 170, 60, 0, 0, Math.PI*2); cx.fill(); drawEmoji(d.icon, 360, 280, 150); } cx.restore(); return; }
  const col = hex(DISHES[AK.dish].col);
  if (s.type === 'chop') { cx.fillStyle = '#b07a44'; cx.fillRect(160, 330, 400, 90); cx.fillStyle = '#8a5a32'; cx.fillRect(160, 410, 400, 12);
    const left = Math.max(0, s.need - s.prog); for (let i = 0; i < Math.min(left, 6); i++) drawEmoji(s.ing, 220 + i*40, 340, 64, -.3);
    s.pieces.forEach(p => { p.vy += 900*dt; p.x += p.vx*dt; p.y = Math.min(400, p.y + p.vy*dt); if (p.y >= 400) { p.vx *= .8; } drawEmoji(s.ing, p.x, p.y, 30, p.r); });
    s.knife = Math.max(0, s.knife - dt); const ky = s.knife > 0 ? 300 : 200; cx.fillStyle = '#d8dde2'; cx.beginPath(); cx.moveTo(470, ky); cx.lineTo(620, ky - 30); cx.lineTo(620, ky + 20); cx.lineTo(470, ky + 22); cx.fill(); cx.fillStyle = '#5a3a22'; cx.fillRect(620, ky - 22, 70, 34); }
  if (s.type === 'simmer' || s.type === 'pour') {
    const hold = P.down || keyHold;
    if (s.type === 'simmer') { s.heat = Math.max(0, Math.min(1, s.heat + (hold ? .6 : -.38)*dt*AK.fast)); const ok = s.heat > .45 && s.heat < .78;
      if (ok) s.prog += dt*AK.fast; if (s.heat > .9) { s.hot += dt; if (s.hot > .55) { s.hot = 0; s.heat = .35; s.prog = Math.max(0, s.prog - .8); s.shake = .4; flash(tr('Too hot! Let it cool a little')); Sound.tone(300, 150, .2, .07, 'sawtooth'); } } else s.hot = 0;
      for (let i = 0; i < 5; i++) { const fh = 30 + 60*s.heat + Math.sin(t*20 + i)*8; cx.fillStyle = s.heat > .78 ? '#ff5a2a' : '#ff9a3a'; cx.beginPath(); cx.moveTo(300 + i*30, 470); cx.quadraticCurveTo(290 + i*30, 470 - fh, 315 + i*30, 470 - fh*1.1); cx.quadraticCurveTo(330 + i*30, 470 - fh*.5, 320 + i*30, 470); cx.fill(); }
      pot(360, 330, 150, col); for (let i = 0; i < 8*s.heat; i++) { const bx = 280 + ((i*53 + t*40) % 160), by = 330 + Math.sin(t*6 + i)*8; cx.fillStyle = 'rgba(255,255,255,.7)'; cx.beginPath(); cx.arc(bx, by, 6 + 4*Math.sin(t*9 + i), 0, Math.PI*2); cx.fill(); }
      drawEmoji(s.ing, 360, 200, 70);
      cx.fillStyle = 'rgba(0,0,0,.15)'; cx.fillRect(630, 120, 40, 300); cx.fillStyle = 'rgba(80,190,90,.85)'; cx.fillRect(630, 120 + 300*(1 - .78), 40, 300*(.78 - .45)); cx.fillStyle = 'rgba(230,70,40,.8)'; cx.fillRect(630, 120, 40, 300*.1);
      cx.fillStyle = '#2a2438'; cx.fillRect(622, 120 + 300*(1 - s.heat) - 4, 56, 8); drawEmoji('🔥', 650, 445, 34);
      if (s.prog >= s.need) stepDone(); }
    else { if (hold) s.prog += dt*AK.fast/.8; const tilt = hold ? -.9 : -.2; cx.save(); cx.translate(470, 170); cx.rotate(tilt); cx.fillStyle = '#9aa3ab'; cx.fillRect(-70, -40, 140, 80); cx.restore();
      cx.fillStyle = '#2a2a2a'; cx.beginPath(); cx.ellipse(330, 380, 190, 60, 0, 0, Math.PI*2); cx.fill(); cx.fillStyle = col; cx.beginPath(); cx.ellipse(330, 375, 160*Math.min(1, s.prog), 48*Math.min(1, s.prog), 0, 0, Math.PI*2); cx.fill();
      if (hold) { cx.strokeStyle = col; cx.lineWidth = 16; cx.beginPath(); cx.moveTo(420, 200); cx.quadraticCurveTo(390, 300, 340, 370); cx.stroke(); }
      if (s.prog >= 1) stepDone(); } }
  if (s.type === 'grind' || s.type === 'stir') { const ang = P.down && s.ang != null ? s.ang : t*.0;
    if (s.type === 'grind') { cx.fillStyle = '#8f8a82'; cx.beginPath(); cx.ellipse(360, 340, 200, 80, 0, 0, Math.PI*2); cx.fill(); cx.fillStyle = '#6f6a62'; cx.beginPath(); cx.ellipse(360, 330, 160, 58, 0, 0, Math.PI*2); cx.fill();
      cx.globalAlpha = Math.min(1, s.prog/s.need); cx.fillStyle = col; cx.beginPath(); cx.ellipse(360, 332, 130, 44, 0, 0, Math.PI*2); cx.fill(); cx.globalAlpha = 1;
      for (let i = 0; i < Math.max(0, 6 - s.prog*2); i++) drawEmoji(s.ing, 300 + i*26, 325, 34, i);
      const px = 360 + Math.cos(ang)*110, py = 330 + Math.sin(ang)*38; cx.fillStyle = '#9a948a'; cx.save(); cx.translate(px, py - 60); cx.rotate(.2); cx.fillRect(-22, -80, 44, 120); cx.restore(); }
    else { pot(360, 330, 150, col); const px = 360 + Math.cos(ang)*100, py = 330 + Math.sin(ang)*32; cx.strokeStyle = '#8a5a32'; cx.lineWidth = 14; cx.beginPath(); cx.moveTo(px, py); cx.lineTo(px + 60, py - 190); cx.stroke(); drawEmoji(s.ing, 360, 190, 60); }
    cx.strokeStyle = 'rgba(242,146,46,.55)'; cx.lineWidth = 6; cx.setLineDash([14, 12]); cx.beginPath(); cx.ellipse(360, 300, 200, 150, 0, t*1.5, t*1.5 + Math.PI*2*.85); cx.stroke(); cx.setLineDash([]); drawEmoji('🔄', 600, 120, 40, t*2); }
  if (s.type === 'add') { pot(360, 360, 160, col); s.got.forEach((e, i) => drawEmoji(e, 330 + i*60, 350, 46)); }
  if (s.type === 'timing') { s.m += s.md*dt*.95*AK.fast; if (s.m > 1) { s.m = 1; s.md = -1; } if (s.m < 0) { s.m = 0; s.md = 1; }
    cx.fillStyle = '#2a2a2a'; cx.beginPath(); cx.ellipse(360, 360, 190, 60, 0, 0, Math.PI*2); cx.fill(); drawEmoji(s.ing, 360, 330, 90, Math.sin(t*3)*.1);
    cx.fillStyle = 'rgba(0,0,0,.18)'; cx.fillRect(110, 150, 500, 40); cx.fillStyle = 'rgba(80,190,90,.9)'; cx.fillRect(110 + 500*.37, 150, 500*.26, 40);
    cx.fillStyle = '#2a2438'; cx.fillRect(110 + 500*s.m - 6, 138, 12, 64); }
  s.shake = Math.max(0, s.shake - dt);
  cx.restore();
  if (flashT > 0) { flashT -= dt; cx.globalAlpha = Math.min(1, flashT*2); cx.font = '700 38px Mukta, "Segoe UI", sans-serif'; cx.textAlign = 'center'; cx.fillStyle = '#2a2438'; cx.fillText(flashTxt, 360, 70); cx.globalAlpha = 1; }
  $a('#akBar').style.width = Math.min(100, (AK.si + Math.min(1, (s.prog || 0)/s.need))/DISHES[AK.dish].steps.length*100) + '%';
}

/* ---------- Mode A: cook for someone, carry the plate, serve ---------- */
function seatedPeople(){ const L = [];
  for (const s of bhSeats) if (s.occ && s.occ !== player && s.occ.name && !s.served && s.occ.a && Math.hypot(s.occ.a.g.position.x - s.x, s.occ.a.g.position.z - s.z) < .6) L.push({seat: s, name: s.occ.name, npc: s.occ});
  if (typeof Net !== 'undefined') for (const r of Net.remotes.values()) { if (!r.a || (r.pose !== 'sit' && r.pose !== 'eat' && r.pose !== 'sitNamaskar')) continue; const p = r.a.g.position;
    const s = bhSeats.find(q => Math.hypot(q.x - p.x, q.z - p.z) < .8); if (s && !L.some(o => o.seat === s)) L.push({seat: s, name: r.name, remote: r.id}); }
  return L; }
ACTIONS.akOrder = () => {
  if (AK.plate) return toast('🍽️ ' + tr('Carry the plate to {name}', {name: AK.ord ? AK.ord.name : ''}));
  let L = seatedPeople();
  if (!L.length) { const n = npcs.find(n => !n.spot && n.a.pose === 'walk') || npcs.find(n => !n.spot); if (n) { plan(n, 'bhiksha'); if (n.spot) L = [{seat: n.spot, name: n.name, npc: n, coming: true}]; } }
  if (!L.length) return toast(tr('Nobody is waiting right now. Try the Kitchen Rush!'));
  const P0 = player.a.g.position; L.sort((a, b) => (a.remote ? -1 : 0) - (b.remote ? -1 : 0) || Math.hypot(a.seat.x - P0.x, a.seat.z - P0.z) - Math.hypot(b.seat.x - P0.x, b.seat.z - P0.z));
  const o = L[0]; AK.ord = {seat: o.seat, name: o.name, npc: o.npc, remote: o.remote}; AK.mode = 'order'; open(); startDish(pickDish());
  if (o.coming) flash(tr('{name} is on the way to a leaf', {name: o.name})); };
function paintPlate(c){ const h = player.a.hand; if (!h) return; const f = h.getObjectByName('akfood'); if (f) f.material.color.setHex(c); }
ACTIONS.akServe = () => { const o = AK.ord; if (!o || !o.seat || !AK.plate) return; const s = o.seat, d = DISHES[AK.plate];
  const spot = {x: s.x, z: BH.z, ry: s.ry + Math.PI};
  goTo(routeFor(spot), () => { place(player.a, spot); timedPose(player.a, 'bow', 1.3); setHandItem(player.a, null);
    s.served = true; dishOnLeaf(s, AK.plate); Sound.bell(990, .07); const gain = AK.quick ? 12 : 8; addCoins(gain); coinBurst(s.x, 1.2, s.z, gain);
    if (o.npc && o.npc.a && !o.npc.a.timed) timedPose(o.npc.a, 'sitNamaskar', 1.6);
    if (o.remote && Net.mode === 'cloud' && Net.cl) Net.cl.ch.send({type: 'broadcast', event: 'ak', payload: {i: Net.cl.id, to: o.remote, d: AK.plate, n: save.name || 'Pilgrim'}}).catch(() => {});
    heartBurst && heartBurst(s.x, 1.2, s.z);
    toast(tr('You served {name} {dish} with love 🙏', {name: o.name, dish: d.name}) + ' +' + gain + ' 🪙'); save.akServed = (save.akServed || 0) + 1; persist();
    AK.plate = null; AK.ord = null; AK.mode = null; refreshUI(); }); };
function dishOnLeaf(s, key){ const d = DISHES[key], f = s.food; if (!f) return; const grp = f.rice.parent;
  if (!f.ak) { f.ak = add(grp, new THREE.CylinderGeometry(.11, .08, .07, 14), STEEL, -.02, .04, -.02, false); const top = add(f.ak, new THREE.CylinderGeometry(.095, .095, .01, 14), M(d.col), 0, .03, 0, false); top.name = 'akt'; }
  f.ak.getObjectByName('akt').material = M(d.col); f.ak.visible = true; f.rice.visible = true; }
// a friend served you (multiplayer)
window.__akRecv = p => { if (!p || typeof p !== 'object' || !Net.cl || p.to !== Net.cl.id) return; const d = DISHES[p.d]; if (!d) return; const now = performance.now(); if (now - (AK.lastRecv || 0) < 4000) return; AK.lastRecv = now;
  const nm = cleanTxt ? cleanTxt(p.n, 14) : String(p.n).slice(0, 14); if (player.meal && player.meal.s) dishOnLeaf(player.meal.s, p.d); Sound.bell(990, .07);
  toast(tr('{name} served you {dish} 🙏', {name: nm || 'Pilgrim', dish: d.name})); };

/* ---------- Mode B: Kitchen Rush (3 minutes) ---------- */
function startRush(){ AK.mode = 'rush'; AK.plate = null; AK.rush = {on: true, t0: performance.now(), meals: 0, score: 0, queue: [pickDish(), pickDish(), pickDish()], done: false};
  $a('#akScore').textContent = '0'; open(); startDish(AK.rush.queue[0]); }
ACTIONS.akRush = () => startRush();
let leafI = 0;
function serveLeaf(key){ const free = bhSeats.filter(s => !s.occ); if (!free.length) return; const s = free[leafI++ % free.length]; dishOnLeaf(s, key); s.akRush = true; }
async function finishRush(quit){ const R = AK.rush; if (!R || R.done) return; R.done = true; AK.step = null; $a('#akBowls').hidden = true;
  setTimeout(() => bhSeats.forEach(s => { if (s.akRush && !s.occ) { clearFood(s); s.akRush = false; } }), 20000);
  if (quit) return;
  const best = Math.max(save.cookBest || 0, R.score); const isBest = R.score > (save.cookBest || 0); save.cookBest = best; const coins = Math.min(60, R.coins || 0) + (isBest && R.meals ? 10 : 0); if (coins) { addCoins(coins); coinBurst(K.x, 1.4, K.z + 1, coins); } persist();
  over(true); const E = $a('#akEnd'); E.hidden = false;
  E.innerHTML = `<div class="ak-ready"><span>🏁</span><b>${esc(tr('Time! {n} meals served', {n: R.meals}))}</b><p class="ak-big">${R.score}</p><p>${isBest ? '🌟 ' + esc(tr('New personal best!')) : esc(tr('Your best: {n}', {n: best}))} · +${coins} 🪙</p><p id="akRank"></p>
    <div class="ak-row"><button type="button" class="ak-go" data-act="again">${esc(tr('Play again'))}</button><button type="button" class="ak-ghost" data-act="board">🏆 ${esc(tr('Leaderboard'))}</button></div></div>`;
  Sound.bell(660, .12);
  if (!ACCT.token) { $a('#akRank').innerHTML = `${esc(tr('Sign in to join the leaderboard'))} <button type="button" class="ak-link" data-act="signin">${esc(tr('Sign in'))}</button>`; return; }
  const ms = Math.round((performance.now() - R.t0)/AK.fast);
  const r = await RPC('cook_submit', {p_token: ACCT.token, p_meals: R.meals, p_score: R.score, p_ms: ms});
  $a('#akRank').textContent = !r ? tr('The leaderboard could not be reached.') : r.error === 'too_fast' ? tr('Saved runs are limited to one every few minutes.') : r.error ? '' : tr('Rank today: #{n}', {n: r.rank_today}); }
ACTIONS.akBoard = () => { AK.mode = AK.mode === 'rush' ? 'rush' : null; open(); showBoard('today'); };
async function showBoard(scope){ over(true); AK.step = null; $a('#akBowls').hidden = true; $a('#akIco').textContent = '🏆'; $a('#akTitle').textContent = tr('Kitchen Rush leaderboard'); $a('#akSub').textContent = tr('Most points in 3 minutes'); $a('#akSteps').innerHTML = ''; $a('#akRushBar').hidden = true; $a('#akQueue').hidden = true;
  const E = $a('#akEnd'); E.hidden = false; const tabs = [['today', S('Today')], ['week', S('This week')], ['all', S('All time')]];
  E.innerHTML = `<div class="ak-board"><div class="ak-tabs">${tabs.map(([k, l]) => `<button type="button" data-scope="${k}" class="${k === scope ? 'on' : ''}">${esc(tr(l))}</button>`).join('')}</div><ol id="akList"><li>${esc(tr('Loading…'))}</li></ol>
    <p class="ak-note">${ACCT.token ? '' : esc(tr('Sign in to join the leaderboard'))} ${save.cookBest ? '· ' + esc(tr('Your best: {n}', {n: save.cookBest})) : ''}</p><button type="button" class="ak-go" data-act="again">⏱️ ${esc(tr('Start a 3-minute rush'))}</button></div>`;
  const L = await RPC('cook_board', {p_scope: scope, p_limit: 10}); const ol = $a('#akList'); if (!ol) return;
  ol.innerHTML = Array.isArray(L) && L.length ? L.map((r, i) => `<li class="${ACCT.name && r.name === ACCT.name ? 'me' : ''}"><span class="rk">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="nm">${esc(r.name)}</span><span class="sc">${r.score}</span><span class="ml">${r.meals} 🍽️</span></li>`).join('') : `<li class="empty">${esc(tr('No scores yet. Be the first!'))}</li>`; }

/* ---------- the sattvic recipe book (simple home versions, written for the game) ---------- */
const CATS = [['drinks', '🥤', S('Drinks')], ['meals', '🍛', S('Meals')], ['desserts', '🍮', S('Desserts')]];
const RECIPES = {
  juice: {cat: 'drinks', desc: S('A cool, fresh drink for a hot afternoon.'), ing: [S('2 lemons'), S('a handful of mint leaves'), S('2 teaspoons honey or jaggery'), S('2 glasses of cool water'), S('a pinch of salt')],
    steps: [S('Squeeze the lemons into a jug.'), S('Crush the mint leaves lightly and add them.'), S('Stir in the honey, salt and water until the honey dissolves.'), S('Strain and serve fresh.')], tip: S('Stir honey into cool water, not hot.')},
  tea: {cat: 'drinks', desc: S('A warming tea without milk.'), ing: [S('a thumb-sized piece of fresh ginger'), S('2 cups water'), S('1 teaspoon jaggery or honey'), S('a few drops of lemon')],
    steps: [S('Crush the ginger.'), S('Simmer it in the water for 5 minutes.'), S('Strain, then add jaggery (or honey once it is warm, not hot) and a little lemon.')], tip: S('Lovely on a rainy morning.')},
  sukku: {cat: 'drinks', desc: S('A traditional South Indian spice drink. There is no coffee in it!'), ing: [S('1 teaspoon dry ginger (sukku) powder'), S('1 teaspoon coriander seeds'), S('2 cups water'), S('jaggery to taste'), S('a few tulsi leaves (optional)')],
    steps: [S('Lightly roast and crush the coriander seeds.'), S('Simmer them with the dry ginger, tulsi and water for 5–7 minutes.'), S('Add jaggery, stir until it melts, strain and sip warm.')], tip: S('Dry ginger is called sukku in Tamil.')},
  neermor: {cat: 'drinks', desc: S('Thin, lightly salted buttermilk: the classic summer cooler.'), ing: [S('½ cup curd'), S('2 cups water'), S('a small piece of ginger'), S('a few curry leaves'), S('a little coriander'), S('a pinch of salt')],
    steps: [S('Whisk the curd with the water until smooth.'), S('Chop the ginger, curry leaves and coriander finely.'), S('Stir them in with the salt and serve cool.')], tip: S('Neer mor means “water buttermilk” in Tamil.')},
  salad: {cat: 'meals', desc: S('Crunchy, fresh and full of life.'), ing: [S('1 cup sprouted green gram (moong)'), S('1 cucumber'), S('1 carrot'), S('2 tablespoons grated coconut'), S('juice of ½ lemon'), S('salt')],
    steps: [S('Soak the green gram overnight, drain it and keep it covered for a day until it sprouts.'), S('Chop the cucumber and grate the carrot.'), S('Toss everything with the coconut, lemon and salt, and serve right away.')], tip: S('Sprouting makes the gram lighter and easier to digest.')},
  kanji: {cat: 'meals', desc: S('A soft finger-millet porridge, gentle on the stomach.'), ing: [S('2 tablespoons ragi (finger millet) flour'), S('1½ cups water'), S('a pinch of salt'), S('buttermilk or jaggery to taste')],
    steps: [S('Mix the flour with a little cold water so there are no lumps.'), S('Add the rest of the water and cook on low heat, stirring all the time, for 5–7 minutes until it thickens.'), S('Have it salty with buttermilk, or sweet with jaggery.')], tip: S('Ragi is one of the oldest grains grown in South India.')},
  aviyal: {cat: 'meals', desc: S('A Kerala dish of mixed vegetables in coconut and curd.'), ing: [S('mixed vegetables in long pieces: carrot, beans, ash gourd, raw banana, drumstick'), S('½ cup grated coconut'), S('1 green chilli'), S('a pinch of cumin'), S('½ cup curd'), S('coconut oil and curry leaves'), S('salt')],
    steps: [S('Cook the vegetables with a little water and salt until just soft.'), S('Grind the coconut, chilli and cumin coarsely and add them.'), S('Simmer for 2 minutes, turn off the heat and stir in the curd.'), S('Finish with a spoon of coconut oil and curry leaves.')], tip: S('Every family has its own mix of vegetables.')},
  sambar: {cat: 'meals', desc: S('A lentil and vegetable stew, the heart of a South Indian meal.'), ing: [S('½ cup toor dal'), S('vegetables: drumstick, pumpkin, carrot'), S('a small ball of tamarind'), S('2 teaspoons sambar powder'), S('a pinch of turmeric'), S('mustard seeds, curry leaves, a little oil'), S('salt')],
    steps: [S('Cook the dal with turmeric until soft, and mash it.'), S('Cook the vegetables in tamarind water with the sambar powder and salt.'), S('Add the dal and simmer for a few minutes.'), S('Fry mustard seeds and curry leaves in a little oil and pour over.')], tip: S('Sambar goes with rice, idli and dosa alike.')},
  dosa: {cat: 'meals', desc: S('A thin, earthy finger-millet crepe.'), ing: [S('1 cup ragi flour'), S('¼ cup rice flour'), S('water'), S('salt'), S('a little oil or ghee')],
    steps: [S('Whisk the flours, salt and water into a thin batter.'), S('Pour a ladle onto a hot pan and spread it out.'), S('Drizzle a little oil, cook until crisp, flip briefly and serve with chutney.')], tip: S('Thin batter makes a crisp dosa.')},
  chutney: {cat: 'meals', desc: S('A creamy dip for dosa and idli.'), ing: [S('½ cup roasted groundnuts'), S('2 tablespoons grated coconut'), S('a small piece of tamarind'), S('1 dry red chilli'), S('salt'), S('mustard seeds and curry leaves')],
    steps: [S('Grind the groundnuts, coconut, tamarind, chilli and salt with a little water.'), S('Heat a little oil and let the mustard seeds and curry leaves splutter.'), S('Pour this tempering over the chutney.')], tip: S('Tempering means frying spices in hot oil to release their aroma.')},
  halwa: {cat: 'desserts', desc: S('A glossy sweet made from ripe bananas.'), ing: [S('3 ripe bananas'), S('⅓ cup jaggery'), S('2 tablespoons ghee'), S('a pinch of cardamom'), S('a few cashews')],
    steps: [S('Mash or slice the bananas.'), S('Cook them in ghee on low heat, stirring, until soft.'), S('Add the jaggery and keep stirring until the halwa thickens and leaves the pan.'), S('Add cardamom and cashews toasted in ghee.')], tip: S('Very ripe bananas need less jaggery.')},
  dates: {cat: 'desserts', desc: S('Sweet bites with no cooking at all.'), ing: [S('1 cup seedless dates'), S('½ cup nuts (almonds, cashews)'), S('2 tablespoons grated coconut'), S('a pinch of cardamom')],
    steps: [S('Chop the dates finely.'), S('Crush the nuts coarsely.'), S('Mix everything, roll into small balls and coat them with coconut.')], tip: S('Dates give natural sweetness, so no sugar is needed.')},
};
const SATTVIC = S('In the yogic tradition, sattvic food is fresh, simple, plant-based food cooked with care: fruits, vegetables, whole grains, sprouts, nuts, a little ghee and honey. It is meant to leave you feeling light and alert after a meal. Eat it fresh, in a calm mood, and stop before you feel too full.');
function showBook(cat, key){ over(true); AK.step = null; $a('#akBowls').hidden = true; $a('#akRushBar').hidden = true; $a('#akQueue').hidden = true; $a('#akSteps').innerHTML = '';
  $a('#akIco').textContent = '📖'; $a('#akTitle').textContent = tr('Sattvic recipes'); $a('#akSub').textContent = tr('Learn to cook simple, light food');
  const E = $a('#akEnd'); E.hidden = false; const cooked = save.akCooked || {};
  if (key) { const d = DISHES[key], r = RECIPES[key];
    E.innerHTML = `<div class="ak-book"><button type="button" class="ak-link ak-back" data-book="${r.cat}">‹ ${esc(tr('All recipes'))}</button>
      <div class="ak-rhead"><span>${d.icon}</span><div><b>${esc(d.name)}</b><p>${esc(tr(r.desc))}</p></div></div>
      <h4>${esc(tr('Ingredients'))}</h4><ul>${r.ing.map(x => `<li>${esc(tr(x))}</li>`).join('')}</ul>
      <h4>${esc(tr('Method'))}</h4><ol>${r.steps.map(x => `<li>${esc(tr(x))}</li>`).join('')}</ol>
      <p class="ak-tip">💡 ${esc(tr(r.tip))}</p>${cooked[key] ? `<p class="ak-note">${esc(tr('You have cooked this {n} times in the game', {n: cooked[key]}))}</p>` : ''}
      <button type="button" class="ak-go" data-practice="${key}">🍳 ${esc(tr('Practise this dish'))}</button></div>`; return; }
  cat = cat || 'drinks';
  E.innerHTML = `<div class="ak-book"><p class="ak-intro">🌿 ${esc(tr(SATTVIC))}</p><div class="ak-tabs">${CATS.map(([k, i, l]) => `<button type="button" data-book="${k}" class="${k === cat ? 'on' : ''}">${i} ${esc(tr(l))}</button>`).join('')}</div>
    <div class="ak-rlist">${Object.keys(RECIPES).filter(k => RECIPES[k].cat === cat).map(k => `<button type="button" data-recipe="${k}"><span>${DISHES[k].icon}</span><b>${esc(DISHES[k].name)}</b><small>${esc(tr(RECIPES[k].desc))}</small>${cooked[k] ? '<i>✓</i>' : ''}</button>`).join('')}</div></div>`; }
ACTIONS.akBook = () => { if (AK.mode !== 'rush') AK.mode = null; open(); showBook('drinks'); };

/* ---------- near the kitchen / carrying a plate ---------- */
window.__akUI = (primary, sec) => {
  const P0 = player.a.g.position;
  if (AK.plate && AK.ord && AK.ord.seat) { const s = AK.ord.seat, d = Math.hypot(P0.x - s.x, P0.z - s.z);
    if (d < 7) return {primary: B_('🙏 Serve {dish}', 'akServe', {dish: DISHES[AK.plate].name}), sec: primary ? [primary] : [], name: tr('Akshaya Kitchen'), info: tr('Carry the plate to {name}', {name: AK.ord.name})}; }
  if (!AK.near) return null;
  return {primary: B_('🍲 Cook an order', 'akOrder'), sec: [B_('⏱️ Kitchen Rush · 3 min', 'akRush'), B_('📖 Sattvic recipes', 'akBook'), B_('🏆 Leaderboard', 'akBoard'), ...(primary ? [primary] : [])], name: tr('Akshaya Kitchen'), info: tr('Cook for the pilgrims at Bhiksha Hall') }; };
let last = performance.now(), nearT = 0;
window.__akTick = (dt, t) => {
  const P0 = player.a.g.position, d = Math.hypot(P0.x - K.x, P0.z - (K.z + 2.6)); const n = d < NEAR && P0.x > -1000 && P0.x < 1000;
  if (n !== AK.near) { AK.near = n; refreshUI(); }
  if ((nearT -= dt) <= 0 && AK.plate) { nearT = .5; refreshUI(); }
  if (d < 40) { animAvatar(cook, dt, t); cook.pose = Math.sin(t*.7) > .6 ? 'namaskar' : 'idle';
    steam.forEach((s, i) => { s.ph = (s.ph + dt*.35) % 1; const x = K.x + 2.4 - (i % 3)*.85, y = 1.4 + s.ph*1.6; s.s.position.set(K.x + (K.x - x) + Math.sin(t + i)*.1, y, K.z + .05); s.s.material.opacity = .35*(1 - s.ph); s.s.scale.setScalar(.4 + s.ph*.8); }); }
  if (!pan.hidden) { const now = performance.now(), fdt = Math.min(.12, (now - last)/1000); draw(fdt, now/1000);
    if (AK.mode === 'rush' && AK.rush && AK.rush.on && !AK.rush.done) { const left = Math.max(0, RUSH_MS - (now - AK.rush.t0)*AK.fast); $a('#akTime').textContent = Math.floor(left/60000) + ':' + String(Math.floor(left/1000) % 60).padStart(2, '0');
      $a('#akTime').classList.toggle('low', left < 20000); if (left <= 0) { AK.rush.on = false; finishRush(false); } } }
  last = performance.now(); };
TABS.splice(4, 0, {label: 'Akshaya Kitchen', x: K.x - .8, z: K.z + 3.4, yaw: 0, pitch: .22, dist: 7}); renderTabs();
window.__ak = {AK, DISHES, open, close, startDish, startRush, finishRush, showBoard, tapAct, rotAct, seatedPeople, K, cook};
})();

