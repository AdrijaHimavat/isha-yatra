/* ================= A calm screen: fewer buttons, fewer names, nothing on top of anything else =================
   - everything that is not needed all the time lives behind one "⋯" button
   - names over people show only close by, a few at a time, and never on top of each other
   - the little cards at the top left are one tidy stack; messages appear under it */
(() => { const T = __I18N_tidy__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
/* ---------- the "⋯" panel ---------- */
const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'moreBtn'; btn.className = 'chip glass iconbtn'; btn.textContent = '⋯'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'morePan');
document.querySelector('.right-col').appendChild(btn);
const pan = document.createElement('div'); pan.id = 'morePan'; pan.className = 'glass'; pan.hidden = true; $('#hud').appendChild(pan);
const ITEMS = [['tourChip', 'Guided tour'], ['aboutBtn', 'About this place'], ['jrChip', 'My Sadhana Journal'], ['saChip', 'My Sanctuary'], ['drPhChip', 'Photo mode'], ['acctChip', 'Account'], ['langSel2', 'Language'], ['fsBtn', 'Full screen'], ['donateBtn2', 'Support this game'], ['occChip', '']].map(([id, l]) => { let e = document.getElementById(id); if (e && id === 'langSel2') e = e.closest('label'); if (e) { pan.appendChild(e); e.classList.add('mo-it'); } return {e, l}; }).filter(o => o.e);
const names = () => { btn.setAttribute('aria-label', tr('More')); btn.title = tr('More'); for (const {e, l} of ITEMS) if (l) e.dataset.l = tr(l); };
const open = on => { if (on) names(); pan.hidden = !on; btn.setAttribute('aria-expanded', on); btn.classList.toggle('on', on); if (on) { const r = btn.getBoundingClientRect(); pan.style.top = Math.round(r.bottom + 8) + 'px'; } };
btn.addEventListener('click', e => { e.stopPropagation(); open(pan.hidden); });
pan.addEventListener('click', e => { if (e.target.closest('button')) setTimeout(() => open(false), 0); }); pan.addEventListener('change', () => { names(); open(false); });
document.addEventListener('pointerdown', e => { if (!pan.hidden && !e.target.closest('#morePan,#moreBtn')) open(false); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pan.hidden) open(false); }); names();

/* ---------- one stack at the top left ---------- */
const stack = $('#tlStack'); ['#snTrack', '#yTrack', '#drQ'].reverse().forEach(q => { const e = document.querySelector(q); if (e) stack.prepend(e); });
const ds = $('#dsChip'), coin = $('#coinChip'), toastEl = $('#toast'); let coins = null, coinT = 0;
function chips(){ const now = performance.now(), c = save.coins || 0; if (coins !== null && c !== coins) coinT = now + 6000; coins = c;   // coins show where you use them, and for a moment when they change
  const shop = zone === 'farm' || (nearStall && nearStall.id === 'vastra') || document.body.classList.contains('mg-near'); coin.classList.toggle('td-off', !(shop || now < coinT));
  let soon = ds.classList.contains('live'); try { const d = DS_T0 - Date.now(); soon = soon || (d < 90*60000 && d > -4*36e5); } catch (_) {} document.body.classList.toggle('td-nods', !soon);
}
function toastPos(){ const r = stack.getBoundingClientRect(); toastEl.style.top = Math.round(Math.max(62, r.height ? r.bottom + 10 : 62)) + 'px'; }

/* ---------- names over people and places ---------- */
const V = new THREE.Vector3(), W = new THREE.Vector3(), KIND = {mine: [1e3, 9], net: [15, 6], npc: [7.5, 3], friend: [11, 3]};
const shownUp = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
const PLACES = []; scene.traverse(o => { if (o.isSprite && o.userData.placeName) PLACES.push(o); });
let ownT = 0, pick = 0; const boxes = [];
function labels(dt){ if ((pick -= dt) <= 0) { pick = .15; boxes.length = 0; const pp = player.a.g.position, cand = [], hw = innerWidth/2, hh = innerHeight/2;
    for (let i = LABELS.length - 1; i >= 0; i--) { const s = LABELS[i]; if (!s.parent) { if (s.userData.had) LABELS.splice(i, 1); continue; } s.userData.had = 1; s.userData.want = 0; if (!shownUp(s)) continue;
      s.getWorldPosition(W); const k = s.userData.kind, d = Math.hypot(W.x - pp.x, W.z - pp.z); if (k === 'mine') { if (ownT < 6) s.userData.want = 1; continue; } if (d < KIND[k][0]) cand.push({s, k, d}); }
    for (const s of PLACES) { s.userData.want = 0; if (!shownUp(s)) continue; s.getWorldPosition(W); const d = Math.hypot(W.x - pp.x, W.z - pp.z); if (d < s.userData.placeName) cand.push({s, k: 'place', d: d + 4}); }
    cand.sort((a, b) => a.d - b.d); const n = {};
    for (const {s, k} of cand) { if (k !== 'place' && (n[k] = (n[k] || 0) + 1) > KIND[k][1]) continue; s.getWorldPosition(W); const dist = camera.position.distanceTo(W); if (dist < 4.5) continue; V.copy(W).project(camera); if (V.z > 1) continue;   // too close to the camera: it would fill the screen
      const f = camera.projectionMatrix.elements[5]*hh/dist, w = s.scale.x*f*.44, h = s.scale.y*f*.5, x = V.x*hw, y = V.y*hh, hit = boxes.some(b => Math.abs(b[0] - x) < b[2] + w && Math.abs(b[1] - y) < b[3] + h); if (hit) continue; boxes.push([x, y, w, h]); s.userData.want = 1; } }
  const q = Math.min(1, dt*7); for (const L of [LABELS, PLACES]) for (const s of L) { const m = s.material, w = s.userData.want || 0; if (Math.abs(m.opacity - w) < .01 && m.visible === w > 0) continue; m.opacity += (w - m.opacity)*q; if (Math.abs(w - m.opacity) < .02) m.opacity = w; m.visible = m.opacity > .02; } }

let slow = 0;
window.__tidyTick = dt => { if (!started) return; if (!player.sitting) ownT += dt; labels(dt); if ((slow -= dt) <= 0) { slow = .3; chips(); } if (!toastEl.classList.contains('hide')) toastPos(); };
window.__tidy = {open, get labels(){ return LABELS; }, PLACES};
})();
