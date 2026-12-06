/* ================= v58: a tidy places menu (Sacred · Ashram · Play) and "Late for Sadhana?", a pixel platformer in the Social Hub ================= */
(() => { const T = __I18N_arcade__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (_) { return null; } };

/* ================= 1. the places menu ================= */
TABS.push({label: 'Late for Sadhana?', game: 'lfs'});
const CATS = [['sacred', '🛕', S('Sacred')], ['ashram', '🏡', S('Ashram')], ['play', '🎮', S('Play')]];
const CAT_OF = {Adiyogi: 'sacred', Dhyanalinga: 'sacred', Bhairavi: 'sacred', Nandi: 'sacred', Suryakund: 'sacred', Chandrakund: 'sacred', 'Naga Shrine': 'sacred', Kalabhairava: 'sacred',
  'Akshaya Kitchen': 'play', 'Social Hub': 'play', 'Late for Sadhana?': 'play', 'Velliangiri Yatra': 'play', 'Bullock cart': 'play', 'Rapid Fire': 'play'};
const ICON = {Adiyogi: '🔱', Dhyanalinga: '🕉️', Bhairavi: '🔥', Nandi: '🐂', Suryakund: '☀️', Chandrakund: '🌙', 'Naga Shrine': '🐍', Kalabhairava: '🪔', Entrance: '🚪', 'Upa Yoga Hall': '🧘',
  'Bhiksha Hall': '🍛', Gaushala: '🐄', 'Kalari Ground': '🥋', 'Save Soil Farm': '🌱', 'Tree of Humanity': '🌳', 'Mango Garden': '🥭', 'Akshaya Kitchen': '🍲', 'Social Hub': '📱',
  'Late for Sadhana?': '⏰', 'Velliangiri Yatra': '⛰️', 'Bullock cart': '🛞', 'Rapid Fire': '⚡'};
const PM = {cat: null};
const tabsEl = $('#tabs'); tabsEl.classList.add('pm');
renderTabs = function(){
  const tiles = TABS.map((t, i) => { const c = CAT_OF[t.label] || 'ashram'; return `<button type="button" class="pm-tile" data-tab="${i}" data-c="${c}"${PM.cat === c ? '' : ' hidden'}><span class="pm-ic" aria-hidden="true">${ICON[t.label] || '📍'}</span><span class="pm-nm">${esc(tr(t.label))}</span></button>`; }).join('');
  const cur = CATS.find(c => c[0] === PM.cat);
  tabsEl.innerHTML = `<div class="pm-bar" role="tablist">${CATS.map(([k, ic, l]) => `<button type="button" class="pm-cat${PM.cat === k ? ' on' : ''}" data-cat="${k}" aria-expanded="${PM.cat === k}"><span aria-hidden="true">${ic}</span> ${esc(tr(l))}</button>`).join('')}</div>
    <div class="pm-sheet"${PM.cat ? '' : ' hidden'} role="dialog" aria-label="${esc(cur ? tr(cur[2]) : '')}"><div class="pm-h"><b>${cur ? cur[1] + ' ' + esc(tr(cur[2])) : ''}</b><button type="button" class="pm-x" data-cat="close" aria-label="${esc(tr('Close'))}">✕</button></div><div class="pm-grid">${tiles}</div></div>`;
  const tn = tabsEl.querySelector('[data-tab="3"]'); if (tn) tn.classList.toggle('toh-new', !store('iy-tree-seen'));
  if (PM.cat) { const sh = tabsEl.querySelector('.pm-sheet'), r = tabsEl.getBoundingClientRect(); sh.style.bottom = Math.max(8, innerHeight - r.top + 8) + 'px'; } };
renderTabs();
const pmClose = () => { if (PM.cat) { PM.cat = null; renderTabs(); } };
tabsEl.addEventListener('click', e => {
  const c = e.target.closest('[data-cat]'); if (c) { e.stopPropagation(); PM.cat = c.dataset.cat === 'close' || PM.cat === c.dataset.cat ? null : c.dataset.cat; renderTabs(); const f = tabsEl.querySelector('.pm-tile:not([hidden])'); f && f.focus({preventScroll: true}); return; }
  const b = e.target.closest('[data-tab]'); if (!b) return; const t = TABS[+b.dataset.tab];
  if (t && t.game) { e.stopPropagation(); pmClose(); if (t.game === 'lfs') return LFS.open(); const g = window.__games && __games[t.game]; return g && g(); }
  setTimeout(pmClose, 0); }, true);
document.addEventListener('pointerdown', e => { if (PM.cat && !e.target.closest('#tabs')) pmClose(); }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && PM.cat) pmClose(); });
addEventListener('resize', () => { if (PM.cat) renderTabs(); });

/* ================= 2. "Late for Sadhana?" v2 — 16-bit pixel look, power-ups, moving parts, a cart ride, a rating ================= */
const TS = 16, ROWS = 9, VH = 144, GRAV = 920, JUMP = 352, DJUMP = 300, RUN = 94, BIKE = 140;
const MIN_S = 1.55;   // real seconds per game minute: 4:50 → 5:30 is 40 minutes
const R_ = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g); return c; };
function pline(g, c, x0, y0, x1, y1, w){ g.fillStyle = c; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0)*i/n), Math.round(y0 + (y1 - y0)*i/n), w, w); }
/* ---------- the hero: 16×24, drawn from parts (outfit, hair by gender, 6-frame run) ---------- */
const OUT = {p: ['#5b7bd5', '#3f5fb8', '#a9bdf2'], w: ['#f6f2e8', '#cfc8b6', '#ffffff']};
function heroSpr(o, frame, fem, mat){
  return mk(16, 24, g => { const [c, d, l] = OUT[o], skin = '#c98a5e', skD = '#a86c44', hair = '#2b1a12', k = '#2a1d2e';
    let legs, arm, bob = 0, ny = 0;
    if (frame === 'jump') { legs = [[7, 16, 5, 20, 4, 21], [9, 16, 11, 19, 12, 18]]; arm = [[6, 10, 3, 6], [10, 10, 13, 7]]; }
    else if (frame === 'fall') { legs = [[7, 16, 6, 22, 5, 23], [9, 16, 10, 22, 11, 23]]; arm = [[6, 10, 3, 8], [10, 10, 13, 8]]; }
    else if (frame === 'nam') { legs = [[7, 16, 7, 22, 6, 23], [9, 16, 9, 22, 10, 23]]; arm = [[7, 10, 8, 8], [9, 10, 8, 8]]; }
    else if (frame === 'sit') { legs = [[7, 18, 4, 21, 3, 21], [9, 18, 12, 21, 13, 21]]; arm = [[7, 11, 8, 13], [9, 11, 8, 13]]; ny = 3; }
    else if (frame === 'idle') { legs = [[7, 16, 7, 22, 6, 23], [9, 16, 9, 22, 10, 23]]; arm = [[6, 10, 6, 14], [10, 10, 10, 14]]; }
    else { const p = (+frame)/6*Math.PI*2, s = Math.sin(p); bob = Math.abs(Math.cos(p)) > .7 ? 0 : 1;
      legs = [[7, 16, 8 + Math.round(s*3), 22 - (s > .3 ? 1 : 0), 8 + Math.round(s*4), 23 - (s > .3 ? 1 : 0)], [9, 16, 8 - Math.round(s*3), 22 - (s < -.3 ? 1 : 0), 8 - Math.round(s*4), 23 - (s < -.3 ? 1 : 0)]];
      arm = [[7, 10, 7 - Math.round(s*3), 14], [9, 10, 9 + Math.round(s*3), 14]]; }
    const Y = (v) => v + bob + ny;
    // back leg, back arm
    pline(g, d, legs[1][0], Y(legs[1][1]), legs[1][2], Y(legs[1][3]), 2); R_(g, k, legs[1][4] - 1, Y(legs[1][5]), 3, 1);
    pline(g, skD, arm[1][0], Y(arm[1][1]), arm[1][2], Y(arm[1][3]), 2);
    if (mat) { pline(g, '#c0392b', 3, Y(8), 6, Y(17), 3); pline(g, '#8e2a20', 3, Y(8), 4, Y(10), 2); R_(g, '#ffd35c', 4, Y(12), 2, 1); }
    // torso
    R_(g, c, 5, Y(9), 7, 8); R_(g, d, 5, Y(9), 2, 8); R_(g, l, 10, Y(10), 1, 5);
    if (o === 'p') for (let yy = 10; yy < 17; yy += 2) R_(g, l, 6, Y(yy), 6, 1);
    else { R_(g, '#e8892e', 6, Y(9), 5, 1); R_(g, '#e8892e', 10, Y(9), 1, 5); }   // a saffron shawl edge on white
    // front leg
    pline(g, c, legs[0][0], Y(legs[0][1]), legs[0][2], Y(legs[0][3]), 2); R_(g, k, legs[0][4] - 1, Y(legs[0][5]), 3, 1);
    // head
    R_(g, skin, 5, Y(2), 7, 7); R_(g, skD, 5, Y(6), 2, 3); R_(g, skD, 7, Y(8), 4, 1);
    R_(g, hair, 5, Y(1), 7, 2); R_(g, hair, 4, Y(2), 2, 4);
    if (fem) { R_(g, hair, 2, Y(2), 3, 3); R_(g, '#ffd35c', 3, Y(2), 1, 1); } else R_(g, hair, 11, Y(1), 1, 1);
    R_(g, k, 10, Y(4), 1, 2); R_(g, '#e8796e', 10, Y(7), 1, 1); R_(g, '#c0392b', 8, Y(3), 1, 1);
    // front arm
    pline(g, skin, arm[0][0], Y(arm[0][1]), arm[0][2], Y(arm[0][3]), 2); });
}
const HERO = {}; const FEM = () => save.gender !== 'm';
function heroSet(){ const f = FEM(); for (const o of ['p', 'w']) for (const m of [0, 1]) { for (let i = 0; i < 6; i++) HERO[o + m + i] = heroSpr(o, i, f, m); for (const k of ['idle', 'jump', 'fall', 'nam', 'sit']) HERO[o + m + k] = heroSpr(o, k, f, m); }
  HERO.w_r1 = HERO.w01; }
heroSet();
/* ---------- small sprites ---------- */
const COIN = [0, 1, 2, 3].map(f => mk(10, 10, g => { const w = [8, 6, 2, 6][f], x = 5 - w/2; R_(g, '#c99a2e', x, 1, w, 8); R_(g, '#f2c14e', x + (w > 2 ? 1 : 0), 1, Math.max(1, w - 2), 8); if (w > 2) { R_(g, '#fff3b0', x + 1, 2, 1, 3); R_(g, '#c99a2e', 4, 3, 2, 4); } }));
const GLOTUS = mk(14, 12, g => { R_(g, '#c99a2e', 2, 9, 10, 2); [[6, 1, 2, 8], [3, 4, 3, 5], [8, 4, 3, 5], [1, 7, 2, 3], [11, 7, 2, 3]].forEach(([x, y, w, h]) => { R_(g, '#ffd35c', x, y, w, h); R_(g, '#fff3b0', x, y, 1, 2); }); });
const ICONS = {
  bike: mk(14, 10, g => { g.strokeStyle = '#2a1d2e'; g.lineWidth = 1.5; [[3, 7], [11, 7]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.stroke(); }); pline(g, '#c0392b', 3, 7, 6, 3, 1); pline(g, '#c0392b', 6, 3, 10, 3, 1); pline(g, '#c0392b', 10, 3, 11, 7, 1); pline(g, '#c0392b', 6, 3, 7, 7, 1); R_(g, '#2a1d2e', 9, 1, 3, 1); }),
  mango: mk(10, 10, g => { R_(g, '#f2a52c', 2, 2, 6, 7); R_(g, '#e0662c', 2, 6, 6, 3); R_(g, '#fff3b0', 3, 3, 1, 2); R_(g, '#5f8a3a', 5, 0, 1, 2); R_(g, '#7aa84a', 6, 0, 3, 1); }),
  diya: mk(10, 10, g => { R_(g, '#b8642e', 1, 6, 8, 3); R_(g, '#8a4a20', 2, 8, 6, 1); R_(g, '#ffd35c', 4, 2, 2, 4); R_(g, '#fff3b0', 4, 3, 1, 2); R_(g, '#ff7a2a', 5, 1, 1, 2); }),
  beads: mk(10, 10, g => { for (let i = 0; i < 10; i++) { const a = i/10*Math.PI*2; R_(g, i % 3 ? '#8a3a20' : '#c0632e', Math.round(4 + Math.cos(a)*3.5), Math.round(4 + Math.sin(a)*3.5), 2, 2); } R_(g, '#ffd35c', 4, 8, 2, 2); }),
  umbrella: mk(10, 10, g => { R_(g, '#3f7fd8', 1, 2, 8, 3); R_(g, '#6aa8ff', 2, 1, 6, 1); R_(g, '#2a5fa8', 1, 4, 8, 1); R_(g, '#3a2a1a', 5, 4, 1, 5); R_(g, '#3a2a1a', 3, 8, 2, 1); }),
  chai: mk(10, 10, g => { R_(g, '#e6d2b0', 2, 4, 6, 5); R_(g, '#b89a6a', 2, 4, 1, 5); R_(g, '#c27a3a', 3, 4, 4, 1); R_(g, '#e6d2b0', 8, 5, 1, 2); R_(g, '#fff', 3, 1, 1, 2); R_(g, '#fff', 6, 0, 1, 2); })};
const DOG = mk(22, 11, g => { const n = '#a87a4e', N = '#7a5234', e = '#2a1d2e'; R_(g, n, 3, 5, 15, 5); R_(g, N, 3, 8, 15, 2); R_(g, n, 15, 2, 6, 6); R_(g, N, 16, 1, 2, 2); R_(g, N, 19, 1, 2, 2); R_(g, e, 20, 5, 1, 1); R_(g, e, 17, 4, 2, 1); R_(g, N, 0, 6, 4, 2); R_(g, '#c99a6e', 6, 6, 6, 1); });
const COW = mk(30, 17, g => { const w = '#f6f2e8', W = '#cfc8b6', k = '#4a3a3a'; R_(g, w, 2, 6, 22, 9); R_(g, W, 2, 12, 22, 3); R_(g, k, 6, 8, 5, 3); R_(g, k, 15, 7, 4, 4); R_(g, w, 21, 3, 8, 8); R_(g, W, 21, 8, 8, 3); R_(g, '#e8b0a0', 26, 8, 3, 3); R_(g, k, 25, 5, 1, 1);
  R_(g, '#d8c49a', 22, 0, 1, 3); R_(g, '#d8c49a', 27, 0, 1, 3); R_(g, '#c0392b', 23, 11, 4, 1); R_(g, W, 1, 15, 4, 2); R_(g, W, 18, 15, 4, 2); });
const MONKEY = [0, 1].map(f => mk(12, 13, g => { const n = '#8a5a36', f2 = '#e8c49a', k = '#2a1d2e'; R_(g, n, 2, 5, 8, 6); R_(g, n, 3, 0, 6, 6); R_(g, f2, 4, 2, 4, 4); R_(g, k, 5, 3, 1, 1); R_(g, k, 7, 3, 1, 1); R_(g, n, 1, 1, 2, 2); R_(g, n, 9, 1, 2, 2);
  R_(g, n, f ? 0 : 1, f ? 4 : 7, 2, 4); R_(g, n, 10, 7, 2, 4); R_(g, n, 3, 11, 2, 2); R_(g, n, 7, 11, 2, 2); pline(g, n, 10, 10, 12, 12, 1); }));
const PEACOCK = [0, 1].map(f => mk(24, 14, g => { R_(g, '#1f6f8a', 14, 4, 6, 5); R_(g, '#2a9ac0', 18, 1, 3, 4); R_(g, '#ffd35c', 21, 2, 2, 1); R_(g, '#1a1a1a', 19, 2, 1, 1);
  for (let i = 0; i < 5; i++) { R_(g, '#2f8a4a', 1 + i*3, 6 + (i % 2), 3, 4); R_(g, '#ffd35c', 2 + i*3, 7 + (i % 2), 1, 1); R_(g, '#1f4aa8', 2 + i*3, 8 + (i % 2), 1, 1); }
  R_(g, '#2a9ac0', 13, f ? 0 : 7, 6, 3); }));
const PEEL = mk(10, 5, g => { R_(g, '#f2d23c', 1, 2, 8, 2); R_(g, '#c9a82e', 0, 3, 2, 2); R_(g, '#c9a82e', 8, 3, 2, 2); R_(g, '#7a5a20', 4, 1, 2, 1); });
const COCO = mk(8, 8, g => { R_(g, '#6b4428', 1, 1, 6, 6); R_(g, '#8a5a36', 2, 1, 3, 2); R_(g, '#3a2418', 3, 4, 2, 2); });
const LOG = mk(40, 8, g => { R_(g, '#8a5a30', 0, 1, 40, 6); R_(g, '#b07a44', 0, 1, 40, 2); R_(g, '#6b4428', 0, 6, 40, 1); R_(g, '#c99a5e', 0, 1, 3, 6); R_(g, '#a87a4e', 1, 3, 1, 2); for (let x = 8; x < 40; x += 9) R_(g, '#6b4428', x, 3, 4, 1); });
const CART = mk(48, 30, g => { const w = '#8a5a30', W = '#b07a44';
  R_(g, '#c0392b', 0, 2, 26, 3); R_(g, '#e8892e', 0, 5, 26, 1); for (let x = 1; x < 26; x += 4) R_(g, '#ffd35c', x, 6, 2, 1); R_(g, w, 1, 6, 2, 12); R_(g, w, 23, 6, 2, 12); R_(g, W, 0, 17, 28, 4); R_(g, w, 0, 20, 28, 1);
  g.strokeStyle = '#4a3020'; g.lineWidth = 2; g.beginPath(); g.arc(13, 24, 5, 0, 7); g.stroke(); R_(g, '#4a3020', 12, 19, 2, 10); R_(g, '#4a3020', 8, 23, 10, 2); pline(g, '#6b4428', 27, 18, 33, 14, 1);
  const b = '#e9e4da', B = '#bdb5a6', k = '#3a3030';
  R_(g, b, 30, 12, 13, 8); R_(g, B, 30, 18, 13, 2); R_(g, b, 32, 9, 5, 4); R_(g, B, 32, 9, 5, 1);
  R_(g, b, 41, 9, 6, 6); R_(g, B, 41, 13, 6, 2); R_(g, '#d8a890', 45, 13, 2, 2); R_(g, k, 44, 10, 1, 1); R_(g, '#c9b48a', 41, 6, 1, 3); R_(g, '#c9b48a', 46, 6, 1, 3); R_(g, '#c9b48a', 40, 6, 1, 1); R_(g, '#c9b48a', 47, 6, 1, 1);
  R_(g, '#c0392b', 40, 15, 4, 1); R_(g, '#ffd35c', 41, 16, 1, 1); R_(g, B, 31, 20, 2, 6); R_(g, B, 34, 20, 2, 6); R_(g, B, 38, 20, 2, 6); R_(g, B, 41, 20, 2, 6); R_(g, k, 31, 26, 2, 1); R_(g, k, 34, 26, 2, 1); R_(g, k, 38, 26, 2, 1); R_(g, k, 41, 26, 2, 1);
  pline(g, B, 30, 13, 28, 18, 1); });
/* ---------- tiles (with a few variants) ---------- */
const TILE = {};
for (let v = 0; v < 3; v++) TILE['top' + v] = mk(16, 16, g => { R_(g, '#9a5a32', 0, 0, 16, 16); R_(g, '#c4703e', 0, 3, 16, 6); R_(g, '#d98a4e', 0, 3, 16, 1); R_(g, '#5f8a3a', 0, 0, 16, 3); R_(g, '#86b84e', 0, 0, 16, 1);
  for (let i = v; i < 16; i += 4) R_(g, '#4a7a2a', i, 3, 1, 1); R_(g, '#7a4426', 2 + v*3, 11, 3, 2); R_(g, '#b8603a', 9 - v, 13, 2, 1); if (v === 1) { R_(g, '#ffb02e', 4, 0, 1, 1); R_(g, '#ff7a2a', 11, 0, 1, 1); } if (v === 2) R_(g, '#a8a090', 10, 6, 3, 2); });
TILE.body = mk(16, 16, g => { R_(g, '#8a4e2c', 0, 0, 16, 16); R_(g, '#7a4426', 2, 3, 3, 2); R_(g, '#7a4426', 10, 9, 3, 2); R_(g, '#a35e36', 6, 13, 2, 1); R_(g, '#a35e36', 13, 4, 1, 1); });
TILE.stone = mk(16, 16, g => { R_(g, '#b8ad98', 0, 0, 16, 16); R_(g, '#d8cfba', 0, 0, 16, 2); R_(g, '#8a806c', 0, 14, 16, 2); R_(g, '#8a806c', 7, 2, 1, 12); R_(g, '#a89e88', 2, 6, 3, 3); R_(g, '#a89e88', 10, 8, 4, 2); });
TILE.plank = mk(16, 6, g => { R_(g, '#b07a44', 0, 0, 16, 6); R_(g, '#8a5a30', 0, 5, 16, 1); R_(g, '#8a5a30', 7, 0, 1, 6); R_(g, '#d9a668', 0, 0, 16, 1); });
TILE.crack = mk(16, 6, g => { R_(g, '#a8784a', 0, 0, 16, 6); R_(g, '#6b4428', 3, 0, 1, 4); R_(g, '#6b4428', 4, 3, 3, 1); R_(g, '#6b4428', 11, 1, 1, 5); R_(g, '#c99a5e', 0, 0, 16, 1); });
TILE.cloud = mk(16, 8, g => { R_(g, '#f4f0ff', 1, 2, 14, 5); R_(g, '#ffffff', 3, 0, 8, 3); R_(g, '#d6d0ee', 1, 6, 14, 2); });
TILE.lotus = mk(16, 16, g => { R_(g, '#d8c49a', 0, 0, 16, 16); R_(g, '#a88a5a', 0, 15, 16, 1); R_(g, '#a88a5a', 15, 0, 1, 16); R_(g, '#f4e7c8', 0, 0, 16, 1); R_(g, '#f4e7c8', 0, 0, 1, 16);
  R_(g, '#e8892e', 7, 3, 2, 7); R_(g, '#ffb02e', 7, 3, 1, 3); R_(g, '#e8892e', 5, 6, 2, 4); R_(g, '#e8892e', 9, 6, 2, 4); R_(g, '#e8892e', 3, 8, 2, 2); R_(g, '#e8892e', 11, 8, 2, 2); R_(g, '#c0392b', 4, 11, 8, 1); R_(g, '#c0392b', 3, 12, 10, 1); });
TILE.wet = mk(16, 16, g => { R_(g, '#7f8a96', 0, 0, 16, 16); R_(g, '#a9b8c8', 0, 0, 16, 2); R_(g, '#5c6672', 0, 14, 16, 2); R_(g, '#5c6672', 7, 2, 1, 12); R_(g, '#cfe6ff', 2, 3, 4, 1); R_(g, '#cfe6ff', 10, 6, 3, 1); R_(g, '#9fb2c6', 3, 8, 2, 3); });
const FROG = [0, 1].map(f => mk(12, 9, g => { R_(g, '#3f8f2f', 2, 3, 8, 5); R_(g, '#5fb84a', 3, 3, 6, 2); R_(g, '#3f8f2f', 2, 1, 3, 3); R_(g, '#3f8f2f', 7, 1, 3, 3); R_(g, '#fff', 3, 1, 1, 1); R_(g, '#fff', 8, 1, 1, 1); R_(g, '#1a1a1a', 3, 2, 1, 1); R_(g, '#1a1a1a', 8, 2, 1, 1);
  if (f) { R_(g, '#2f6f22', 0, 6, 3, 2); R_(g, '#2f6f22', 9, 6, 3, 2); } else { R_(g, '#2f6f22', 1, 7, 2, 2); R_(g, '#2f6f22', 9, 7, 2, 2); } }));
TILE.used = mk(16, 16, g => { R_(g, '#9a8a6a', 0, 0, 16, 16); R_(g, '#7a6a4e', 0, 15, 16, 1); R_(g, '#7a6a4e', 15, 0, 1, 16); R_(g, '#b8a888', 0, 0, 16, 1); R_(g, '#b8a888', 0, 0, 1, 16); R_(g, '#8a7a5a', 6, 6, 4, 4); });
/* ---------- the level ---------- */
// tiles: 1 ground top, 2 ground body, 3 plank, 4 lotus block, 5 used, 6 stone, 7 crumbling plank, 8 cloud
const LW = 262, FIN = 249*TS;
let MAP, BLK, ENT, STN, DECO, MOV, CART_E, LV = 1;
// levels open day by day (the 30-day calendar in drops.js); level 1 is always open
const LVS = [[1, '🌅', S('Dawn run')], [2, '🌧️', S('Rainy morning')]];
const lvOpen = n => n === 1 || !!(window.__dropOpen && __dropOpen('lfs' + n));
const set = (x, y, v) => { if (x >= 0 && x < LW && y >= 0 && y < ROWS) MAP[y*LW + x] = v; };
function build(){
  MAP = new Uint8Array(LW*ROWS); BLK = {}; ENT = []; STN = []; DECO = []; MOV = []; CART_E = null;
  const ground = (a, b) => { for (let x = a; x <= b; x++) { set(x, 7, 1); set(x, 8, 2); } };
  const row = (a, b, y, v) => { for (let x = a; x <= b; x++) set(x, y, v); };
  const block = (x, y, kind) => { set(x, y, 4); BLK[x + ',' + y] = kind; };
  const coins = (a, b, y, arc) => { for (let x = a; x <= b; x++) { const k = (x - a)/Math.max(1, b - a), yy = arc ? y - Math.sin(k*Math.PI)*arc : y; ENT.push({t: 'coin', x: x*TS + 3, y: yy*TS + 3, w: 10, h: 10}); } };
  const ob = (t, x, ex) => ENT.push(Object.assign({t, x: x*TS, y: 0, w: 0, h: 0, ph: Math.random()*6}, ex || {}));
  // level 2: a rainy morning — wide puddles, slippery wet stones, leaky roofs, frogs, and umbrellas
  const level2 = () => {
    ground(0, 34); ground(38, 66); ground(70, 92);
    DECO.push({t: 'cottage', x: 1*TS});
    coins(6, 10, 5, 1); block(9, 3, 'umbrella'); ob('puddle', 13, {w: 36}); STN.push({k: 'shower', x: 20*TS, done: false});
    row(23, 27, 4, 9); coins(23, 27, 3); ob('frog', 29); block(32, 4, 'coin'); block(33, 4, 'beads'); coins(35, 37, 5, 1.5);
    ob('drip', 41); ob('puddle', 44); ob('dog', 47); row(50, 53, 4, 9); coins(50, 53, 3);
    row(55, 57, 2, 8); row(59, 61, 1, 8); ENT.push({t: 'glotus', x: 60*TS + 1, y: 0*TS + 2, w: 14, h: 12}); coins(55, 57, 1);   // golden lotus 1: above the rain clouds
    STN.push({k: 'brush', x: 63*TS, done: false}); MOV.push({x: 67*TS, y: 6*TS + 6, w: 40, h: 8, x0: 66.6*TS, x1: 68.6*TS, sp: 26, dir: 1}); coins(67, 69, 4, 1);
    ob('frog', 74); row(77, 80, 4, 9); block(78, 1, 'mango'); ob('cow', 86); ENT.push({t: 'glotus', x: 87*TS + 1, y: 3*TS, w: 14, h: 12});   // golden lotus 2: above the cow
    MOV.push({x: 94*TS, y: 6*TS + 6, w: 40, h: 8, x0: 93.6*TS, x1: 97*TS, sp: 38, dir: 1}); coins(94, 99, 4, 1);
    ground(101, 140); STN.push({k: 'clothes', x: 106*TS, done: false}); ob('frog', 111); block(115, 4, 'umbrella'); block(116, 4, 'coin5');
    row(120, 123, 5, 7); row(124, 127, 3, 7); coins(124, 127, 2); ob('drip', 131); ob('puddle', 134, {w: 36}); coins(129, 139, 5, 1);
    ground(143, 172); row(141, 142, 6, 3); STN.push({k: 'mat', x: 148*TS, done: false}); block(152, 4, 'chai'); block(153, 4, 'coin'); ob('frog', 157); ob('dog', 162);
    row(165, 167, 4, 9); ENT.push({t: 'glotus', x: 166*TS + 1, y: 2*TS + 2, w: 14, h: 12}); block(170, 4, 'bike');   // golden lotus 3: on the wet ledge
    ground(175, 262); CART_E = {x: 176*TS, y: 7*TS - 30, w: 48, h: 30, x0: 176*TS, x1: 212*TS, on: false, done: false};
    for (let i = 0; i < 14; i++) ENT.push({t: 'coin', x: (180 + i*2.4)*TS, y: (2 + (i % 3))*TS, w: 10, h: 10});
    ob('peacock', 220); ob('frog', 225); block(229, 4, 'coin5'); block(230, 4, 'umbrella'); ob('puddle', 234, {w: 36}); coins(238, 245, 5, 1);
    DECO.push({t: 'lamp', x: 232}, {t: 'lamp', x: 238}, {t: 'lamp', x: 244}, {t: 'crowd', x: 246*TS}, {t: 'adiyogi', x: 253*TS});
  };
  if (LV === 2) level2(); else {
  // part 1: cottage → bath area
  ground(0, 39); ground(42, 72); ground(75, 92);
  DECO.push({t: 'cottage', x: 1*TS});
  coins(7, 11, 5, 1); block(10, 3, 'coin5'); ob('puddle', 17); STN.push({k: 'shower', x: 22*TS, done: false});
  row(27, 30, 5, 3); coins(27, 30, 4); block(33, 4, 'bike'); block(34, 4, 'coin'); ob('dog', 37);
  coins(40, 41, 5); ob('palm', 46); block(50, 4, 'coin'); block(51, 4, 'beads'); block(52, 4, 'coin');
  row(53, 55, 2, 8); row(57, 59, 1, 8); ENT.push({t: 'glotus', x: 58*TS + 1, y: 0*TS + 2, w: 14, h: 12}); coins(53, 55, 1);   // golden lotus 1: above the clouds
  STN.push({k: 'brush', x: 62*TS, done: false}); ob('sprinkler', 67); coins(64, 70, 5, 1.5);
  // part 2: wardrobe and gardens
  row(80, 83, 4, 6); block(81, 1, 'mango'); ob('cow', 86); ENT.push({t: 'glotus', x: 87*TS + 1, y: 3*TS, w: 14, h: 12});   // golden lotus 2: above the cow
  // the water channel with floating logs (93–100)
  MOV.push({x: 94*TS, y: 6*TS + 6, w: 40, h: 8, x0: 93.6*TS, x1: 97*TS, sp: 34, dir: 1}); coins(94, 99, 4, 1);
  ground(101, 140); STN.push({k: 'clothes', x: 106*TS, done: false}); ob('monkey', 112); block(116, 4, 'diya'); block(117, 4, 'coin5');
  row(121, 124, 5, 7); row(125, 128, 3, 7); coins(125, 128, 2); ob('puddle', 132); ob('sprinkler', 136); coins(130, 139, 5, 1);
  // part 3: the ashram road
  ground(143, 172); row(141, 142, 6, 3); STN.push({k: 'mat', x: 148*TS, done: false}); block(152, 4, 'chai'); block(153, 4, 'coin'); ob('palm', 157); ob('dog', 162);
  row(165, 167, 4, 6); ENT.push({t: 'glotus', x: 166*TS + 1, y: 2*TS + 2, w: 14, h: 12}); block(170, 4, 'bike');   // golden lotus 3: on the stone ledge
  ground(175, 262); CART_E = {x: 176*TS, y: 7*TS - 30, w: 48, h: 30, x0: 176*TS, x1: 212*TS, on: false, done: false};
  for (let i = 0; i < 14; i++) ENT.push({t: 'coin', x: (180 + i*2.4)*TS, y: (2 + (i % 3))*TS, w: 10, h: 10});
  ob('peacock', 220); ob('monkey', 225); block(229, 4, 'coin5'); block(230, 4, 'mango'); ob('cow', 234); coins(238, 245, 5, 1);
  DECO.push({t: 'lamp', x: 232}, {t: 'lamp', x: 238}, {t: 'lamp', x: 244}, {t: 'crowd', x: 246*TS}, {t: 'adiyogi', x: 253*TS});
  }
  for (const e of ENT) {
    if (e.t === 'puddle') { e.w = e.w || 20; e.h = 3; e.y = 7*TS - 3; }
    if (e.t === 'frog') { e.w = 10; e.h = 8; e.y = 7*TS - 8; e.vy = 0; e.base = e.y; e.bt = 0; }
    if (e.t === 'drip') { e.x += 5; e.w = 5; e.h = 6; e.y = 3*TS; }
    if (e.t === 'dog') { e.w = 20; e.h = 9; e.y = 7*TS - 9; }
    if (e.t === 'cow') { e.w = 26; e.h = 14; e.y = 7*TS - 14; }
    if (e.t === 'monkey') { e.w = 12; e.h = 13; e.y = 7*TS - 13; e.vy = 0; e.base = e.y; e.thrown = false; }
    if (e.t === 'palm') { e.w = 0; e.h = 0; e.y = 0; e.drop = false; }
    if (e.t === 'sprinkler') { e.w = 34; e.h = 20; e.x -= 9; e.y = 7*TS - 20; }
    if (e.t === 'peacock') { e.w = 22; e.h = 11; e.y = 7*TS - 28; e.fly = false; } }
}
const tileAt = (tx, ty) => tx < 0 || tx >= LW || ty < 0 || ty >= ROWS ? 0 : MAP[ty*LW + tx];
const solid = (tx, ty) => { if (tx < 0 || tx >= LW) return true; const v = tileAt(tx, ty); return v === 1 || v === 2 || v === 4 || v === 5 || v === 6 || v === 9; };
const oneway = (tx, ty) => { const v = tileAt(tx, ty); return v === 3 || v === 7 || v === 8; };
/* ---------- overlay, HUD and controls ---------- */
const ov = document.createElement('div'); ov.id = 'lfs'; ov.hidden = true;
ov.innerHTML = `<div class="lfs-top"><span class="lfs-clock" id="lfsClock">4:50</span><span class="lfs-coins">🪙 <b id="lfsCoins">0</b></span><span class="lfs-lot" id="lfsLot"></span><span class="lfs-pw" id="lfsPw"></span><span class="lfs-steps" id="lfsSteps"></span><button type="button" class="lfs-x" data-lfs="close" aria-label="Close">✕</button></div>
  <div class="lfs-stage"><canvas id="lfsCv" width="256" height="144"></canvas><div class="lfs-say" id="lfsSay" hidden></div><div class="lfs-hurry" id="lfsHurry" hidden></div><div class="lfs-card" id="lfsCard" hidden></div></div>
  <div class="lfs-pad"><div class="lfs-lr"><button type="button" class="lfs-b" data-k="L" aria-label="Left">◀</button><button type="button" class="lfs-b" data-k="R" aria-label="Right">▶</button></div><button type="button" class="lfs-b lfs-j" data-k="J" aria-label="Jump">⤒</button></div>`;
document.body.appendChild(ov);
const cv = ov.querySelector('#lfsCv'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
const card = ov.querySelector('#lfsCard');
const STEPS = [['shower', '🚿', S('Shower')], ['brush', '🪥', S('Brush teeth')], ['clothes', '👕', S('Sadhana clothes')], ['mat', '🧘', S('Yoga mat')]];
const PWI = {bike: ['🚲', 10], magnet: ['🥭', 8], dj: ['📿', 10], umb: ['☂️', 12]};
const G_ = {st: 'title', t: 0, clock: 0, coins: 0, score: 0, lotus: 0, combo: 0, comboT: 0, hero: null, cam: 0, camY: 0, VW: 256, VHc: 144, OFFY: 0, pops: [], parts: [], freeze: 0, freezeK: null,
  pw: {bike: 0, magnet: 0, dj: 0, umb: 0, shield: false}, keys: {L: false, R: false, J: false}, jumpBuf: 0, coyote: 0, djUsed: false, last: 0, music: 0, note: 0, raf: 0, fast: 1, shake: 0, stop: 0, hurried: false, hits: 0, fin: 0, tick: 0};
function fit(){ const W = innerWidth, top = ov.querySelector('.lfs-top').offsetHeight, pad = ov.querySelector('.lfs-pad').offsetHeight, avH = innerHeight - top - pad - 16, avW = W - 16;
  const aspect = Math.max(160/144, Math.min(256/144, avW/avH)); G_.VW = Math.round(144*aspect);
  G_.VHc = aspect <= 160/144 + .001 ? Math.max(VH, Math.min(240, Math.round(G_.VW*avH/avW))) : VH; G_.OFFY = G_.VHc - VH;
  cv.width = G_.VW; cv.height = G_.VHc; g.imageSmoothingEnabled = false;
  const sc = Math.max(1, Math.min(avW/G_.VW, avH/G_.VHc)); cv.style.width = Math.floor(G_.VW*sc) + 'px'; cv.style.height = Math.floor(G_.VHc*sc) + 'px'; }
addEventListener('resize', () => { if (!ov.hidden) fit(); });
const clockTxt = m => { const t = 50 + m, h = 4 + Math.floor(t/60), mm = Math.floor(t % 60); return h + ':' + String(mm).padStart(2, '0'); };
function hud(){ const c = ov.querySelector('#lfsClock'); c.textContent = '⏰ ' + clockTxt(Math.min(40, G_.clock)); c.classList.toggle('late', G_.clock > 34);
  const cn = ov.querySelector('#lfsCoins'); if (cn.textContent !== String(G_.coins)) { cn.textContent = G_.coins; cn.classList.remove('pop'); void cn.offsetWidth; cn.classList.add('pop'); }
  ov.querySelector('#lfsLot').innerHTML = [0, 1, 2].map(i => `<span class="${i < G_.lotus ? 'on' : ''}">🪷</span>`).join('');
  const P = G_.pw; ov.querySelector('#lfsPw').innerHTML = Object.keys(PWI).filter(k => P[k] > 0).map(k => `<span style="--p:${Math.round(P[k]/PWI[k][1]*100)}%">${PWI[k][0]}</span>`).join('') + (P.shield ? '<span class="sh">🪔</span>' : '');
  ov.querySelector('#lfsSteps').innerHTML = STEPS.map(([k, i, l]) => `<span class="${STN && STN.find(s => s.k === k && s.done) ? 'on' : ''}" title="${esc(tr(l))}">${i}</span>`).join(''); }
const newHero = () => ({x: 3*TS, y: 7*TS - 22, vx: 0, vy: 0, w: 10, h: 22, on: true, face: 1, inv: 0, white: false, mat: false, safeX: 3*TS, run: 0, land: 0, onMov: null, riding: false, pose: null});
function reset(){ build(); Object.assign(G_, {st: 'play', t: 0, clock: 0, coins: 0, score: 0, lotus: 0, combo: 0, comboT: 0, cam: 0, pops: [], parts: [], freeze: 0, freezeK: null, pw: {bike: 0, magnet: 0, dj: 0, umb: 0, shield: false},
  jumpBuf: 0, coyote: 0, djUsed: false, music: 0, note: 0, shake: 0, stop: 0, hurried: false, hits: 0, fin: 0, tick: 0}); G_.hero = newHero(); card.hidden = true; ov.querySelector('#lfsHurry').hidden = true; hud(); }
function open(lv){ if (lv && lvOpen(lv)) LV = lv; else if (!lvOpen(LV)) LV = 1; ov.hidden = false; window.__lfsOn = true; document.body.classList.add('lfs-on'); try { Sound.hush && Sound.hush('lfs', true); } catch (_) {} heroSet(); fit(); G_.st = 'title'; build(); G_.hero = newHero();
  G_.cam = 0; G_.clock = 0; G_.coins = 0; G_.lotus = 0; G_.pw = {bike: 0, magnet: 0, dj: 0, umb: 0, shield: false}; hud(); showTitle(); G_.last = performance.now(); cancelAnimationFrame(G_.raf); G_.raf = requestAnimationFrame(loop); }
function close(){ ov.hidden = true; window.__lfsOn = false; document.body.classList.remove('lfs-on'); cancelAnimationFrame(G_.raf); G_.st = 'off'; try { Sound.hush && Sound.hush('lfs', false); } catch (_) {} refreshUI(); }
const bestOf = n => n === 1 ? save.lfsBestScore || 0 : (save.lfsLv && save.lfsLv[n] && save.lfsLv[n].s) || 0;
function showTitle(){ card.hidden = false; const bs = bestOf(LV), best = bs ? `<p class="lfs-fine">🏆 ${esc(tr('Best score'))}: ${bs}</p>` : '';
  const pick = LVS.some(([n]) => n > 1 && lvOpen(n)) ? `<div class="lfs-lv" role="radiogroup" aria-label="${esc(tr('Choose a level'))}">${LVS.filter(([n]) => lvOpen(n)).map(([n, i, t]) => `<button type="button" role="radio" aria-checked="${LV === n}" class="${LV === n ? 'on' : ''}" data-lfs="lv" data-n="${n}">${i} ${esc(tr('Level {n}', {n: (() => { try { return new Intl.NumberFormat(lang).format(n); } catch (_) { return n; } })()}))}<small>${esc(tr(t))}</small></button>`).join('')}<span class="lfs-soon">🔒 ${esc(tr('More levels soon'))}</span></div>` : '';
  card.innerHTML = `<div class="lfs-title">LATE FOR<br>SADHANA?</div>${pick}<p>${esc(LV === 2 ? tr('Rain at dawn! Puddles everywhere, slippery wet stones and leaky roofs. Grab an umbrella and still reach Adiyogi by 5:30!') : tr('Guru Pooja starts at 5:30 AM. Shower, brush your teeth, put on your sadhana clothes, grab your mat, and reach Adiyogi in time!'))}</p>
  <div class="lfs-items">${LV === 2 ? `<span>☂️ ${esc(tr('Umbrella'))}</span>` : ''}<span>🚲 ${esc(tr('Bicycle'))}</span><span>🥭 ${esc(tr('Coin magnet'))}</span><span>🪔 ${esc(tr('Shield'))}</span><span>📿 ${esc(tr('Double jump'))}</span><span>☕ ${esc(tr('+1 minute'))}</span><span>🪷 ${esc(tr('3 golden lotuses'))}</span></div>
  <p class="lfs-fine">${esc(tr('◀ ▶ to run, ⤒ to jump. Bump the lotus blocks from below. Jump over the sleepy dogs and cows.'))}</p>${best}<button type="button" class="lfs-go" data-lfs="start">▶ ${esc(tr('Start'))}</button>`;
  setTimeout(() => { const b = card.querySelector('.lfs-go'); b && b.focus({preventScroll: true}); }, 50); }
ov.addEventListener('click', e => { const b = e.target.closest('[data-lfs]'); if (!b) return; const a = b.dataset.lfs;
  if (a === 'close') return close(); if (a === 'start' || a === 'again') { Sound.bell(784, .05); return reset(); }
  if (a === 'lv') { const n = +b.dataset.n; if (!lvOpen(n) || n === LV) return; LV = n; build(); G_.hero = newHero(); G_.cam = 0; Sound.pop(); showTitle(); const nb = card.querySelector(`[data-lfs="lv"][data-n="${n}"]`); nb && nb.focus({preventScroll: true}); return; }
  if (a === 'adiyogi') { close(); const t = [...document.querySelectorAll('#tabs [data-tab]')].find(x => TABS[+x.dataset.tab].label === 'Adiyogi'); if (t) t.click(); } });
ov.querySelectorAll('.lfs-b').forEach(b => { const k = b.dataset.k, on = v => e => { e.preventDefault(); G_.keys[k] = v; if (v && k === 'J') G_.jumpBuf = .12; b.classList.toggle('on', v); };
  b.addEventListener('pointerdown', on(true)); ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, on(false))); b.addEventListener('contextmenu', e => e.preventDefault()); });
const KMAP = {ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R', ArrowUp: 'J', KeyW: 'J', Space: 'J'};
addEventListener('keydown', e => { if (ov.hidden) return; if (e.key === 'Escape') return close(); const k = KMAP[e.code]; if (!k) return; e.preventDefault(); e.stopPropagation();
  if (G_.st !== 'play') { if (k === 'J' && !card.hidden && !e.repeat) { const b = card.querySelector('.lfs-go'); b && b.click(); } return; } if (k === 'J' && !G_.keys.J) G_.jumpBuf = .12; G_.keys[k] = true; }, true);
addEventListener('keyup', e => { if (ov.hidden) return; const k = KMAP[e.code]; if (k) { G_.keys[k] = false; e.stopPropagation(); } }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) Object.keys(G_.keys).forEach(k => G_.keys[k] = false); });
/* ---------- sound ---------- */
const T_ = (a, b, d, v, w, dl) => setTimeout(() => Sound.tone(a, b, d, v, w), dl || 0);
const sfx = {ribbit: () => { T_(260, 200, .06, .025, 'square'); T_(300, 220, .06, .025, 'square', 90); }, thunder: () => { Sound.tone(70, 38, 1.6, .05, 'sawtooth'); Sound.tone(55, 30, 2.2, .04, 'sine', .1); }, jump: () => T_(420, 780, .12, .04, 'square'), dj: () => T_(600, 1100, .12, .04, 'square'), coin: n => T_(988*Math.pow(1.06, Math.min(12, n || 0)), 1480*Math.pow(1.06, Math.min(12, n || 0)), .08, .035, 'square'),
  bump: () => T_(150, 90, .09, .06, 'square'), hit: () => T_(330, 110, .28, .05, 'sawtooth'), splash: () => T_(900, 200, .2, .03, 'triangle'),
  power: () => [523, 659, 784, 1047, 1319].forEach((f, i) => T_(f, f, .09, .035, 'square', i*60)), bell: () => { T_(1760, 1700, .5, .04, 'triangle'); T_(2200, 2150, .4, .02, 'sine', 40); },
  ring: () => T_(1600, 1500, .12, .03, 'triangle'), tick: () => T_(2400, 2400, .03, .03, 'square'), lotus: () => [784, 988, 1175, 1568].forEach((f, i) => T_(f, f*1.01, .14, .035, 'triangle', i*80))};
const MEL = [392, 0, 440, 523, 0, 440, 392, 330, 392, 0, 523, 587, 659, 587, 523, 440, 330, 0, 392, 440, 0, 392, 330, 294, 330, 392, 440, 523, 440, 392, 330, 0];
const BAS = [98, 98, 110, 110, 131, 131, 110, 98];
/* ---------- helpers ---------- */
const pop = (x, y, txt, col, big) => G_.pops.push({x, y, txt, col: col || '#fff', t: 0, big});
const puff = (x, y, n, col, sp) => { for (let i = 0; i < n; i++) G_.parts.push({p: true, x, y, vx: (Math.random() - .5)*(sp || 40), vy: -Math.random()*(sp || 40)*.6, c: col || '#d9b48a', t: 0, life: .45 + Math.random()*.3}); };
const sparkle = (x, y) => { for (let i = 0; i < 6; i++) { const a = i/6*Math.PI*2; G_.parts.push({p: true, x, y, vx: Math.cos(a)*50, vy: Math.sin(a)*50, c: '#fff3b0', t: 0, life: .35}); } };
function addCoin(n){ G_.coins += n; G_.combo++; G_.comboT = .7; const m = Math.min(3, 1 + Math.floor(G_.combo/6)); G_.score += 10*n*m; sfx.coin(G_.combo); if (G_.combo % 6 === 0) pop(G_.hero.x, G_.hero.y - 14, '×' + m + '!', '#ffd35c', true); hud(); }
function hurt(h){ if (h.inv > 0 || G_.st !== 'play') return; G_.shake = .25; G_.stop = .06;
  if (G_.pw.shield) { G_.pw.shield = false; h.inv = 1.2; pop(h.x, h.y - 8, '🪔 ' + tr('Saved!'), '#ffd35c'); sfx.dj(); hud(); return; }
  if (G_.pw.bike > 0) { G_.pw.bike = 0; h.inv = 1.1; pop(h.x, h.y - 8, '🚲💨', '#ffd35c'); sfx.hit(); h.vy = -160; hud(); return; }
  G_.hits++; G_.clock += 1; h.inv = 1.3; h.vx = -120*h.face; h.vy = -170; h.on = false; pop(h.x, h.y - 8, '−1 min', '#ff8fb8'); sfx.hit(); }
function slip(h){ if (h.inv > 0 || G_.pw.bike > 0) return; G_.hits++; G_.clock += .5; h.inv = .9; h.vx = 150*h.face; h.vy = -120; h.on = false; pop(h.x, h.y - 8, tr('Whoops!'), '#ffd35c'); sfx.splash(); puff(h.x + 5, h.y + h.h, 6, '#6ec1ff', 50); }
function bumpBlock(tx, ty){ if (tileAt(tx, ty) !== 4) { sfx.bump(); return; } set(tx, ty, 5); const kind = BLK[tx + ',' + ty]; G_.parts.push({bump: true, x: tx, y: ty, t: 0, life: .25}); G_.stop = .04; G_.shake = .08;
  if (kind === 'coin') { addCoin(1); G_.parts.push({coinUp: true, x: tx*TS + 3, y: ty*TS - 10, vy: -170, t: 0, life: .6}); }
  else if (kind === 'coin5') { for (let i = 0; i < 5; i++) G_.parts.push({coinUp: true, x: tx*TS + 3 + (i - 2)*5, y: ty*TS - 10, vy: -150 - i*20, t: 0, life: .7}); addCoin(5); }
  else { G_.parts.push({item: kind, x: tx*TS + 2, y: ty*TS - 12, vx: 112*(G_.hero.face || 1), vy: -170, t: 0, life: 14}); sfx.ring(); } }
function takeItem(it){ const P = G_.pw, h = G_.hero; it.gone = true; sfx.power(); G_.score += 100;
  if (it.item === 'bike') { P.bike = 10; pop(h.x, h.y - 10, '🚲 ' + tr('Bicycle!'), '#ffd35c', true); }
  if (it.item === 'mango') { P.magnet = 8; pop(h.x, h.y - 10, '🥭 ' + tr('Coin magnet!'), '#ffd35c', true); }
  if (it.item === 'diya') { P.shield = true; pop(h.x, h.y - 10, '🪔 ' + tr('Shield!'), '#ffd35c', true); }
  if (it.item === 'beads') { P.dj = 10; pop(h.x, h.y - 10, '📿 ' + tr('Double jump!'), '#ffd35c', true); }
  if (it.item === 'umbrella') { P.umb = 12; pop(h.x, h.y - 10, '☂️ ' + tr('Umbrella!'), '#9fd6ff', true); }
  if (it.item === 'chai') { G_.clock = Math.max(0, G_.clock - 1); pop(h.x, h.y - 10, '☕ +1 min', '#7be0a5', true); } hud(); }
/* ---------- the game loop ---------- */
function step(dt){
  const h = G_.hero; G_.t += dt; if (G_.stop > 0) { G_.stop -= dt; return; } if (G_.shake > 0) G_.shake -= dt;
  for (const m of MOV) { m.x += m.sp*m.dir*dt; if (m.x > m.x1) { m.x = m.x1; m.dir = -1; } if (m.x < m.x0) { m.x = m.x0; m.dir = 1; } m.dx = m.sp*m.dir*dt; }
  if (G_.st === 'play') {
    if (G_.freeze > 0) { G_.freeze -= dt; h.pose = 'nam'; if (G_.freeze <= 0) { const s = G_.freezeK; s.done = true; h.pose = null; if (s.k === 'clothes') { h.white = true; puff(h.x + 5, h.y + 10, 14, '#ffffff', 70); } if (s.k === 'mat') h.mat = true; sfx.power(); G_.score += 200; hud(); } }
    else {
      G_.clock += dt/MIN_S; if (G_.clock >= 40) return finish(false);
      if (G_.clock >= 35 && !G_.hurried) { G_.hurried = true; const hu = ov.querySelector('#lfsHurry'); hu.textContent = '⏰ ' + tr('HURRY!'); hu.hidden = false; setTimeout(() => hu.hidden = true, 1600); }
      if (G_.clock >= 35 && Math.floor(G_.clock*2) !== G_.tick) { G_.tick = Math.floor(G_.clock*2); sfx.tick(); }
      const P = G_.pw; for (const k of ['bike', 'magnet', 'dj', 'umb']) if (P[k] > 0) { P[k] = Math.max(0, P[k] - dt); if (!P[k]) hud(); }
      if (G_.comboT > 0) { G_.comboT -= dt; if (G_.comboT <= 0) G_.combo = 0; }
      // the cart ride
      const C = CART_E;
      if (h.riding) { C.x = Math.min(C.x1, C.x + 150*dt); h.x = C.x + 8; h.y = C.y - h.h + 15; h.vx = 0; h.vy = 0; h.on = true;
        if (G_.jumpBuf > 0) { h.riding = false; h.vy = -JUMP; h.on = false; G_.jumpBuf = 0; sfx.jump(); }
        if (C.x >= C.x1) { h.riding = false; C.done = true; h.vx = 60; h.vy = -200; h.on = false; pop(h.x, h.y - 10, tr('Thank you, cart!'), '#ffd35c'); } }
      else {
        const wet = h.on && tileAt(Math.floor((h.x + h.w/2)/TS), Math.floor((h.y + h.h + 1)/TS)) === 9;
        const max = P.bike > 0 ? BIKE : RUN, acc = h.on ? (wet ? 430 : 950) : 650; const dir = (G_.keys.R ? 1 : 0) - (G_.keys.L ? 1 : 0);
        if (wet && Math.abs(h.vx) > 40 && Math.random() < dt*10) puff(h.x + 5, h.y + h.h, 1, '#cfe6ff', 25);
        if (dir) { h.vx += dir*acc*dt; h.face = dir; } else { const f = (h.on ? (wet ? 170 : 1200) : 300)*dt; h.vx = Math.abs(h.vx) <= f ? 0 : h.vx - Math.sign(h.vx)*f; }
        h.vx = Math.max(-max, Math.min(max, h.vx));
        G_.jumpBuf -= dt; G_.coyote = h.on ? .09 : G_.coyote - dt; if (h.on) G_.djUsed = false;
        if (G_.jumpBuf > 0 && G_.coyote > 0) { h.vy = -(P.bike > 0 ? JUMP*1.1 : JUMP); h.on = false; G_.coyote = 0; G_.jumpBuf = 0; h.onMov = null; sfx.jump(); puff(h.x + 5, h.y + h.h, 4); }
        else if (G_.jumpBuf > 0 && !h.on && P.dj > 0 && !G_.djUsed) { G_.djUsed = true; h.vy = -DJUMP; G_.jumpBuf = 0; sfx.dj(); sparkle(h.x + 5, h.y + h.h); }
        if (!G_.keys.J && h.vy < -140) h.vy = -140;
        h.vy = Math.min(440, h.vy + GRAV*dt);
        if (h.onMov) h.x += h.onMov.dx;
        // x
        h.x += h.vx*dt; if (h.x < 0) { h.x = 0; h.vx = 0; }
        { const y0 = Math.floor((h.y + 1)/TS), y1 = Math.floor((h.y + h.h - 1)/TS); if (h.vx > 0) { const tx = Math.floor((h.x + h.w)/TS); for (let ty = y0; ty <= y1; ty++) if (solid(tx, ty)) { h.x = tx*TS - h.w - .01; h.vx = 0; break; } }
          else if (h.vx < 0) { const tx = Math.floor(h.x/TS); for (let ty = y0; ty <= y1; ty++) if (solid(tx, ty)) { h.x = (tx + 1)*TS + .01; h.vx = 0; break; } } }
        // y
        const py = h.y, wasOn = h.on; h.y += h.vy*dt; h.on = false; h.onMov = null;
        { const x0 = Math.floor((h.x + 1)/TS), x1 = Math.floor((h.x + h.w - 1)/TS);
          if (h.vy >= 0) { const ty = Math.floor((h.y + h.h)/TS);
            for (let tx = x0; tx <= x1; tx++) if (solid(tx, ty) || (oneway(tx, ty) && py + h.h <= ty*TS + .5)) { h.y = ty*TS - h.h; if (h.vy > 260) { h.land = .12; puff(h.x + 5, h.y + h.h, 5); } h.vy = 0; h.on = true;
              if (tileAt(tx, ty) === 7) G_.parts.push({crumble: true, x: tx, y: ty, t: 0, life: .5}); break; }
            if (!h.on) for (const m of MOV) if (h.x + h.w > m.x && h.x < m.x + m.w && py + h.h <= m.y + .5 && h.y + h.h >= m.y) { h.y = m.y - h.h; h.vy = 0; h.on = true; h.onMov = m; break; }
            const C = CART_E; if (!h.on && C && !C.done && h.x + h.w > C.x && h.x < C.x + 60 && py + h.h <= C.y + 20 && h.y + h.h >= C.y + 14) { h.riding = true; sfx.bell(); pop(h.x, h.y - 10, '🐂 ' + tr('Hop on!'), '#ffd35c', true); } }
          else { const ty = Math.floor(h.y/TS); for (let tx = x0; tx <= x1; tx++) if (solid(tx, ty)) { h.y = (ty + 1)*TS; h.vy = 40; bumpBlock(tx, ty); break; } } }
        if (h.on && !h.onMov) h.safeX = h.x;
        if (h.on && Math.abs(h.vx) > 60 && Math.random() < dt*8) puff(h.x + 5 - h.face*4, h.y + h.h, 1, '#c9a070', 20);
        if (h.y > VH + 20) { G_.clock += 2; G_.hits++; pop(h.safeX, 7*TS - 30, '−2 min', '#ff8fb8'); sfx.splash(); h.x = Math.max(0, h.safeX - 24); h.y = 4*TS; h.vx = 0; h.vy = 0; h.inv = 1.2;
          while (!solid(Math.floor((h.x + h.w/2)/TS), 7) && h.x > 0) h.x -= TS; }
      }
      // crumbling planks fall away after a moment
      for (const p of G_.parts) if (p.crumble && p.t > .45 && !p.fell) { p.fell = true; set(p.x, p.y, 0); puff(p.x*TS + 8, p.y*TS + 4, 6, '#b07a44', 40); }
      if (h.inv > 0) h.inv -= dt; if (h.land > 0) h.land -= dt; h.run += Math.abs(h.vx)*dt;
      // things on the path
      for (const e of ENT) { if (e.gone) continue;
        if (e.t === 'coin' && h.riding && !e.rain && e.x - h.x > -8 && e.x - h.x < 56) e.rain = true;   // coins rain into the cart
        if (e.t === 'coin' && (P.magnet > 0 || e.rain)) { const dx = h.x + 5 - (e.x + 5), dy = h.y + 10 - (e.y + 5), d = Math.hypot(dx, dy) || 1; if (d < 70 || e.rain) { const sp = e.rain ? 380 : 200; e.x += dx/d*Math.min(d, sp*dt); e.y += dy/d*Math.min(d, sp*dt); } }
        if (e.t === 'monkey') { e.ph += dt; if (e.vy === 0 && e.y >= e.base && Math.sin(e.ph*2.2) > .95) e.vy = -160; e.vy += GRAV*.6*dt; e.y = Math.min(e.base, e.y + e.vy*dt); if (e.y >= e.base) e.vy = 0;
          if (!e.thrown && e.x - h.x < 110 && e.x > h.x) { e.thrown = true; ENT.push({t: 'peel', x: e.x, y: e.y, w: 10, h: 4, vx: -70, vy: -150, fly: true}); } }
        if (e.t === 'peel' && e.fly) { e.vy += GRAV*dt; e.x += e.vx*dt; e.y += e.vy*dt; if (e.y >= 7*TS - 4) { e.y = 7*TS - 4; e.fly = false; } }
        if (e.t === 'palm' && !e.drop && e.x - h.x < 40 && e.x > h.x - 10) { e.drop = true; ENT.push({t: 'coconut', x: e.x + 4, y: 1*TS, w: 8, h: 8, vy: 0, warn: .45}); }
        if (e.t === 'coconut') { if (e.warn > 0) e.warn -= dt; else { e.vy += GRAV*dt; e.y += e.vy*dt; if (e.y > 7*TS - 8) { e.y = 7*TS - 8; e.gone = true; puff(e.x + 4, e.y + 8, 6, '#8a5a36', 60); } } }
        if (e.t === 'sprinkler') { e.ph += dt; e.on = (e.ph % 2.6) < 1.2; }
        if (e.t === 'frog') { e.ph += dt; if (e.bt > 0) e.bt -= dt; if (e.vy === 0 && e.y >= e.base && Math.sin(e.ph*2.6) > .97) { e.vy = -150; if (Math.abs(e.x - h.x) < 120) sfx.ribbit(); } e.vy += GRAV*.6*dt; e.y = Math.min(e.base, e.y + e.vy*dt); if (e.y >= e.base) e.vy = 0; }
        if (e.t === 'drip') { e.ph += dt; if (e.pt > 0) e.pt -= dt; const k = (e.ph % 1.25)/1.25; e.y = 3*TS + 4 + k*(4*TS - 10); if (k > .96 && !e.spl0) { e.spl0 = true; if (Math.abs(e.x - h.x) < 160) puff(e.x + 2, 7*TS, 3, '#9fd6ff', 40); } if (k < .5) e.spl0 = false; }
        if (e.t === 'peacock') { if (!e.fly && e.x - h.x < 150) { e.fly = true; e.warn = .6; } if (e.fly) { if (e.warn > 0) e.warn -= dt; else { e.x -= 110*dt; e.ph += dt*12; if (e.x < h.x - 220) e.gone = true; } } }
        const hitbox = e.t === 'sprinkler' ? (e.on ? e : null) : e;
        if (hitbox && h.x < e.x + e.w && h.x + h.w > e.x && h.y < e.y + e.h && h.y + h.h > e.y) {
          if (e.t === 'coin') { e.gone = true; addCoin(1); sparkle(e.x + 5, e.y + 5); }
          else if (e.t === 'glotus') { e.gone = true; G_.lotus++; G_.score += 500; sfx.lotus(); pop(e.x, e.y - 6, '🪷 ' + G_.lotus + '/3', '#ffd35c', true); hud(); }
          else if (e.t === 'monkey') { if (h.inv <= 0) { const n = Math.min(3, G_.coins); G_.coins -= n; h.inv = 1.2; h.vx = -110*h.face; h.vy = -150; pop(h.x, h.y - 8, n ? '🐒 −' + n + ' 🪙' : '🐒!', '#ffd35c'); sfx.hit(); hud(); } }
          else if (e.t === 'frog') { if (e.bt > 0) {} else if (h.vy > 0 && h.y + h.h - e.y < 7) { h.vy = -260; e.bt = .4; G_.score += 50; sfx.ribbit(); puff(e.x + 5, e.y, 5, '#7be0a5', 40); pop(e.x, e.y - 8, '+50', '#7be0a5'); } else hurt(h); }
          else if (e.t === 'drip') { if (P.umb > 0) { if (!(e.pt > 0)) { e.pt = .4; puff(h.x + 5, h.y, 4, '#9fd6ff', 50); } } else slip(h); }
          else if (e.t === 'puddle' || e.t === 'peel' || e.t === 'sprinkler') { if (e.t === 'puddle' && (P.bike > 0 || P.umb > 0)) { if (!e.spl) { e.spl = true; puff(e.x + 10, e.y, 10, '#6ec1ff', 80); sfx.splash(); } } else slip(h); }
          else if (e.t === 'palm') {}
          else hurt(h); } }
      for (const it of G_.parts) if (it.item && !it.gone && it.t > .15) { const dx = h.x + 5 - (it.x + 6), dy = h.y + 11 - (it.y + 6), d = Math.hypot(dx, dy) || 1; if (d < 34) { it.x += dx/d*Math.min(d, 220*dt); it.y += dy/d*Math.min(d, 220*dt); } }
      for (const it of G_.parts) if (it.item && !it.gone && it.t > .15 && h.x < it.x + 12 && h.x + h.w > it.x && h.y < it.y + 12 && h.y + h.h > it.y) takeItem(it);
      for (const s of STN) if (!s.done && h.x + h.w/2 >= s.x && G_.freeze <= 0 && !h.riding) { G_.freeze = .95; G_.freezeK = s; h.vx = 0; h.x = s.x - h.w/2; sfx.ring(); break; }
      if (h.x >= FIN) { G_.st = 'finale'; G_.fin = 0; G_.keys = {L: false, R: false, J: false}; sfx.bell(); }
    }
    if (LV === 2 && G_.st === 'play') { G_.thT = (G_.thT == null ? 9 : G_.thT) - dt; if (G_.thT <= 0) { G_.thT = 12 + Math.random()*10; sfx.thunder(); G_.flashT = .25; } }
    G_.music -= dt; if (G_.music <= 0) { const sp = G_.clock > 35 ? .13 : G_.clock > 25 ? .16 : .19; G_.music = sp; const n = G_.note++, f = MEL[n % MEL.length];
      if (f) Sound.tone(f, f, sp*.85, .02, 'square'); if (n % 2 === 0) Sound.tone(BAS[(n >> 2) % 8], BAS[(n >> 2) % 8], sp*1.6, .022, 'triangle'); if (n % 4 === 2) Sound.tone(200, 60, .05, .02, 'square'); }
  }
  if (G_.st === 'finale') { G_.fin += dt; const sitX = 250*TS; h.pose = null; if (h.x < sitX) { h.x += 70*dt; h.run += 70*dt; h.face = 1; } else if (G_.fin > 1.2) h.pose = G_.fin > 2.2 ? 'sit' : 'nam';
    if (G_.fin > 3.2 && card.hidden) finish(true); }
  G_.cam += ((h.x - G_.VW*.36 + h.face*16) - G_.cam)*Math.min(1, dt*6); G_.cam = Math.max(0, Math.min(LW*TS - G_.VW, G_.cam));
  const ty = Math.min(0, h.y - 40); G_.camY += (ty - G_.camY)*Math.min(1, dt*4);
  for (const p of G_.pops) p.t += dt; G_.pops = G_.pops.filter(p => p.t < 1.2);
  for (const p of G_.parts) { p.t += dt; if (p.coinUp) { p.vy += GRAV*dt; p.y += p.vy*dt; } if (p.p) { p.vy += 120*dt; p.x += p.vx*dt; p.y += p.vy*dt; } if (p.item && !p.land) { p.vy += GRAV*.75*dt; p.x += p.vx*dt; p.y += p.vy*dt;
      const firm = (x, y) => solid(x, y) && tileAt(x, y) !== 4 && tileAt(x, y) !== 5; if (firm(Math.floor((p.x + (p.vx > 0 ? 12 : 0))/TS), Math.floor((p.y + 6)/TS))) p.vx = -p.vx;
      const fx = Math.floor((p.x + 6)/TS), fy = Math.floor((p.y + 12)/TS); if (p.vy > 0 && p.t > .2 && (firm(fx, fy) || oneway(fx, fy))) { p.y = fy*TS - 12; p.land = true; puff(p.x + 6, p.y + 12, 4, '#fff3b0', 30); }
      if (p.y > VH + 10) p.gone = true; }
    if (p.confetti) { p.x += p.vx*dt; p.y += p.vy*dt; p.vy += 60*dt; } }
  G_.parts = G_.parts.filter(p => p.t < (p.life || .6) && !p.gone);
  if (G_.st !== 'off' && Math.floor(G_.t*4) !== Math.floor((G_.t - dt)*4)) hud();
}
function finish(onTime){ const h = G_.hero; G_.st = onTime ? 'win' : 'late'; G_.keys = {L: false, R: false, J: false};
  const stars = (onTime ? 1 : 0) + (onTime && G_.hits === 0 ? 1 : 0) + (onTime && G_.lotus === 3 ? 1 : 0);
  if (onTime) G_.score += Math.max(0, Math.round((40 - G_.clock)*50)) + 300;
  const today = new Date().toISOString().slice(0, 10), day = (save.lfsDay && save.lfsDay.d === today) ? save.lfsDay : {d: today, c: 0};
  const want = Math.min(40, G_.coins) + (onTime ? 10 : 0) + G_.lotus*5, give = Math.max(0, Math.min(want, 120 - day.c)); day.c += give; save.lfsDay = day;
  const newBest = G_.score > bestOf(LV); if (newBest) { if (LV === 1) save.lfsBestScore = G_.score; else { save.lfsLv = save.lfsLv && typeof save.lfsLv === 'object' ? save.lfsLv : {}; save.lfsLv[LV] = {s: G_.score}; } } if (onTime && (!save.lfsBest || G_.t < save.lfsBest)) save.lfsBest = Math.round(G_.t*10)/10;
  persist(); if (give > 0) addCoins(give);
  if (onTime && window.__YE) __YE('lfsWin', {stars, lv: LV});
  if (onTime) { Sound.bell(784, .1); setTimeout(() => Sound.bell(988, .08), 220); for (let i = 0; i < 120; i++) G_.parts.push({confetti: true, x: G_.cam + Math.random()*G_.VW, y: -10 - Math.random()*80, vx: (Math.random() - .5)*30, vy: 20 + Math.random()*40, c: ['#ffd35c', '#ff4fa3', '#7be0a5', '#8a5cff', '#ffa53a'][i % 5], t: 0, life: 4}); }
  else Sound.tone(392, 196, .6, .05, 'square');
  const coinLine = esc(tr('{n} coins', {n: give})) + (give < want ? ' · ' + esc(tr('daily coin limit reached')) : '');
  const starRow = `<div class="lfs-stars">${[0, 1, 2].map(i => `<span class="${i < stars ? 'on' : ''}">★</span>`).join('')}</div><div class="lfs-why"><span class="${onTime ? 'ok' : ''}">⏰ ${esc(tr('On time'))}</span><span class="${onTime && !G_.hits ? 'ok' : ''}">🍃 ${esc(tr('No bumps'))}</span><span class="${G_.lotus === 3 ? 'ok' : ''}">🪷 ${G_.lotus}/3</span></div>`;
  const scoreLine = `<p class="lfs-score">${esc(tr('Score'))} <b>${G_.score}</b>${newBest ? ' · 🏆 ' + esc(tr('New best!')) : ''}</p>`;
  card.hidden = false;
  card.innerHTML = onTime ? `<div class="lfs-win">${esc(tr('You made it!'))} 🙏</div>${starRow}<p>${esc(tr('Reached Adiyogi at {t} AM', {t: clockTxt(G_.clock)}))} · 🪙 ${coinLine}</p>${scoreLine}
      <div class="lfs-inv"><b>🕉️ ${esc(tr('Guru Pooja with Sadhguru'))}</b><br>${esc(tr('Every day at 5:30 AM, in front of Adiyogi. Come and sit with everyone.'))}</div>
      <div class="lfs-btns"><button type="button" class="lfs-go" data-lfs="adiyogi">🛕 ${esc(tr('Go to Adiyogi'))}</button><button type="button" class="lfs-go ghost" data-lfs="again">↻ ${esc(tr('Play again'))}</button></div>`
    : `<div class="lfs-late">${esc(tr('Oh no, it is 5:30 already!'))} ⏰</div><p>${esc(tr('Guru Pooja has started. Try again, you can make it 🙂'))}</p><p>🪙 ${coinLine}</p>${scoreLine}
      <div class="lfs-btns"><button type="button" class="lfs-go" data-lfs="again">↻ ${esc(tr('Try again'))}</button><button type="button" class="lfs-go ghost" data-lfs="adiyogi">🛕 ${esc(tr('Go to Adiyogi'))}</button></div>`;
  hud(); setTimeout(() => { const b = card.querySelector('.lfs-go'); b && b.focus({preventScroll: true}); }, 60); }
/* ---------- drawing ---------- */
const lerpC = (a, b, k) => { const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v)*k)).join(',') + ')'; };
const MOON = mk(16, 16, g => { g.fillStyle = '#fff6d6'; g.beginPath(); g.arc(8, 8, 7, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(11, 6, 6, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; });
const STARS = Array.from({length: 80}, (_, i) => [(i*97) % 997, (i*53) % 90 - 40, i % 3, i*1.7]);
const FLIES = Array.from({length: 14}, (_, i) => [(i*131) % 400, 60 + (i*37) % 50, i]);
const pal = p => ({sky0: lerpC('#070a22', '#3a4a8a', p), sky1: lerpC('#141a44', '#d9809a', p), sky2: lerpC('#232458', '#ffc08a', p), far: lerpC('#141838', '#6a5a8a', p), mist: 'rgba(200,190,255,' + (.06 + p*.12) + ')',
  mid: lerpC('#0e1230', '#3d3058', p), wall: lerpC('#1c1a3a', '#8a5a4a', p), wallD: lerpC('#141230', '#6a4038', p)});
function drawBg(){ const VW = G_.VW, p = Math.min(1, G_.clock/40), cam = G_.cam, oy = G_.OFFY || 0, C = pal(p);
  const cy = Math.round(G_.camY), sky = g.createLinearGradient(0, -oy + cy, 0, VH); sky.addColorStop(0, C.sky0); sky.addColorStop(.55, C.sky1); sky.addColorStop(1, C.sky2); g.fillStyle = sky; g.fillRect(0, -oy + cy, VW, VH + oy - cy);
  for (const [x, y, s, ph] of STARS) { const a = (1 - p)*(.5 + .5*Math.sin(G_.t*2 + ph)); if (a < .05) continue; g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.fillRect(Math.floor(((x - cam*.03) % VW + VW) % VW), Math.floor(y - oy*.6), s ? 1 : 2, s ? 1 : 2); }
  { const mx = Math.floor(VW*.78 - (cam*.02) % 40), my = Math.floor(12 - oy*.5 + p*70); g.globalAlpha = Math.max(0, 1 - p*1.1); g.drawImage(MOON, mx - 8, my - 8); g.globalAlpha = 1; }
  const ridge = (base, amp, f, par, col, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, VH); for (let x = 0; x <= VW; x += 3) { const X = x + cam*par; g.lineTo(x, Math.floor(base - Math.abs(Math.sin(X*f + ph))*amp - Math.sin(X*f*2.7 + ph)*amp*.25)); } g.lineTo(VW, VH); g.fill(); };
  ridge(82, 26, .011, .12, C.far, 1);
  g.fillStyle = C.mist; for (let i = 0; i < 3; i++) g.fillRect(0, 70 + i*7 + Math.sin(G_.t*.3 + i)*2, VW, 3);
  ridge(96, 14, .02, .25, C.mid, 3);
  // banyan and palm silhouettes
  g.fillStyle = C.mid; for (let i = -1; i < VW/56 + 2; i++) { const X = Math.floor(i*56 - (cam*.4) % 56); if (i % 3 === 0) { g.fillRect(X + 22, 70, 4, 34); g.beginPath(); g.ellipse(X + 24, 66, 22, 11, 0, 0, 7); g.fill(); for (let r = 0; r < 4; r++) g.fillRect(X + 10 + r*8, 70, 1, 30); }
    else { g.fillRect(X + 26, 64, 2, 40); [[-12, -2], [-8, -5], [0, -6], [8, -5], [12, -2]].forEach(([dx, dy]) => pline(g, C.mid, X + 27, 64, X + 27 + dx, 64 + dy + 4, 2)); } }
  // the ashram wall with arches and flags
  const wy = 92, par = .65; g.fillStyle = C.wall; g.fillRect(0, wy, VW, 20); g.fillStyle = C.wallD;
  for (let i = -1; i < VW/24 + 2; i++) { const X = Math.floor(i*24 - (cam*par) % 24); g.fillRect(X + 6, wy + 6, 10, 14); g.beginPath(); g.arc(X + 11, wy + 6, 5, Math.PI, 0); g.fill(); if (i % 2 === 0) { g.fillRect(X + 2, wy - 10, 1, 10); g.fillStyle = ['#e8892e', '#c0392b', '#ffd35c'][(i + 9) % 3]; g.fillRect(X + 3, wy - 10 + Math.round(Math.sin(G_.t*3 + i)), 5, 3); g.fillStyle = C.wallD; } }
  g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, wy, VW, 1);
  if (p < .6) for (const [x, y, i] of FLIES) { const fx = ((x + Math.sin(G_.t*.7 + i)*10 - cam*.8) % VW + VW) % VW, fy = y + Math.sin(G_.t*1.3 + i*2)*4; g.fillStyle = 'rgba(255,240,140,' + (.5 + .5*Math.sin(G_.t*4 + i))*(1 - p/.6) + ')'; g.fillRect(Math.floor(fx), Math.floor(fy), 1, 1); } }
function adiyogi(g, bx, by, glow){ const cx = bx + 34, F = '#100c18';
  const P = (pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) { const q = pts[i]; if (q.length === 4) g.quadraticCurveTo(q[0], q[1], q[2], q[3]); else g.lineTo(q[0], q[1]); } g.closePath(); g.fill(); };
  g.fillStyle = F;
  // shoulders and chest: broad and level, the arms dropping at the sides
  P([[cx - 44, by - 8], [cx - 44, by - 26, cx - 36, by - 36], [cx - 26, by - 44, cx - 9, by - 45], [cx + 9, by - 45], [cx + 26, by - 44, cx + 36, by - 36], [cx + 44, by - 26, cx + 44, by - 8]]);
  // neck
  g.fillRect(cx - 6, by - 54, 12, 12);
  // face: a calm oval
  g.beginPath(); g.ellipse(cx, by - 64, 11, 14, 0, 0, 7); g.fill();
  // hair falling to the shoulders on both sides
  P([[cx - 11, by - 72], [cx - 19, by - 62, cx - 20, by - 46], [cx - 10, by - 47], [cx - 10, by - 58, cx - 9, by - 64]]);
  P([[cx + 11, by - 72], [cx + 19, by - 62, cx + 20, by - 46], [cx + 10, by - 47], [cx + 10, by - 58, cx + 9, by - 64]]);
  // the piled matted hair: a wide coil, then a smaller knot on top
  g.beginPath(); g.ellipse(cx, by - 81, 14, 10, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(cx, by - 93, 11, 8, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(cx, by - 102, 6.5, 5, 0, 0, 7); g.fill();
  // rim light
  g.strokeStyle = 'rgba(255,200,120,' + glow*.75 + ')'; g.lineWidth = 1;
  g.beginPath(); g.ellipse(cx, by - 102, 6.5, 5, 0, Math.PI, 0); g.stroke(); g.beginPath(); g.ellipse(cx, by - 93, 11, 8, 0, Math.PI*1.05, Math.PI*1.95); g.stroke();
  g.beginPath(); g.moveTo(cx - 44, by - 10); g.quadraticCurveTo(cx - 44, by - 26, cx - 36, by - 36); g.quadraticCurveTo(cx - 26, by - 44, cx - 9, by - 45); g.stroke();
  g.beginPath(); g.moveTo(cx + 44, by - 10); g.quadraticCurveTo(cx + 44, by - 26, cx + 36, by - 36); g.quadraticCurveTo(cx + 26, by - 44, cx + 9, by - 45); g.stroke();
  // the serpent around the neck, rudraksha, the crescent, the third eye
  g.strokeStyle = 'rgba(150,130,110,.55)'; g.beginPath(); g.arc(cx, by - 48, 9, .15, Math.PI - .15); g.stroke();
  g.fillStyle = 'rgba(150,130,110,.5)'; for (let i = 0; i < 9; i++) { const a = .25 + i*(Math.PI - .5)/8; g.fillRect(Math.round(cx + Math.cos(a)*15), Math.round(by - 44 + Math.sin(a)*12), 1, 1); }
  g.fillStyle = 'rgba(255,240,200,' + (.55 + glow*.45) + ')'; g.beginPath(); g.arc(cx + 10, by - 94, 3, Math.PI*.55, Math.PI*1.65); g.arc(cx + 11.5, by - 94.5, 2.3, Math.PI*1.65, Math.PI*.55, true); g.fill();
  g.fillStyle = '#ffd35c'; g.fillRect(cx - 1, by - 71, 2, 3);
  g.fillStyle = '#5a5a62'; g.fillRect(bx - 14, by - 8, 96, 8); g.fillStyle = '#7a7a82'; g.fillRect(bx - 14, by - 8, 96, 1); }
const adiyogiBust = adiyogi;
function drawDeco(){ const cam = G_.cam, p = Math.min(1, G_.clock/40);
  for (const d of DECO) { const x = Math.floor(d.x - cam), base = 7*TS;
    if (d.t === 'cottage' && x > -80 && x < G_.VW + 10) { R_(g, '#c9a36a', x, base - 38, 56, 38); R_(g, '#a8844a', x, base - 38, 4, 38); g.fillStyle = '#8e2a20'; g.beginPath(); g.moveTo(x - 6, base - 38); g.lineTo(x + 28, base - 58); g.lineTo(x + 62, base - 38); g.fill();
      R_(g, '#6e1e18', x - 6, base - 39, 68, 2); R_(g, '#5a3a24', x + 34, base - 24, 12, 24); R_(g, '#ffd35c', x + 43, base - 13, 1, 2);
      const ring = G_.st === 'play' && G_.clock < 1.5 && G_.t % .4 < .2; R_(g, ring ? '#ffe9a0' : '#f2e3b0', x + 8, base - 30, 14, 11); R_(g, '#8a6a44', x + 14, base - 30, 1, 11); R_(g, '#8a6a44', x + 8, base - 25, 14, 1);
      if (ring) { g.fillStyle = '#fff'; g.font = 'bold 8px monospace'; g.fillText('!!', x + 24, base - 44); } }
    if (d.t === 'lamp') { const lx = Math.floor(d.x*TS - cam); if (lx < -20 || lx > G_.VW + 20) continue; R_(g, '#3a2a1a', lx, base - 28, 2, 28); R_(g, '#3a2a1a', lx - 3, base - 30, 8, 2); const fl = .8 + .2*Math.sin(G_.t*13 + d.x);
      R_(g, '#ffd35c', lx - 1, base - 34, 4, 4); g.fillStyle = 'rgba(255,200,90,' + .22*fl + ')'; g.beginPath(); g.arc(lx + 1, base - 32, 14*fl, 0, 7); g.fill(); }
    if (d.t === 'crowd' && x > -140 && x < G_.VW + 10) for (let i = 0; i < 16; i++) { const cx = x + 8 + i*7 + (i % 2)*2, cy = base - 7 - (i % 2); R_(g, '#f6f2e8', cx, cy, 6, 7); R_(g, '#cfc8b6', cx, cy + 5, 6, 2); R_(g, '#c98a5e', cx + 1, cy - 4, 4, 4); R_(g, '#2b1a12', cx + 1, cy - 5, 4, 2); }
    if (d.t === 'adiyogi' && x > -200 && x < G_.VW + 160) { const bx = x, by = base, glow = .3 + .5*p;
      const sun = g.createRadialGradient(bx + 34, by - 80, 4, bx + 34, by - 80, 80); sun.addColorStop(0, 'rgba(255,230,160,' + glow + ')'); sun.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = sun; g.fillRect(bx - 60, by - 170, 190, 170);
      g.fillStyle = 'rgba(255,210,140,' + glow*.35 + ')'; for (let r = 0; r < 9; r++) { const a = Math.PI + r*Math.PI/8; g.beginPath(); g.moveTo(bx + 34, by - 80); g.lineTo(bx + 34 + Math.cos(a - .05)*120, by - 80 + Math.sin(a - .05)*120); g.lineTo(bx + 34 + Math.cos(a + .05)*120, by - 80 + Math.sin(a + .05)*120); g.fill(); }
      
      adiyogiBust(g, bx, by, glow); } } }
function drawMap(){ const cam = G_.cam, x0 = Math.floor(cam/TS), x1 = Math.min(LW - 1, x0 + Math.ceil(G_.VW/TS) + 1);
  for (let tx = x0; tx <= x1; tx++) { let gap = true;
    for (let ty = 0; ty < ROWS; ty++) { const v = MAP[ty*LW + tx]; if (!v) continue; if (ty >= 7) gap = false; const X = tx*TS - Math.floor(cam), Y = ty*TS;
      const bp = G_.parts.find(p => p.bump && p.x === tx && p.y === ty), cr = G_.parts.find(p => p.crumble && p.x === tx && p.y === ty), dy = bp ? -Math.round(Math.sin(Math.min(1, bp.t/.2)*Math.PI)*4) : 0, sx = cr ? Math.round(Math.sin(cr.t*60)) : 0;
      const im = v === 1 ? TILE['top' + ((tx*7) % 3)] : v === 2 ? TILE.body : v === 3 ? TILE.plank : v === 4 ? TILE.lotus : v === 5 ? TILE.used : v === 6 ? TILE.stone : v === 7 ? TILE.crack : v === 9 ? TILE.wet : TILE.cloud;
      g.drawImage(im, X + sx, Y + dy + (v === 8 ? Math.round(Math.sin(G_.t*2 + tx)) : 0));
      if (v === 4) { const s = (G_.t*1.5 + tx*.3) % 2; if (s < .2) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(X + 2 + Math.floor(s*60), Y + 2, 2, 2); } } }
    if (gap) { const X = tx*TS - Math.floor(cam); R_(g, '#1f6aa8', X, 8*TS + 2, TS, 14); R_(g, '#2f8ad8', X, 8*TS + 2, TS, 3); g.fillStyle = '#9fd6ff'; g.fillRect(X + Math.floor((G_.t*20 + tx*5) % 12), 8*TS + 3, 4, 1); } }
  for (const m of MOV) { const X = Math.floor(m.x - cam); if (X > -50 && X < G_.VW + 10) g.drawImage(LOG, X, Math.floor(m.y + Math.sin(G_.t*3)*1)); } }
function drawStations(){ const cam = G_.cam;
  for (const s of STN) { const x = Math.floor(s.x - cam), base = 7*TS; if (x < -40 || x > G_.VW + 40) continue; const act = G_.freezeK === s && G_.freeze > 0;
    R_(g, '#8a6a44', x - 15, base - 44, 2, 44); R_(g, '#8a6a44', x + 13, base - 44, 2, 44); R_(g, '#a8845a', x - 16, base - 46, 32, 3); R_(g, '#6b4a2e', x - 16, base - 44, 32, 1);
    if (s.k === 'shower') { R_(g, '#9aa7b4', x - 5, base - 42, 10, 7); R_(g, '#c8d2dc', x - 5, base - 42, 10, 2); if (act) { g.fillStyle = '#9fd6ff'; for (let i = 0; i < 14; i++) g.fillRect(x - 6 + (i*3) % 13, base - 34 + ((G_.t*110 + i*9) % 30), 1, 3); puff(x, base, 1, '#9fd6ff', 30); } }
    if (s.k === 'brush') { R_(g, '#e8e8f0', x - 11, base - 22, 22, 6); R_(g, '#b8bcc8', x - 11, base - 17, 22, 1); R_(g, '#9aa7b4', x - 2, base - 32, 3, 10); R_(g, '#cfe8ff', x - 7, base - 40, 14, 6);
      if (act) { g.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const a = G_.t*10 + i; g.fillRect(x - 4 + Math.round(Math.sin(a)*7), base - 34 - i*2 + Math.round(Math.cos(a)*2), 2, 2); } } }
    if (s.k === 'clothes') { R_(g, '#ddd', x - 14, base - 40, 28, 1); if (!s.done) { R_(g, '#f6f2e8', x - 6, base - 39, 12, 15); R_(g, '#cfc8b6', x - 6, base - 27, 12, 3); R_(g, '#f6f2e8', x - 10, base - 39, 4, 7); R_(g, '#f6f2e8', x + 6, base - 39, 4, 7); R_(g, '#e8892e', x - 1, base - 39, 2, 15); }
      if (act) { g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 6; i++) { const a = G_.t*9 + i; g.beginPath(); g.arc(x + Math.cos(a)*10, base - 14 + Math.sin(a)*6, 4, 0, 7); g.fill(); } } }
    if (s.k === 'mat') { R_(g, '#8a6a44', x - 13, base - 20, 26, 2); R_(g, '#8a6a44', x - 13, base - 32, 26, 2); if (!s.done) { R_(g, '#c0392b', x - 11, base - 26, 22, 5); R_(g, '#8e2a20', x - 11, base - 22, 22, 1); R_(g, '#8a5cff', x - 11, base - 38, 22, 5); R_(g, '#2f8a4a', x - 2, base - 38, 3, 5); } } } }
function drawEnts(){ const cam = G_.cam, t = G_.t;
  for (const e of ENT) { if (e.gone) continue; const x = Math.floor(e.x - cam), y = Math.floor(e.y); if (x < -40 || x > G_.VW + 40) continue;
    if (e.t === 'coin') g.drawImage(COIN[Math.floor(t*8 + e.x*.1) % 4], x, y + Math.round(Math.sin(t*3 + e.x)*1));
    else if (e.t === 'glotus') { g.fillStyle = 'rgba(255,220,120,' + (.25 + .15*Math.sin(t*4)) + ')'; g.beginPath(); g.arc(x + 7, y + 6, 11, 0, 7); g.fill(); g.drawImage(GLOTUS, x, y + Math.round(Math.sin(t*2)*2)); }
    else if (e.t === 'puddle') { R_(g, '#1f6aa8', x, 7*TS - 2, e.w, 2); R_(g, '#6ec1ff', x + 2, 7*TS - 2, e.w - 4, 1); if (Math.sin(t*3 + e.x) > .9) R_(g, '#ffffff', x + 6, 7*TS - 3, 2, 1); }
    else if (e.t === 'peel') g.drawImage(PEEL, x, y);
    else if (e.t === 'frog') g.drawImage(FROG[e.vy !== 0 ? 1 : 0], x, y);
    else if (e.t === 'drip') { R_(g, '#6b4a2e', x - 14, 3*TS - 6, 34, 4); R_(g, '#8e2a20', x - 16, 3*TS - 9, 38, 3); R_(g, '#5a3a24', x - 12, 3*TS - 2, 2, 4*TS + 2); R_(g, '#5a3a24', x + 14, 3*TS - 2, 2, 4*TS + 2);
      R_(g, '#9fd6ff', x, y, 2, 4); R_(g, '#dff1ff', x, y, 1, 2); }
    else if (e.t === 'dog') { g.drawImage(DOG, x - 1, y - 2); if (Math.sin(t*1.8 + e.ph) > .1) { g.fillStyle = '#fff'; g.font = 'bold 7px monospace'; g.fillText('z', x + 20, Math.floor(y - 4 - (t*6 % 5))); g.fillText('z', x + 24, Math.floor(y - 9 - (t*6 % 5))); } }
    else if (e.t === 'cow') { g.drawImage(COW, x - 2, y - 3); R_(g, '#cfc8b6', x - 3, y + 2 + Math.round(Math.sin(t*4)*2), 2, 5); }
    else if (e.t === 'monkey') g.drawImage(MONKEY[e.vy !== 0 ? 1 : 0], x, y);
    else if (e.t === 'palm') { const px = x; R_(g, '#6b4a2e', px + 6, 1*TS + 8, 3, 6*TS - 8); for (let k = 0; k < 6; k++) pline(g, k % 2 ? '#3f6a2a' : '#5f8a3a', px + 7, 1*TS + 8, px + 7 + [-14, -10, -4, 4, 10, 14][k], 1*TS + 8 + [4, -2, -5, -5, -2, 4][k], 2);
      if (!e.drop) g.drawImage(COCO, px + 4, 1*TS + 10); }
    else if (e.t === 'coconut') { if (e.warn > 0) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + 4, 7*TS - 1, 6, 2, 0, 0, 7); g.fill(); } g.drawImage(COCO, x, y); }
    else if (e.t === 'sprinkler') { const cx = x + 17; R_(g, '#5d5d68', cx - 2, 7*TS - 4, 5, 4); R_(g, '#8a8a95', cx - 1, 7*TS - 6, 3, 2);
      if (e.on) for (let i = 0; i < 18; i++) { const k = ((t*2 + i/18) % 1), a = (i % 2 ? -1 : 1)*(.3 + (i % 6)*.12), px2 = cx + Math.sin(a)*k*20, py2 = 7*TS - 6 - Math.cos(a)*k*20 + k*k*12; g.fillStyle = 'rgba(150,210,255,' + (1 - k) + ')'; g.fillRect(Math.floor(px2), Math.floor(py2), 1, 2); }
      else if (Math.sin(t*6) > 0) R_(g, '#9fd6ff', cx, 7*TS - 8, 1, 1); }
    else if (e.t === 'peacock') { if (e.fly && e.warn > 0) { g.fillStyle = '#ffd35c'; g.font = 'bold 10px monospace'; g.fillText('!', Math.min(G_.VW - 8, x), y - 2); } g.drawImage(PEACOCK[Math.floor(e.ph) % 2], x, y); } }
  const C = CART_E; if (C) { const x = Math.floor(C.x - cam); if (x > -60 && x < G_.VW + 20) { g.drawImage(CART, x, C.y + Math.round(Math.sin(G_.t*12)*(G_.hero.riding ? 1 : 0)));
    if (!C.done && !G_.hero.riding) { const by = C.y - 14 - Math.abs(Math.round(Math.sin(G_.t*5)*4)); g.fillStyle = '#ffd35c'; g.fillRect(x + 11, by, 4, 6); g.fillRect(x + 9, by + 6, 8, 2); g.fillRect(x + 11, by + 8, 4, 1); } } }
  for (const p of G_.parts) { if (p.coinUp) g.drawImage(COIN[Math.floor(p.t*12) % 4], Math.floor(p.x - cam), Math.floor(p.y));
    if (p.item && !p.gone) { const ix = Math.floor(p.x - cam), iy = Math.floor(p.y + Math.sin(G_.t*4)*1.5); g.fillStyle = 'rgba(255,230,140,' + (.35 + .2*Math.sin(G_.t*8)) + ')'; g.beginPath(); g.arc(ix + 6, iy + 5, 9, 0, 7); g.fill(); if (Math.sin(G_.t*6 + ix) > .6) R_(g, '#fff', ix + 10, iy - 2, 1, 1); g.drawImage(ICONS[p.item], ix, iy); } } }
function drawHero(){ const h = G_.hero; if (h.inv > 0 && Math.floor(G_.t*16) % 2 && G_.st === 'play') return;
  let fr = h.pose || (h.riding ? 'sit' : !h.on ? (h.vy < 0 ? 'jump' : 'fall') : Math.abs(h.vx) > 8 ? String(Math.floor(h.run/7) % 6) : 'idle');
  const key = (h.white ? 'w' : 'p') + (h.mat ? 1 : 0) + fr, im = HERO[key]; let x = Math.floor(h.x - G_.cam) - 3, y = Math.floor(h.y) - 2;
  const sq = h.land > 0 ? 1 + h.land*1.2 : 1, br = fr === 'idle' ? Math.round(Math.sin(G_.t*3)) : 0;
  if (G_.pw.shield) { g.fillStyle = 'rgba(255,211,92,' + (.25 + .1*Math.sin(G_.t*8)) + ')'; g.beginPath(); g.arc(x + 8, y + 12, 15, 0, 7); g.fill(); }
  if (G_.pw.magnet > 0) { g.strokeStyle = 'rgba(255,170,60,' + (.35 + .2*Math.sin(G_.t*10)) + ')'; g.beginPath(); g.arc(x + 8, y + 12, 22 + Math.sin(G_.t*6)*3, 0, 7); g.stroke(); }
  g.save(); if (h.face < 0) { g.translate(x + 16, 0); g.scale(-1, 1); g.translate(-x, 0); }
  if (G_.pw.bike > 0 && !h.riding && !h.pose) { const wy = y + 20; g.strokeStyle = '#2a1d2e'; g.lineWidth = 2; [[x + 1, wy], [x + 15, wy]].forEach(([cx, cy]) => { g.beginPath(); g.arc(cx, cy, 4.5, 0, 7); g.stroke(); });
    const sp = G_.t*20; [[x + 1, wy], [x + 15, wy]].forEach(([cx, cy]) => R_(g, '#8a8a95', Math.round(cx + Math.cos(sp)*3), Math.round(cy + Math.sin(sp)*3), 1, 1));
    pline(g, '#c0392b', x + 1, wy, x + 7, wy - 6, 2); pline(g, '#c0392b', x + 7, wy - 6, x + 13, wy - 6, 2); pline(g, '#c0392b', x + 13, wy - 7, x + 15, wy, 2); pline(g, '#c0392b', x + 7, wy - 6, x + 8, wy, 2); R_(g, '#2a1d2e', x + 12, wy - 10, 4, 2);
    g.drawImage(HERO[(h.white ? 'w' : 'p') + (h.mat ? 1 : 0) + 'sit'], x, y - 6);
    if (Math.abs(h.vx) > 100) for (let i = 0; i < 3; i++) R_(g, 'rgba(255,255,255,.5)', x - 8 - i*6 - (G_.t*60 % 6), y + 4 + i*5, 5, 1); }
  else g.drawImage(im, x, y + (sq > 1 ? Math.round((sq - 1)*6) : 0) - (br > 0 ? 1 : 0), 16, Math.round(24/sq));
  g.restore();
  if (G_.clock > 30 && G_.st === 'play' && Math.floor(G_.t*3) % 2) R_(g, '#9fd6ff', x + (h.face > 0 ? 3 : 12), y + 3, 1, 2); }
function drawFx(){ const cam = G_.cam;
  for (const p of G_.parts) { if (p.p) { g.fillStyle = p.c; g.globalAlpha = Math.max(0, 1 - p.t/(p.life || .6)); g.fillRect(Math.floor(p.x - cam), Math.floor(p.y), 2, 2); g.globalAlpha = 1; }
    if (p.confetti) { g.fillStyle = p.c; g.fillRect(Math.floor(p.x - cam), Math.floor(p.y), 2, 3); } }
  g.textAlign = 'center';
  for (const p of G_.pops) { const s = p.big ? 9 : 8; g.font = 'bold ' + s + 'px monospace'; const hw = g.measureText(p.txt).width/2 + 2, x = Math.floor(Math.max(hw, Math.min(G_.VW - hw, p.x - cam + 6))), y = Math.floor(Math.max(12, p.y - p.t*20)); g.globalAlpha = Math.min(1, (1.2 - p.t)*3);
    g.fillStyle = '#1a1028'; g.fillText(p.txt, x + 1, y + 1); g.fillStyle = p.col; g.fillText(p.txt, x, y); g.globalAlpha = 1; } g.textAlign = 'left';
  if (G_.clock > 35 && G_.st === 'play') { const a = .18 + .12*Math.sin(G_.t*8); const gr = g.createRadialGradient(G_.VW/2, VH/2 - (G_.OFFY || 0)/2, VH*.4, G_.VW/2, VH/2, VH); gr.addColorStop(0, 'rgba(255,80,40,0)'); gr.addColorStop(1, 'rgba(255,80,40,' + a + ')'); g.fillStyle = gr; g.fillRect(0, -(G_.OFFY || 0), G_.VW, VH + (G_.OFFY || 0)); } }
function rainSky(){ const VW = G_.VW, cam = G_.cam; g.fillStyle = 'rgba(58,72,98,.34)'; g.fillRect(-4, -400, VW + 8, VH + 800);
  g.fillStyle = 'rgba(40,46,64,.55)'; for (let i = -1; i < VW/60 + 2; i++) { const X = Math.floor(i*60 - (cam*.08 + G_.t*4) % 60); g.beginPath(); g.ellipse(X + 30, 14 + (i % 2)*6, 34, 10, 0, 0, 7); g.fill(); } }
function rain(){ const W = cv.width, H = cv.height, t = G_.t; g.fillStyle = 'rgba(200,222,255,.5)';
  for (let i = 0; i < 90; i++) { const x = ((i*53.7 + t*40 - G_.cam*.3) % (W + 30) + W + 30) % (W + 30) - 15, y = ((i*37.3 + t*(230 + (i % 3)*40)) % (H + 20)) - 10; g.fillRect(Math.floor(x), Math.floor(y), 1, 4); }
  if (G_.flashT > 0) { G_.flashT -= 1/60; g.fillStyle = 'rgba(255,255,255,' + Math.max(0, G_.flashT)*1.4 + ')'; g.fillRect(0, 0, W, H); } }
function draw(){ const sx = G_.shake > 0 ? Math.round((Math.random() - .5)*4) : 0, sy = G_.shake > 0 ? Math.round((Math.random() - .5)*3) : 0;
  g.setTransform(1, 0, 0, 1, sx, (G_.OFFY || 0) + sy - Math.round(G_.camY)); drawBg(); if (LV === 2) rainSky(); drawDeco(); drawMap(); drawStations(); drawEnts(); drawHero(); if (G_.pw.umb > 0 && G_.hero && !G_.hero.riding) { const h = G_.hero, bl = G_.pw.umb < 2 && Math.floor(G_.t*8) % 2; if (!bl) g.drawImage(ICONS.umbrella, Math.floor(h.x - G_.cam), Math.floor(h.y - 9)); } drawFx(); g.setTransform(1, 0, 0, 1, 0, 0); if (LV === 2) rain();
  const say = ov.querySelector('#lfsSay'), a = G_.freeze > 0 && G_.freezeK; if (a) { const l = STEPS.find(q => q[0] === a.k); const tt = l[1] + ' ' + tr(l[2]) + '!'; if (say.textContent !== tt) say.textContent = tt; say.hidden = false; } else if (!say.hidden) say.hidden = true; }
function loop(now){ if (ov.hidden) return; const dt = Math.min(.05, (now - G_.last)/1000)*G_.fast; G_.last = now; step(dt); draw(); G_.raf = requestAnimationFrame(loop); }
const LFS = {open, close, G: G_, reset, finish, step, lv: () => LV, lvOpen, STN: () => STN, ENT: () => ENT, MOV: () => MOV, CART: () => CART_E, takeItem,
  hole: h => [3, 7].some(d => { const tx = Math.floor((h.x + h.w + d)/TS); return !solid(tx, 7) && !oneway(tx, 7) && !MOV.some(m => m.x < tx*TS + 16 && m.x + m.w > tx*TS); })};
ACTIONS.lfsPlay = () => open();

/* ---------- an arcade cabinet in the Social Hub ---------- */
if (window.__hub) {
  const H = __hub.HUB, cab = new THREE.Group(); cab.position.set(H.x + 1.6, 0, H.z + 4.2); cab.rotation.y = Math.PI; scene.add(cab);
  add(cab, new THREE.BoxGeometry(.9, 1.75, .75), M(0x2a1d4a), 0, .875, 0); add(cab, new THREE.BoxGeometry(.92, .3, .6), M(0x3a2a66), 0, 1.0, .25);
  const sc_ = document.createElement('canvas'); sc_.width = 128; sc_.height = 96; const sg = sc_.getContext('2d'); const q = sg.createLinearGradient(0, 0, 0, 96); q.addColorStop(0, '#1c1f4a'); q.addColorStop(1, '#ffb38a'); sg.fillStyle = q; sg.fillRect(0, 0, 128, 96);
  sg.fillStyle = '#5f8a3a'; sg.fillRect(0, 78, 128, 18); sg.drawImage(HERO.w_r1, 30, 56, 18, 24); sg.drawImage(COIN[0], 70, 46, 10, 10); sg.drawImage(TILE.lotus, 86, 40, 16, 16); sg.fillStyle = '#fff'; sg.font = 'bold 13px monospace'; sg.textAlign = 'center'; sg.fillText('LATE FOR', 64, 18); sg.fillText('SADHANA?', 64, 33);
  const scrT = new THREE.CanvasTexture(sc_); scrT.magFilter = THREE.NearestFilter;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.72, .54), new THREE.MeshBasicMaterial({map: scrT, toneMapped: false})); scr.position.set(0, 1.42, .381); cab.add(scr);
  add(cab, new THREE.BoxGeometry(.94, .18, .78), new THREE.MeshBasicMaterial({color: 0xff4fa3}), 0, 1.84, 0, false);
  [[-.15, 0xffd35c], [.15, 0x7be0a5]].forEach(([x, c]) => add(cab, new THREE.CylinderGeometry(.05, .05, .04, 10), new THREE.MeshBasicMaterial({color: c}), x, 1.17, .45, false));
  col(cab.position.x, cab.position.z, .6);
  const o = window.__hubUI; window.__hubUI = (p, s) => { const r = o(p, s); if (r) r.sec.splice(1, 0, B_('🎮 Late for Sadhana?', 'lfsPlay')); return r; };
}
window.__lfs = LFS; window.__pm = PM;
})();
