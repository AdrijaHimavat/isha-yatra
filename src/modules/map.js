/* ================= The map: every place on one drawn page =================
   Drawn from the same coordinates the grounds are built from (paths, pools, buildings), so it is always right.
   Tap a place: "Go there" takes you at once, "Show me the way" walks there and keeps an arrow on the screen. */
(() => { const T = __I18N_map__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k, esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const MW = 344, MH = 508;
// world → page. The empty lawn in the far east is drawn a little narrower
const X = x => 12 + (Math.min(x, 46) + 50)*2.6 + Math.max(0, x - 46)*1.55, Z = z => 72 + (Math.min(z, 56) + 62)*2.9 + Math.max(0, z - 56)*1.5, f1 = n => n.toFixed(1);

/* ---------- the places ---------- */
const stall = id => { const s = STALLS.find(q => q.id === id), f = s.front; return {x: f.x, z: f.z, yaw: Math.atan2(f.x - s.x, f.z - s.z), sx: s.x, sz: s.z}; };
const TABX = {   // label in the places menu → icon, where it is drawn, what it is, how important its name is (1 = always)
  'Velliangiri Yatra': ['🚌', BUSSTOP, S('The bus to the seven hills leaves from here.'), 0], Adiyogi: ['🔱', {x: A.x, z: A.z - 4}, ZONES.adiyogi.info, 0], Entrance: ['🚪', {x: 0, z: 26}, ZONES.entrance.info, 1],
  Dhyanalinga: ['🕉️', D, ZONES.dhyana.info, 1], Bhairavi: ['🔥', B, ZONES.bhairavi.info, 1], Nandi: ['🐂', N, ZONES.nandi.info, 1], Suryakund: ['☀️', KUNDS[0], KUNDS[0].info, 1], Chandrakund: ['🌙', KUNDS[1], KUNDS[1].info, 1],
  'Naga Shrine': ['🐍', NAGA, ZONES.naga.info, 1], Kalabhairava: ['🪔', KBH, ZONES.kalabhairava.info, 1], 'Upa Yoga Hall': ['🧘', YH, ZONES.yoga.info, 1], 'Bhiksha Hall': ['🍛', BH, ZONES.bhiksha.info, 1],
  'Kalari Ground': ['🥋', KG, ZONES.kalari.info, 1], 'Save Soil Farm': ['🌱', FM, ZONES.farm.info, 1], Gaushala: ['🐄', GS, ZONES.gaushala.info, 1], 'Tree of Humanity': ['🌳', {x: 64, z: 84}, S('Kind words from people around the world'), 1],
  'Mango Garden': ['🥭', {x: 86, z: 92}, S('A quiet grove of old mango trees'), 1], 'Akshaya Kitchen': ['🍲', {x: 21.5, z: 11.6}, S('Cook for the pilgrims at Bhiksha Hall'), 1], 'Social Hub': ['📱', {x: 56, z: 2}, S('Reels from meditators around the world'), 1]};
const P = []; TABS.forEach((t, i) => { const q = TABX[t.label]; if (q) P.push({id: t.label, name: t.label === 'Velliangiri Yatra' ? S('Velliangiri bus') : t.label, icon: q[0], at: q[1], info: q[2], pr: q[3], tab: i, go: {x: t.x, z: t.z}, big: q[3] === 0}); });
const more = (id, name, icon, info, go, at) => P.push({id, name, icon, info, pr: 2, tab: -1, go, at: at || {x: go.sx ?? go.x, z: go.sz ?? go.z}});
more('vastra', 'Vastra · Clothes', '👗', S('Spend the coins you earn at the Save Soil farm on new clothes and garlands'), stall('vastra')); more('store', 'Isha Life store', '🛍️', S('Opens the official website in a new tab'), stall('store'));
more('mom', 'Miracle of Mind', '🧠', S('Opens the official website in a new tab'), stall('mom')); more('soil', 'Save Soil', '🌍', S('Opens the official website in a new tab'), stall('soil'));
more('journal', 'Journal corner', '📓', S('A quiet place to write in your private journal.'), {x: -10.4, z: 31.5, yaw: Math.PI/2}, {x: -12.5, z: 31.5}); more('sanctuary', 'My Sanctuary', '🏡', S('A private space that is only yours'), {x: -13.2, z: 25.5, yaw: Math.PI/2}, {x: -15.5, z: 25.5});
const YID = {vastra: 'vastra', journal: 'journal-corner', sanctuary: 'sanctuary'};
const locked = p => { try { const y = __yatra.Y(); if (!y) return false; const q = p.tab >= 0 ? __yatra.PLACES.find(k => k.tab === p.tab) : __yatra.PLACES.find(k => k.id === YID[p.id]); return !!q && !y.f[q.id]; } catch (_) { return false; } };

/* ---------- the drawing ---------- */
function art(){ const o = [], R = (() => { let s = 7; return () => (s = (s*16807) % 2147483647)/2147483647; })();
  // the mountains, with a dotted trail from the bus up to the hills
  const ridge = (y, h, c, n, ph) => { let d = `M-400 ${y + 60}`; for (let i = 0; i <= n; i++) { const x = -400 + 1144*i/n; d += ` L${f1(x)} ${f1(y - h*(.35 + .65*Math.abs(Math.sin(i*1.7 + ph))))}`; } o.push(`<path d="${d} L744 ${y + 60} Z" fill="${c}"/>`); };
  o.push(`<rect x="-900" y="-900" width="2200" height="2300" fill="#a9d173"/><rect x="-900" y="-900" width="2200" height="958" fill="url(#mpSky)"/>`); ridge(44, 40, '#8fb3a8', 19, .4); ridge(56, 34, '#6f9f7c', 25, 1.3); ridge(66, 22, '#5b8f58', 31, 2.2);
  o.push(`<rect x="-900" y="62" width="2200" height="1400" fill="#a9d173"/>`);
  for (let i = 0; i < 46; i++) o.push(`<ellipse cx="${f1(R()*760 - 200)}" cy="${f1(80 + R()*520)}" rx="${f1(14 + R()*34)}" ry="${f1(7 + R()*14)}" fill="${i % 2 ? '#b7da82' : '#9ac866'}" opacity=".55"/>`);
  // paved discs and paths, straight from the grounds
  const near = FLATS.filter(q => q.r ? Math.abs(q.x) < 200 : Math.abs(q.x1) < 200); near.filter(q => q.r > 3).forEach(q => { const rx = (X(q.x + q.r) - X(q.x - q.r))/2; o.push(`<ellipse cx="${f1(X(q.x))}" cy="${f1((Z(q.z + q.r) + Z(q.z - q.r))/2)}" rx="${f1(rx)}" ry="${f1((Z(q.z + q.r) - Z(q.z - q.r))/2)}" fill="${q.soil ? '#e6bf7e' : '#ece1c8'}" stroke="#cda567" stroke-width="1"/>`); });
  const line = (w, c) => near.filter(q => !q.r).forEach(q => o.push(`<path d="M${f1(X(q.x1))} ${f1(Z(q.z1))} L${f1(X(q.x2))} ${f1(Z(q.z2))}" stroke="${c}" stroke-width="${f1(Math.max(3.2, q.w*2) + w)}" stroke-linecap="round"/>`)); line(2, '#c99a55'); line(0, '#f0cf93');
  o.push(`<path d="M${f1(X(BUSSTOP.x))} ${f1(Z(BUSSTOP.z))} C 300 260 330 160 250 40" fill="none" stroke="#c0451e" stroke-width="2.6" stroke-dasharray="1 7" stroke-linecap="round"/><circle cx="250" cy="38" r="4.5" fill="#c0451e" stroke="#fff" stroke-width="1.6"/>`);
  // trees, away from everything
  const free = (x, y) => P.every(p => Math.hypot(X(p.at.x) - x, Z(p.at.z) - y) > 26) && near.every(q => q.r ? Math.hypot((X(q.x) - x), (Z(q.z) - y)) > q.r*2.5 + 6 : segDist(x, y, {x: X(q.x1), z: Z(q.z1)}, {x: X(q.x2), z: Z(q.z2)}) > 9);
  const tree = (x, y, s, c) => o.push(`<ellipse cx="${f1(x)}" cy="${f1(y + s*.9)}" rx="${f1(s)}" ry="${f1(s*.35)}" fill="#5c8a3a" opacity=".45"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s)}" fill="${c}"/><circle cx="${f1(x - s*.3)}" cy="${f1(y - s*.3)}" r="${f1(s*.45)}" fill="#fff" opacity=".16"/>`);
  for (let i = 0, n = 0; i < 900 && n < 105; i++) { const x = R()*(MW + 160) - 80, y = 80 + R()*(MH - 80); if (free(x, y)) { n++; tree(x, y, 4 + R()*3.6, ['#4f9447', '#5fa54e', '#3f8450'][n % 3]); } }
  for (let i = 0; i < 9; i++) tree(X(80 + (i % 3)*5), Z(84 + Math.floor(i/3)*7), 6.4, '#4b9a3f');
  // buildings and pools
  const box = (x, z, w, d, roof) => { const a = X(x - w/2), b = X(x + w/2), c = Z(z - d/2), e = Z(z + d/2); o.push(`<rect x="${f1(a)}" y="${f1(c + 3)}" width="${f1(b - a)}" height="${f1(e - c)}" rx="3" fill="#000" opacity=".16"/><rect x="${f1(a)}" y="${f1(c)}" width="${f1(b - a)}" height="${f1(e - c)}" rx="3" fill="${roof}"/><path d="M${f1(a + 3)} ${f1((c + e)/2)} H${f1(b - 3)}" stroke="#fff" stroke-opacity=".35" stroke-width="1.4"/>`); };
  KUNDS.forEach(k => { box(k.x, k.z, 18, 14, '#d8c5a0'); o.push(`<rect x="${f1(X(k.x0))}" y="${f1(Z(k.z0))}" width="${f1(X(k.x1) - X(k.x0))}" height="${f1(Z(k.z1) - Z(k.z0))}" rx="2" fill="#59bdd0"/>`); });
  box(BH.x, BH.z, 20, 12, '#d2572a'); box(YH.x, YH.z, 17, 12, '#c98a4a'); box(KG.x, KG.z, 15, 13, '#dba95f'); box(GS.x, GS.z, 14, 9, '#e2b45a'); box(21.5, 11.6, 8, 5, '#e6cf72'); box(56, 2, 10, 11, '#8a5cff'); box(B.x, B.z, 12, 12, '#a3323a'); box(KBH.x, KBH.z, 6, 6, '#6b5a4c'); box(NAGA.x, NAGA.z, 6, 5, '#b7a58c');
  box(A.x, A.z - 4, 44, 26, '#d9cdb2'); { const x0 = X(FM.x - 8), y0 = Z(FM.z - 5); for (let i = 0; i < 5; i++) o.push(`<rect x="${f1(x0)}" y="${f1(y0 + i*5.2)}" width="42" height="3.6" rx="1.8" fill="#8a5a32"/>`); }
  o.push(`<circle cx="${f1(X(D.x))}" cy="${f1(Z(D.z))}" r="29" fill="#a5623a"/><circle cx="${f1(X(D.x))}" cy="${f1(Z(D.z))}" r="21" fill="#bb7547"/>`);
  STALLS.forEach(s => o.push(`<rect x="${f1(X(s.x) - 5)}" y="${f1(Z(s.z) - 4)}" width="10" height="8" rx="2" fill="#${s.roof.toString(16).padStart(6, '0')}"/>`)); tree(X(64), Z(84), 17, '#3f8a45');
  return `<svg class="mp-art" width="${MW}" height="${MH}" viewBox="0 0 ${MW} ${MH}" aria-hidden="true"><defs><linearGradient id="mpSky" x1="0" y1="0" x2="0" y2="1"><stop offset=".9" stop-color="#cfe9f2"/><stop offset="1" stop-color="#f7ecd0"/></linearGradient></defs>${o.join('')}</svg>`; }

/* ---------- the page ---------- */
const el = document.createElement('div'); el.id = 'mp'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
el.innerHTML = '<header><b></b><button type="button" class="mp-x">✕</button></header><div class="mp-view"><div class="mp-pan"></div><div class="mp-pins"></div><div class="mp-zoom"><button type="button" data-z="1">+</button><button type="button" data-z="-1">−</button></div></div><footer></footer>'; document.body.appendChild(el);
const q = s => el.querySelector(s), view = q('.mp-view'), pan = q('.mp-pan'), pins = q('.mp-pins'), foot = q('footer'), V = {k: 1, k0: 1, x: 0, y: 0}; let sel = null, drawn = false, tgt = null, meEl = null, snEl = null, back = null;
const icon = p => p.id === 'Entrance' ? '🚪' : p.icon;
function paint(){ if (!drawn) { pan.innerHTML = art(); drawn = true; } q('header b').textContent = '🗺️ ' + tr('Map'); el.setAttribute('aria-label', tr('Map')); q('.mp-x').setAttribute('aria-label', tr('Close')); q('[data-z="1"]').setAttribute('aria-label', tr('Zoom in')); q('[data-z="-1"]').setAttribute('aria-label', tr('Zoom out'));
  pins.innerHTML = P.map((p, i) => `<button type="button" class="mp-pin${p.big ? ' big' : p.pr > 1 ? ' sm' : ''}${p.id === 'Velliangiri Yatra' ? ' bus' : ''}${locked(p) ? ' lock' : ''}" data-i="${i}" aria-label="${esc(tr(p.name))}"><i>${icon(p)}</i><b dir="auto">${esc(tr(p.name))}</b></button>`).join('') + `<span class="mp-sn" hidden>🎅</span><span class="mp-me" role="img" aria-label="${esc(tr('You are here'))}"><u></u></span>`;
  P.forEach((p, i) => { p.el = pins.children[i]; p.lab = p.el.querySelector('b'); }); meEl = q('.mp-me'); snEl = q('.mp-sn'); el.classList.toggle('wide', V.k > 1.55); P.forEach(p => { p.w = p.lab.offsetWidth; p.h = p.lab.offsetHeight; p.r = p.el.querySelector('i').offsetWidth/2; }); list(); }
function list(){ const p = sel; foot.classList.toggle('one', !!p); if (!p) { foot.innerHTML = `<div class="mp-list">${P.map((k, i) => [k, i]).sort((a, b) => a[0].pr - b[0].pr).map(([k, i]) => `<button type="button" data-i="${i}" class="${k.id === 'Velliangiri Yatra' ? 'bus' : ''}"><i>${icon(k)}</i>${esc(tr(k.name))}</button>`).join('')}</div>`; return; }
  const L = locked(p), out = Math.abs(player.a.g.position.x) > 1000;
  foot.innerHTML = `<div class="mp-card" dir="auto"><div class="mp-t"><i>${icon(p)}</i><div><b>${esc(tr(p.name))}</b><p>${esc(tr(p.info))}</p>${L ? `<p class="mp-n">🧭 ${esc(tr('Walk there once and it opens on your map.'))}</p>` : ''}</div><button type="button" class="mp-c" aria-label="${esc(tr('Close'))}">✕</button></div><div class="mp-b">${L ? '' : `<button type="button" class="mp-go">${esc(tr('Go there'))}</button>`}${out ? '' : `<button type="button" class="mp-way${L ? ' solo' : ''}">🧭 ${esc(tr('Show me the way'))}</button>`}</div></div>`; }
// pins first (gently pushed apart), then as many names as fit, the most important first
function layout(){ const wide = V.k > 1.55; if (wide !== el.classList.contains('wide')) { el.classList.toggle('wide', wide); P.forEach(p => { p.r = p.el.querySelector('i').offsetWidth/2; }); } pan.style.transform = `translate(${V.x}px,${V.y}px) scale(${V.k})`; const W = view.clientWidth, H = view.clientHeight, pt = P.map(p => ({p, x: X(p.at.x)*V.k + V.x, y: Z(p.at.z)*V.k + V.y}));
  for (let n = 0; n < 40; n++) for (let i = 0; i < pt.length; i++) for (let j = i + 1; j < pt.length; j++) { const a = pt[i], b = pt[j], dx = b.x - a.x || .01, dy = b.y - a.y || .01, d = Math.hypot(dx, dy), m = a.p.r + b.p.r + 3; if (d < m) { const k = (m - d)/d*.5; a.x -= dx*k; a.y -= dy*k; b.x += dx*k; b.y += dy*k; } }
  const box = pt.map(q => [q.x - q.p.r, q.y - q.p.r, q.x + q.p.r, q.y + q.p.r]), hit = b => box.some(c => b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]); { const zb = q('.mp-zoom'); box.push([zb.offsetLeft, zb.offsetTop, zb.offsetLeft + zb.offsetWidth, zb.offsetTop + zb.offsetHeight]); }
  [...pt].sort((a, b) => (b.p === sel) - (a.p === sel) || a.p.pr - b.p.pr).forEach(o => { const {p, x, y} = o, w = p.w/2, h = p.h, r = p.r, off = x < -30 || x > W + 30 || y < -30 || y > H + 30; let ok = null;
    if (!off) for (const [dx, dy] of [[0, r + 1 + h/2], [0, -r - 1 - h/2], [r + 2 + w, 0], [-r - 2 - w, 0], [w*.6, r + 1 + h/2], [-w*.6, r + 1 + h/2], [w*.6, -r - 1 - h/2], [-w*.6, -r - 1 - h/2]]) { const b = [x + dx - w, y + dy - h/2, x + dx + w, y + dy + h/2]; if (V.k <= V.k0*1.02 && (b[0] < 2 || b[2] > W - 2)) continue; if (!hit(b)) { ok = [dx, dy]; box.push(b); break; } }
    p.el.style.transform = `translate(${f1(x)}px,${f1(y)}px)`; p.lab.style.visibility = ok ? '' : 'hidden'; p.named = !!ok; if (ok) p.lab.style.transform = `translate(${f1(ok[0] - w)}px,${f1(ok[1] - h/2)}px)`; p.el.classList.toggle('on', p === sel); });
  const pp = player.a.g.position, inn = Math.abs(pp.x) < 1000, at = back || pp; meEl.hidden = !inn; meEl.style.transform = `translate(${f1(X(at.x)*V.k + V.x)}px,${f1(Z(at.z)*V.k + V.y)}px)`; meEl.firstChild.style.transform = `rotate(${f1(Math.PI - player.a.ry)}rad)`;
  const g = window.__santa && __santa.active && __santa.active() ? __santa.goal() : null; snEl.hidden = !g; if (g) { snEl.textContent = __santa.st().s === 0 ? '🎁' : '🎅'; snEl.style.transform = `translate(${f1(X(g.x)*V.k + V.x)}px,${f1(Z(g.z)*V.k + V.y)}px)`; } }
const clampV = () => { const W = view.clientWidth, H = view.clientHeight, w = MW*V.k, h = MH*V.k, c = (v, s, S) => s <= S ? (S - s)/2 : Math.min(0, Math.max(S - s, v)); V.x = c(V.x, w, W); V.y = c(V.y, h, H); };
function zoom(k, cx, cy){ k = Math.max(V.k0, Math.min(V.k0*3.2, k)); V.x = cx - (cx - V.x)*k/V.k; V.y = cy - (cy - V.y)*k/V.k; V.k = k; clampV(); layout(); }
function fit(){ const W = view.clientWidth, H = view.clientHeight; V.k = V.k0 = Math.max(Math.min(W/MW, H/MH), Math.min(W/MW, 1.13)); const at = sel ? sel.at : player.a.g.position; V.x = 0; V.y = H/2 - Z(Math.abs(at.x) < 1000 ? at.z : 26)*V.k; clampV(); layout(); }
const pt = new Map(); let moved = 0;
view.addEventListener('pointerdown', e => { if (e.target.closest('.mp-zoom')) return; pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 1) moved = 0; });
addEventListener('pointermove', e => { const a = pt.get(e.pointerId); if (!a || el.hidden) return; const r = view.getBoundingClientRect(); if (pt.size === 1) { V.x += e.clientX - a[0]; V.y += e.clientY - a[1]; moved += Math.abs(e.clientX - a[0]) + Math.abs(e.clientY - a[1]); pt.set(e.pointerId, [e.clientX, e.clientY]); if (moved > 6) { clampV(); layout(); } return; }
  const b = [...pt].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, d1 = Math.hypot(e.clientX - b[0], e.clientY - b[1]); moved = 99; pt.set(e.pointerId, [e.clientX, e.clientY]); zoom(V.k*d1/d0, (e.clientX + b[0])/2 - r.left, (e.clientY + b[1])/2 - r.top); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => pt.delete(e.pointerId));
view.addEventListener('wheel', e => { e.preventDefault(); const r = view.getBoundingClientRect(); zoom(V.k*Math.exp(-e.deltaY*.0016), e.clientX - r.left, e.clientY - r.top); }, {passive: false});
addEventListener('resize', () => { if (!el.hidden) fit(); });

function openMap(id){ if (window.__tidy) __tidy.open(false); sel = id ? P.find(p => p.id === id) || null : null; el.hidden = false; try { localStorage.setItem('iy-map-seen', '1'); } catch (_) {} hint(false); paint(); fit(); q('.mp-x').focus({preventScroll: true}); }
function closeMap(){ el.hidden = true; sel = null; pt.clear(); }
function choose(p){ sel = p; list(); const h = view.clientHeight; if (p) { V.x += view.clientWidth/2 - (X(p.at.x)*V.k + V.x); V.y += h/2 - (Z(p.at.z)*V.k + V.y); } if (Math.abs(V.k - V.k0) < .01) fit(); else { clampV(); layout(); } }
function travel(p){ closeMap(); tgt = null; if (player.riding) ACTIONS.getOff(); if (p.tab >= 0) { const b = document.querySelector(`#tabs [data-tab="${p.tab}"]`); if (b) b.click(); return; }
  standUp(); player.path = null; const g = p.go; player.a.g.position.set(g.x, heightAt(g.x, g.z), g.z); cam.yaw = g.yaw; cam.pitch = .24; cam.dist = 8; player.a.ry = player.a.g.rotation.y = g.yaw + Math.PI; }
function way(p){ closeMap(); if (player.riding) ACTIONS.getOff(); tgt = {x: p.go.x, z: p.go.z, icon: icon(p), name: p.name}; goTo(exitRoute(player.a.g.position.clone(), new THREE.Vector3(p.go.x, 0, p.go.z))); }
el.addEventListener('click', e => { const z = e.target.closest('[data-z]'); if (z) return zoom(V.k*(z.dataset.z > 0 ? 1.5 : 1/1.5), view.clientWidth/2, view.clientHeight/2); if (e.target.closest('.mp-x')) return closeMap(); if (e.target.closest('.mp-c')) return choose(null); if (e.target.closest('.mp-go')) return travel(sel); if (e.target.closest('.mp-way')) return way(sel);
  if (moved > 8 && e.target.closest('.mp-view')) return; const b = e.target.closest('[data-i]'); if (b) choose(P[+b.dataset.i]); else if (sel && e.target.closest('.mp-view')) choose(null); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !el.hidden) { e.stopPropagation(); sel ? choose(null) : closeMap(); } }, true);

/* ---------- the button in the bottom bar, with one short hint the first time ---------- */
const tabsEl = $('#tabs'), _rt = renderTabs; renderTabs = function(){ _rt.apply(this, arguments); btn(); };
function btn(){ const bar = tabsEl.querySelector('.pm-bar'); if (!bar || bar.querySelector('.mp-btn')) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'pm-cat mp-btn'; b.innerHTML = `<span aria-hidden="true">🗺️</span> ${esc(tr('Map'))}`; b.addEventListener('click', e => { e.stopPropagation(); openMap(); }); bar.appendChild(b); }
btn(); let hintEl = null, hintT = 0; const seen = () => { try { return !!localStorage.getItem('iy-map-seen'); } catch (_) { return true; } };
function hint(on){ if (!on) { if (hintEl) { hintEl.remove(); hintEl = null; } document.body.classList.remove('mp-tip'); return; } const b = tabsEl.querySelector('.mp-btn'); if (hintEl || !b || !b.offsetWidth) return; hintEl = document.createElement('button'); hintEl.type = 'button'; hintEl.id = 'mpHint'; hintEl.textContent = tr('Every place is on the map'); hintEl.addEventListener('click', () => openMap()); document.body.appendChild(hintEl); document.body.classList.add('mp-tip');
  const r = b.getBoundingClientRect(), w = hintEl.offsetWidth, x = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width/2 - w/2)); hintEl.style.left = x + 'px'; hintEl.style.top = (r.top - hintEl.offsetHeight - 12) + 'px'; hintEl.style.setProperty('--a', (r.left + r.width/2 - x) + 'px'); }

/* ---------- the arrow: to a place picked on the map, or to Santa's next clue ---------- */
const arr = document.createElement('div'); arr.id = 'mpWay'; arr.hidden = true; arr.innerHTML = '<span class="mw-a"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 12 20 4l-5 8 5 8z" transform="rotate(180 12 12)" fill="currentColor"/></svg></span><b></b><button type="button" hidden>✕</button>'; $('#hud').appendChild(arr); arr.querySelector('button').addEventListener('click', () => { tgt = null; player.path = null; });
const v = new THREE.Vector3(); let aT = 0;
function arrow(){ const pp = player.a.g.position; if (tgt && (Math.abs(pp.x) > 1000 || Math.hypot(tgt.x - pp.x, tgt.z - pp.z) < 3)) tgt = null;
  let g = tgt; if (!g && window.__santa && __santa.active && __santa.active()) { const s = __santa.goal(); if (s && Math.hypot(s.x - pp.x, s.z - pp.z) > 4.5) g = {x: s.x, z: s.z, icon: __santa.st().s === 0 ? '🎁' : __santa.st().s === 1 ? '🎅' : '🔱'}; }
  const off = !g || player.sitting || zone === 'dhyana' || player.riding || document.body.classList.contains('sn-pop') || document.body.classList.contains('lfs-on'); arr.hidden = !!off; document.body.classList.toggle('mp-way', !!tgt); if (off) return;
  const d = Math.hypot(g.x - pp.x, g.z - pp.z), w = innerWidth, h = innerHeight; v.set(g.x, heightAt(g.x, g.z) + 2.1, g.z).project(camera); const bh = v.z > 1; let x = (v.x*.5 + .5)*w, y = (-v.y*.5 + .5)*h; if (bh) { x = w - x; y = h*2; }
  const L = 46, T = 190, Bm = 250, out = bh || x < L || x > w - L || y < T || y > h - Bm; x = Math.max(L, Math.min(w - L, x)); y = Math.max(T, Math.min(h - Bm, y));
  // off to a side: the arrow points there from the edge; in view: it hangs over the place
  const a = arr.querySelector('.mw-a'); arr.classList.toggle('in', !out); a.style.transform = out ? `rotate(${bh ? (x < w/2 ? Math.PI : 0) : Math.atan2((-v.y*.5 + .5)*h - y, (v.x*.5 + .5)*w - x)}rad)` : 'rotate(1.5708rad)'; arr.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  const s = `${g.icon} \u2068${Math.round(d)} m\u2069`, b = arr.querySelector('b'); if (b.textContent !== s) b.textContent = s; }
window.__mapTick = dt => { if (!started) return; arrow(); if (!seen() && !hintEl && (hintT += dt) > 5 && !document.body.classList.contains('sn-pop') && !document.querySelector('.y-back:not([hidden])')) hint(true); else if (hintEl) { hintT += dt; if (hintT > 17) { hint(false); try { localStorage.setItem('iy-map-seen', '1'); } catch (_) {} } } };
window.__map = {P, open: openMap, close: closeMap, choose, travel, way, zoom, V, X, Z, locked, get target(){ return tgt; }};
})();
