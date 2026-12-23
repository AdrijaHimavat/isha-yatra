/* ================= Social Hub: a bright little hall for reels from meditators, and a link to Grow Me ================= */
(() => { const T = __I18N_hub__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k;
const HUB = {x: 56, z: 2}, NEAR = 8;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (_) { return null; } };
const devId = () => { let d = store('iy-hub-dev'); if (!d) { d = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); store('iy-hub-dev', d); } return d; };
async function sha256hex(s){ const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return Array.from(new Uint8Array(d), b => b.toString(16).padStart(2, '0')).join(''); }
const UTM = 'utm_source=isha-yatra&utm_medium=game&utm_campaign=social-hub';
const GM = {course: 'https://growme.blog/courses/instagram-growth?' + UTM, home: 'https://growme.blog/?' + UTM, studio: 'https://growme.blog/pricing?' + UTM};
const TOPICS = [['msr112', '🔱', S('MSR112')], ['sadhana', '🪔', S('Sadhana')], ['wisdom', '🙏', S('Sadhguru Wisdom')], ['meme', '😂', S('Meme')], ['other', '✨', S('Others')]];
const TI = Object.fromEntries(TOPICS.map(t => [t[0], t]));
const msrDay = () => { const now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate()), n = Math.round((new Date(2027, 2, 6) - today)/86400000); return Math.max(1, Math.min(112, 113 - n)); };
const LINK_RE = /^(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/(?:[A-Za-z0-9_.]{1,30}\/)?(reels?|p)\/([A-Za-z0-9_-]{5,40})\/?(?:[?#].*)?$/;

/* ---------- the hall: glass, soft neon, an LED reel wall ---------- */
const G = new THREE.Group(); G.position.set(HUB.x, 0, HUB.z); G.rotation.y = -Math.PI/2; scene.add(G);   // the open front (local +z) faces west, towards the kitchen path
const B = c => new THREE.MeshBasicMaterial({color: c});
const PINK = 0xff4fa3, VIOLET = 0x8a5cff, SAFF = 0xffa53a;
add(G, new THREE.BoxGeometry(10.4, .25, 8.4), M(0xe9e4f2), 0, .125, 0);
[[PINK, -3.47], [VIOLET, 0], [SAFF, 3.47]].forEach(([c, x]) => { add(G, new THREE.BoxGeometry(3.47, .07, .09), B(c), x, .27, 4.22, false); add(G, new THREE.BoxGeometry(3.6, .09, .1), B(c), x, 4.12, 4.42, false); });
add(G, new THREE.BoxGeometry(10, 4, .3), M(0x1d1830), 0, 2.15, -4);
const glass = new THREE.MeshStandardMaterial({color: 0xbfe6ff, transparent: true, opacity: .26, roughness: .1, metalness: .1, depthWrite: false});
[-5, 5].forEach(x => { const w = add(G, new THREE.BoxGeometry(.1, 3.9, 8), glass, x, 2.2, 0, false); w.renderOrder = 2; });
[[-5, PINK], [5, SAFF]].forEach(([x, c]) => { add(G, new THREE.BoxGeometry(.13, 4, .13), B(c), x, 2.2, 4.0, false); add(G, new THREE.BoxGeometry(.13, 4, .13), B(VIOLET), x, 2.2, -3.85, false); });
add(G, new THREE.BoxGeometry(10.8, .3, 8.8), M(0xf6f4fb), 0, 4.32, .05);
// bean bags, a ring light with a phone, a low table, plants
[[-3, 1.2, 0xff6fae], [-1.3, 2.3, 0x8f6bff], [2.3, 1.7, 0xffc247]].forEach(([x, z, c]) => { const b = add(G, new THREE.SphereGeometry(.55, 16, 10), M(c), x, .5, z); b.scale.set(1, .6, 1); });
add(G, new THREE.CylinderGeometry(.02, .02, 1.55, 6), M(0x333333), 3.9, 1.0, 2.7); add(G, new THREE.TorusGeometry(.32, .035, 8, 28), B(0xfffaf0), 3.9, 1.85, 2.7, false);
add(G, new THREE.BoxGeometry(.1, .19, .015), M(0x111111), 3.9, 1.85, 2.72, false);
add(G, new THREE.CylinderGeometry(.5, .5, .06, 20), M(0xffffff), .4, .5, 1.2); add(G, new THREE.CylinderGeometry(.08, .12, .35, 10), M(0xd9d4e6), .4, .3, 1.2);
[[-4.4, 3.3], [4.4, 3.3], [-4.4, -3.2], [4.4, -3.2]].forEach(([x, z]) => { add(G, new THREE.CylinderGeometry(.28, .22, .5, 12), M(0xf2efe8), x, .5, z); const l = add(G, new THREE.IcosahedronGeometry(.5, 0), M(0x4f9a50), x, 1.05, z); l.scale.set(1, 1.3, 1); });
// the reel wall: ten portrait screens, gradient "reels" that change now and then
const ICONS = ['meditate', 'lotus', 'sunrise', 'tree', 'tea', 'mountain'];
const GRADS = [['#ff4fa3', '#8a5cff'], ['#ffa53a', '#ff4fa3'], ['#3ec6ff', '#8a5cff'], ['#7be0a5', '#3ec6ff'], ['#ffd35c', '#ff7a59'], ['#b38cff', '#ff8fc7']];
function reelTex(i){ const c = document.createElement('canvas'); c.width = 144; c.height = 256; const g = c.getContext('2d'), [a, b] = GRADS[i % GRADS.length];
  const q = g.createLinearGradient(0, 0, 144, 256); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, 144, 256);
  g.fillStyle = 'rgba(255,255,255,.92)'; g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 6; g.lineCap = 'round'; const k = ICONS[i % ICONS.length];
  if (k === 'meditate') { g.beginPath(); g.arc(72, 92, 14, 0, 7); g.fill(); g.beginPath(); g.moveTo(72, 108); g.lineTo(50, 150); g.lineTo(94, 150); g.closePath(); g.fill(); g.beginPath(); g.ellipse(72, 156, 40, 10, 0, 0, 7); g.fill(); }
  else if (k === 'lotus') { for (let j = -2; j <= 2; j++) { g.save(); g.translate(72, 150); g.rotate(j*.42); g.beginPath(); g.ellipse(0, -28, 11, 30, 0, 0, 7); g.fill(); g.restore(); } }
  else if (k === 'sunrise') { g.beginPath(); g.arc(72, 150, 30, Math.PI, 0); g.fill(); for (let j = 0; j < 7; j++) { const t = Math.PI + j*Math.PI/6; g.beginPath(); g.moveTo(72 + Math.cos(t)*40, 150 + Math.sin(t)*40); g.lineTo(72 + Math.cos(t)*56, 150 + Math.sin(t)*56); g.stroke(); } g.fillRect(20, 152, 104, 5); }
  else if (k === 'tree') { g.beginPath(); g.arc(72, 84, 13, 0, 7); g.fill(); g.beginPath(); g.moveTo(72, 98); g.lineTo(72, 170); g.moveTo(72, 120); g.lineTo(52, 100); g.moveTo(72, 120); g.lineTo(92, 100); g.moveTo(72, 140); g.lineTo(90, 150); g.lineTo(72, 160); g.stroke(); }
  else if (k === 'tea') { g.fillRect(48, 120, 48, 40); g.beginPath(); g.arc(98, 138, 10, -1.4, 1.4); g.stroke(); for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(58 + j*14, 112); g.quadraticCurveTo(52 + j*14, 98, 60 + j*14, 86); g.stroke(); } }
  else { g.beginPath(); g.moveTo(20, 170); g.lineTo(62, 100); g.lineTo(84, 130); g.lineTo(100, 110); g.lineTo(124, 170); g.closePath(); g.fill(); g.beginPath(); g.arc(102, 78, 10, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(126, 150, 7, 0, 7); g.fill(); g.beginPath(); g.arc(126, 176, 7, 0, 7); g.fill(); g.beginPath(); g.arc(126, 202, 7, 0, 7); g.fill();
  g.fillRect(12, 214, 70, 7); g.fillRect(12, 228, 46, 6); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 248, 144, 8); g.fillStyle = '#fff'; g.fillRect(0, 248, 144*((i*37 % 100)/100), 8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace || t.colorSpace; return t; }
const TEX = Array.from({length: 12}, (_, i) => reelTex(i)), SCR = [];
const msrCv = document.createElement('canvas'); msrCv.width = 144; msrCv.height = 256; const msrTx = new THREE.CanvasTexture(msrCv); let msrKey = '';
function drawMsr(){ const k = msrDay() + lang; if (k === msrKey) return; msrKey = k; const g = msrCv.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#1b1440'); q.addColorStop(1, '#3a1d6e'); g.fillStyle = q; g.fillRect(0, 0, 144, 256);
  g.fillStyle = '#ffd35c'; g.textAlign = 'center'; g.font = '800 30px Mukta, sans-serif'; g.fillText('🔱', 72, 56); g.font = '800 26px Mukta, sans-serif'; g.fillText('MSR112', 72, 96);
  g.fillStyle = '#fff'; g.font = '800 64px Mukta, sans-serif'; g.fillText(String(msrDay()), 72, 170); g.font = '600 18px Mukta, sans-serif'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText('/ 112', 72, 198);
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(16, 222, 112, 8); g.fillStyle = '#ffa53a'; g.fillRect(16, 222, 112*msrDay()/112, 8); msrTx.needsUpdate = true; }
drawMsr();
for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { const x = -3.6 + c*1.8, y = 1.2 + r*1.8;
  add(G, new THREE.BoxGeometry(1.0, 1.72, .05), M(0x0b0912), x, y, -3.83, false);
  const msr = r === 1 && c === 2, m = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.6), new THREE.MeshBasicMaterial({map: msr ? msrTx : TEX[(r*5 + c) % TEX.length], toneMapped: false})); m.position.set(x, y, -3.8); G.add(m); if (!msr) SCR.push({m, i: (r*5 + c) % TEX.length}); }
// a floating name, and glows for the night
const nameCv = document.createElement('canvas'); nameCv.width = 640; nameCv.height = 140; const nameTx = new THREE.CanvasTexture(nameCv); let nameKey = '';
const NAME = new THREE.Sprite(new THREE.SpriteMaterial({map: nameTx, transparent: true, depthWrite: false})); NAME.position.set(0, 6.0, 3.2); NAME.scale.set(6.4, 1.4, 1); NAME.renderOrder = 5; NAME.userData.placeName = 34; G.add(NAME);
function drawName(){ const s = '📱 ' + tr('Social Hub'); if (s === nameKey) return; nameKey = s; const g = nameCv.getContext('2d'); g.clearRect(0, 0, 640, 140); g.font = '800 58px Mukta, "Segoe UI", sans-serif';
  const w = Math.min(630, g.measureText(s).width + 80), x = (640 - w)/2, q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, '#ff4fa3'); q.addColorStop(.5, '#8a5cff'); q.addColorStop(1, '#ffa53a');
  g.fillStyle = q; g.beginPath(); g.moveTo(x + 56, 14); g.arcTo(x + w, 14, x + w, 126, 56); g.arcTo(x + w, 126, x, 126, 56); g.arcTo(x, 126, x, 14, 56); g.arcTo(x, 14, x + w, 14, 56); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 320, 74); nameTx.needsUpdate = true; }
drawName();
const GLOWS = [glowAt(G, -5, 3.6, 4, 3.2, PINK), glowAt(G, 5, 3.6, 4, 3.2, SAFF), glowAt(G, 0, 2.4, -3.4, 7, VIOLET)];
// colliders (world positions) and a path from the kitchen
G.updateMatrixWorld(true); const W = (x, z) => new THREE.Vector3(x, 0, z).applyMatrix4(G.matrixWorld);
for (let x = -4.6; x <= 4.6; x += 1.15) { const p = W(x, -4); col(p.x, p.z, .45); }
for (let z = -3.4; z <= 3.6; z += 1.15) { [-5, 5].forEach(x => { const p = W(x, z); col(p.x, p.z, .35); }); }
[[-3, 1.2], [-1.3, 2.3], [2.3, 1.7], [3.9, 2.7], [.4, 1.2]].forEach(([x, z]) => { const p = W(x, z); col(p.x, p.z, .5); });
trail(25.5, 14.2, HUB.x - 5, HUB.z + .5, 2.0, cartRoadMat);

/* ---------- the panel ---------- */
const pan = document.createElement('div'); pan.id = 'hubPan'; pan.className = 'hub-back'; pan.hidden = true; pan.innerHTML = '<div class="hub-card" role="dialog" aria-modal="true" aria-labelledby="hubH"><button type="button" class="hub-x" data-hub="close" aria-label="Close">✕</button><div id="hubBody"></div></div>';
document.body.appendChild(pan); const body = pan.querySelector('#hubBody');
const H = {reels: null, at: 0, idx: 0, view: null, mine: null, topic: 'msr112', note: '', filter: '', day: null, fresh: null};
function open(view){ H.view = view; pan.hidden = false; try { Sound.hush && Sound.hush('hub', true); } catch (_) {} render(); if (view === 'watch') load(); if (view === 'mine') loadMine(); }
function close(){ pan.hidden = true; body.innerHTML = ''; H.view = null; try { Sound.hush && Sound.hush('hub', false); } catch (_) {} refreshUI(); }
async function load(force){ if (!force && H.reels && Date.now() - H.at < 300000) return; const r = await RPC('hub_list', {p_limit: 60}); H.reels = Array.isArray(r) ? r : (H.reels || []); H.at = Date.now(); if (H.view === 'watch') render(); }
async function loadMine(){ const s = store('iy-hub-mine') || []; if (!s.length) { H.mine = []; return render(); } H.mine = null; render(); const r = await RPC('hub_mine', {p_secrets: s}); H.mine = Array.isArray(r) ? r : []; if (H.view === 'mine') render(); }
const tabs = () => `<div class="hub-tabs" role="tablist">${[['watch', '📱', S('Reels')], ['share', '➕', S('Share')], ['mine', '📂', S('My reels')], ['grow', '🚀', S('Grow')]].map(([v, i, l]) => `<button type="button" role="tab" aria-selected="${H.view === v}" class="${H.view === v ? 'on' : ''}" data-hub="${v}">${i} ${esc(tr(l))}</button>`).join('')}</div>`;
const embedUrl = r => 'https://www.instagram.com/' + (r.kind === 'p' ? 'p' : 'reel') + '/' + encodeURIComponent(r.code) + '/embed/';
const igUrl = r => 'https://www.instagram.com/' + (r.kind === 'p' ? 'p' : 'reel') + '/' + encodeURIComponent(r.code) + '/';
function render(){ const v = H.view; let h = `<h2 id="hubH">📱 ${esc(tr('Social Hub'))}</h2>` + tabs();
  if (v === 'watch') {
    const all = H.reels || [], L = H.reels && (H.filter ? all.filter(r => r.topic === H.filter) : all);
    h += `<div class="hub-chips hub-filter">${[['', '✨', S('All')], ...TOPICS].map(([k, i, l]) => `<button type="button" class="hub-chip${H.filter === k ? ' on' : ''}" aria-pressed="${H.filter === k}" data-filter="${k}">${i} ${esc(tr(l))}</button>`).join('')}</div>`;
    if (H.filter === 'msr112') h += `<p class="hub-msr">🔱 ${esc(tr('MSR112: 112 days to Mahashivratri. Share a video every day.'))} <b>${esc(tr('Today is day {n}', {n: msrDay()}))}</b></p>`;
    if (!L) h += `<p class="hub-muted">${esc(tr('Loading reels…'))}</p>`;
    else if (!L.length) h += `<div class="hub-empty"><div>${H.filter === 'msr112' ? '🔱' : '🎬'}</div><p>${esc(tr('No reels yet. Be the first to share yours!'))}</p><button type="button" class="hub-btn" data-hub="share">➕ ${esc(tr('Share your reel'))}</button></div>`;
    else { const r = L[H.idx % L.length], t = TI[r.topic] || TI.other;
      h += `<p class="hub-sub">${esc(tr('Reels from meditators around the world'))}</p>
        <div class="hub-frame"><iframe src="${embedUrl(r)}" title="${esc(tr('Instagram reel by {name}', {name: r.name}))}" loading="lazy" allow="encrypted-media; autoplay; clipboard-write; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
        <div class="hub-meta"><b dir="auto">${esc(r.name)}</b> <span class="hub-chip">${t[1]} ${esc(tr(t[2]))}${r.topic === 'msr112' && r.day ? ' · ' + esc(tr('Day {n}/112', {n: r.day})) : ''}</span> <span class="hub-muted">${H.idx % L.length + 1}/${L.length}</span></div>
        <div class="hub-row"><button type="button" class="hub-btn ghost" data-hub="prev" aria-label="${esc(tr('Previous'))}">‹</button><a class="hub-btn" href="${igUrl(r)}" target="_blank" rel="noopener">${esc(tr('Open on Instagram'))} ↗</a><button type="button" class="hub-btn ghost" data-hub="next" aria-label="${esc(tr('Next'))}">›</button></div>
        <details class="hub-rep"><summary>⚑ ${esc(tr('Report this reel'))}</summary><div class="hub-row">${[S('Off-topic'), S('Unkind or harmful'), S('Spam or ads'), S('Not their reel')].map(x => `<button type="button" class="hub-btn ghost sm" data-rep="${esc(x)}">${esc(tr(x))}</button>`).join('')}</div></details>
        <p class="hub-fine">${esc(tr('Reels play in Instagram’s own player, with their own sound. If something is not right, please report it.'))}</p>`; } }
  else if (v === 'share') {
    h += `<p class="hub-sub">${esc(tr('Share your MSR112 day, your sadhana, Sadhguru’s wisdom or a kind meme. It appears in the hub right away.'))}</p>
      <label class="hub-l">${esc(tr('Instagram reel link'))}<input id="hubUrl" type="url" inputmode="url" autocomplete="off" placeholder="https://www.instagram.com/reel/…" dir="ltr"></label>
      <label class="hub-l">${esc(tr('Your name'))}<input id="hubName" maxlength="30" value="${esc(save.name || '')}" dir="auto"></label>
      <div class="hub-l">${esc(tr('Topic'))}<div class="hub-chips">${TOPICS.map(([k, i, l]) => `<button type="button" class="hub-chip${H.topic === k ? ' on' : ''}" aria-pressed="${H.topic === k}" data-topic="${k}">${i} ${esc(tr(l))}</button>`).join('')}</div></div>
      <label class="hub-l hub-day"${H.topic === 'msr112' ? '' : ' hidden'}>${esc(tr('Challenge day (1–112)'))}<input id="hubDay" type="number" min="1" max="112" inputmode="numeric" value="${H.day || msrDay()}"></label>
      <label class="hub-check"><input id="hubOk" type="checkbox"> ${esc(tr('This is my own reel, or I have permission to share it.'))}</label>
      <p class="hub-fine">${esc(tr('Kind and calm, no ads or spam. Your link and name are shown to other players.'))}</p>
      <div class="hub-msg" id="hubMsg" role="status">${esc(H.note)}</div>
      <button type="button" class="hub-btn primary" data-hub="send">➕ ${esc(tr('Share your reel'))}</button>`; }
  else if (v === 'mine') {
    const L = H.mine; if (!L) h += `<p class="hub-muted">${esc(tr('Loading…'))}</p>`;
    else if (!L.length) h += `<p class="hub-muted">${esc(tr('You have not shared a reel from this device yet.'))}</p>`;
    else h += `<ul class="hub-list">${L.map(r => `<li><span dir="auto">${esc(r.name)} · ${(TI[r.topic] || TI.other)[1]}${r.topic === 'msr112' && r.day ? ' ' + esc(tr('Day {n}/112', {n: r.day})) : ''} <a href="${igUrl(r)}" target="_blank" rel="noopener">${esc(r.code)} ↗</a></span><span class="hub-st ${esc(r.status)}">${esc(tr({pending: 'Waiting', approved: 'In the hub', rejected: 'Removed', hidden: 'Hidden after reports'}[r.status] || r.status))}</span><button type="button" class="hub-btn ghost sm" data-del="${esc(r.id)}">🗑️ ${esc(tr('Delete'))}</button></li>`).join('')}</ul>`; }
  else if (v === 'grow') {
    h += `<div class="hub-grow"><div class="hub-gm">Grow Me</div><p>${esc(tr('Want to share your practice and grow a kind community on Instagram?'))}</p>
      <a class="hub-link" href="${GM.course}" target="_blank" rel="noopener">🎓 <span><b>${esc(tr('Free course: Instagram Growth, Zero to 1,000'))}</b><br><small>${esc(tr('Profile, audience, reels worth saving, real interactions'))}</small></span> ↗</a>
      <a class="hub-link" href="${GM.home}" target="_blank" rel="noopener">📚 <span><b>${esc(tr('Free guides on content, reels and AI tools'))}</b></span> ↗</a>
      <a class="hub-link" href="${GM.studio}" target="_blank" rel="noopener">🗓️ <span><b>${esc(tr('Grow Me Studio'))}</b><br><small>${esc(tr('A daily plan for your own page (paid membership)'))}</small></span> ↗</a>
      <p class="hub-fine">${esc(tr('Grow Me is a separate project by the maker of Isha Yatra. It is not part of Isha Foundation.'))}</p></div>`; }
  body.innerHTML = h;
  const f = body.querySelector(v === 'share' ? '#hubUrl' : '.hub-tabs .on'); f && f.focus({preventScroll: true}); }
pan.addEventListener('click', async e => {
  if (e.target === pan) return close();
  const t = e.target.closest('[data-hub],[data-topic],[data-filter],[data-rep],[data-del]'); if (!t) return; const D = t.dataset;
  if (D.hub === 'close') return close();
  if (['watch', 'share', 'mine', 'grow'].includes(D.hub)) { H.note = ''; H.view = D.hub; render(); if (D.hub === 'watch') load(); if (D.hub === 'mine') loadMine(); return; }
  if (D.hub === 'prev' || D.hub === 'next') { const n = (H.reels || []).length; if (n) { H.idx = (H.idx + (D.hub === 'next' ? 1 : n - 1)) % n; render(); } return; }
  if (D.topic) { H.topic = D.topic; body.querySelectorAll('[data-topic]').forEach(b => { b.classList.toggle('on', b.dataset.topic === D.topic); b.setAttribute('aria-pressed', b.dataset.topic === D.topic); }); const dl = body.querySelector('.hub-day'); if (dl) dl.hidden = D.topic !== 'msr112'; return; }
  if (D.filter != null) { H.filter = D.filter; H.idx = 0; return render(); }
  if (D.rep) { const L = H.reels || []; const r = L[H.idx % L.length]; if (!r) return; await RPC('hub_report', {p_id: r.id, p_dev: devId(), p_reason: D.rep}); H.reels = L.filter(x => x.id !== r.id); H.idx = 0; render(); return toast(tr('Thank you. We will look at this reel 🙏')); }
  if (D.del) { const s = store('iy-hub-mine') || []; for (const sec of s) { const r = await RPC('hub_delete', {p_id: D.del, p_secret: sec}); if (r && r.ok) break; } if (H.reels) H.reels = H.reels.filter(x => x.id !== D.del); return loadMine(); }
  if (D.hub === 'send') return send();
});
async function send(){ const url = (body.querySelector('#hubUrl').value || '').trim(), name = cleanTxt(body.querySelector('#hubName').value, 30), ok = body.querySelector('#hubOk').checked, msg = body.querySelector('#hubMsg');
  const say = s => { H.note = s; msg.textContent = s; };
  if (!LINK_RE.test(url)) return say(tr('That does not look like an Instagram reel link.'));
  if (!name) return say(tr('Please write your name.'));
  if (!ok) return say(tr('Please confirm that you may share this reel.'));
  const btn = body.querySelector('[data-hub=send]'); btn.disabled = true; say(tr('Sending…'));
  const secret = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''), hash = await sha256hex(secret);
  let day = null; if (H.topic === 'msr112') { day = Math.round(+body.querySelector('#hubDay').value); if (!(day >= 1 && day <= 112)) return say(tr('Please choose a day from 1 to 112.')); H.day = day; }
  const r = await RPC('hub_submit', {p_url: url, p_name: name, p_topic: H.topic, p_lang: lang, p_dev: devId(), p_secret_hash: hash, p_day: day}); btn.disabled = false;
  if (r && r.ok) { const s = store('iy-hub-mine') || []; s.unshift(secret); store('iy-hub-mine', s.slice(0, 50)); Sound.bell(784, .06); toast(tr('Your reel is in the Social Hub 🎉'));
    H.filter = H.topic === 'msr112' ? 'msr112' : ''; H.idx = 0; H.view = 'watch'; H.reels = null; await load(true); return; }
  const E = {link: S('That does not look like an Instagram reel link.'), dup: S('This reel is already in the hub.'), limit: S('You can share up to 3 reels a day.'), name: S('Please use a simple name (no links or @).'), busy: S('The hub is very busy today. Please try again tomorrow.')};
  say(tr((r && E[r.error]) || S('Could not send. Please check your connection and try again.'))); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pan.hidden) close(); });
ACTIONS.hubWatch = () => open('watch');
ACTIONS.hubShare = () => open('share');
ACTIONS.hubMine = () => open('mine');
ACTIONS.hubGrow = () => open('grow');

/* ---------- near the hall ---------- */
const HS = {near: false};
window.__hubUI = (primary, sec) => { if (!HS.near) return null;
  return {primary: B_('📱 Watch reels', 'hubWatch'), sec: [B_('➕ Share your reel', 'hubShare'), B_('🚀 Grow your page', 'hubGrow'), B_('📂 My reels', 'hubMine'), ...(primary ? [primary] : [])], name: tr('Social Hub'), info: tr('Reels from meditators around the world')}; };
let swapT = 3, nightT = 0, night = false, hintT = 45;
window.__hubTick = (dt, t) => { const P = player.a.g.position, d = Math.hypot(P.x - HUB.x, P.z - HUB.z), n = d < NEAR && P.x > -1000 && P.x < 1000;
  if (n !== HS.near) { HS.near = n; refreshUI(); if (n) { store('iy-hub-seen', 1); load(); } }
  if ((hintT -= dt) <= 0) { hintT = 1e9; if (!store('iy-hub-seen') && !store('iy-hub-hint')) { store('iy-hub-hint', 1); toast(tr('New: the Social Hub, with reels from meditators. Find it in the places bar 📱')); } }
  NAME.visible = d > 9 && d < 150 && P.x > -1000 && P.x < 1000; if (NAME.visible) { drawName(); drawMsr(); }
  if (d > 130) return;
  if ((swapT -= dt) <= 0) { swapT = 2.5 + Math.random()*2; const s = SCR[Math.floor(Math.random()*SCR.length)]; s.i = (s.i + 1 + Math.floor(Math.random()*5)) % TEX.length; s.m.material.map = TEX[s.i]; s.m.material.needsUpdate = true; }
  if ((nightT -= dt) <= 0) { nightT = .5; const h = localHour(); night = h > 18.3 || h < 5.8; }
  GLOWS.forEach((g, i) => { g.visible = night || i === 2; g.material.opacity = (night ? .7 : .25) + .12*Math.sin(t*1.4 + i); });
  SCR.forEach((s, i) => { const k = .82 + .18*Math.sin(t*1.1 + i*.7); s.m.material.color.setRGB(k, k, k); });
};
TABS.push({label: 'Social Hub', x: HUB.x - 10, z: HUB.z + .5, yaw: -Math.PI/2 - .2, pitch: .18, dist: 8}); renderTabs();
window.__hub = {msrDay, HUB, H, open, close, load, LINK_RE, GM, pan, SCR};
})();

