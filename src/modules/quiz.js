/* ================= ⚡ Rapid Fire: question cards about Isha — play alone, in a live room, and see the week's top players ================= */
(() => { const T = __I18N_quiz__; for (const l in T) { I18N[l] = I18N[l] || {}; Object.assign(I18N[l], T[l]); } })();
(() => {
const S = k => k;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const PACKS = '__QZ_PACKS__';          // build.py puts a {lang: '/quiz/<lang>.<hash>.json'} map here
const QT = 15000, N = 10, REVEAL = 4500, ROOM_REVEAL = 4000, MAXP = 8, SRC_OK = /^https:\/\/isha\.sadhguru\.org\//;
const CATS = [['all', '✨', S('All topics'), '#d9822b'], ['pr', '🧘', S('Practices & programs'), '#e0862f'], ['mn', '🕉️', S('Mantras & chants'), '#7a5cd6'],
  ['sb', '🌅', S('Sandhya & chakras'), '#23887f'], ['pl', '🛕', S('Places & festivals'), '#c0453a']];
const CAT = Object.fromEntries(CATS.map(c => [c[0], c]));
// the same formula runs on the server (quiz_submit), which recomputes every round
const pts = (ms, st) => 100 + Math.floor(50*(QT - Math.max(400, ms))/QT) + Math.min(50, 10*(st - 1));
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r()*(i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const myName = () => cleanTxt(save.name || '', 14) || 'Pilgrim';
const now_ = () => performance.now();

/* ---------- the question bank: one small pack per language, fetched only when Rapid Fire opens ---------- */
let BANK = null, BANK_L = '', loading = null;
const packUrl = l => (PACKS && typeof PACKS === 'object') ? (PACKS[l] || PACKS.en || null) : null;
async function getPack(l){ const u = packUrl(l); if (!u) throw new Error('no quiz pack'); const r = await fetch(u, {cache: 'force-cache'}); if (!r.ok) throw new Error('quiz pack ' + r.status); return r.json(); }
function parse(d){ const m = new Map(); for (const e of d.q) { const [id, lvl, type, q, a, w, fact, ui] = e; const src = d.u[ui]; m.set(id, {id, cat: id.slice(0, 2), lvl, type, q, a, w: w || [], fact, src: SRC_OK.test(src || '') ? src : 'https://isha.sadhguru.org/'}); } return m; }
function loadBank(){ const l = lang; if (BANK && BANK_L === l) return Promise.resolve(BANK);
  if (loading && loading.l === l) return loading.p;
  const p = getPack(l).catch(e => l === 'en' ? Promise.reject(e) : getPack('en')).then(d => { BANK = parse(d); BANK_L = l; return BANK; });
  loading = {l, p}; p.catch(() => {}).then(() => { if (loading && loading.p === p) loading = null; }); return p; }
// ten cards: four easy, four medium, two hard (in that order), questions you haven't seen lately first
function pick(cat, seed, avoid){ const r = rng(seed), all = [...BANK.values()].filter(q => cat === 'all' || q.cat === cat), fresh = q => avoid && avoid.has(q.id) ? 0 : 1, out = [];
  [[1, 4], [2, 4], [3, 2]].forEach(([l, n]) => out.push(...shuffle(all.filter(q => q.lvl === l), r).sort((a, b) => fresh(b) - fresh(a)).slice(0, n)));
  if (out.length < N) out.push(...shuffle(all.filter(q => !out.includes(q)), r).slice(0, N - out.length));
  return out.slice(0, N).map(q => q.id); }
function opts(q, seed, k){ if (!q) return {o: ['…'], c: -1};
  if (q.type === 'tf') return {o: [tr('True'), tr('False')], c: q.a === 'true' ? 0 : 1, tf: true};
  const o = shuffle([q.a, ...q.w], rng(seed + k*7919)); return {o, c: o.indexOf(q.a)}; }
const answerText = q => q.type === 'tf' ? tr(q.a === 'true' ? 'True' : 'False') : q.a;

/* ---------- the overlay ---------- */
const ov = document.createElement('div'); ov.id = 'qz'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'qzT');
ov.innerHTML = '<div class="qz-bg" aria-hidden="true"><i class="r"></i><i class="m"></i><i class="f"></i></div><canvas class="qz-fx" aria-hidden="true"></canvas>'
  + '<div class="qz-wrap"><header class="qz-top"><b id="qzT">⚡ Rapid Fire</b><span class="qz-hd" id="qzHd"></span><button type="button" class="qz-x" data-q="close">✕</button></header><main class="qz-body" id="qzB" aria-live="polite"></main></div>';
document.body.appendChild(ov);
const body = ov.querySelector('#qzB'), hd = ov.querySelector('#qzHd'), xBtn = ov.querySelector('.qz-x');
const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (_) { return false; } };
const fmt = n => String(Math.round(n));
/* ---------- effects: sparks and confetti on one small canvas, points that fly to the score, numbers that count up ---------- */
const FX = {cv: ov.querySelector('.qz-fx'), ps: [], w: 0, h: 0, dirty: false};
FX.g = FX.cv.getContext('2d');
function fxSize(){ const w = ov.clientWidth, h = ov.clientHeight, d = Math.min(2, window.devicePixelRatio || 1);
  if (w !== FX.w || h !== FX.h) { FX.w = w; FX.h = h; FX.cv.width = Math.round(w*d); FX.cv.height = Math.round(h*d); FX.g.setTransform(d, 0, 0, d, 0, 0); } }
const SPARK = ['#ffd35c', '#ffb347', '#fff3c4', '#ff8a2b', '#7be0a5'], CONF = ['#ffd35c', '#ff7a59', '#7be0a5', '#a98bff', '#3ec6ff', '#ff4d6d'];
function burst(el, n){ if (calm() || !el) return; fxSize(); const r = el.getBoundingClientRect(), o = ov.getBoundingClientRect(), x = r.left + r.width/2 - o.left, y = r.top + r.height/2 - o.top;
  for (let i = 0; i < n; i++) { const a = Math.random()*Math.PI*2, v = 160 + Math.random()*340;
    FX.ps.push({x: x + (Math.random() - .5)*r.width*.6, y, vx: Math.cos(a)*v, vy: Math.sin(a)*v - 220, g: 640, life: 0, max: .6 + Math.random()*.6, s: 2 + Math.random()*3.5, c: SPARK[i % SPARK.length], r: 0, sp: 0, k: i % 3 ? 0 : 2}); } }
function confetti(n){ if (calm()) return; fxSize();
  for (let i = 0; i < n; i++) FX.ps.push({x: Math.random()*FX.w, y: -20 - Math.random()*FX.h*.5, vx: (Math.random() - .5)*80, vy: 120 + Math.random()*160, g: 60, life: 0, max: 3.2 + Math.random(), s: 4 + Math.random()*3, c: CONF[i % CONF.length], r: Math.random()*6, sp: (Math.random() - .5)*10, k: 1}); }
function fxStep(dt){ const g = FX.g; if (!FX.ps.length) { if (FX.dirty) { g.clearRect(0, 0, FX.w, FX.h); FX.dirty = false; } return; }
  const s = dt/1000; g.clearRect(0, 0, FX.w, FX.h); FX.dirty = true; FX.ps = FX.ps.filter(p => (p.life += s) < p.max);
  for (const p of FX.ps) { p.vy += p.g*s; p.vx *= .985; p.x += p.vx*s; p.y += p.vy*s; p.r += p.sp*s; g.globalAlpha = Math.max(0, 1 - Math.pow(p.life/p.max, 2)); g.fillStyle = p.c;
    if (p.k === 1) { g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillRect(-p.s, -p.s*.45, p.s*2, p.s*.9); g.restore(); }
    else if (p.k === 2) { g.beginPath(); for (let j = 0; j < 8; j++) { const a = j*Math.PI/4, rr = j % 2 ? p.s*.45 : p.s*1.6; g.lineTo(p.x + Math.cos(a)*rr, p.y + Math.sin(a)*rr); } g.fill(); }
    else { g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); } }
  g.globalAlpha = 1; }
function flyPts(from, txt){ const sc = ov.querySelector('#qzSc'); if (!from || !sc || calm()) return;
  const a = from.getBoundingClientRect(), b = sc.getBoundingClientRect(), o = ov.getBoundingClientRect(), el = document.createElement('span');
  const x0 = a.left + a.width/2 - o.left, y0 = a.top + a.height/2 - o.top, dx = b.left + b.width/2 - o.left - x0, dy = b.top + b.height/2 - o.top - y0;
  el.className = 'qz-fly'; el.dir = 'ltr'; el.textContent = txt; el.style.left = x0 + 'px'; el.style.top = y0 + 'px'; ov.appendChild(el);
  const an = el.animate([{transform: 'translate(-50%,-50%) scale(.5)', opacity: 0}, {transform: 'translate(-50%,-120%) scale(1.6)', opacity: 1, offset: .3}, {transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.6)`, opacity: .9}],
    {duration: 950, easing: 'cubic-bezier(.5,0,.3,1)'});
  an.onfinish = () => { el.remove(); sc.classList.remove('bump'); void sc.offsetWidth; sc.classList.add('bump'); }; }
const bumpEl = (el, cls) => { if (!el) return; el.classList.remove(cls || 'bump'); void el.offsetWidth; el.classList.add(cls || 'bump'); };
function flash(col){ if (calm()) return; ov.style.setProperty('--fl', col); ov.classList.remove('qz-flash'); void ov.offsetWidth; ov.classList.add('qz-flash'); }
const ivEl = document.createElement('div'); ivEl.id = 'qzInv'; ivEl.hidden = true; ivEl.setAttribute('role', 'alertdialog'); document.body.appendChild(ivEl);
const ST = {view: '', cat: CAT[save.qzCat] ? save.qzCat : 'all', mode: 'solo', ids: [], seed: 0, k: -1, el: 0, phase: '', sel: -1, ans: [], sc: 0, scShown: 0, st: 0, best: 0, cr: 0, op: null, revT: 0, cd: null, tick: -1, raf: 0, last: 0, scope: 'week', res: null, msg: '', cu: null};
const setHd = h => { hd.innerHTML = h || ''; ov.classList.remove('qz-hot'); };
const btn = (q, label, cls, extra) => `<button type="button" class="qz-btn${cls ? ' ' + cls : ''}" data-q="${q}"${extra || ''}>${label}</button>`;

function open(view){ if (ov.hidden) { ov.hidden = false; document.body.classList.add('qz-on'); window.__qzOn = true; try { Sound.init(); Sound.hush('quiz', true); } catch (_) {}
    ST.last = 0; cancelAnimationFrame(ST.raf); ST.raf = requestAnimationFrame(loop); }
  xBtn.setAttribute('aria-label', tr('Close')); ov.querySelector('#qzT').textContent = tr('⚡ Rapid Fire'); ov.dir = document.body.classList.contains('rtl') ? 'rtl' : 'ltr';
  loadBank().catch(() => {});
  if (view === 'board') vBoard('week'); else if (view === 'rooms') vRooms(); else if (RM.phase === 'off') vHome();
  setTimeout(() => { const f = body.querySelector('button:not([disabled])'); f && f.focus({preventScroll: true}); }, 30); }
function close(){ if (RM.phase !== 'off') leaveRoom(); ST.view = ''; ST.phase = ''; ST.cu = null; FX.ps = []; fxStep(0); ov.classList.remove('qz-hot', 'qz-flash'); ov.hidden = true; document.body.classList.remove('qz-on'); window.__qzOn = false;
  cancelAnimationFrame(ST.raf); try { Sound.hush('quiz', false); } catch (_) {} refreshUI(); }
function back(){ if (ST.view === 'home' || ST.view === '') return close();
  if (RM.phase !== 'off') { leaveRoom(); return vRooms(); }
  vHome(); }

/* ---------- home ---------- */
function vHome(msg){ ST.view = 'home'; ST.phase = ''; setHd('');
  const best = save.qzBest || 0;
  body.innerHTML = `<p class="qz-lead">${esc(tr('Question cards about Isha: practices, mantras, sandhya and sacred places. 10 cards, 15 seconds each.'))}</p>
  <div class="qz-cats" role="radiogroup" aria-label="${esc(tr('Topic'))}">${CATS.map(c => `<button type="button" class="qz-chip${ST.cat === c[0] ? ' on' : ''}" role="radio" aria-checked="${ST.cat === c[0]}" data-cat="${c[0]}" style="--c:${c[3]}"><span aria-hidden="true">${c[1]}</span> ${esc(tr(c[2]))}</button>`).join('')}</div>
  <div class="qz-big">
    <button type="button" class="qz-tile t-solo" data-q="solo"><span class="qz-ti" aria-hidden="true">🎯</span><b>${esc(tr('Play alone'))}</b><small>${esc(best ? tr('Your best: {n}', {n: best}) : tr('10 quick cards'))}</small></button>
    <button type="button" class="qz-tile t-rooms" data-q="rooms"><span class="qz-ti" aria-hidden="true">👥</span><b>${esc(tr('Play together'))}</b><small>${esc(tr('Live rooms with other pilgrims'))}</small></button>
    <button type="button" class="qz-tile t-board" data-q="board"><span class="qz-ti" aria-hidden="true">🏆</span><b>${esc(tr('Top of the week'))}</b><small>${esc(tr('A new board every Monday'))}</small></button>
  </div>
  <label class="qz-pub"><input type="checkbox" id="qzPub"${save.qzPublic === false ? '' : ' checked'}> <span>${esc(tr('Show my name ({name}) on the weekly board', {name: myName()}))}</span></label>
  ${msg ? `<p class="qz-msg" role="status">${esc(msg)}</p>` : ''}
  <p class="qz-src">${esc(tr('Every question comes from isha.sadhguru.org. A fan-made game, not affiliated with Isha Foundation.'))}</p>`; }

/* ---------- solo ---------- */
function resetRound(){ ST.k = -1; ST.sc = 0; ST.scShown = 0; ST.st = 0; ST.best = 0; ST.cr = 0; ST.ans = []; ST.res = null; }
async function startSolo(){ if (RM.phase !== 'off') leaveRoom();
  body.innerHTML = `<p class="qz-wait">${esc(tr('Shuffling the cards…'))}</p>`;
  try { await loadBank(); } catch (_) { return vHome(tr('Couldn’t load the questions. Check your connection and try again.')); }
  if (ov.hidden) return;
  ST.mode = 'solo'; ST.seed = (Math.random()*2147483647) | 0; ST.ids = pick(ST.cat, ST.seed, new Set(save.qzSeen || [])); resetRound();
  vCount(() => { ST.k = 0; vCard(); }); }
function vCount(cb){ ST.view = 'count'; ST.phase = ''; setHd('');
  body.innerHTML = `<div class="qz-count"><div class="qz-cring"><b id="qzCd" class="bump">3</b></div><p>${esc(tr('Get ready…'))}</p></div>`; ST.cd = {t: 0, n: 3, cb}; beep(0);
  bumpEl(body.querySelector('.qz-cring')); }
function beep(n){ try { Sound.tone(n ? 880 : 660, n ? 880 : 660, .09, .07, 'triangle'); } catch (_) {} }

function vCard(){ ST.view = 'card'; const id = ST.ids[ST.k], q = BANK && BANK.get(id), c = CAT[q ? q.cat : 'all'];
  ST.op = ST.mode === 'room' ? RM.op(ST.k) : opts(q, ST.seed, ST.k); ST.sel = -1; ST.phase = 'ask'; ST.el = 0; ST.tick = -1; ST.revT = 0;
  ov.classList.remove('qz-hot'); setHd(`<span class="qz-sc" id="qzSc">⚡ <span id="qzScN">${fmt(ST.scShown)}</span></span>`);
  const past = ST.mode === 'room' ? RM.mine : ST.ans;
  const pips = Array.from({length: N}, (_, j) => `<i class="${j < ST.k ? (past[j] && past[j].ok ? 'ok' : 'no') : j === ST.k ? 'cur' : ''}"></i>`).join('');
  body.innerHTML = `${ST.mode === 'room' ? '<div class="qz-live" id="qzLive"></div>' : ''}
  <div class="qz-meta"><span class="qz-k">${ST.k + 1}/${N}</span><span class="qz-pips" aria-hidden="true">${pips}</span><span class="qz-stk${ST.st > 2 ? ' hot' : ''}" id="qzStk"${ST.st > 1 ? '' : ' hidden'}>🔥×${ST.st}</span></div>
  <div class="qz-stack"><div class="qz-u2" aria-hidden="true" style="--c:${c[3]}"></div><div class="qz-u1" aria-hidden="true" style="--c:${c[3]}"></div>
    <div class="qz-card" id="qzCard" style="--c:${c[3]}"><div class="qz-time" aria-hidden="true"><i id="qzTm"></i></div>
      <div class="qz-ring" id="qzRing" aria-hidden="true"><b id="qzSec">${QT/1000}</b></div>
      <span class="qz-lv" title="${esc(tr('Level {n}', {n: q ? q.lvl : 1}))}">${q ? '●'.repeat(q.lvl) + '○'.repeat(3 - q.lvl) : ''}</span><span class="qz-wm" aria-hidden="true">${c[1]}</span>
      <span class="qz-cat"><span aria-hidden="true">${c[1]}</span> ${esc(tr(c[2]))}</span>
      <p class="qz-q" dir="auto" id="qzQ">${esc(q ? q.q : '…')}</p>${q && q.type === 'tf' ? `<p class="qz-tfh">${esc(tr('True or false?'))}</p>` : ''}<span class="qz-pop" id="qzPop" dir="auto" hidden></span></div></div>
  <div class="qz-opts${ST.op.tf ? ' tf' : ''}" role="group" aria-labelledby="qzQ">${ST.op.o.map((o, i) => `<button type="button" class="qz-o" data-o="${i}"><b aria-hidden="true">${ST.op.tf ? (i ? '✗' : '✓') : 'ABCD'[i]}</b><span dir="auto">${esc(o)}</span></button>`).join('')}</div>
  <div class="qz-fact" id="qzF" hidden></div>`;
  if (ST.mode === 'room') liveStrip();
  try { Sound.tone(260, 820, .14, .02, 'sine'); } catch (_) {}
  const f = body.querySelector('.qz-o'); f && f.focus({preventScroll: true}); }
function answer(i){ if (ST.view !== 'card' || ST.phase !== 'ask' || !ST.op || i >= ST.op.o.length) return;
  const ms = Math.round(Math.min(QT, ST.el));
  if (ST.mode === 'room') return roomAnswer(i, ms);
  const ok = i === ST.op.c; ST.sel = i; ST.st = ok ? ST.st + 1 : 0; const p = ok ? pts(ms, ST.st) : 0; ST.sc += p; if (ok) ST.cr++; ST.best = Math.max(ST.best, ST.st);
  ST.ans.push({q: ST.ids[ST.k], ok, ms: ok ? ms : null, sel: i}); reveal(ok, p, false); }
function timeUp(){ if (ST.phase !== 'ask') return;
  if (ST.mode === 'room') return roomAnswer(-1, QT);
  ST.sel = -1; ST.st = 0; ST.ans.push({q: ST.ids[ST.k], ok: false, ms: null, sel: -1}); reveal(false, 0, true); }
function reveal(ok, p, timeout){ ST.phase = 'rev'; ST.revT = 0; const q = BANK && BANK.get(ST.ids[ST.k]);
  body.querySelectorAll('.qz-o').forEach(b => { const i = +b.dataset.o; b.disabled = true; if (i === ST.op.c) b.classList.add('ok'); else if (i === ST.sel) b.classList.add('no'); else b.classList.add('dim'); });
  const pop = body.querySelector('#qzPop'); if (pop) { pop.hidden = false; pop.className = 'qz-pop ' + (ok ? 'ok' : 'no'); pop.textContent = ok ? '+' + p : timeout ? tr('Time’s up') : tr('Not quite'); }
  ov.classList.remove('qz-hot'); const ring = body.querySelector('#qzRing'), card = body.querySelector('#qzCard'); if (ring) ring.className = 'qz-ring done'; if (card) card.classList.remove('tremble');
  const sk = body.querySelector('#qzStk'); if (sk) { sk.hidden = ST.st < 2; sk.textContent = '🔥×' + ST.st; sk.classList.toggle('hot', ST.st > 2); if (ok && ST.st > 1) bumpEl(sk); }
  const me = ST.mode === 'room' ? (RM.mine[ST.k] || {}) : ST.ans[ST.ans.length - 1] || {}, fast = ok && me.ms != null && me.ms < 3000;
  if (card && (timeout || fast)) { const s = document.createElement('span'); s.className = 'qz-stamp ' + (timeout ? 'time' : 'fast'); s.textContent = timeout ? '⏰ ' + tr('Time’s up') : '⚡ ' + tr('Fast!'); card.appendChild(s); }
  const pip = body.querySelector('.qz-pips i.cur'); if (pip) pip.className = ok ? 'ok' : 'no';
  const good = body.querySelector('.qz-o.ok');
  if (ok) { burst(good, 46); flyPts(good, '+' + p); flash('rgba(80,255,160,.16)'); }
  else { flash('rgba(255,60,60,.18)'); if (good) good.classList.add('miss'); }
  try { if (ok) { const u = 1 + .06*Math.min(6, ST.st - 1); Sound.tone(660*u, 990*u, .14, .1, 'triangle'); Sound.tone(990*u, 1320*u, .16, .08, 'triangle', .1); if (ST.st > 2) Sound.tone(1320*u, 1760*u, .14, .06, 'triangle', .2); }
    else if (timeout) { Sound.tone(392, 196, .5, .09, 'triangle'); } else Sound.tone(300, 190, .22, .08, 'triangle'); } catch (_) {}
  const f = body.querySelector('#qzF'); if (f && q) { f.hidden = false;
    f.innerHTML = `<p><b>💡 ${esc(tr('Did you know?'))}</b> <span dir="auto">${esc(q.fact)}</span></p><div class="qz-fr"><a href="${esc(q.src)}" target="_blank" rel="noopener">${esc(tr('Source'))}: isha.sadhguru.org ↗</a>${ST.mode === 'solo' ? `<button type="button" class="qz-next" data-q="next"><i id="qzNb"></i><span>${esc(ST.k < N - 1 ? tr('Next') : tr('See my score'))} ›</span></button>` : ''}</div>`;
    const nb = f.querySelector('.qz-next'); nb && nb.focus({preventScroll: true}); } }
function next(){ if (ST.mode !== 'solo' || ST.phase !== 'rev') return; if (ST.k < N - 1) { ST.k++; vCard(); } else endSolo(); }

function rewardRound(cr){ const today = new Date().toISOString().slice(0, 10), d = (save.qzDay && save.qzDay.d === today) ? save.qzDay : {d: today, c: 0};
  const give = Math.max(0, Math.min(cr, 10, 40 - d.c)); d.c += give; save.qzDay = d; save.qzN = (save.qzN || 0) + 1;
  const Y = window.__yatra; if (Y && Y.stamp) try { Y.stamp('b-curious'); } catch (_) {}
  if (window.__YE) __YE('quizDone', {n: cr});
  if (give) addCoins(give); else persist(); return {give, capped: d.c >= 40}; }
function endSolo(){ ST.view = 'end'; ST.phase = ''; setHd('');
  const pb = ST.sc > (save.qzBest || 0); if (pb) save.qzBest = ST.sc;
  const seen = (save.qzSeen || []).filter(x => !ST.ids.includes(x)); save.qzSeen = seen.concat(ST.ids).slice(-60);
  const rw = rewardRound(ST.cr);
  const stars = ST.cr >= 9 ? 3 : ST.cr >= 7 ? 2 : ST.cr >= 4 ? 1 : 0;
  body.innerHTML = `<div class="qz-end"><div class="qz-stars" aria-hidden="true">${[0, 1, 2].map(i => `<span class="qz-star${i < stars ? ' on' : ''}" style="--d:${(.35 + i*.3).toFixed(2)}s">★</span>`).join('')}</div>
    <div class="qz-score"><small>${esc(tr('Your score'))}</small><b data-v="${ST.sc}">${calm() ? ST.sc : 0}</b></div>
    <p class="qz-line">${esc(tr('{c} of 10 correct · best streak {s}', {c: ST.cr, s: ST.best}))}</p>
    ${pb ? `<p class="qz-pb">🎉 ${esc(tr('New personal best!'))}</p>` : ''}
    <p class="qz-coins">${rw.give ? '+' + rw.give + ' 🪙' : rw.capped ? esc(tr('Today’s coins from Rapid Fire are all collected. Play for fun!')) : ''}</p>
    <p class="qz-rank" id="qzRank" role="status">${esc(save.qzPublic === false ? tr('Your name is hidden from the weekly board. You can change this on the first page.') : tr('Saving to this week’s board…'))}</p>
    <div class="qz-btns">${btn('solo', '🔁 ' + esc(tr('Play again')))}${btn('review', '📖 ' + esc(tr('Review answers')), 'ghost')}${btn('board', '🏆 ' + esc(tr('Top of the week')), 'ghost')}</div>
    ${btn('home', '‹ ' + esc(tr('Back')), 'link')}</div>`;
  ST.review = ST.ans.map(a => Object.assign({}, a)); ST.reviewSeed = ST.seed;
  ST.cu = calm() ? null : {el: body.querySelector('.qz-score b'), to: ST.sc, t: 0, dur: 1300};
  if (stars >= 2 || pb) setTimeout(() => { if (ST.view === 'end') confetti(90); }, 900);
  [0, 1, 2].slice(0, stars).forEach(i => setTimeout(() => { if (ST.view === 'end') try { Sound.tone(784 + i*196, 1046 + i*262, .16, .07, 'triangle'); } catch (_) {} }, 350 + i*300));
  submit('solo', ST.ans).then(showRank); try { Sound.bell(784, .1); } catch (_) {} body.querySelector('.qz-btn').focus({preventScroll: true}); }
async function submit(mode, ans){ if (save.qzPublic === false) return {skip: 1};
  const r = await RPC('quiz_submit', {p_dev: devId, p_name: myName(), p_mode: mode, p_ans: ans.map(a => ({q: a.q, ok: !!a.ok, ms: a.ok ? Math.max(400, Math.min(QT, a.ms | 0)) : null}))});
  if (r && r.ok) BD.t = 0; return r || {error: 'net'}; }
function showRank(r){ ST.res = r; const el = body.querySelector('#qzRank'); if (!el || !r || r.skip) return;
  el.textContent = r.ok ? tr('This week: #{r} · your best {b}', {r: r.rank, b: r.best})
    : r.error === 'name' ? tr('This name can’t be shown on the board. Try another name in the settings.')
    : r.error === 'too_fast' ? tr('Rounds are saved at most once every 30 seconds.')
    : r.error === 'limit' ? tr('That’s today’s limit for the board. See you tomorrow!')
    : tr('Couldn’t reach the board right now.');
  el.classList.toggle('ok', !!r.ok); }
function vReview(){ ST.view = 'review'; setHd(''); const a = ST.review || [];
  body.innerHTML = `<h3 class="qz-h">${esc(tr('Your answers'))}</h3><ol class="qz-rev">${a.map((x, k) => { const q = BANK && BANK.get(x.q); if (!q) return '';
      const op = opts(q, ST.reviewSeed, k), yours = x.sel >= 0 ? op.o[x.sel] : null;
      return `<li class="${x.ok ? 'ok' : 'no'}"><span class="qz-rm" aria-label="${esc(tr(x.ok ? 'Correct' : 'Not quite'))}">${x.ok ? '✓' : '✗'}</span><div><p dir="auto">${esc(q.q)}</p>
        <p class="qz-ra">✅ <b dir="auto">${esc(answerText(q))}</b>${!x.ok && yours ? ` · <s dir="auto">${esc(yours)}</s>` : ''}</p><p class="qz-rf" dir="auto">${esc(q.fact)} <a href="${esc(q.src)}" target="_blank" rel="noopener">↗</a></p></div></li>`; }).join('')}</ol>
    <div class="qz-btns">${btn('solo', '🔁 ' + esc(tr('Play again')))}${btn('home', '‹ ' + esc(tr('Back')), 'ghost')}</div>`; }

/* ---------- top of the week ---------- */
const BD = {t: 0, rows: null, lang: '', tex: null};
const medal = i => ['🥇', '🥈', '🥉'][i] || String(i + 1);
function untilTxt(iso){ const ms = Date.parse(iso) - Date.now(); if (!(ms > 0)) return ''; const d = Math.floor(ms/86400000), h = Math.floor(ms % 86400000/3600000), m = Math.floor(ms % 3600000/60000);
  return d ? tr('{d} d {h} h', {d, h}) : h ? tr('{h} h {m} min', {h, m}) : tr('{m} min', {m: Math.max(1, m)}); }
async function vBoard(scope){ ST.view = 'board'; ST.scope = scope === 'last' ? 'last' : 'week'; setHd('');
  const tabs = `<div class="qz-tabs" role="tablist">${[['week', S('This week')], ['last', S('Last week')]].map(([k, l]) => `<button type="button" role="tab" aria-selected="${ST.scope === k}" class="qz-tab${ST.scope === k ? ' on' : ''}" data-scope="${k}">${esc(tr(l))}</button>`).join('')}</div>`;
  body.innerHTML = `<h3 class="qz-h">🏆 ${esc(tr('Top of the week'))}</h3>${tabs}<p class="qz-wait">${esc(tr('Loading…'))}</p>`;
  const r = await RPC('quiz_board', {p_scope: ST.scope, p_limit: 20, p_dev: devId});
  if (ST.view !== 'board') return;
  if (!r || !Array.isArray(r.rows)) { body.innerHTML = `<h3 class="qz-h">🏆 ${esc(tr('Top of the week'))}</h3>${tabs}<p class="qz-msg">${esc(tr('Couldn’t reach the board right now.'))}</p>${btn('home', '‹ ' + esc(tr('Back')), 'ghost')}`; return; }
  if (ST.scope === 'week') { BD.rows = r.rows.slice(0, 5); BD.t = now_(); drawBoard(); }
  const me = r.me && r.me.rank ? r.me : null, left = ST.scope === 'week' && r.reset ? untilTxt(r.reset) : '';
  const rows = r.rows.map((x, i) => `<li class="${i < 3 ? 'top t' + i : ''}${me && me.rank === i + 1 ? ' me' : ''}"><span class="qz-rk">${medal(i)}</span><span class="qz-nm" dir="auto">${esc(x.name)}</span><span class="qz-cc">${esc(tr('{c}/10', {c: x.correct}))}</span><b>${x.score}</b></li>`).join('');
  body.innerHTML = `<h3 class="qz-h">🏆 ${esc(tr('Top of the week'))}</h3>${tabs}
    <p class="qz-sub">${esc((r.players || 0) === 1 ? tr('1 player') : tr('{n} players', {n: r.players || 0}))}${left ? ' · ' + esc(tr('New board in {t}', {t: left})) : ''}</p>
    ${rows ? `<ol class="qz-lb">${rows}</ol>` : `<p class="qz-msg">${esc(ST.scope === 'week' ? tr('No scores yet this week. Be the first!') : tr('No scores last week.'))}</p>`}
    ${me ? `<p class="qz-me">${esc(tr('You: #{r} · best {b}', {r: me.rank, b: me.best}))}</p>` : ''}
    <div class="qz-btns">${btn('solo', '🎯 ' + esc(tr('Play alone')))}${btn('home', '‹ ' + esc(tr('Back')), 'ghost')}</div>`; }

/* ---------- live rooms over the lobby channel (event "qz"); the host keeps time, everyone scores the same way ---------- */
const RM = {id: '', host: '', amHost: false, phase: 'off', pl: new Map(), ids: [], seed: 0, cat: 'all', k: -1, t0: 0, qAt: 0, revK: -1, nextAt: 0, mine: [], joinT: 0, adT: 0, miss: 0, inv: new Map(), ops: [], timer: 0, msg: '',
  op(k){ if (!this.ops[k]) this.ops[k] = opts(BANK && BANK.get(this.ids[k]), this.seed, k); return this.ops[k]; }};
const ADS = new Map(), RL = new Map(), INVR = new Map();
const live = () => Net.mode === 'cloud' && Net.state === 'live' && !!(Net.cl && Net.cl.ch);
const meId = () => (Net.cl && Net.cl.id) || '';
const nameOf = id => id === meId() ? myName() : cleanTxt(((Net.remotes.get(id) || {}).name) || '', 14);
const pl0 = () => ({sc: 0, cr: 0, st: 0, shown: 0, a: {}, gone: false});
const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
function send(p){ if (!live()) return false; p.i = meId(); try { Net.cl.ch.send({type: 'broadcast', event: 'qz', payload: p}).catch(() => {}); } catch (_) { return false; } return true; }
function bc(p){ p.r = RM.id; send(p); recv(Object.assign({}, p, {i: meId()}), true); }   // broadcasts don't echo back to the sender, so apply our own message here too
function rate(id){ const t = now_(), e = RL.get(id) || [0, t]; if (t - e[1] > 5000) { e[0] = 0; e[1] = t; } e[0]++; RL.set(id, e); return e[0] <= 40; }
window.__qzRecv = p => { try { recv(p, false); } catch (e) { reportErr(e, 'qz:recv'); } };
function recv(p, local){
  if (!p || typeof p !== 'object' || typeof p.t !== 'string') return;
  const from = p.i; if (typeof from !== 'string' || !/^[a-z0-9]{4,16}$/.test(from)) return;
  if (!local && (from === meId() || !Net.remotes.has(from) || !rate(from))) return;
  const r = typeof p.r === 'string' && /^[a-z0-9]{6}$/.test(p.r) ? p.r : ''; if (!r) return;
  switch (p.t) {
    case 'ad': if (!local) { ADS.set(r, {host: from, n: Math.max(1, Math.min(MAXP, p.n | 0)), c: CAT[p.c] ? p.c : 'all', p: p.p === 'play' ? 'play' : 'lobby', ts: now_()}); if (ST.view === 'rooms') roomsSoon(); } return;
    case 'iv': if (!local && p.to === meId()) gotInvite(from, r, p); return;
    case 'jn': if (!local && RM.amHost && r === RM.id) hostJoin(from); return;
    case 'no': if (!local && p.to === meId() && RM.phase === 'joining' && r === RM.id) joinFail(p.why); return;
  }
  if (r !== RM.id || RM.phase === 'off') return;
  const isHost = from === RM.host;
  switch (p.t) {
    case 'lv': if (isHost && !RM.amHost) hostGone(); else if (RM.amHost && !local) dropPlayer(from); return;
    case 'rs': if (isHost) gotRoster(p); return;
    case 'go': if (isHost) gotGo(p); return;
    case 'q': if (isHost) gotQ(p.k | 0); return;
    case 'an': gotAns(from, p); return;
    case 'rv': if (isHost) gotRev(p.k | 0); return;
    case 'en': if (isHost) gotEnd(p); return;
    case 'lb': if (isHost) gotLobby(); return;
  }
}
function startTimer(){ clearInterval(RM.timer); RM.timer = setInterval(() => { try { roomTick(now_()); } catch (e) { reportErr(e, 'qz:room'); } }, 200); }
function resetRM(){ clearInterval(RM.timer); Object.assign(RM, {id: '', host: '', amHost: false, phase: 'off', pl: new Map(), ids: [], seed: 0, k: -1, t0: 0, qAt: 0, revK: -1, nextAt: 0, mine: [], joinT: 0, adT: 0, miss: 0, ops: [], timer: 0}); RM.inv.clear(); try { renderPeople(); } catch (_) {} }
function leaveRoom(){ if (RM.phase !== 'off' && RM.id) { if (RM.amHost) ADS.delete(RM.id); send({t: 'lv', r: RM.id}); } resetRM(); }
async function createRoom(){ if (!live()) return vRooms(); leaveRoom();
  body.innerHTML = `<p class="qz-wait">${esc(tr('Opening a room…'))}</p>`;
  try { await loadBank(); } catch (_) { return vRooms(tr('Couldn’t load the questions. Check your connection and try again.')); }
  RM.id = rid(); RM.host = meId(); RM.amHost = true; RM.phase = 'lobby'; RM.cat = ST.cat; RM.pl = new Map([[meId(), pl0()]]); RM.adT = 0;
  startTimer(); vLobby(); try { renderPeople(); } catch (_) {} }
async function joinRoom(r, host){ if (!live() || !Net.remotes.has(host)) return vRooms(tr('Couldn’t join that room.'));
  leaveRoom(); body.innerHTML = `<p class="qz-wait">${esc(tr('Joining…'))}</p>`;
  try { await loadBank(); } catch (_) { return vRooms(tr('Couldn’t load the questions. Check your connection and try again.')); }
  RM.id = r; RM.host = host; RM.amHost = false; RM.phase = 'joining'; RM.joinT = now_(); RM.pl = new Map(); startTimer();
  send({t: 'jn', r}); vLobby(); }
function joinFail(why){ resetRM(); vRooms(why === 'full' ? tr('That room is full.') : why === 'started' ? tr('That room is already playing. Try again in a minute.') : tr('Couldn’t join that room.')); }
function bcRoster(){ bc({t: 'rs', p: RM.phase === 'play' ? 'play' : 'lobby', c: RM.cat, pl: [...RM.pl.keys()].filter(id => !RM.pl.get(id).gone)}); }
function hostJoin(from){ const n = nameOf(from);
  if (RM.pl.has(from) && !RM.pl.get(from).gone) return bcRoster();
  if (RM.phase !== 'lobby') return void send({t: 'no', r: RM.id, to: from, why: 'started'});
  if (RM.pl.size >= MAXP || !n || MUTED.has(n)) return void send({t: 'no', r: RM.id, to: from, why: 'full'});
  RM.pl.set(from, pl0()); RM.inv.delete(from); bcRoster(); try { Sound.pop(); } catch (_) {} try { renderPeople(); } catch (_) {} }
function dropPlayer(id){ const p = RM.pl.get(id); if (!p) return; if (RM.phase === 'lobby') RM.pl.delete(id); else p.gone = true; bcRoster(); try { renderPeople(); } catch (_) {} }
function gotRoster(p){ if (!Array.isArray(p.pl)) return; const ids = p.pl.filter(id => typeof id === 'string' && /^[a-z0-9]{4,16}$/.test(id)).slice(0, MAXP);
  if (!RM.amHost) { if (!ids.includes(meId())) { if (RM.phase !== 'joining') { resetRM(); vRooms(tr('You’re no longer in that room.')); } return; }
    const old = RM.pl; RM.pl = new Map(ids.map(id => [id, old.get(id) || pl0()])); old.forEach((v, id) => { if (!RM.pl.has(id) && RM.phase === 'play') { v.gone = true; RM.pl.set(id, v); } });
    RM.cat = CAT[p.c] ? p.c : 'all'; if (RM.phase === 'joining') { RM.phase = 'lobby'; try { Sound.pop(); } catch (_) {} } }
  if (ST.view === 'lobby') vLobby(); else if (ST.view === 'card') liveStrip(); }
function hostStart(){ if (!RM.amHost || RM.phase !== 'lobby' || [...RM.pl.values()].filter(p => !p.gone).length < 2) return;
  const seed = (Math.random()*2147483647) | 0; bc({t: 'go', s: seed, q: pick(RM.cat, seed), c: RM.cat}); RM.qAt = now_() + 3300; }
function gotGo(p){ if (!Array.isArray(p.q) || p.q.length !== N || !p.q.every(x => typeof x === 'string' && /^[a-z]{2}\d{3}$/.test(x))) return;
  RM.ids = p.q.slice(); RM.seed = p.s | 0; RM.cat = CAT[p.c] ? p.c : 'all'; RM.ops = []; RM.k = -1; RM.revK = -1; RM.nextAt = 0; RM.mine = [];
  RM.pl.forEach(v => Object.assign(v, {sc: 0, cr: 0, st: 0, shown: 0, a: {}})); RM.phase = 'play';
  if (ov.hidden) open(); ST.mode = 'room'; ST.ids = RM.ids; ST.seed = RM.seed; resetRound(); vCount(null); }
function gotQ(k){ if (RM.phase !== 'play' || k < 0 || k >= N || k <= RM.k) return;
  for (let j = 0; j < k; j++) if (!RM.mine[j]) RM.mine[j] = {q: RM.ids[j], ok: false, ms: null, sel: -1};
  RM.k = k; RM.t0 = now_(); RM.qAt = 0; ST.k = k; ST.cd = null; vCard(); }
function roomAnswer(i, ms){ if (ST.phase !== 'ask') return; ST.phase = 'wait'; ST.sel = i;
  body.querySelectorAll('.qz-o').forEach(b => { b.disabled = true; if (+b.dataset.o === i) b.classList.add('sel'); });
  const pop = body.querySelector('#qzPop'); if (pop) { pop.hidden = false; pop.className = 'qz-pop wait'; pop.textContent = i < 0 ? tr('Time’s up') : tr('Locked in'); }
  bc({t: 'an', k: RM.k, o: i, ms}); }
function gotAns(from, p){ const k = p.k | 0, pl = RM.pl.get(from); if (RM.phase !== 'play' || k !== RM.k || !pl || pl.a[k]) return;
  const o = Math.max(-1, Math.min(3, p.o | 0)), ms = Math.max(0, Math.min(QT, p.ms | 0)), ok = o >= 0 && o === RM.op(k).c;
  pl.st = ok ? pl.st + 1 : 0; pl.sc += ok ? pts(ms, pl.st) : 0; if (ok) pl.cr++; pl.a[k] = {o, ok, ms};
  if (from === meId()) RM.mine[k] = {q: RM.ids[k], ok, ms: ok ? ms : null, sel: o};
  if (ST.view === 'card') liveStrip(); }
function gotRev(k){ if (RM.phase !== 'play' || k < 0 || k >= N) return;
  if (k > RM.k) { RM.k = k; ST.k = k; vCard(); }
  if (k !== RM.k || ST.phase === 'rev') return;
  const me = RM.pl.get(meId()); if (!RM.mine[k]) RM.mine[k] = {q: RM.ids[k], ok: false, ms: null, sel: -1};
  RM.pl.forEach(v => { v.shown = v.sc; });
  const mine = RM.mine[k]; ST.sc = me ? me.sc : 0; ST.st = me ? me.st : 0; ST.cr = me ? me.cr : 0; ST.sel = mine.sel; ST.best = Math.max(ST.best, ST.st);
  const a = me && me.a[k], p = a && a.ok ? pts(a.ms, me.st) : 0;
  reveal(!!(a && a.ok), p, !a || a.o < 0); liveStrip(true); }
function gotEnd(p){ if (RM.phase !== 'play') return;
  if (Array.isArray(p.sc)) p.sc.forEach(e => { if (Array.isArray(e) && RM.pl.has(e[0])) { const v = RM.pl.get(e[0]); v.sc = v.shown = Math.max(0, Math.min(2000, e[1] | 0)); v.cr = Math.max(0, Math.min(N, e[2] | 0)); } });
  finishRoom(''); }
function finishRoom(note){ for (let j = 0; j < N; j++) if (!RM.mine[j]) RM.mine[j] = {q: RM.ids[j], ok: false, ms: null, sel: -1};
  RM.pl.forEach(v => { v.shown = v.sc; });   // a round cut short mid-card still counts the answers already given, as the board will
  RM.phase = RM.amHost ? 'lobby' : 'end'; if (!RM.amHost && note) RM.phase = 'off';
  const me = RM.pl.get(meId()) || pl0(), rw = rewardRound(me.cr);
  ST.review = RM.mine.map(a => Object.assign({}, a)); ST.reviewSeed = RM.seed; ST.mode = 'room'; ST.res = null;
  vPodium(note, rw); submit('room', RM.mine).then(showRank); }
function gotLobby(){ if (RM.amHost) return; RM.phase = 'lobby'; RM.pl.forEach(v => Object.assign(v, {sc: 0, cr: 0, st: 0, shown: 0, a: {}})); if (!ov.hidden) vLobby(); }
function hostGone(){ if (RM.phase === 'play') { RM.pl.delete(RM.host); finishRoom(tr('The host left, so the round ended here.')); resetRM(); }
  else if (RM.phase === 'end') resetRM();   // stay on the podium; its button now leads back to the rooms list
  else { resetRM(); if (!ov.hidden) vRooms(tr('The host closed the room.')); } }
function roomTick(t){
  if (RM.phase === 'joining' && t - RM.joinT > 7000) return joinFail('timeout');
  if (!live()) { if (RM.phase === 'play' && !RM.amHost) { RM.pl.delete(RM.host); finishRoom(tr('The connection dropped, so the round ended here.')); resetRM(); } else if (RM.phase !== 'off') { resetRM(); if (!ov.hidden) vRooms(); } return; }
  if (!RM.amHost) { if (RM.phase === 'off' || RM.phase === 'end') return; if (!Net.remotes.has(RM.host)) { if (!RM.miss) RM.miss = t; else if (t - RM.miss > 6000) hostGone(); } else RM.miss = 0; return; }
  if (t - RM.adT > 4000) { RM.adT = t; send({t: 'ad', r: RM.id, n: [...RM.pl.values()].filter(p => !p.gone).length, c: RM.cat, p: RM.phase === 'play' ? 'play' : 'lobby'}); }
  for (const [id, p] of RM.pl) if (id !== meId() && !p.gone && !Net.remotes.has(id)) dropPlayer(id);
  if (RM.phase !== 'play') return;
  if (RM.qAt && t >= RM.qAt) { RM.qAt = 0; bc({t: 'q', k: RM.k + 1}); return; }
  if (RM.k >= 0 && RM.revK !== RM.k && !RM.nextAt) { const act = [...RM.pl.values()].filter(p => !p.gone);
    if (act.every(p => p.a[RM.k]) || t - RM.t0 > QT + 900) { RM.revK = RM.k; bc({t: 'rv', k: RM.k}); RM.nextAt = t + ROOM_REVEAL; } }
  if (RM.nextAt && t >= RM.nextAt) { RM.nextAt = 0; if (RM.k < N - 1) bc({t: 'q', k: RM.k + 1}); else bc({t: 'en', sc: [...RM.pl].map(([id, p]) => [id, p.sc, p.cr])}); } }
function liveStrip(rev){ const el = body.querySelector('#qzLive'); if (!el) return; const k = RM.k;
  const rows = [...RM.pl].map(([id, p]) => ({id, p, n: nameOf(id) || '…'})).sort((a, b) => b.p.shown - a.p.shown);
  el.innerHTML = rows.map(({id, p, n}) => { const a = p.a[k], done = !!a, mark = (rev || ST.phase === 'rev') && done ? (a.ok ? '✓' : '✗') : (rev || ST.phase === 'rev') ? '✗' : done ? '•' : '';
    return `<span class="qz-lp${id === meId() ? ' me' : ''}${p.gone ? ' gone' : ''}${mark === '✓' ? ' ok' : mark === '✗' ? ' no' : ''}"><i aria-hidden="true">${mark}</i><b dir="auto">${esc(n)}</b><em>${p.shown}</em></span>`; }).join(''); }
let roomsT = 0;
function roomsSoon(){ if (now_() - roomsT > 900) { roomsT = now_(); vRooms(ST.msg); } }
function vRooms(msg){ ST.view = 'rooms'; ST.msg = msg || ''; setHd(''); roomsT = now_();
  if (!live()) { body.innerHTML = `<h3 class="qz-h">👥 ${esc(tr('Play together'))}</h3><p class="qz-msg">${esc(msg || tr('Group play isn’t available right now. Play alone, or try again in a moment.'))}</p>
    <div class="qz-btns">${btn('solo', '🎯 ' + esc(tr('Play alone')))}${btn('home', '‹ ' + esc(tr('Back')), 'ghost')}</div>`; return; }
  const t = now_(), list = [...ADS].filter(([, a]) => t - a.ts < 10000 && Net.remotes.has(a.host));
  body.innerHTML = `<h3 class="qz-h">👥 ${esc(tr('Play together'))}</h3><p class="qz-lead">${esc(tr('Everyone gets the same card at the same moment. Fastest right answers win.'))}</p>
    ${msg ? `<p class="qz-msg" role="status">${esc(msg)}</p>` : ''}
    ${btn('create', '➕ ' + esc(tr('Create a room')), 'wide')}
    <h4 class="qz-h4">${esc(tr('Open rooms'))}</h4>
    ${list.length ? `<ul class="qz-rooms">${list.map(([r, a]) => { const c = CAT[a.c]; return `<li><span><b dir="auto">${esc(tr('{name}’s room', {name: nameOf(a.host)}))}</b><small>${c[1]} ${esc(tr(c[2]))} · 👥 ${a.n}/${MAXP}</small></span>${a.p === 'play' ? `<em>${esc(tr('Playing…'))}</em>` : `<button type="button" class="qz-btn sm" data-join="${r}" data-host="${esc(a.host)}">${esc(tr('Join'))}</button>`}</li>`; }).join('')}</ul>`
      : `<p class="qz-sub">${esc(tr('No open rooms right now. Create one and invite people!'))}</p>`}
    ${btn('home', '‹ ' + esc(tr('Back')), 'link')}`; }
function vLobby(){ ST.view = 'lobby'; setHd('');
  if (RM.phase === 'joining') { body.innerHTML = `<p class="qz-wait">${esc(tr('Joining…'))}</p>${btn('leave', esc(tr('Cancel')), 'ghost')}`; return; }
  const c = CAT[RM.cat], ids = [...RM.pl.keys()], n = ids.length, others = RM.amHost ? [...Net.remotes.values()].filter(r => !RM.pl.has(r.id) && !MUTED.has(r.name)).slice(0, 30) : [];
  body.innerHTML = `<h3 class="qz-h">⚡ ${esc(RM.amHost ? tr('Your room') : tr('{name}’s room', {name: nameOf(RM.host)}))}</h3>
    <ul class="qz-pls">${ids.map(id => `<li${id === meId() ? ' class="me"' : ''}><span aria-hidden="true">${id === RM.host ? '👑' : '🟢'}</span><b dir="auto">${esc(nameOf(id) || '…')}</b>${id === meId() ? `<small>${esc(tr('You'))}</small>` : ''}</li>`).join('')}</ul>
    <p class="qz-sub">👥 ${n}/${MAXP}</p>
    ${RM.amHost ? `<div class="qz-cats sm" role="radiogroup" aria-label="${esc(tr('Topic'))}">${CATS.map(x => `<button type="button" class="qz-chip${RM.cat === x[0] ? ' on' : ''}" role="radio" aria-checked="${RM.cat === x[0]}" data-rcat="${x[0]}" style="--c:${x[3]}"><span aria-hidden="true">${x[1]}</span> ${esc(tr(x[2]))}</button>`).join('')}</div>`
      : `<p class="qz-cat1" style="--c:${c[3]}">${c[1]} ${esc(tr(c[2]))}</p>`}
    ${RM.amHost ? `${btn('start', '▶ ' + esc(tr('Start the round')), 'wide', n < 2 ? ' disabled' : '')}${n < 2 ? `<p class="qz-sub">${esc(tr('Waiting for at least one more player…'))}</p>` : ''}
      <h4 class="qz-h4">${esc(tr('Invite pilgrims who are online'))}</h4>
      ${others.length ? `<ul class="qz-rooms">${others.map(r => { const q = window.__qzInv(r.id); return `<li><span><b dir="auto">${esc(cleanTxt(r.name, 14))}</b></span><button type="button" class="qz-btn sm" data-inv="${esc(r.id)}"${q === 2 ? ' disabled' : ''}>${esc(q === 2 ? tr('Invited') : '⚡ ' + tr('Invite'))}</button></li>`; }).join('')}</ul>`
        : `<p class="qz-sub">${esc(Net.remotes.size ? tr('Everyone who is online is already in your room.') : tr('Nobody else is online right now. Share the game with a friend!'))}</p>`}
      <p class="qz-sub">${esc(tr('You can also invite from the 👥 people list in the chat.'))}</p>`
      : `<p class="qz-wait">${esc(tr('Waiting for the host to start…'))}</p>`}
    ${btn('leave', esc(tr('Leave room')), 'link')}`; }
function vPodium(note, rw){ ST.view = 'podium'; ST.phase = ''; setHd('');
  const rows = [...RM.pl].map(([id, p]) => ({id, n: nameOf(id) || '…', sc: p.shown, cr: p.cr})).sort((a, b) => b.sc - a.sc);
  const col = i => { const r = rows[i]; return r ? `<div class="qz-pc p${i + 1}${r.id === meId() ? ' me' : ''}"><span class="qz-medal" aria-hidden="true">${medal(i)}</span><b dir="auto">${esc(r.n)}</b><i>${r.sc}</i><div class="qz-ped">${i + 1}</div></div>` : '<div class="qz-pc empty"></div>'; };
  const me = rows.findIndex(r => r.id === meId()), m = rows[me] || {sc: 0, cr: 0};
  const conf = Array.from({length: 26}, (_, i) => `<span style="left:${(i*37) % 100}%;animation-delay:${(i % 9)*.12}s;background:${['#ffd35c', '#ff7a59', '#7be0a5', '#8a5cff', '#3ec6ff'][i % 5]}"></span>`).join('');
  body.innerHTML = `<div class="qz-conf" aria-hidden="true">${conf}</div><h3 class="qz-h">🏁 ${esc(tr('Round over'))}</h3>${note ? `<p class="qz-msg">${esc(note)}</p>` : ''}
    <div class="qz-pod">${col(1)}${col(0)}${col(2)}</div>
    ${rows.length > 3 ? `<ol class="qz-lb" start="4">${rows.slice(3).map(r => `<li${r.id === meId() ? ' class="me"' : ''}><span class="qz-nm" dir="auto">${esc(r.n)}</span><b>${r.sc}</b></li>`).join('')}</ol>` : ''}
    <p class="qz-line">${esc(tr('You: place {p} · {s} points · {c}/10 correct', {p: me + 1, s: m.sc, c: m.cr}))}</p>
    <p class="qz-coins">${rw && rw.give ? '+' + rw.give + ' 🪙' : ''}</p>
    <p class="qz-rank" id="qzRank" role="status">${esc(save.qzPublic === false ? tr('Your name is hidden from the weekly board. You can change this on the first page.') : tr('Saving to this week’s board…'))}</p>
    <div class="qz-btns">${RM.amHost && RM.phase === 'lobby' ? btn('again-room', '▶ ' + esc(tr('Next round'))) : ''}${btn('review', '📖 ' + esc(tr('Review answers')), 'ghost')}${RM.phase !== 'off' ? btn('leave', esc(tr('Leave room')), 'ghost') : btn('rooms', '‹ ' + esc(tr('Back')), 'ghost')}</div>`;
  setTimeout(() => { if (ST.view === 'podium') confetti(80); }, 500);
  try { Sound.bell(784, .1); Sound.tone(523, 784, .3, .06, 'triangle', .15); } catch (_) {} }

/* ---------- invites ---------- */
window.__qzInv = id => { if (!RM.amHost || RM.phase !== 'lobby' || !live() || RM.pl.has(id) || RM.pl.size >= MAXP) return 0; const t = RM.inv.get(id); return t && now_() - t < 30000 ? 2 : 1; };
window.__qzSig = () => RM.amHost && RM.phase === 'lobby' ? RM.id + ':' + RM.pl.size + ':' + [...RM.inv.entries()].filter(([, t]) => now_() - t < 30000).map(e => e[0]).join('.') : '';
window.__qzInvite = id => { if (window.__qzInv(id) !== 1) return; RM.inv.set(id, now_()); send({t: 'iv', r: RM.id, to: id, c: RM.cat});
  toast(tr('Invitation sent to {name}', {name: nameOf(id)})); try { renderPeople(); } catch (_) {} if (ST.view === 'lobby') vLobby(); setTimeout(() => { try { renderPeople(); } catch (_) {} if (ST.view === 'lobby') vLobby(); }, 30100); };
let ivT = 0;
function gotInvite(from, r, p){ const n = nameOf(from), t = now_(); if (!n || MUTED.has(n) || RM.phase !== 'off') return;
  if (t - (INVR.get(from) || -1e9) < 30000) return; INVR.set(from, t);
  ADS.set(r, Object.assign({host: from, n: 1, p: 'lobby'}, ADS.get(r) || {}, {c: CAT[p.c] ? p.c : 'all', ts: t}));
  ivEl.dataset.r = r; ivEl.dataset.h = from;
  ivEl.innerHTML = `<p>⚡ <span dir="auto">${esc(tr('{name} invited you to Rapid Fire', {name: n}))}</span></p><div><button type="button" class="qz-btn sm" data-iv="join">${esc(tr('Join'))}</button><button type="button" class="qz-btn sm ghost" data-iv="no">${esc(tr('Not now'))}</button></div>`;
  ivEl.hidden = false; try { Sound.pop(); } catch (_) {} clearTimeout(ivT); ivT = setTimeout(() => { ivEl.hidden = true; }, 20000); }
ivEl.addEventListener('click', e => { const b = e.target.closest('[data-iv]'); if (!b) return; ivEl.hidden = true; clearTimeout(ivT);
  if (b.dataset.iv === 'join') { if (ov.hidden) open('rooms'); ST.phase = ''; joinRoom(ivEl.dataset.r, ivEl.dataset.h); } });

/* ---------- input ---------- */
ov.addEventListener('click', e => {
  const o = e.target.closest('[data-o]'); if (o) return answer(+o.dataset.o);
  const c = e.target.closest('[data-cat]'); if (c) { ST.cat = c.dataset.cat; save.qzCat = ST.cat; persist(); body.querySelectorAll('[data-cat]').forEach(b => { const on = b.dataset.cat === ST.cat; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); return; }
  const rc = e.target.closest('[data-rcat]'); if (rc && RM.amHost && RM.phase === 'lobby') { RM.cat = rc.dataset.rcat; bcRoster(); RM.adT = 0; return; }
  const sc = e.target.closest('[data-scope]'); if (sc) return vBoard(sc.dataset.scope);
  const j = e.target.closest('[data-join]'); if (j) return joinRoom(j.dataset.join, j.dataset.host);
  const iv = e.target.closest('[data-inv]'); if (iv) return window.__qzInvite(iv.dataset.inv);
  if (ST.mode === 'solo' && ST.phase === 'rev' && e.target.closest('.qz-card,.qz-stack')) return next();
  const b = e.target.closest('[data-q]'); if (!b) return;
  switch (b.dataset.q) {
    case 'close': return close();
    case 'home': if (RM.phase !== 'off') leaveRoom(); return vHome();
    case 'solo': return startSolo();
    case 'rooms': return vRooms();
    case 'board': return vBoard('week');
    case 'next': return next();
    case 'review': return vReview();
    case 'create': return createRoom();
    case 'start': return hostStart();
    case 'leave': leaveRoom(); return vRooms();
    case 'again-room': if (RM.amHost) { RM.pl.forEach((v, id) => { if (v.gone) RM.pl.delete(id); }); bc({t: 'lb'}); RM.phase = 'lobby'; RM.pl.forEach(v => Object.assign(v, {sc: 0, cr: 0, st: 0, shown: 0, a: {}})); bcRoster(); vLobby(); } return;
  }
});
ov.addEventListener('change', e => { if (e.target.id === 'qzPub') { save.qzPublic = !!e.target.checked; persist(); } });
const keyGuard = e => { if (ov.hidden) return; if (e.key === 'Tab') { e.stopPropagation(); return; } e.stopPropagation();
  if (e.type !== 'keydown') return; const k = e.key;
  if (k === 'Escape') { e.preventDefault(); return back(); }
  if (ST.view === 'card' && ST.phase === 'ask' && k.length === 1) { const m = /[1-4]/.test(k) ? +k - 1 : 'abcd'.indexOf(k.toLowerCase()); if (m >= 0 && ST.op && m < ST.op.o.length) { e.preventDefault(); answer(m); } return; }
  if (ST.view === 'card' && ST.mode === 'solo' && ST.phase === 'rev' && (k === 'Enter' || k === ' ' || k === 'ArrowRight')) { e.preventDefault(); next(); } };
document.addEventListener('keydown', keyGuard, true); document.addEventListener('keyup', keyGuard, true);

/* ---------- per frame ---------- */
function loop(t){ if (ov.hidden) return; const dt = ST.last ? Math.min(100, t - ST.last) : 16; ST.last = t;   // a hidden tab gets no frames, so a solo round simply pauses
  try { step(dt, t); } catch (e) { reportErr(e, 'qz:step'); } ST.raf = requestAnimationFrame(loop); }
function step(dt, t){
  fxStep(dt);
  if (ST.cu && ST.cu.el) { const c = ST.cu; c.t += dt; const k = Math.min(1, c.t/c.dur), e = 1 - Math.pow(1 - k, 3); c.el.textContent = fmt(c.to*e); if (k >= 1) ST.cu = null; }
  if (ST.scShown !== ST.sc) { const d = ST.sc - ST.scShown; ST.scShown = Math.abs(d) < 2 ? ST.sc : ST.scShown + d*Math.min(1, dt/260); const n = ov.querySelector('#qzScN'); if (n) n.textContent = fmt(ST.scShown); }
  if (ST.view === 'count' && ST.cd) { ST.cd.t += dt; const n = 3 - Math.floor(ST.cd.t/1000);
    if (n !== ST.cd.n) { ST.cd.n = n; const el = body.querySelector('#qzCd'); bumpEl(body.querySelector('.qz-cring'));
      if (n > 0) { if (el) { el.textContent = n; bumpEl(el); } beep(0); } else { if (el) { el.textContent = tr('Go!'); el.classList.add('go'); bumpEl(el); } beep(1); try { Sound.tone(523, 1046, .2, .08, 'triangle'); } catch (_) {} const cb = ST.cd.cb; ST.cd = null; if (cb) setTimeout(() => { if (ST.view === 'count') cb(); }, 450); } } return; }
  if (ST.view !== 'card') return;
  if (ST.phase === 'ask' || (ST.mode === 'room' && ST.phase === 'wait')) {
    ST.el = ST.mode === 'room' ? t - RM.t0 : ST.el + dt;
    const left = Math.max(0, QT - ST.el), bar = ov.querySelector('#qzTm'), ring = ov.querySelector('#qzRing');
    if (bar) { bar.style.transform = `scaleX(${left/QT})`; bar.classList.toggle('hot', left < 3000); }
    const s = Math.ceil(left/1000), asking = ST.phase === 'ask';
    if (ring && !ring.classList.contains('done')) { ring.style.setProperty('--p', (left/QT).toFixed(4)); ring.classList.toggle('warm', left < 6000 && left >= 3000); ring.classList.toggle('hot', left < 3000);
      if (s !== ST.tick) { const b = ring.querySelector('b'); if (b) { b.textContent = s; if (ST.tick >= 0) bumpEl(b, 'tk'); } } }
    if (asking) { ov.classList.toggle('qz-hot', left < 3000 && left > 0); const card = ov.querySelector('#qzCard'); if (card) card.classList.toggle('tremble', left < 1000 && left > 0 && !calm()); }
    if (s !== ST.tick) { const first = ST.tick < 0; ST.tick = s;
      if (asking && !first && s >= 1) try { if (s <= 3) Sound.tone(1180, 1180, .05, .05, 'triangle'); else Sound.tone(880, 880, .025, .014, 'sine'); } catch (_) {} }
    if (left <= 0 && asking) timeUp(); }
  else if (ST.phase === 'rev' && ST.mode === 'solo') { ST.revT += dt; const nb = ov.querySelector('#qzNb'); if (nb) nb.style.transform = `scaleX(${Math.min(1, ST.revT/REVEAL)})`; if (ST.revT >= REVEAL) next(); } }

/* ---------- a board in the Social Hub with the week's top five ---------- */
const bcv = document.createElement('canvas'); bcv.width = 512; bcv.height = 360;
function drawBoard(){ const g = bcv.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 360); q.addColorStop(0, '#1b1440'); q.addColorStop(1, '#3a1d6e'); g.fillStyle = q; g.fillRect(0, 0, 512, 360);
  g.textAlign = 'center'; g.fillStyle = '#ffd35c'; g.font = '800 44px Mukta, sans-serif'; g.fillText('⚡ RAPID FIRE', 256, 58);
  g.fillStyle = 'rgba(255,255,255,.86)'; g.font = '600 24px Mukta, sans-serif'; g.fillText(tr('Top of the week'), 256, 92);
  g.fillStyle = 'rgba(255,211,92,.5)'; g.fillRect(56, 108, 400, 3);
  const rows = BD.rows || [];
  if (!rows.length) { g.fillStyle = '#fff'; g.font = '600 26px Mukta, sans-serif'; g.fillText(BD.rows ? tr('Be the first this week!') : '…', 256, 210); }
  rows.forEach((r, i) => { const y = 150 + i*42; g.textAlign = 'left'; g.font = '700 28px Mukta, sans-serif'; g.fillStyle = i < 3 ? ['#ffd35c', '#e3e8ef', '#f0a46a'][i] : '#cdbdf5';
    g.fillText(String(i + 1), 50, y); g.fillStyle = '#fff'; g.font = '600 27px Mukta, sans-serif'; g.fillText(String(r.name).slice(0, 14), 92, y);
    g.textAlign = 'right'; g.fillStyle = '#ffd35c'; g.font = '800 27px Mukta, sans-serif'; g.fillText(String(r.score), 462, y); });
  g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.6)'; g.font = '500 18px Mukta, sans-serif'; g.fillText(tr('Play at the Social Hub'), 256, 346);
  BD.lang = lang; if (BD.tex) BD.tex.needsUpdate = true; }
let BOARD = null;
if (window.__hub) {
  const H = __hub.HUB, g = new THREE.Group(); g.position.set(H.x - 5.6, 0, H.z - 4.4); g.rotation.y = -Math.PI/2; scene.add(g);   // faces west, to people walking up from the kitchen path
  [-1.12, 1.12].forEach(x => add(g, new THREE.BoxGeometry(.12, 2.4, .12), M(0x2a1d4a), x, 1.2, -.06));
  add(g, new THREE.BoxGeometry(2.36, 1.72, .08), M(0x140f2e), 0, 1.62, -.07);
  add(g, new THREE.BoxGeometry(2.4, .08, .12), new THREE.MeshBasicMaterial({color: 0xffd35c}), 0, 2.5, -.06, false);
  BD.tex = new THREE.CanvasTexture(bcv); drawBoard();
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.22, 1.56), new THREE.MeshBasicMaterial({map: BD.tex, toneMapped: false})); scr.position.set(0, 1.62, -.02); g.add(scr);
  col(g.position.x, g.position.z - 1.12, .3); col(g.position.x, g.position.z + 1.12, .3); col(g.position.x, g.position.z, .45);
  BOARD = {g, H};
  const o = window.__hubUI; window.__hubUI = (p, s) => { const r = o(p, s); if (r) r.sec.splice(0, 0, B_('⚡ Rapid Fire', 'qzOpen')); return r; };
}
async function boardFetch(){ BD.t = now_(); const r = await RPC('quiz_board', {p_scope: 'week', p_limit: 5, p_dev: devId}); if (r && Array.isArray(r.rows)) { BD.rows = r.rows.slice(0, 5); drawBoard(); } }
window.__qzTick = () => { if (!BOARD) return; const p = player.a.g.position, dx = p.x - BOARD.H.x, dz = p.z - BOARD.H.z;
  if (dx*dx + dz*dz < 1600 && (!BD.t || now_() - BD.t > 180000)) boardFetch();
  else if (BD.lang !== lang) drawBoard(); };

/* ---------- ways in: the Social Hub button, a tile in 🎮 Play, invites ---------- */
ACTIONS.qzOpen = () => open();
window.__games = window.__games || {}; window.__games.rf = () => open();
TABS.push({label: 'Rapid Fire', game: 'rf'}); renderTabs();
{ const Y = window.__yatra; if (Y && Y.addMoment) Y.addMoment('b-curious', '💡', S('Curious mind')); }
addEventListener('pagehide', () => { if (RM.phase !== 'off') leaveRoom(); });
window.__qz = {open, close, ST, RM, ADS, BD, loadBank, pick, opts, pts, bank: () => BANK, answer, next, drawBoard, canvas: bcv, live, leaveRoom};
})();
