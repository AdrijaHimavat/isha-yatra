/* ================= The Tree of Humanity: anonymous kind words become leaves on a great banyan ================= */
(() => { const T = __I18N_tree__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k;
const TX = 64, TZ = 84, NEAR = 10.5;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const KINDS = [['gratitude', '🙏', S('Gratitude'), 0xf2c14e, '#f2c14e'], ['insight', '💡', S('An insight'), 0x7fc4ec, '#7fc4ec'], ['wish', '🕊️', S('A wish for humanity'), 0xf3a6c0, '#f3a6c0'],
  ['kind', '💚', S('A kind word'), 0x7fcf7a, '#7fcf7a'], ['learned', '🌱', S('Something I learned'), 0xf2922e, '#f2922e']];
const KI = Object.fromEntries(KINDS.map((k, i) => [k[0], i]));
const TREE_FN = SB.url + '/functions/v1/tree-leaf';
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (_) { return null; } };
const devId = () => { let d = store('iy-tree-dev'); if (!d) { d = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); store('iy-tree-dev', d); } return d; };
let seed = 7; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;

/* ---------- the banyan ---------- */
const G = new THREE.Group(); G.position.set(TX, 0, TZ); scene.add(G);
const TB = new THREE.Group(); G.add(TB);   // solid parts only (the camera bumps into these)
const bark = MK_(0x7d6450, 'bark'), bark2 = MK_(0x8c7560, 'bark'), stone = M(0xb9ae9a);
const limb = (a, b, r0, r1, mat) => { const d = new THREE.Vector3().subVectors(b, a), L = d.length(), m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, 9), mat);
  m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.castShadow = true; m.receiveShadow = true; TB.add(m); return m; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
for (let i = 0; i < 6; i++) { const a = i/6*Math.PI*2, r = .9; limb(V(Math.cos(a)*r*1.6, 0, Math.sin(a)*r*1.6), V(Math.cos(a + .6)*r*.6, 7.2, Math.sin(a + .6)*r*.6), .95, .55, i % 2 ? bark : bark2); }
add(TB, new THREE.CylinderGeometry(1.5, 2.3, 1.2, 12), bark, 0, .6, 0);
const tips = [];
for (let i = 0; i < 9; i++) { const a = i/9*Math.PI*2 + rnd()*.3, r = 8.5 + rnd()*3, y0 = 5.8 + rnd()*1.2, y1 = 7.2 + rnd()*2.2, tip = V(Math.cos(a)*r, y1, Math.sin(a)*r);
  limb(V(Math.cos(a)*.6, y0, Math.sin(a)*.6), tip, .55, .22, bark); tips.push(tip);
  for (let j = 0; j < 2; j++) { const k = .45 + j*.35, p = V(Math.cos(a)*r*k, y0 + (y1 - y0)*k - .1, Math.sin(a)*r*k); limb(p, V(p.x + (rnd() - .5)*.6, 0, p.z + (rnd() - .5)*.6), .05, .16, bark2); col(TX + p.x, TZ + p.z, .3); } }
// canopy clumps
const CL = []; const cg = NATURE.crownSet({m: 20, h: 84, c: .5, sd: 2}), leafM = [0x5b8340, 0x688f47, 0x759a4c, 0x527a3c].map(c => NATURE.leafMat(c));
for (let i = 0; i < 46; i++) { const a = rnd()*Math.PI*2, r = Math.sqrt(rnd())*11.5, y = 8.2 + rnd()*2.6 - r*.12, s = 2.4 + rnd()*1.6, m = NATURE.lod(NATURE.shade(new THREE.Mesh(cg[0], leafM[i % 4]), NATURE.leafTex), cg);
  m.position.set(Math.cos(a)*r, y, Math.sin(a)*r); m.scale.set(s, s*.62, s); m.castShadow = true; m.receiveShadow = true; TB.add(m); CL.push(m); }
// a stone ring to sit on, and a small sign
const ring = add(G, new THREE.TorusGeometry(3.4, .32, 6, 28), stone, 0, .3, 0); ring.rotation.x = Math.PI/2;
add(G, new THREE.CylinderGeometry(3.15, 3.15, .08, 28), M(0xcdb58c), 0, .04, 0, false);
const signG = new THREE.Group(); signG.position.set(-5.2, 0, 3.6); signG.rotation.y = -.9; G.add(signG); boardSign(signG, '🌳 Tree of Humanity', '#4a6b34', 0, 1.6, 0, 0, 2.6, .5);
col(TX, TZ, 3.7); camBlockers.push(TB);

/* ---------- easy to find: a lantern path from the Adiyogi plaza, a signpost, a glow and a floating name above the canopy, a place button ---------- */
const PA = {x: 36.5, z: 76.5}, PB = {x: TX - 4.6, z: TZ - 1.2}, PDX = PB.x - PA.x, PDZ = PB.z - PA.z, PL = Math.hypot(PDX, PDZ);
trail(PA.x, PA.z, PB.x, PB.z, 2.2, cartRoadMat);
const lampMat = new THREE.MeshStandardMaterial({color: 0xf2c14e, emissive: 0x000000, roughness: .5}), LAN = [];
for (let i = 0; i <= 5; i++) { const k = (i + .5)/6, sd = i % 2 ? 1 : -1, lx = PA.x + PDX*k - PDZ/PL*1.7*sd, lz = PA.z + PDZ*k + PDX/PL*1.7*sd;
  add(scene, new THREE.CylinderGeometry(.06, .08, 1.15, 6), M(0x6b4a2a), lx, .57, lz); add(scene, new THREE.BoxGeometry(.28, .32, .28), lampMat, lx, 1.28, lz); add(scene, new THREE.ConeGeometry(.24, .18, 4), M(0x6b4a2a), lx, 1.53, lz);
  const gl = glowAt(scene, lx, 1.3, lz, 1.6, 0xffc070); gl.visible = false; LAN.push(gl); col(lx, lz, .15); }
// signpost at the plaza edge, facing the plaza, with an arrow towards the tree
const SP = new THREE.Group(); SP.position.set(PA.x - 1.2, 0, PA.z - 2.2); SP.rotation.y = Math.atan2(-PDX, -PDZ) + .35; scene.add(SP); col(SP.position.x, SP.position.z, .4);
boardSign(SP, '🌳 Tree of Humanity', '#4a6b34', 0, 2.0, 0, 0, 2.9, .55);
{ const sh = new THREE.Shape(); sh.moveTo(-.75, -.13); sh.lineTo(.35, -.13); sh.lineTo(.35, -.26); sh.lineTo(.8, 0); sh.lineTo(.35, .26); sh.lineTo(.35, .13); sh.lineTo(-.75, .13); sh.lineTo(-.75, -.13);
  const lx = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), SP.rotation.y), dir = (lx.x*PDX + lx.z*PDZ) >= 0 ? 1 : -1;
  const ar = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({color: 0xf2a541, side: THREE.DoubleSide})); ar.position.set(0, 1.45, .01); ar.scale.x = dir; SP.add(ar); }
// a soft golden glow rising from the canopy
const BEAM = [glowAt(G, 0, 12.5, 0, 14, 0xffd27a), glowAt(G, 0, 16.5, 0, 9, 0xffe2a0), glowAt(G, 0, 20, 0, 6, 0xfff0c8)]; BEAM.forEach(b => { b.material.opacity = .32; b.material.fog = false; });
// a floating name that you can see from far away
const nameCv = document.createElement('canvas'); nameCv.width = 640; nameCv.height = 128; const nameTx = new THREE.CanvasTexture(nameCv); let nameKey = '';
const NAME = new THREE.Sprite(new THREE.SpriteMaterial({map: nameTx, transparent: true, depthWrite: false, fog: false})); NAME.position.set(0, 15.2, 0); NAME.scale.set(9, 1.8, 1); NAME.renderOrder = 5; NAME.userData.placeName = 42; G.add(NAME);
function drawName(){ const s = tr('🌳 Tree of Humanity'); if (s === nameKey) return; nameKey = s; const g = nameCv.getContext('2d'); g.clearRect(0, 0, 640, 128); g.font = '700 54px Mukta, "Segoe UI", sans-serif';
  const w = Math.min(630, g.measureText(s).width + 70), x = (640 - w)/2; g.fillStyle = 'rgba(45,70,38,.82)'; g.beginPath(); g.moveTo(x + 50, 14); g.arcTo(x + w, 14, x + w, 114, 50); g.arcTo(x + w, 114, x, 114, 50); g.arcTo(x, 114, x, 14, 50); g.arcTo(x, 14, x + w, 14, 50); g.fill();
  g.fillStyle = '#fff6df'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 320, 66); nameTx.needsUpdate = true; }
drawName();
// a place button in the bottom bar (right after Adiyogi), with a little "new" dot until the first visit
TABS.splice(3, 0, {label: 'Tree of Humanity', x: TX - 7.4, z: TZ - 1.6, yaw: -Math.PI/2 - .42, pitch: .14, dist: 8.5});
const markTab = () => { const b = document.querySelector('#tabs [data-tab="3"]'); if (b) b.classList.toggle('toh-new', !store('iy-tree-seen')); };
const _renderTabs = renderTabs; renderTabs = function(){ _renderTabs(); markTab(); }; renderTabs();

/* ---------- leaves = messages ---------- */
const leafShape = new THREE.Shape(); leafShape.moveTo(0, -.32); leafShape.quadraticCurveTo(.26, -.05, 0, .34); leafShape.quadraticCurveTo(-.26, -.05, 0, -.32);
const lgeo = new THREE.ShapeGeometry(leafShape, 6);
const MAXL = 220;
const dayMat = new THREE.MeshLambertMaterial({side: THREE.DoubleSide}), dayMat2 = new THREE.MeshLambertMaterial({side: THREE.DoubleSide}), glowMat = new THREE.MeshBasicMaterial({side: THREE.DoubleSide, fog: false});
const LM = new THREE.InstancedMesh(lgeo, dayMat, MAXL); { const w = new THREE.Color(1, 1, 1); for (let i = 0; i < MAXL; i++) LM.setColorAt(i, w); } LM.count = 0; LM.frustumCulled = false; G.add(LM);
const HALO = []; for (let i = 0; i < 70; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .85, fog: false})); sp.scale.setScalar(2.4); sp.visible = false; G.add(sp); HALO.push(sp); }
const TH = {leaves: [], spots: [], at: 0, loading: false, near: false, idx: 0, mineFirst: true};
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
function spotFor(id){ const h = hash(id), a = (h % 6283)/1000, f1 = ((h >>> 12) % 1000)/1000, f2 = ((h >>> 22) % 1000)/1000; // hanging around the outer rim of the canopy
  const y = 6.9 + f1*3.0, r = 12.4 + f2*1.6 - (y - 6.9)*.35;
  return {x: Math.cos(a)*r, y, z: Math.sin(a)*r, ry: -a + Math.PI/2, rz: (h % 100)/100*.8 - .4, glow: (h % 10) < 3, ph: (h % 997)/997*6.28}; }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1.6, 1.6, 1.6), _c = new THREE.Color();
let night = false;
function paint(){ TH.spots.forEach((s, i) => { _c.setHex(KINDS[KI[s.kind] ?? 0][3]); if (night && !s.glow) _c.multiplyScalar(.22); else if (night) _c.lerp(new THREE.Color(1, 1, .92), .25); LM.setColorAt(i, _c); });
  if (LM.instanceColor) LM.instanceColor.needsUpdate = true; LM.material = night ? glowMat : dayMat;
  let g = 0; TH.spots.forEach(s => { if (s.glow && g < HALO.length) { const h = HALO[g++]; h.position.set(s.x, s.y, s.z); h.material.color.setHex(KINDS[KI[s.kind] ?? 0][3]); h.visible = night; } }); for (; g < HALO.length; g++) HALO[g].visible = false; }
function layout(){ const L = TH.leaves.slice(0, MAXL); TH.spots = L.map(l => Object.assign(spotFor(l.id), {kind: l.kind})); LM.count = L.length; paint(); sway(0); }
function sway(t){ TH.spots.forEach((s, i) => { const w = Math.sin(t*1.3 + s.ph)*.18; _e.set(.15 + w, s.ry, s.rz + w*.5); _q.setFromEuler(_e); _p.set(s.x, s.y, s.z); _m.compose(_p, _q, _s); LM.setMatrixAt(i, _m); });
  LM.instanceMatrix.needsUpdate = true; }
async function load(force){ if (TH.loading || (!force && Date.now() - TH.at < 45000)) return; TH.loading = true;
  try { const r = await RPC('leaf_list', {p_lang: lang, p_limit: 200}); if (Array.isArray(r)) { TH.leaves = r; TH.at = Date.now(); layout(); } } catch (_) {} TH.loading = false; }
setTimeout(() => load(true), 4000);
// a little sparkle where a new leaf appears
const spark = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(40*3), 3)), new THREE.PointsMaterial({size: .35, color: 0xfff2b0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending})); spark.visible = false; G.add(spark);
let sparkT = -1, sparkAt = null;
function sparkle(at){ sparkAt = at; sparkT = 0; spark.visible = true; }

/* ---------- panels: reader, composer, my leaves ---------- */
const pan = document.createElement('div'); pan.id = 'tohPan'; pan.hidden = true; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-modal', 'true'); document.body.appendChild(pan);
let view = 'read', kindSel = 'gratitude', draft = '', note = '', mine = [];
const close = () => { pan.hidden = true; };
function open(v){ view = v; note = ''; pan.hidden = false; pan.dir = RTL.has(lang) ? 'rtl' : 'ltr'; if (v === 'mine') loadMine(); render(); }
function ordered(){ const L = TH.leaves.slice(); if (!TH.mineFirst) return L; return L.filter(l => l.lang === lang).concat(L.filter(l => l.lang !== lang)); }
function render(){ let body = '';
  if (view === 'read') { const L = ordered();
    if (!L.length) body = `<div class="toh-empty">🌱<p>${esc(tr('The tree is waiting for its first leaves. Would you like to leave one?'))}</p><button type="button" class="toh-go" data-act="write">🌿 ${esc(tr('Leave a message'))}</button></div>`;
    else { const l = L[TH.idx % L.length], k = KINDS[KI[l.kind] ?? 0];
      body = `<article class="toh-leaf" style="--k:${k[4]}" aria-live="polite"><div class="toh-kind">${k[1]} ${esc(tr(k[2]))}</div><p class="toh-text" dir="auto" lang="${esc(l.lang)}">${esc(l.text)}</p><div class="toh-meta">${esc((l.lang || '').toUpperCase())} · ${esc(l.d || '')}</div></article>
        <div class="toh-nav"><button type="button" data-act="prev" aria-label="${esc(tr('Previous leaf'))}">‹</button><button type="button" class="toh-go" data-act="next">🍃 ${esc(tr('Another leaf'))}</button><button type="button" data-act="next" aria-label="${esc(tr('Next leaf'))}">›</button></div>
        <div class="toh-row"><label class="toh-chk"><input type="checkbox" data-act="mineFirst"${TH.mineFirst ? ' checked' : ''}> ${esc(tr('Leaves in my language first'))}</label><button type="button" class="toh-link" data-act="report">⚑ ${esc(tr('Report'))}</button></div>
        ${note === 'report' ? `<div class="toh-report"><p>${esc(tr('What is wrong with this leaf?'))}</p>${[S('Unkind'), S('Personal information'), S('Spam or advertising'), S('Something else')].map(r => `<button type="button" data-rep="${esc(r)}">${esc(tr(r))}</button>`).join('')}</div>` : note ? `<p class="toh-note">${esc(note)}</p>` : ''}`; } }
  else if (view === 'write') { const n = [...draft].length;
    body = `<p class="toh-intro">${esc(tr('Leave a short, kind message for everyone who visits. It is anonymous: no name is shown.'))}</p>
      <div class="toh-kinds" role="radiogroup">${KINDS.map(([k, ic, nm, , hex]) => `<button type="button" role="radio" aria-checked="${kindSel === k}" class="${kindSel === k ? 'on' : ''}" style="--k:${hex}" data-kind="${k}">${ic} ${esc(tr(nm))}</button>`).join('')}</div>
      <textarea id="tohText" maxlength="140" rows="3" dir="auto" placeholder="${esc(tr('Write your message (up to 140 characters)…'))}">${esc(draft)}</textarea><div class="toh-count${n > 130 ? ' warn' : ''}">${n} / 140</div>
      <ul class="toh-rules"><li>${esc(tr('Kind and gentle words only'))}</li><li>${esc(tr('No names, contacts or links'))}</li><li>${esc(tr('Every leaf is checked automatically before it appears'))}</li></ul>
      ${note ? `<p class="toh-note">${esc(note)}</p>` : ''}<button type="button" class="toh-go wide" data-act="send"${n < 3 ? ' disabled' : ''}>🌿 ${esc(tr('Hang it on the tree'))}</button>`; }
  else { body = mine === null ? `<p class="toh-note">${esc(tr('Loading…'))}</p>` : !mine.length ? `<div class="toh-empty">🌱<p>${esc(tr('Leaves you leave from this device will appear here, so you can delete them any time.'))}</p></div>`
      : mine.map(l => `<div class="toh-mine"><p dir="auto">${KINDS[KI[l.kind] ?? 0][1]} ${esc(l.text)}</p><small>${esc(tr({approved: 'On the tree', pending: 'Waiting for a check', rejected: 'Not shown', hidden: 'Hidden after reports'}[l.status] || l.status))} · ${esc(l.d)}</small><button type="button" class="toh-link" data-del="${esc(l.id)}">${esc(tr('Delete'))}</button></div>`).join(''); }
  pan.innerHTML = `<div class="toh-box"><header><b>🌳 ${esc(tr('Tree of Humanity'))}</b><button type="button" class="toh-x" data-act="close" aria-label="${esc(tr('Close'))}">✕</button></header>
    <nav>${[['read', S('Read')], ['write', S('Leave a message')], ['mine', S('My leaves')]].map(([k, l]) => `<button type="button" class="${view === k ? 'on' : ''}" data-view="${k}">${esc(tr(l))}</button>`).join('')}</nav><div class="toh-body">${body}</div></div>`;
  if (view === 'write') { const ta = pan.querySelector('#tohText'); ta.addEventListener('input', () => { draft = ta.value; const c = pan.querySelector('.toh-count'), n = [...draft].length; c.textContent = n + ' / 140'; c.classList.toggle('warn', n > 130); pan.querySelector('[data-act=send]').disabled = n < 3; }); } }
async function sha256hex(s){ const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(d), b => b.toString(16).padStart(2, '0')).join(''); }
async function send(){ const text = draft.trim(); if ([...text].length < 3) return; const btn = pan.querySelector('[data-act=send]'); btn.disabled = true; btn.textContent = tr('Sending…');
  const secret = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''), owner = await sha256hex(secret);
  let r = null; try { const res = await fetch(TREE_FN, {method: 'POST', headers: {apikey: SB.key, 'Content-Type': 'application/json'}, body: JSON.stringify({kind: kindSel, text, lang, owner})}); r = await res.json(); } catch (_) {}
  if (r && r.id) { const s = store('iy-tree-mine') || []; s.unshift(secret); store('iy-tree-mine', s.slice(0, 50)); }
  if (r && r.status === 'approved') { draft = ''; close(); toast('🌿 ' + tr('Your leaf has joined the tree')); await load(true); const i = TH.leaves.findIndex(l => l.id === r.id); const s = i >= 0 ? TH.spots[i] : null; sparkle(s ? s : {x: 0, y: 9, z: 0}); try { Sound.bell(784, .08); } catch (_) {} return; }
  note = !r ? tr('The tree could not be reached. Please try again in a moment.') : r.status === 'pending' ? tr('Thank you. Your leaf will appear after a quick check.') : r.status === 'rejected' ? tr('This message can’t join the tree. It may contain links, contacts or unkind words. Could you say it another way? 🙏')
    : r.error === 'too_fast' ? tr('Please wait a couple of minutes before leaving another leaf.') : r.error === 'daily' ? tr('You have left 5 leaves today. Come back tomorrow 🌿') : tr('The tree could not be reached. Please try again in a moment.');
  if (r && r.status === 'pending') draft = ''; render(); }
async function loadMine(){ const s = store('iy-tree-mine') || []; if (!s.length) { mine = []; return render(); } mine = null; render(); const r = await RPC('leaf_mine', {p_secrets: s}); mine = Array.isArray(r) ? r : []; render(); }
pan.addEventListener('click', async e => { if (e.target === pan) return close(); const b = e.target.closest('button, input'); if (!b) return; e.stopPropagation(); const D = b.dataset;
  if (D.view) return open(D.view); if (D.kind) { kindSel = D.kind; return render(); }
  if (D.rep) { const L = ordered(), l = L[TH.idx % L.length]; await RPC('leaf_report', {p_id: l.id, p_dev: devId(), p_reason: D.rep}); TH.leaves = TH.leaves.filter(x => x.id !== l.id); layout(); note = tr('Thank you. This leaf will be looked at.'); return render(); }
  if (D.del) { const s = store('iy-tree-mine') || []; for (const sec of s) { const r = await RPC('leaf_delete', {p_id: D.del, p_secret: sec}); if (r && r.ok) break; } TH.leaves = TH.leaves.filter(x => x.id !== D.del); layout(); return loadMine(); }
  switch (D.act) { case 'close': return close(); case 'write': return open('write'); case 'send': return send(); case 'report': note = note === 'report' ? '' : 'report'; return render();
    case 'next': TH.idx++; note = ''; return render(); case 'prev': TH.idx = Math.max(0, TH.idx - 1); note = ''; return render(); case 'mineFirst': TH.mineFirst = b.checked; TH.idx = 0; return render(); } });
document.addEventListener('keydown', e => { if (pan.hidden) return; if (e.target.tagName === 'TEXTAREA') { e.stopPropagation(); return; } e.stopPropagation(); if (e.key === 'Escape') close(); if (view === 'read' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { const rtl = pan.dir === 'rtl'; TH.idx = Math.max(0, TH.idx + ((e.key === 'ArrowRight') !== rtl ? 1 : -1)); note = ''; render(); } }, true);
ACTIONS.tohRead = () => { load(); TH.idx = 0; open('read'); };
ACTIONS.tohWrite = () => open('write'); ACTIONS.tohMine = () => open('mine');

/* ---------- near the tree: buttons; at night some leaves glow ---------- */
window.__tohUI = (primary, sec) => { if (!TH.near) return null; return {primary: B_('🍃 Read a leaf', 'tohRead'), sec: [B_('🌿 Leave a message', 'tohWrite'), B_('🌳 My leaves', 'tohMine'), ...(primary ? [primary] : [])], name: tr('Tree of Humanity'), info: tr('Kind words from people around the world')}; };
let nightT = 0, hintT = 2;
window.__tohTick = (dt, t) => { const P = player.a.g.position, n = Math.hypot(P.x - TX, P.z - TZ) < NEAR && P.x > -1000 && P.x < 1000;
  if (n !== TH.near) { TH.near = n; refreshUI(); if (n) { load(); if (!store('iy-tree-seen')) { store('iy-tree-seen', 1); markTab(); } } }
  const dist = Math.hypot(P.x - TX, P.z - TZ);
  NAME.visible = dist > 13 && dist < 170 && P.x > -1000 && P.x < 1000; if (NAME.visible) NAME.material.opacity = Math.min(1, (dist - 13)/8);
  if ((hintT -= dt) <= 0) { hintT = 1; drawName(); if (zone === 'adiyogi' && !store('iy-tree-seen') && !store('iy-tree-hint')) { store('iy-tree-hint', 1); toast(tr('New: the Tree of Humanity is right beside Adiyogi. Find it in the places bar 🌳')); } }
  BEAM.forEach((b, i) => b.material.opacity = (night ? .42 : .26) + .07*Math.sin(t*.9 + i*1.3));
  if (dist > 120) return;
  if ((nightT -= dt) <= 0) { nightT = .5; const h = localHour(), nn = h > 18.6 || h < 5.6; if (nn !== night) { night = nn; paint(); LAN.forEach(g => g.visible = night); lampMat.emissive.setHex(night ? 0xffa940 : 0x000000); } }
  sway(t);
  if (night) HALO.forEach((h, i) => { if (h.visible) h.material.opacity = .6 + .25*Math.sin(t*1.7 + i); });
  if (sparkT >= 0) { sparkT += dt; const p = spark.geometry.attributes.position; for (let i = 0; i < 40; i++) { const a = i*2.4, r = sparkT*2.2*(.4 + (i % 5)/5); p.setXYZ(i, sparkAt.x + Math.cos(a)*r, sparkAt.y + Math.sin(i)*r*.6 + sparkT, sparkAt.z + Math.sin(a)*r); }
    p.needsUpdate = true; spark.material.opacity = Math.max(0, 1 - sparkT/1.6); if (sparkT > 1.6) { sparkT = -1; spark.visible = false; } } };
window.__toh = {TH, load, layout, open, G, TX, TZ, sparkle, KINDS};
})();

